// ─────────────────────────────────────────────────────────────────────────────
// labReportOCR.ts — v2 Lab Report Parser (backward-compatible re-export)
//
// UPDATED: 2026-05-23 — Multi-pass strategy (pdf.js text-layer FIRST,
// Tesseract.js OCR fallback) with positional column detection, confidence
// scoring, and physiologic plausibility validation.
//
// Old API preserved for backward compatibility:
//   • extractLabValuesFromFile   → routes to new parseLabReport
//   • extractLabValuesFromText   → uses new extractFromFlatText
//   • ExtractedLabValue          → enhanced with new fields
//   • OCRResult                  → still returned by extractLabValuesFromFile
//
// New API (preferred for new code):
//   • parseLabReport             → from ./labParser
// ─────────────────────────────────────────────────────────────────────────────

import { parseLabReport, getRawTextOfLastParse } from './labParser';
import { extractFromFlatText } from './labTableDetector';
import type { ExtractedLabValue as NewExtractedLabValue } from './labParserTypes';
import { LAB_FIELDS } from '../data/labFieldsCatalog';
import type { HealthMetricType } from '../types';
import { extractLabValuesWithGemma, isGemmaReady } from './gemma';

// ─── Old interfaces (preserved for backward compatibility) ──────────────

/** @deprecated Use ExtractedLabValue from labParserTypes instead. */
export interface ExtractedLabValue {
  type: HealthMetricType;
  label: string;
  value: string;
  unit: string;
  confidence: number;         // 0-1 (converted from 0-100 for backward compat)
  matchedText: string;
  grade?: string;
  /** NEW: page number where this value was found. */
  pageNumber?: number;
  /** NEW: whether this value needs human review. */
  flagged?: boolean;
  /** NEW: extraction source. */
  source?: 'pdf_text' | 'ocr' | 'manual';
  /** NEW: raw snippet. */
  rawSnippet?: string;
}

/** @deprecated Use LabParseResult instead. */
export interface OCRResult {
  rawText: string;
  extracted: ExtractedLabValue[];
  overallConfidence: number;
  durationMs: number;
}

// ─── Backward-compatible API ────────────────────────────────────────────

/**
 * Legacy: extract lab values from a file (PDF or image).
 * Routes to the new parseLabReport internally.
 */
export async function extractLabValuesFromFile(
  file: File,
  onProgress?: (status: string, progress: number) => void,
): Promise<OCRResult> {
  const start = Date.now();

  try {
    // Pass 1 — regex / positional parser (works without Gemma).
    const regexValues = await parseLabReport(file, (step, pct) => {
      onProgress?.(step, pct);
    });

    // Capture the full OCR / PDF-text-layer text (used by Gemma below + final result).
    const fullRawText = getRawTextOfLastParse();

    // Pass 2 — optional Gemma span-grounded extraction.
    // Safe fallback: returns [] silently if Gemma isn't initialized or fails.
    let gemmaValues: NewExtractedLabValue[] = [];
    if (isGemmaReady() && fullRawText.length >= 20) {
      onProgress?.('Reviewing with on-device assistant...', 0.95);
      gemmaValues = await extractLabValuesWithGemma(fullRawText, 1);
    }

    // Merge: dedupe by field type, keep the higher-confidence reading per field.
    const mergedValues = mergeByHigherConfidence(regexValues, gemmaValues);

    const rawText = fullRawText.trim() ||
      mergedValues.map(v => v.rawSnippet).join('\n').trim() ||
      '(no raw text)';

    const avgConfidence = mergedValues.length > 0
      ? mergedValues.reduce((s, v) => s + v.confidence, 0) / mergedValues.length
      : 0;

    return {
      rawText,
      extracted: mergedValues.map(toLegacy),
      overallConfidence: Math.round(avgConfidence),
      durationMs: Date.now() - start,
    };
  } catch (err) {
    // If new parser fails completely, try the old flat approach as last resort
    console.warn('[labReportOCR] New parser failed, returning empty result:', err);
    return {
      rawText: '',
      extracted: [],
      overallConfidence: 0,
      durationMs: Date.now() - start,
    };
  }
}

/**
 * Legacy: extract lab values from pasted text.
 * Uses the new extractFromFlatText internally.
 */
export function extractLabValuesFromText(text: string): ExtractedLabValue[] {
  const newValues = extractFromFlatText(text, 1, 'ocr');
  return newValues.map(toLegacy);
}

/**
 * Legacy: pattern-match LAB_FIELDS catalog against text.
 * Now delegates to extractFromFlatText.
 */
export function matchLabValues(text: string): ExtractedLabValue[] {
  return extractLabValuesFromText(text);
}

/**
 * Legacy: extract from PDF specifically.
 */
export async function extractLabValuesFromPDF(
  file: File,
  onProgress?: (status: string, progress: number) => void,
): Promise<OCRResult> {
  return extractLabValuesFromFile(file, onProgress);
}

/**
 * Legacy: extract from image specifically.
 */
export async function extractLabValuesFromImage(
  file: File,
  onProgress?: (status: string, progress: number) => void,
): Promise<OCRResult> {
  return extractLabValuesFromFile(file, onProgress);
}

// ─── Merge helper ───────────────────────────────────────────────────────

/**
 * Combine regex-parser values with Gemma values. For each field, keep whichever
 * source has the higher confidence. If only one source found the field, keep it.
 *
 * This means Gemma adds findings the regex missed (Patient 2 / complex formats)
 * without overriding high-quality regex matches.
 */
function mergeByHigherConfidence(
  regexValues: NewExtractedLabValue[],
  gemmaValues: NewExtractedLabValue[],
): NewExtractedLabValue[] {
  const byField = new Map<HealthMetricType, NewExtractedLabValue>();

  for (const v of regexValues) {
    const existing = byField.get(v.type);
    if (!existing || v.confidence > existing.confidence) byField.set(v.type, v);
  }
  for (const v of gemmaValues) {
    const existing = byField.get(v.type);
    if (!existing || v.confidence > existing.confidence) byField.set(v.type, v);
  }

  return Array.from(byField.values());
}

// ─── Type converter ─────────────────────────────────────────────────────

/**
 * Convert from new ExtractedLabValue format to legacy format.
 */
function toLegacy(newVal: NewExtractedLabValue): ExtractedLabValue {
  return {
    type: newVal.type,
    label: newVal.label,
    value: newVal.valueRaw || String(newVal.value),
    unit: newVal.unit,
    // Convert 0-100 → 0-1 for backward compat
    confidence: newVal.confidence / 100,
    matchedText: newVal.matchedText,
    grade: newVal.grade,
    // NEW fields (added to old interface)
    pageNumber: newVal.pageNumber,
    flagged: newVal.flagged,
    source: newVal.source,
    rawSnippet: newVal.rawSnippet,
  };
}
