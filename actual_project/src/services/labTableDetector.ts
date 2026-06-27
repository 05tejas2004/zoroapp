// ─────────────────────────────────────────────────────────────────────────────
// labTableDetector.ts — Columnar/positional table detection for PDF lab reports
//
// Indian lab reports (Thyrocare, SRL, Apollo, Dr Lal) follow a tabular layout:
//
//   Test Name                Result    Unit      Reference Range
//   ────────────────────────────────────────────────────────────
//   Fasting Glucose          92        mg/dL     70-110
//   HbA1c                    7.5       %         4.0-5.6
//   Vitamin D (25-OH)        25        ng/mL     30-100
//
// pdf.js getTextContent() provides each text item with x/y coordinates.
// This module clusters x-coordinates to detect columns, then groups items
// by y-coordinate to form rows, and finally associates field names with values.
// ─────────────────────────────────────────────────────────────────────────────

import type { PositionedTextItem, TextRow, DetectedColumn, ExtractedLabValue } from './labParserTypes';
import type { HealthMetricType } from '../types';
import { LAB_FIELDS, getLabFieldMeta, gradeWithPlausibility } from '../data/labFieldsCatalog';

/** Minimum gap (in PDF coordinate units) between columns. */
const COLUMN_GAP_THRESHOLD = 15;

/** Y-tolerance for grouping items into the same row (PDF units).
 * PDF text items from pdf.js can have slight y-coordinate variations
 * due to baseline differences, subscript/superscript, and font size changes.
 * 10 units accommodates most single-line rows in standard 12pt text. */
const ROW_Y_TOLERANCE = 10;

/** Max x-distance (in PDF units) for a value to be associated with a field name. */
const MAX_VALUE_DISTANCE = 300;

// ─────────────────────────────────────────────────────────────────────────────
// Column detection
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Detect columns from positioned text items.
 * Uses x-coordinate clustering with a minimum gap threshold.
 */
export function detectColumns(items: PositionedTextItem[]): DetectedColumn[] {
  if (items.length === 0) return [];

  // Collect all distinct x-coordinates (use left-edge of each item)
  const xPositions = items.map(it => it.x).sort((a, b) => a - b);

  // Cluster: start a new column when gap exceeds threshold
  const clusters: number[][] = [];
  let currentCluster: number[] = [xPositions[0]];

  for (let i = 1; i < xPositions.length; i++) {
    const gap = xPositions[i] - xPositions[i - 1];
    if (gap > COLUMN_GAP_THRESHOLD) {
      clusters.push(currentCluster);
      currentCluster = [xPositions[i]];
    } else {
      currentCluster.push(xPositions[i]);
    }
  }
  clusters.push(currentCluster);

  // Build column boundaries from clusters
  return clusters.map((cluster) => {
    const xMin = Math.min(...cluster);
    const xMax = Math.max(...cluster);
    // Find text at top of column for header guess
    const topItem = items
      .filter(it => it.x >= xMin && it.x <= xMax)
      .sort((a, b) => a.y - b.y)[0];

    return {
      xMin,
      xMax,
      header: topItem?.text || '',
      likelyContent: guessColumnRole(topItem?.text || '', xMin, clusters.length),
    };
  });
}

/**
 * Guess what a column contains based on its header text and position.
 */
function guessColumnRole(
  header: string,
  x: number,
  columnCount: number,
): DetectedColumn['likelyContent'] {
  const h = header.toLowerCase().trim();

  if (/test|name|parameter|investigation|biomarker/i.test(h)) return 'fieldName';
  if (/result|value|observed/i.test(h)) return 'value';
  if (/unit/i.test(h)) return 'unit';
  if (/reference|range|normal|ref|expected|adult|bio\s*ref/i.test(h)) return 'referenceRange';
  if (/flag|bio/i.test(h)) return 'flag';

  // Heuristic: first column is usually field names, second is values
  if (columnCount <= 2) return x === 0 ? 'fieldName' : 'value';
  if (columnCount === 3) {
    if (x < 100) return 'fieldName';
    if (x < 200) return 'value';
    return 'unit';
  }
  if (columnCount >= 4) {
    if (x < 100) return 'fieldName';
    if (x < 200) return 'value';
    if (x < 300) return 'unit';
    return 'referenceRange';
  }

  return 'unknown';
}

// ─────────────────────────────────────────────────────────────────────────────
// Row detection
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Group positioned text items into rows by their y-coordinate.
 */
export function groupRows(items: PositionedTextItem[]): TextRow[] {
  if (items.length === 0) return [];

  // Sort by y first (top to bottom), then by x (left to right)
  const sorted = [...items].sort((a, b) => a.y - b.y || a.x - b.x);

  const rows: TextRow[] = [];
  let currentY = sorted[0].y;
  let currentItems: PositionedTextItem[] = [];

  for (const item of sorted) {
    if (Math.abs(item.y - currentY) > ROW_Y_TOLERANCE) {
      rows.push({ y: currentY, items: currentItems });
      currentY = item.y;
      currentItems = [item];
    } else {
      currentItems.push(item);
    }
  }
  if (currentItems.length > 0) {
    rows.push({ y: currentY, items: currentItems });
  }

  return rows;
}

// ─────────────────────────────────────────────────────────────────────────────
// Table-aware extraction
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Parse lab values from positioned text using columnar table detection.
 *
 * Algorithm:
 *   1. Detect columns from x-coordinates
 *   2. Group items into rows by y-coordinate
 *   3. For each row, identify which column has the field name, which has the value
 *   4. Match field names against our catalog
 *   5. Extract values from the corresponding value column
 */
export function extractFromPositionedText(
  items: PositionedTextItem[],
  pageNum: number,
): ExtractedLabValue[] {
  if (items.length === 0) return [];

  const columns = detectColumns(items);
  const rows = groupRows(items);
  const results: ExtractedLabValue[] = [];

  // Determine which column indices correspond to field names and values
  const fieldNameColIdx = columns.findIndex(
    c => c.likelyContent === 'fieldName' && c.header.toLowerCase() !== 'result',
  );
  const valueColIdx = columns.findIndex(c => c.likelyContent === 'value');

  // If column detection didn't find clear roles, fall back to positional heuristic
  const colCount = columns.length;

  for (const row of rows) {
    // Skip header row
    const rowText = row.items.map(i => i.text).join(' ').trim();
    if (isHeaderRow(rowText, columns)) continue;

    // Find the field name and value in this row using column assignments
    const fieldNameItem = fieldNameColIdx >= 0
      ? row.items.find(i => isInColumn(i, columns[fieldNameColIdx]))
      : null;

    const valueItem = valueColIdx >= 0
      ? row.items.find(i => isInColumn(i, columns[valueColIdx]))
      : // If no value column detected, guess: the second item is usually the value
        row.items[1] || null;

    if (!fieldNameItem || !valueItem) continue;

    const fieldName = fieldNameItem.text.trim();
    const rawValue = valueItem.text.trim();

    // Try to match the field name against our catalog
    const extracted = tryMatchField(fieldName, rawValue, pageNum, rowText);
    if (extracted) {
      results.push(extracted);
    }
  }

  return results;
}

/**
 * Check if a positioned item falls within a detected column's x-range.
 */
function isInColumn(item: PositionedTextItem, col: DetectedColumn): boolean {
  return item.x >= col.xMin && item.x <= col.xMax;
}

/**
 * Check if a row looks like a table header (not a data row).
 */
function isHeaderRow(rowText: string, columns: DetectedColumn[]): boolean {
  const h = rowText.toLowerCase();
  if (/test\s+name|parameter|result|unit|reference/i.test(h)) return true;
  // If the row's text matches column headers, it's a header
  for (const col of columns) {
    if (col.header && rowText.includes(col.header)) return true;
  }
  return false;
}

// ─────────────────────────────────────────────────────────────────────────────
// Field matching
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Try to match a field name against the lab fields catalog.
 * Uses fuzzy-like matching (case-insensitive, ignores punctuation).
 */
function tryMatchField(
  fieldName: string,
  rawValue: string,
  pageNum: number,
  rowText: string,
): ExtractedLabValue | null {
  const numeric = parseFloat(rawValue);
  if (isNaN(numeric)) return null;

  // Clean field name for matching
  const cleanName = fieldName.replace(/[^a-zA-Z0-9\s]/g, '').toLowerCase().trim();

  // Try exact match first, then substring match against catalog
  for (const catalogField of LAB_FIELDS) {
    const catalogLabel = catalogField.label.toLowerCase();
    const catalogAliases = getAliases(catalogField.type);

    const isMatch =
      cleanName === catalogLabel ||
      // Word-boundary-aware inclusion: "HDL" should not match "LDL"
      // or "STG" shouldn't match "TG" — check whole-word boundaries
      hasWordMatch(cleanName, catalogLabel) ||
      catalogAliases.some(alias => hasWordMatch(cleanName, alias.toLowerCase()));

    if (!isMatch) continue;

    const grade = gradeWithPlausibility(catalogField, numeric);

    return {
      type: catalogField.type,
      fieldType: catalogField.type,
      value: numeric,
      valueRaw: rawValue,
      unit: catalogField.unit,
      confidence: computePositionalConfidence(rowText, catalogField, numeric),
      pageNumber: pageNum,
      rawSnippet: rowText,
      matchedText: fieldName + ' ' + rawValue,
      source: 'pdf_text',
      flagged: grade === 'implausible',
      label: catalogField.label,
      hindiLabel: catalogField.hindiLabel,
      grade,
    };
  }

  return null;
}

/**
 * Check if a term appears as a whole word (or as a distinct sub-word with
 * word boundaries) within the given text. This prevents false matches like
 * "HDL" matching inside "LDL" (since "dl" is not word-boundary-separated
 * from "hd" — actually "HDL" won't match "LDL" anyway, but this protects
 * against cases like "TG" matching "STG" or "TG" matching "HTG").
 */
function hasWordMatch(text: string, term: string): boolean {
  if (text === term) return true;
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(?:^|\\s|[^a-zA-Z])${escaped}(?:$|\\s|[^a-zA-Z])`, 'i').test(text);
}

/**
 * Compute confidence for a positionally-matched value.
 * Factors: how well the field name matched, unit presence, plausibility.
 */
function computePositionalConfidence(
  rowText: string,
  catalogField: typeof LAB_FIELDS[0],
  numeric: number,
): number {
  let score = 70; // Base: positional match is decent

  // Bonus: unit mentioned in same row
  if (rowText.toLowerCase().includes(catalogField.unit.toLowerCase())) {
    score += 10;
  }

  // Bonus: value within physiologic range
  const grade = gradeWithPlausibility(catalogField, numeric);
  if (grade === 'optimal' || grade === 'borderline') {
    score += 10;
  } else if (grade === 'implausible') {
    score -= 30;
  }

  return Math.max(0, Math.min(100, score));
}

/**
 * Get common aliases for a lab field type.
 */
function getAliases(type: HealthMetricType): string[] {
  const aliasMap: Partial<Record<HealthMetricType, string[]>> = {
    hba1c: ['HbA1c', 'A1c', 'Glycated Hemoglobin', 'Hb A1C'],
    glucose: ['FBS', 'Fasting Blood Sugar', 'Blood Sugar Fasting', 'FBG'],
    cholesterol: ['Total Cholesterol', 'CHOL', 'Serum Cholesterol'],
    hdl: ['HDL', 'HDL Cholesterol', 'HDL-C', 'Good Cholesterol'],
    ldl: ['LDL', 'LDL Cholesterol', 'LDL-C', 'Bad Cholesterol'],
    triglycerides: ['TG', 'TRIG', 'Triglyceride'],
    vitamin_d: ['Vitamin D', '25-OH-D', '25(OH)D', 'Vit D'],
    vitamin_b12: ['B12', 'Vitamin B-12', 'Cobalamin'],
    tsh: ['TSH', 'Thyroid Stimulating', 'USTSH'],
    creatinine: ['Creat', 'S. Creatinine', 'Serum Creatinine'],
  };
  return aliasMap[type] || [];
}

// ─────────────────────────────────────────────────────────────────────────────
// Flat text extraction (fallback when no position data)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Extract lab values from flat text (no position data available).
 * Used for OCR output or when pdf.js textContent lacks coordinates.
 */
export function extractFromFlatText(
  text: string,
  pageNum: number,
  source: 'pdf_text' | 'ocr',
): ExtractedLabValue[] {
  const results: ExtractedLabValue[] = [];
  const normalized = text.replace(/\s+/g, ' ').replace(/[‐-―]/g, '-');

  for (const field of LAB_FIELDS) {
    let matched = false;

    for (let i = 0; i < field.ocrPatterns.length; i++) {
      const pattern = field.ocrPatterns[i];
      const match = normalized.match(pattern);
      if (match && match[1]) {
        const numeric = parseFloat(match[1]);
        if (isNaN(numeric)) continue;

        const grade = gradeWithPlausibility(field, numeric);
        // Lower-confidence penalty for later (less specific) patterns
        const patternConfidence = 100 - i * 10;

        results.push({
          type: field.type,
          fieldType: field.type,
          value: numeric,
          valueRaw: match[1],
          unit: field.unit,
          confidence: patternConfidence,
          pageNumber: pageNum,
          rawSnippet: match[0],
          matchedText: match[0],
          source,
          flagged: grade === 'implausible' || patternConfidence < 60,
          label: field.label,
          hindiLabel: field.hindiLabel,
          grade,
        });

        matched = true;
        break;
      }
    }

    // If no label-first match, try value-first pattern (Indian format)
    if (!matched) {
      const valueFirst = tryValueFirstMatch(normalized, field, pageNum, source);
      if (valueFirst) results.push(valueFirst);
    }
  }

  return results;
}

/**
 * Value-first matcher for Indian lab format:\n   ���   \"% 5.3 H.P.L.C HbA1c\" (Thyrocare)
 *   \"ng/mL 37 E.C.L.I.A 25-OH VITAMIN D\"
 *   \"8.2 HOMOCYSTEINE   <15 μmol/L\"
 */
function tryValueFirstMatch(
  text: string,
  field: typeof LAB_FIELDS[0],
  pageNum: number,
  source: 'pdf_text' | 'ocr',
): ExtractedLabValue | null {
  const labelKeywords = getValueFirstKeywords(field.type);
  if (labelKeywords.length === 0) return null;

  for (const keyword of labelKeywords) {
    const labelRegex = new RegExp(`\\b${keyword}\\b`, 'i');
    const labelMatch = labelRegex.exec(text);
    if (!labelMatch) continue;

    const labelStart = labelMatch.index;
    const windowStart = Math.max(0, labelStart - 40);
    const leftWindow = text.slice(windowStart, labelStart);

    // Scan left window for the nearest standalone number
    const numMatch = leftWindow.match(/(?:^|[^\\d\\-])(\\d+(?:\\.\\d+)?)(?=\\s+|$|[A-Za-z%])/g);
    if (!numMatch || numMatch.length === 0) continue;

    const lastNumStr = numMatch[numMatch.length - 1].trim();
    const cleanNum = lastNumStr.match(/(\d+(?:\.\d+)?)/)?.[1];
    if (!cleanNum) continue;

    const numeric = parseFloat(cleanNum);
    if (isNaN(numeric)) continue;

    const grade = gradeWithPlausibility(field, numeric);

    return {
      type: field.type,
      fieldType: field.type,
      value: numeric,
      valueRaw: cleanNum,
      unit: field.unit,
      confidence: 55, // value-first is less reliable
      pageNumber: pageNum,
      rawSnippet: leftWindow.trim() + ' ' + labelMatch[0],
      matchedText: leftWindow.trim() + ' ' + labelMatch[0],
      source,
      flagged: true, // Always flag value-first matches for review
      label: field.label,
      hindiLabel: field.hindiLabel,
      grade,
    };
  }

  return null;
}

/**
 * Get keywords for value-first matching per field type.
 */
function getValueFirstKeywords(type: HealthMetricType): string[] {
  const keywordMap: Partial<Record<HealthMetricType, string[]>> = {
    hba1c: ['HbA1c', 'Glycated Hemoglobin', 'Glycohemoglobin'],
    glucose: ['Fasting Glucose', 'FBS', 'Glucose'],
    vitamin_d: ['25-OH VITAMIN D', '25 OH VITAMIN D', 'Vitamin D'],
    vitamin_b12: ['Vitamin B12', 'B12', 'Cobalamin'],
    tsh: ['TSH', 'Thyroid Stimulating'],
    creatinine: ['Creatinine'],
    cholesterol: ['Cholesterol'],
    triglycerides: ['Triglycerides'],
    hdl: ['HDL Cholesterol', 'HDL'],
    ldl: ['LDL Cholesterol', 'LDL'],
  };
  return keywordMap[type] || [];
}
