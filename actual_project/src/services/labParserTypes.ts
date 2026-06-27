// ─────────────────────────────────────────────────────────────────────────────
// labParserTypes.ts — v2 Lab Parser type definitions
// ─────────────────────────────────────────────────────────────────────────────

import type { HealthMetricType } from '../types';

/** A single text item with its position on the PDF page. */
export interface PositionedTextItem {
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
  /** Page number (1-based). */
  pageNum: number;
}

/** A detected column in a tabular lab report layout. */
export interface DetectedColumn {
  xMin: number;
  xMax: number;
  /** Best-guess column heading (if any text found near top). */
  header: string;
  /** What type of data this column likely contains. */
  likelyContent: 'fieldName' | 'value' | 'unit' | 'referenceRange' | 'flag' | 'unknown';
}

/** A text row grouping all items at the same vertical position. */
export interface TextRow {
  y: number;
  items: PositionedTextItem[];
}

/** Enhanced parsed lab value with full metadata. */
export interface ExtractedLabValue {
  /** HealthMetricType key (compatible with existing types.ts). */
  type: HealthMetricType;
  /** Alias for type — used in display contexts. */
  fieldType: string;
  /** Parsed numeric value. */
  value: number;
  /** Original value as extracted (may include operator like '<', '>'). */
  valueRaw: string;
  /** Unit string as extracted (normalized). */
  unit: string;
  /** Confidence score 0-100. */
  confidence: number;
  /** Page number (1-based) where this was found. */
  pageNumber: number;
  /** Raw text snippet around the match (for UI review). */
  rawSnippet: string;
  /** The substring that was matched (for highlighting). */
  matchedText: string;
  /** Source of extraction. */
  source: 'pdf_text' | 'ocr' | 'manual';
  /** Whether this value is flagged for review (implausible/low confidence). */
  flagged: boolean;
  /** Human-readable label for the field. */
  label: string;
  /** Hindi label if available. */
  hindiLabel?: string;
  /** Auto-grade from labFieldsCatalog. */
  grade?: string;
}

/** Full result from parsing a lab report file. */
export interface LabParseResult {
  values: ExtractedLabValue[];
  rawText: string;
  /** Time taken in milliseconds. */
  durationMs: number;
  /** Number of pages processed. */
  pagesProcessed: number;
  /** Source type. */
  source: 'pdf_text' | 'ocr';
  /** Overall confidence (0-100) across all extracted values. */
  overallConfidence: number;
}

/** Configuration for the lab parser. */
export interface LabParserConfig {
  /** Minimum confidence threshold (0-100) — values below this are flagged. */
  minConfidence: number;
  /** Enable detailed debug logging. */
  debug: boolean;
  /** Maximum pages to process from a PDF (0 = all). */
  maxPages: number;
  /** OCR language(s) for Tesseract. */
  ocrLanguage: string;
  /** Memory limit for large PDFs — process pages in batches. */
  pageBatchSize: number;
}

export const DEFAULT_PARSER_CONFIG: LabParserConfig = {
  minConfidence: 60,
  debug: false,
  maxPages: 0, // all pages
  ocrLanguage: 'eng',
  pageBatchSize: 10,
};
