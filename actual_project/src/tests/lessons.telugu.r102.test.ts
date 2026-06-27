/**
 * R102 Rule-5 Forbidden-Word Lint Test
 *
 * Scans every day 1..50 in LESSONS from data/lessons.ts for forbidden
 * patterns in English or Telugu form across all te:{} fields.
 *
 * Permissible only within historical critique context (past-tense markers
 * like ఇచ్చారు, చెప్పారు, ప్రచారం చేశారు, తప్పుగా, నిందించారు).
 */

import { describe, it, expect } from 'vitest';
import { LESSONS } from '../data/lessons';

// ─── Forbidden patterns (case-insensitive matching) ─────────────────────
const FORBIDDEN_PATTERNS: { pattern: RegExp; label: string }[] = [
  // Mediterranean diet
  { pattern: /మెడిటరేనియన్/i, label: 'మెడిటరేనియన్ ఆహారం (forbidden Mediterranean diet term)' },
  { pattern: /mediterranean|mediterranian/i, label: 'mediterranean/mediterranian (forbidden Mediterranean diet term)' },

  // PREDIMED
  { pattern: /ప్రెడిమెడ్/i, label: 'ప్రెడిమెడ్ (forbidden PREDIMED term)' },
  { pattern: /\bpredimed\b/i, label: 'predimed (forbidden PREDIMED term)' },

  // Omega-3 supplement benefit narrative (not omega-3 itself)
  { pattern: /omega-3 ప్రయోజనం|omega[\s-]3 Benefit/i, label: 'omega-3 benefit claim (forbidden supplement benefit narrative)' },
  { pattern: /"omega-3 ప్రయోజనం"|"omega-3 benefit"/i, label: 'omega-3 benefit quote (forbidden)' },

  // Anti-inflammatory diet as endorsed
  { pattern: /anti-inflammatory diet.*recommend|ప్రతి-వాపు ఆహారం.*సిఫార్సు/i, label: 'anti-inflammatory diet as recommendation (forbidden)' },
  { pattern: /anti-inflammatory diet.*endorse|ప్రతి-వాపు ఆహారం.*సమర్థించ/i, label: 'anti-inflammatory diet endorsement (forbidden)' },

  // Low-saturated-fat as positive directive
  { pattern: /saturated fat తగ్గించండి|saturated fat ను తగ్గించండి/i, label: 'saturated fat తగ్గించండి (forbidden reduction directive)' },

  // Limit ghee
  { pattern: /నెయ్యిని తగ్గించండి/i, label: 'నెయ్యిని తగ్గించండి (forbidden ghee reduction directive)' },

  // Low-fat diet as recommended plan
  { pattern: /తక్కువ కొవ్వు ఆహారం/i, label: 'తక్కువ కొవ్వు ఆహారం (forbidden low-fat diet recommendation)' },

  // Refined oils as heart healthy
  { pattern: /refined oils.*గుండెకు మంచివి|refined oils.*heart.?healthy/i, label: 'refined oils as heart-healthy (forbidden)' },

  // Keto / paleo / AIP / carnivore / Atkins as endorsed plans
  { pattern: /\bketo\b/i, label: 'keto (forbidden endorsed diet plan)' },
  { pattern: /\bpaleo\b/i, label: 'paleo (forbidden endorsed diet plan)' },
  { pattern: /\bAIP\b/i, label: 'AIP (forbidden endorsed diet plan)' },
  { pattern: /\bcarnivore\b/i, label: 'carnivore (forbidden endorsed diet plan)' },
  { pattern: /\batkins\b/i, label: 'atkins (forbidden endorsed diet plan)' },

  // Tofu / soy / edamame / sprouts as primary protein
  { pattern: /\btofu\b|\bటోఫు\b/i, label: 'tofu/టోఫు (forbidden primary protein source)' },
  { pattern: /\bsoy[a]?\b|\bసోయా\b/i, label: 'soy/సోయా (forbidden primary protein source)' },
  { pattern: /\bedamame\b|\bఎదామామే\b/i, label: 'edamame/ఎదామామే (forbidden primary protein source)' },
  { pattern: /\bమొలకలు\b/, label: 'మొలకలు (forbidden as primary protein source)' },
];

// ─── Historical critique marker words ───────────────────────────────────
// If a forbidden phrase appears in a sentence containing any of these markers,
// it is considered historical critique (allowed), not a current recommendation.
const HISTORICAL_MARKERS = [
  'ఇచ్చారు',
  'చెప్పారు',
  'ప్రచారం చేశారు',
  'తప్పుగా',
  'నిందించారు',
  'చేయబడింది',
  'అనుకున్నారు',
  'భావించారు',
  'తెలిపారు',
  'సూచించారు',
  'వాడారు',
  'ఉపయోగించారు',
  'చేశారు',
  'గా ఉండేది',
  'గా ఉండేవి',
  'గా భావించేవారు',
  'గా పరిగణించేవారు',
  'గా నమ్మేవారు',
  'గా విశ్వసించేవారు',
  'వారికి చెప్పారు',
  'ప్రచారం',
  'చెప్పడం జరిగింది',
  'నింద',
  'ఆరోపణ',
  'పాత',
  'గత',
  'చారిత్రక',
  'అప్పట్లో',
  'గతంలో',
  'మునుపు',
  'పూర్వం',
  'before',
  'past',
  'historical',
  'traditionally',
  'formerly',
  'previously',
  'was told',
  'were told',
  'was believed',
  'were believed',
  'was thought',
  'were thought',
  'was advised',
  'were advised',
  'was recommended',
  'were recommended',
  'was considered',
  'were considered',
  'was blamed',
  'were blamed',
  'was accused',
  'were accused',
  'was promoted',
  'were promoted',
  'was marketed',
  'were marketed',
];

// ─── Check if sentence is historic critique ──────────────────────────────
function isHistoricalContext(text: string, index: number, forbiddenPattern: RegExp): boolean {
  // Find the sentence containing the match
  const match = text.slice(index).match(forbiddenPattern);
  if (!match || match.index === undefined) return false;

  const matchStart = index + match.index;
  // Find sentence boundaries
  const sentenceStart = text.lastIndexOf('.', matchStart) >= 0
    ? Math.max(0, text.lastIndexOf('.', matchStart - 1) + 1)
    : 0;
  const sentenceEnd = text.indexOf('.', matchStart + match[0].length);
  const sentence = text.slice(sentenceStart, sentenceEnd >= 0 ? sentenceEnd + 1 : undefined);

  return HISTORICAL_MARKERS.some(marker => sentence.toLowerCase().includes(marker.toLowerCase()));
}

// ─── Test ────────────────────────────────────────────────────────────────
describe('R102 Rule-5 Forbidden-Word Lint Test', () => {
  for (let day = 1; day <= 50; day++) {
    const lesson = LESSONS.find(l => l.day === day);
    if (!lesson || !lesson.te) continue;

    const te = lesson.te;
    const fields: { name: string; text: string }[] = [
      { name: 'title', text: te.title },
      { name: 'commonBelief', text: te.commonBelief },
      { name: 'scientificReality', text: te.scientificReality },
      { name: 'rootCauseTruth', text: te.rootCauseTruth },
      ...te.practicalActions.map((a, i) => ({ name: `practicalActions[${i}]`, text: a })),
    ];

    for (const field of fields) {
      for (const forbidden of FORBIDDEN_PATTERNS) {
        const matches = field.text.matchAll(new RegExp(forbidden.pattern.source, 'gi'));
        for (const match of matches) {
          if (match.index === undefined) continue;
          // Check if this is historical critique context
          if (isHistoricalContext(field.text, match.index, forbidden.pattern)) {
            continue; // Allowed — historical critique
          }

          it(`Day ${day}.${field.name}: must not contain "${forbidden.label}" (matched: "${match[0]}")`, () => {
            expect(`Day ${day}.${field.name} contains forbidden pattern "${forbidden.label}" (matched: "${match[0]}")`).toBe('');
          });
        }
      }
    }
  }

  // Also report which days have been checked
  it('should have scanned all 50 days', () => {
    const teDays = LESSONS.filter(l => !!l.te).length;
    expect(teDays).toBeGreaterThanOrEqual(50);
  });
});
