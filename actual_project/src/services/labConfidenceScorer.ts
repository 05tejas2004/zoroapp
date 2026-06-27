// ─────────────────────────────────────────────────────────────────────────────
// labConfidenceScorer.ts — Multi-factor confidence scoring for lab values
//
// Score components (0-100 each, weighted):
//   • Pattern quality  (30%) — How specific was the regex match?
//   • Proximity        (20%) — How close is the value to its field name?
//   • Unit match       (20%) — Does a matching unit appear nearby?
//   • Plausibility     (20%) — Is the value physiologically possible?
//   • Source           (10%) — PDF text extraction vs OCR
//
// Final score = weighted average, capped 0-100.
// ─────────────────────────────────────────────────────────────────────────────

import type { ExtractedLabValue } from './labParserTypes';
import { getLabFieldMeta, gradeWithPlausibility } from '../data/labFieldsCatalog';

/** Weights for each confidence factor. */
const WEIGHTS = {
  patternQuality: 0.30,
  proximity: 0.20,
  unitMatch: 0.20,
  plausibility: 0.20,
  source: 0.10,
} as const;

/** Factor scores (0-100 each). */
interface ConfidenceFactors {
  patternQuality: number;
  proximity: number;
  unitMatch: number;
  plausibility: number;
  source: number;
}

/**
 * Compute overall confidence score (0-100) for a single extracted lab value.
 *
 * @param value     The extracted value
 * @param rowText   Full text of the row / snippet (for proximity & unit analysis)
 * @param source    Source type
 * @returns Confidence score 0-100
 */
export function computeConfidence(
  value: ExtractedLabValue,
  rowText: string,
): number {
  const factors = computeFactors(value, rowText);
  const weighted =
    factors.patternQuality * WEIGHTS.patternQuality +
    factors.proximity * WEIGHTS.proximity +
    factors.unitMatch * WEIGHTS.unitMatch +
    factors.plausibility * WEIGHTS.plausibility +
    factors.source * WEIGHTS.source;

  return Math.max(0, Math.min(100, Math.round(weighted)));
}

/**
 * Recompute confidence for all values in a result set.
 */
export function recomputeAllConfidences(
  values: ExtractedLabValue[],
): ExtractedLabValue[] {
  return values.map((v) => ({
    ...v,
    confidence: computeConfidence(v, v.rawSnippet),
  }));
}

/**
 * Compute individual factor scores.
 */
function computeFactors(
  value: ExtractedLabValue,
  rowText: string,
): ConfidenceFactors {
  return {
    patternQuality: scorePatternQuality(value, rowText),
    proximity: scoreProximity(value),
    unitMatch: scoreUnitMatch(value, rowText),
    plausibility: scorePlausibility(value),
    source: scoreSource(value.source),
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Factor: Pattern Quality (0-100)
// ─────────────────────────────────────────────────────────────────────────────

function scorePatternQuality(value: ExtractedLabValue, rowText: string): number {
  // Direct catalog pattern match = high quality
  if (value.source === 'pdf_text' && value.confidence >= 80) return 90;
  if (value.source === 'pdf_text') return 80;

  // Determine if the label appears before the value in the snippet
  // (label-first is more reliable than value-first)
  const snippet = value.rawSnippet || rowText;
  const labelIdx = snippet.toLowerCase().indexOf(value.label.toLowerCase().slice(0, 6));
  const valueIdx = snippet.indexOf(value.valueRaw);

  const isLabelFirst = labelIdx >= 0 && valueIdx >= 0 && labelIdx < valueIdx;
  if (!isLabelFirst) return 55; // Value-first match = lower quality

  // OCR match quality depends on the value formatting
  return 65;
}

// ─────────────────────────────────────────────────────────────────────────────
// Factor: Proximity (0-100)
// ─────────────────────────────────────────────────────────────────────────────

function scoreProximity(value: ExtractedLabValue): number {
  // For positionally-matched values, we estimate proximity from the snippet
  // In positional matching, if fieldName and value are in the same row = high proximity
  const snippet = value.rawSnippet;
  const labelPos = snippet.toLowerCase().indexOf(value.label.toLowerCase().slice(0, 5));
  const valueStr = value.valueRaw;
  const valuePos = snippet.indexOf(valueStr);

  if (labelPos === -1 || valuePos === -1) return 70; // Can't determine

  const distance = Math.abs(valuePos - labelPos);
  if (distance < 10) return 100;  // Very close
  if (distance < 30) return 90;
  if (distance < 60) return 75;
  if (distance < 100) return 60;
  return 40; // Far apart — might be unrelated
}

// ─────────────────────────────────────────────────────────────────────────────
// Factor: Unit Match (0-100)
// ─────────────────────────────────────────────────────────────────────────────

function scoreUnitMatch(value: ExtractedLabValue, rowText: string): number {
  const expectedUnit = value.unit.toLowerCase().trim();

  if (!expectedUnit) return 80; // No unit expected — neutral

  // Check if the expected unit appears in the row text
  const unitVariants = generateUnitVariants(expectedUnit);
  const hasUnit = unitVariants.some((uv) => {
    const escaped = uv.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`\\b${escaped}\\b`, 'i').test(rowText);
  });

  if (hasUnit) return 100;

  // Check for any unit-like pattern (%, mg, μg, etc.)
  if (/[a-zA-Z]+\/[a-zA-Z]+|%|\\bmg\\b|\\bμg\\b|\\bng\\b|\\bpg\\b|\\bIU\\b|\\bui\\b/i.test(rowText)) {
    return 40; // Some other unit found, but not the expected one
  }

  return 70; // No unit visible — can't penalize
}

function generateUnitVariants(unit: string): string[] {
  const variants = [unit];

  // Handle μ vs u substitution
  if (unit.includes('μ')) variants.push(unit.replace(/μ/g, 'u'));

  // Handle common abbreviations
  if (unit === 'μIU/mL') variants.push('uIU/mL', 'mIU/L');
  if (unit === 'ng/mL') variants.push('ng/ml');
  if (unit === 'mg/dL') variants.push('mg/dl', 'mg%');
  if (unit === 'pg/mL') variants.push('pg/ml');
  if (unit === '%') variants.push('percent');

  return variants;
}

// ─────────────────────────────────────────────────────────────────────────────
// Factor: Plausibility (0-100)
// ─────────────────────────────────────────────────────────────────────────────

function scorePlausibility(value: ExtractedLabValue): number {
  const fieldMeta = getLabFieldMeta(value.type);
  if (!fieldMeta) return 50; // Unknown field — neutral

  const grade = gradeWithPlausibility(fieldMeta, value.value);

  switch (grade) {
    case 'optimal':
    case 'borderline':
      return 100; // Within expected range
    case 'low':
    case 'high':
      return 80; // Abnormal but possible
    case 'severe_low':
    case 'severe_high':
      return 60; // Extreme but possible
    case 'implausible':
      return 0; // Impossible — almost certainly an error
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Factor: Source Reliability (0-100)
// ─────────────────────────────────────────────────────────────────────────────

function scoreSource(source: ExtractedLabValue['source']): number {
  switch (source) {
    case 'pdf_text':
      return 99; // Near-perfect (PDF text extraction is exact)
    case 'ocr':
      return 50; // Tesseract quality varies
    case 'manual':
      return 100; // User typed it in
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Utility: Flag values below confidence threshold
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Flag any extracted values that fall below the minimum confidence threshold.
 * Returns the updated array with 'flagged' set appropriately.
 */
export function flagLowConfidence(
  values: ExtractedLabValue[],
  minConfidence: number = 60,
): ExtractedLabValue[] {
  return values.map((v) => ({
    ...v,
    flagged: v.flagged || v.confidence < minConfidence,
  }));
}

/**
 * Get a human-readable confidence label.
 */
export function confidenceLabel(confidence: number): string {
  if (confidence >= 90) return 'Very High';
  if (confidence >= 75) return 'High';
  if (confidence >= 60) return 'Medium';
  if (confidence >= 40) return 'Low';
  return 'Very Low';
}
