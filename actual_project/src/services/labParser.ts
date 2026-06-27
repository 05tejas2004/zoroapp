// ─────────────────────────────────────────────────────────────────────────────
// labParser.ts — v2 Lab Report Parser (Multi-Pass Strategy)
//
// Architecture:
//   Pass 1 — PDF text-layer extraction (pdf.js) → positioned text items
//     ├─ Columnar table detection from x/y coordinates
//     ├─ Field-value association via proximity
//     └─ Confidence scoring + physiologic validation
//
//   Pass 2 — Tesseract.js OCR fallback (only when text layer is absent)
//
//   Pass 3 — Deduplication & reconciliation
//     ├─ Merge overlapping results (keep higher confidence)
//     ├─ Flag implausible / low-confidence values
//     └─ Sort by page number then field order
//
// Performance targets:
//   • <300MB memory (page-by-page processing + batching)
//   • First result within 5s for text-layer PDFs
//   • 100-page PDFs must work (batch size = 10 pages)
//   • Web Worker for heavy processing (main thread stays responsive)
// ─────────────────────────────────────────────────────────────────────────────

import type { ExtractedLabValue, LabParseResult, LabParserConfig } from './labParserTypes';
import { DEFAULT_PARSER_CONFIG } from './labParserTypes';
import { extractFromPositionedText, extractFromFlatText } from './labTableDetector';
import { computeConfidence, flagLowConfidence } from './labConfidenceScorer';
import { getLabFieldMeta, gradeWithPlausibility, LAB_FIELDS } from '../data/labFieldsCatalog';

// Module-level capture of the OCR / PDF-text-layer raw text from the most
// recent parseLabReport() call. Used by the optional Gemma fallback pass
// (services/gemma/labScannerGemma.ts) to scan the FULL extracted text — not
// just the snippets the regex parser matched. Sequential parses overwrite,
// which matches actual UI flow (one upload at a time).
let _rawTextOfLastParse = '';

/**
 * Get the raw OCR/PDF-text-layer text from the most recent parseLabReport call.
 * Used as input to the optional Gemma extraction pass.
 */
export function getRawTextOfLastParse(): string {
  return _rawTextOfLastParse;
}

/**
 * Main entry point: parse a lab report file (PDF or image).
 *
 * Multi-pass strategy:
 *   1. PDF text-layer extraction (instant, accurate for text-layer PDFs)
 *   2. Positional table detection using x/y coordinates
 *   3. Fallback to flat regex matching for OCR output
 *   4. Physiologic validation + confidence scoring
 *
 * @param file       PDF or image file from the user
 * @param onProgress Optional callback for progress updates
 * @param config     Parser configuration (optional)
 * @returns Array of extracted lab values
 */
export async function parseLabReport(
  file: File,
  onProgress?: (step: string, pct: number) => void,
  config: Partial<LabParserConfig> = {},
): Promise<ExtractedLabValue[]> {
  const cfg = { ...DEFAULT_PARSER_CONFIG, ...config };
  const start = Date.now();
  const isPDF = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');

  // ─── PASS 1: PDF text-layer extraction ────────────────────────────────
  if (isPDF) {
    onProgress?.('Loading PDF...', 0.05);

    try {
      const values = await extractFromPDF(file, cfg, (step, pct) => {
        onProgress?.(step, pct);
      });

      const elapsed = Date.now() - start;
      onProgress?.(`Extracted ${values.length} values in ${elapsed}ms`, 1);
      return values;
    } catch (err) {
      console.warn('[LabParser] PDF text-layer extraction failed, falling back to OCR:', err);
      onProgress?.('PDF text extraction failed — trying OCR...', 0.5);
    }
  }

  // ─── PASS 2: Image OCR (fallback) ─────────────────────────────────────
  onProgress?.('Starting OCR engine...', 0.3);

  try {
    const values = await extractFromImage(file, cfg, (step, pct) => {
      onProgress?.(step, pct);
    });

    const elapsed = Date.now() - start;
    onProgress?.(`Extracted ${values.length} values via OCR in ${elapsed}ms`, 1);
    return values;
  } catch (err) {
    console.error('[LabParser] OCR extraction failed:', err);
    throw new Error(
      `Could not extract lab values. ${
        isPDF
          ? 'The PDF has no readable text layer and OCR failed.'
          : 'OCR processing failed.'
      } Please try a clearer file or enter values manually.\n\nError: ${(err as Error).message}`,
    );
  }
}

// ─── PDF text-layer extraction ───────────────────────────────────────────────

async function extractFromPDF(
  file: File,
  cfg: LabParserConfig,
  onProgress: (step: string, pct: number) => void,
): Promise<ExtractedLabValue[]> {
  // Try the Web Worker first for better main-thread performance
  try {
    return await extractWithWorker(file, cfg, onProgress);
  } catch {
    // Fallback to main-thread extraction if worker fails
    return await extractPDFMainThread(file, cfg, onProgress);
  }
}

async function extractWithWorker(
  file: File,
  cfg: LabParserConfig,
  onProgress: (step: string, pct: number) => void,
): Promise<ExtractedLabValue[]> {
  return new Promise((resolve, reject) => {
    try {
      const worker = new Worker(
        new URL('./labParser.worker.ts', import.meta.url),
        { type: 'module' },
      );

      const timeout = setTimeout(() => {
        worker.terminate();
        reject(new Error('Worker timed out'));
      }, 60000);

      worker.onmessage = async (e) => {
        const msg = e.data;

        if (msg.type === 'progress') {
          const { page, total } = msg.payload;
          onProgress(
            `Reading page ${page}/${total}...`,
            0.05 + 0.85 * (page / total),
          );
        } else if (msg.type === 'complete') {
          clearTimeout(timeout);
          worker.terminate();

          // Defensive nullcheck (2026-05-23 audit): empty/0-page PDFs could
          // result in undefined items/rawText, crashing processExtractedItems.
          const payload = msg.payload ?? {};
          const items = payload.items ?? [];
          const rawText = payload.rawText ?? '';
          _rawTextOfLastParse = rawText;
          onProgress?.('Detecting table columns...', 0.92);

          const values = processExtractedItems(items, rawText, 'pdf_text', cfg);
          const deduped = deduplicateValues(values);
          const scored = applyConfidenceToAll(deduped);
          const flagged = flagLowConfidence(scored, cfg.minConfidence);

          resolve(flagged);
        } else if (msg.type === 'error') {
          clearTimeout(timeout);
          worker.terminate();
          reject(new Error(msg.payload.message));
        } else if (msg.type === 'cancelled') {
          clearTimeout(timeout);
          worker.terminate();
          reject(new Error('Cancelled'));
        }
      };

      worker.onerror = (err) => {
        clearTimeout(timeout);
        worker.terminate();
        reject(new Error(err.message || 'Worker error'));
      };

      file.arrayBuffer().then((buffer) => {
        const pageCount = cfg.maxPages > 0 ? cfg.maxPages : estimatePageCount(buffer);
        const pageNumbers = Array.from({ length: pageCount }, (_, i) => i + 1);

        worker.postMessage({
          type: 'process_pages',
          payload: { pdfBuffer: buffer, pageNumbers },
        });
      });
    } catch (err) {
      reject(err);
    }
  });
}

async function extractPDFMainThread(
  file: File,
  cfg: LabParserConfig,
  onProgress: (step: string, pct: number) => void,
): Promise<ExtractedLabValue[]> {
  // Dynamic import — avoid loading pdfjs if not needed
  const pdfjsLib: any = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const pdfjsWorker = await import('pdfjs-dist/legacy/build/pdf.worker.mjs?url');
  pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker.default;

  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer.slice(0) }).promise;

  const totalPages = cfg.maxPages > 0
    ? Math.min(cfg.maxPages, pdf.numPages)
    : pdf.numPages;

  const allItems: Array<{
    text: string; x: number; y: number; width: number; height: number; pageNum: number;
  }> = [];

  for (let i = 1; i <= totalPages; i++) {
    onProgress?.(`Reading page ${i}/${totalPages}...`, 0.05 + 0.85 * (i / totalPages));

    const page = await pdf.getPage(i);
    const content = await page.getTextContent();

    for (const item of content.items) {
      const ti = item as any;
      if (ti.str && ti.str.trim()) {
        const transform = ti.transform || [];
        allItems.push({
          text: ti.str,
          x: transform[4] || 0,
          y: transform[5] || 0,
          width: ti.width || 0,
          height: ti.height || 0,
          pageNum: i,
        });
      }
    }

    // Clean up page to free memory
    (page as any).cleanup();
  }

  (pdf as any).cleanup();

  onProgress?.('Detecting table columns...', 0.92);
  const rawText = allItems.map(i => i.text).join(' ');
  _rawTextOfLastParse = rawText;
  const values = processExtractedItems(allItems, rawText, 'pdf_text', cfg);
  const deduped = deduplicateValues(values);
  const scored = applyConfidenceToAll(deduped);
  const flagged = flagLowConfidence(scored, cfg.minConfidence);

  return flagged;
}

// ─── Image OCR (Tesseract.js fallback) ───────────────────────────────────────

async function extractFromImage(
  file: File,
  cfg: LabParserConfig,
  onProgress: (step: string, pct: number) => void,
): Promise<ExtractedLabValue[]> {
  const Tesseract = (await import('tesseract.js')).default;

  onProgress?.('Initializing OCR engine...', 0.05);

  const worker = await Tesseract.createWorker(cfg.ocrLanguage, 1, {
    logger: (m: any) => {
      if (m.status === 'recognizing text') {
        onProgress?.('Reading text...', 0.1 + 0.8 * (m.progress ?? 0));
      } else if (
        m.status === 'loading tesseract core' ||
        m.status === 'initializing tesseract'
      ) {
        onProgress?.('Initializing engine...', 0.05);
      } else if (m.status === 'loading language traineddata') {
        onProgress?.('Loading language data...', 0.08);
      }
    },
  });

  onProgress?.('Processing image...', 0.9);

  const result = await worker.recognize(file);
  const rawText = result.data.text;
  _rawTextOfLastParse = rawText;

  await worker.terminate();

  onProgress?.('Extracting lab values...', 0.95);

  const values = extractFromFlatText(rawText, 1, 'ocr');
  const scored = applyConfidenceToAll(values);
  const flagged = flagLowConfidence(scored, cfg.minConfidence);

  return flagged;
}

// ─── Processing pipeline ─────────────────────────────────────────────────────

function processExtractedItems(
  items: Array<{ text: string; x: number; y: number; width: number; height: number; pageNum: number }>,
  rawText: string,
  source: 'pdf_text' | 'ocr',
  _cfg: LabParserConfig,
): ExtractedLabValue[] {
  // Try positional/columnar matching first
  const positionedItems = items.map(i => ({
    text: i.text,
    x: i.x,
    y: i.y,
    width: i.width,
    height: i.height,
    pageNum: i.pageNum,
  }));

  // Group items by page for page-aware extraction
  const pageMap = new Map<number, typeof positionedItems>();
  for (const item of positionedItems) {
    const group = pageMap.get(item.pageNum) || [];
    group.push(item);
    pageMap.set(item.pageNum, group);
  }

  const allValues: ExtractedLabValue[] = [];

  // Try positional detection per page
  for (const [pageNum, pageItems] of pageMap) {
    const positionalResults = extractFromPositionedText(pageItems, pageNum);
    allValues.push(...positionalResults);
  }

  // If positional matching found very few values, supplement with flat regex
  if (allValues.length < 3) {
    const flatResults = extractFromFlatText(rawText, 1, source);
    allValues.push(...flatResults);
  }

  return allValues;
}

// ─── Deduplication ───────────────────────────────────────────────────────────

function deduplicateValues(values: ExtractedLabValue[]): ExtractedLabValue[] {
  const seen = new Map<string, ExtractedLabValue>();

  for (const v of values) {
    const key = v.type;
    const existing = seen.get(key);

    if (!existing) {
      seen.set(key, v);
    } else if (v.confidence > existing.confidence) {
      // Replace with higher-confidence match
      seen.set(key, v);
    }
    // Otherwise, keep the existing (higher confidence) match
  }

  // Sort by page number, then by position in lab fields catalog
  const fieldOrder = new Map<string, number>();
  LAB_FIELDS.forEach((f, i) => fieldOrder.set(f.type, i));

  return Array.from(seen.values()).sort((a, b) => {
    if (a.pageNumber !== b.pageNumber) return a.pageNumber - b.pageNumber;
    return (fieldOrder.get(a.type) ?? 999) - (fieldOrder.get(b.type) ?? 999);
  });
}

// ─── Confidence scoring ──────────────────────────────────────────────────────

function applyConfidenceToAll(values: ExtractedLabValue[]): ExtractedLabValue[] {
  return values.map((v) => ({
    ...v,
    confidence: computeConfidence(v, v.rawSnippet),
  }));
}

// ─── Helper utilities ────────────────────────────────────────────────────────

function estimatePageCount(buffer: ArrayBuffer): number {
  // Quick estimate: look for /Page objects in PDF
  const text = new TextDecoder().decode(buffer.slice(0, Math.min(buffer.byteLength, 10000)));
  const matches = text.match(/\/Type\s*\/Page[^s]/g);
  return matches ? Math.min(matches.length, 200) : 10; // Default 10 pages if can't determine
}

