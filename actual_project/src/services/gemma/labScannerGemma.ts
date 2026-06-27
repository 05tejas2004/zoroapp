import { isGemmaReady, infer } from './GemmaService';
import { LAB_SCANNER_SYSTEM_PROMPT } from './systemPrompts/labScannerPrompt';
import { getLabFieldMeta } from '../../data/labFieldsCatalog';
import type { ExtractedLabValue } from '../labParserTypes';
import type { HealthMetricType } from '../../types';

// Field keys the lab-scanner prompt is allowed to emit.
// Kept in sync with LAB_SCANNER_SYSTEM_PROMPT — both reference HealthMetricType.
const ALLOWED_FIELD_KEYS: ReadonlyArray<HealthMetricType> = [
  'hba1c',
  'glucose',
  'fasting_insulin',
  'homa_ir',
  'ldl',
  'hdl',
  'cholesterol',
  'triglycerides',
  'hemoglobin',
  'ferritin',
  'iron',
  'vitamin_d',
  'vitamin_b12',
  'homocysteine',
  'tsh',
  'free_t3',
  'free_t4',
  'anti_tpo',
  'anti_gad',
  'anti_ia2',
  'alt',
  'ast',
  'creatinine',
  'creatinine_serum',
  'egfr',
  'uricAcid',
  'sodium',
  'potassium',
  'magnesium',
  'zinc',
  'serum_zinc',
  'selenium',
  'amh',
  'bilirubin',
];

interface GemmaExtractedRaw {
  field: string;
  value: string;
  unit: string;
  source_substring: string;
  confidence: number;
}

interface GemmaExtractionOutput {
  values: GemmaExtractedRaw[];
}

/**
 * Run Gemma over OCR'd text to extract lab values that the regex parser
 * may have missed (complex Thyrocare/SRL/Lal-Path formats).
 *
 * Returns values in the same ExtractedLabValue shape the existing parser uses,
 * so they can be merged with regex output by the caller.
 *
 * SAFE FALLBACK:
 *   - If Gemma is not ready, returns [] silently — no exception.
 *   - If Gemma's output is malformed JSON, returns [] silently — no exception.
 *   - If a value fails span-grounding check, it is dropped (not included).
 *
 * This means the existing regex pipeline continues to work even if Gemma
 * is disabled, downloading, or erroring.
 */
export async function extractLabValuesWithGemma(
  rawText: string,
  pageNumber = 1,
): Promise<ExtractedLabValue[]> {
  if (!isGemmaReady()) return [];
  if (!rawText || rawText.trim().length < 20) return [];

  let result;
  try {
    result = await infer(rawText, {
      systemPrompt: LAB_SCANNER_SYSTEM_PROMPT,
      temperature: 0.1, // low for deterministic extraction
      maxTokens: 1024,
    });
  } catch (err) {
    console.warn('[Gemma lab scanner] inference failed:', err);
    return [];
  }

  const parsed = parseGemmaJSON(result.text);
  if (!parsed) return [];

  const extracted: ExtractedLabValue[] = [];
  for (const g of parsed.values) {
    const v = toExtractedLabValue(g, rawText, pageNumber);
    if (v) extracted.push(v);
  }
  return extracted;
}

/**
 * Parse the JSON object out of Gemma's response. Gemma is instructed to
 * output pure JSON, but real-world output may have stray prose or
 * markdown fences — strip them defensively.
 */
function parseGemmaJSON(text: string): GemmaExtractionOutput | null {
  const cleaned = text
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '')
    .trim();

  try {
    const parsed = JSON.parse(cleaned);
    if (parsed && Array.isArray(parsed.values)) {
      return parsed as GemmaExtractionOutput;
    }
  } catch {
    // Try to extract the first { ... } block from prose-wrapped output.
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        const parsed = JSON.parse(match[0]);
        if (parsed && Array.isArray(parsed.values)) {
          return parsed as GemmaExtractionOutput;
        }
      } catch {
        return null;
      }
    }
  }
  return null;
}

/**
 * Convert one Gemma-emitted value into the existing ExtractedLabValue shape,
 * applying span-grounding checks. Returns null if the value should be dropped.
 */
function toExtractedLabValue(
  g: GemmaExtractedRaw,
  rawText: string,
  pageNumber: number,
): ExtractedLabValue | null {
  // Span-grounding check 1: source_substring must actually appear in the OCR text.
  if (!g.source_substring) return null;
  const sourceProbe = g.source_substring.substring(0, Math.min(20, g.source_substring.length));
  if (!rawText.includes(sourceProbe)) return null;

  // Span-grounding check 2: the value must appear inside the source substring.
  if (!g.value || !g.source_substring.includes(g.value)) return null;

  // Field key must be one of the allowed HealthMetricType values.
  const type = ALLOWED_FIELD_KEYS.find((k) => k === g.field) as HealthMetricType | undefined;
  if (!type) return null;

  const meta = getLabFieldMeta(type);
  if (!meta) return null;

  const numericValue = parseFloat(g.value);
  if (!isFinite(numericValue)) return null;

  const confidence0to1 = Math.min(Math.max(g.confidence, 0), 1);
  const confidence0to100 = Math.round(confidence0to1 * 100);

  return {
    type,
    fieldType: type,
    value: numericValue,
    valueRaw: g.value,
    unit: g.unit || meta.unit || '',
    confidence: confidence0to100,
    pageNumber,
    rawSnippet: g.source_substring,
    matchedText: g.source_substring,
    source: 'ocr',
    flagged: confidence0to1 < 0.7,
    label: meta.label,
    hindiLabel: meta.hindiLabel,
  };
}
