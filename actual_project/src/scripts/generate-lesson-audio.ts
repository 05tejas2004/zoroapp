/**
 * Lesson Audio Generation Script
 *
 * Reads all lessons from data/lessons.ts and generates MP3 audio files
 * using a TTS API. Saves to public/lessons/audio/day-N.mp3.
 *
 * USAGE:
 *   # 1. Install tsx (one-time):
 *   npm install -D tsx
 *
 *   # 2. (Optional) Set API key for paid providers:
 *   #    Default is Microsoft Edge TTS — FREE, no API key, no signup.
 *   export OPENAI_API_KEY=sk-...           # OpenAI TTS-HD (Onyx voice)
 *   export ELEVENLABS_API_KEY=...          # ElevenLabs (premium)
 *   export GEMINI_API_KEY=...              # Gemini TTS
 *
 *   # 3. Run the script:
 *   npx tsx scripts/generate-lesson-audio.ts
 *
 *   # Optional: select provider explicitly (default: edge)
 *   TTS_PROVIDER=edge npx tsx scripts/generate-lesson-audio.ts       # Free, default
 *   TTS_PROVIDER=openai npx tsx scripts/generate-lesson-audio.ts
 *   TTS_PROVIDER=elevenlabs npx tsx scripts/generate-lesson-audio.ts
 *   TTS_PROVIDER=gemini npx tsx scripts/generate-lesson-audio.ts
 *
 *   # Optional: customise voice (provider-specific)
 *   TTS_VOICE=en-IN-NeerjaNeural npx tsx scripts/generate-lesson-audio.ts   # Edge
 *   TTS_VOICE=onyx npx tsx scripts/generate-lesson-audio.ts                  # OpenAI
 *
 *   # Optional: regenerate even if MP3 exists
 *   FORCE=1 npx tsx scripts/generate-lesson-audio.ts
 *
 *   # Optional: process only the first N lessons (useful for voice sampling)
 *   LIMIT=3 npx tsx scripts/generate-lesson-audio.ts
 *
 *   # Optional: process only specific days (RANGE syntax — comma-separated)
 *   RANGE=1-24 npx tsx scripts/generate-lesson-audio.ts             # Range
 *   RANGE=5,10,15 npx tsx scripts/generate-lesson-audio.ts          # List
 *   RANGE=1-10,25,40-42 npx tsx scripts/generate-lesson-audio.ts    # Mixed
 *
 *   # Optional: dry-run — preview what WOULD be generated, no TTS calls, no files written
 *   DRY=1 npx tsx scripts/generate-lesson-audio.ts
 *   DRY=1 RANGE=1-24 npx tsx scripts/generate-lesson-audio.ts       # Preview range
 *
 *   # Common workflow — regenerate Days 1-24 (e.g. after lesson text update):
 *   RANGE=1-24 FORCE=1 npx tsx scripts/generate-lesson-audio.ts
 *
 * BEHAVIOUR:
 *   - Idempotent: skips lessons whose MP3 already exists (unless FORCE=1)
 *   - Skips "pending" lessons (themeTag contains 'pending')
 *   - Saves files as public/lessons/audio/day-N.mp3
 *   - Rate-limits 500ms between API calls
 *   - One-time cost estimate at end of run
 *   - In DRY=1 mode: prints what would be generated, never calls TTS or writes files
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { LESSONS, type DailyLesson } from '../data/lessons';

// ─── Configuration ────────────────────────────────────────────────────────
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const OUTPUT_DIR = path.join(__dirname, '..', 'public', 'lessons', 'audio');

// Safety cap on RANGE Set size — guards against accidental RANGE=1-999999 typos
// that would otherwise allocate a huge Set. Real corpus is 50 lessons; 1000 is a
// generous ceiling that catches obvious mistakes without surprising real use.
// Must be declared BEFORE parseRange() is called at module init (line ~70).
const MAX_RANGE_DAYS = 1000;

type Provider = 'edge' | 'openai' | 'elevenlabs' | 'gemini';
// Default: Microsoft Edge TTS (free · neural quality · no API key needed)
// Switch to OpenAI/ElevenLabs/Gemini only if explicitly set or API key present.
const PROVIDER: Provider = (process.env.TTS_PROVIDER as Provider) ||
  (process.env.OPENAI_API_KEY ? 'openai' :
   process.env.ELEVENLABS_API_KEY ? 'elevenlabs' :
   process.env.GEMINI_API_KEY ? 'gemini' : 'edge');

const FORCE = process.env.FORCE === '1' || process.env.FORCE === 'true';
// Optional: LIMIT=N to generate only first N lessons (useful for voice sampling)
const LIMIT = process.env.LIMIT ? parseInt(process.env.LIMIT, 10) : Infinity;
// Optional: DRY=1 — dry run mode (print what would be generated, don't call TTS or write files)
const DRY = process.env.DRY === '1' || process.env.DRY === 'true';
// Optional: RANGE=N-M or RANGE=day,day,... — filter to specific day(s) or range(s)
const RANGE = parseRange(process.env.RANGE);

// Provider-specific defaults (override with TTS_VOICE env var)
// Edge TTS (default · free · no API key) — uses Microsoft Edge's free Azure Neural voices
type Lang = 'en' | 'te' | 'hi' | 'kn';
const RAW_LANG = process.env.TTS_LANG;
const LANG: Lang = (RAW_LANG === 'te' || RAW_LANG === 'hi' || RAW_LANG === 'kn') ? RAW_LANG : 'en';
const EDGE_VOICE = process.env.TTS_VOICE || (
  LANG === 'te' ? 'te-IN-ShrutiNeural' :
  LANG === 'hi' ? 'hi-IN-SwaraNeural' :  // hi: Swara (Hindi female, Indian neural)
  LANG === 'kn' ? 'kn-IN-SapnaNeural' :  // kn: Sapna (Kannada female, Indian neural)
  'en-IN-NeerjaNeural'
); // te: Shruti · hi: Swara · kn: Sapna · en: Neerja (Indian neural)
// Alternatives: en-IN-NeerjaExpressiveNeural (more expressive) · en-US-AriaNeural ·
//               en-US-JennyNeural · en-GB-SoniaNeural · hi-IN-SwaraNeural · te-IN-MohanNeural
const OPENAI_VOICE = process.env.TTS_VOICE || 'onyx'; // alloy | echo | fable | onyx | nova | shimmer
const OPENAI_MODEL = process.env.OPENAI_MODEL || 'tts-1-hd'; // tts-1 | tts-1-hd
const ELEVENLABS_VOICE_ID = process.env.TTS_VOICE || 'EXAVITQu4vr4xnSDxMaL'; // Sarah (warm, professional)
const ELEVENLABS_MODEL = process.env.ELEVENLABS_MODEL || 'eleven_turbo_v2_5';
const GEMINI_VOICE = process.env.TTS_VOICE || 'Aoede'; // Calm, professional Gemini voice

// ─── Telugu number-to-words preprocessor (Sir's directive 2026-05-31) ────
// Edge TTS Telugu voice reads bare digits literally ("1967" as "1-9-6-7").
// Natural Indian/Telugu reading is "పందొమ్మిది వందల అరవై ఏడు" (nineteen sixty seven).
// This preprocessor converts numerals to natural Telugu number words before TTS.
const TE_DIGIT = ['సున్నా', 'ఒకటి', 'రెండు', 'మూడు', 'నాలుగు', 'ఐదు', 'ఆరు', 'ఏడు', 'ఎనిమిది', 'తొమ్మిది'];
const TE_TEEN = ['పది', 'పదకొండు', 'పన్నెండు', 'పదమూడు', 'పద్నాలుగు', 'పదిహేను', 'పదహారు', 'పదిహేడు', 'పద్దెనిమిది', 'పందొమ్మిది'];
const TE_TENS = ['', '', 'ఇరవై', 'ముప్పై', 'నలభై', 'యాభై', 'అరవై', 'డెబ్బై', 'ఎనభై', 'తొంభై'];

function teN0to99(n: number): string {
  if (n < 10) return TE_DIGIT[n];
  if (n < 20) return TE_TEEN[n - 10];
  const t = Math.floor(n / 10);
  const u = n % 10;
  return TE_TENS[t] + (u ? ' ' + TE_DIGIT[u] : '');
}

function teN0to999(n: number): string {
  if (n < 100) return teN0to99(n);
  const h = Math.floor(n / 100);
  const r = n % 100;
  const hWord = h === 1 ? 'వంద' : TE_DIGIT[h] + ' వందల' + (r === 0 ? 'ు' : '');
  if (r === 0) return h === 1 ? 'వంద' : TE_DIGIT[h] + ' వందలు';
  return hWord + ' ' + teN0to99(r);
}

function teN0to99999(n: number): string {
  if (n < 1000) return teN0to999(n);
  const th = Math.floor(n / 1000);
  const r = n % 1000;
  if (r === 0) return th === 1 ? 'వెయ్యి' : teN0to99(th) + ' వేలు';
  const thWord = th === 1 ? 'వెయ్యి' : teN0to99(th) + ' వేల';
  return thWord + ' ' + teN0to999(r);
}

function teNumberWord(n: number): string {
  if (isNaN(n) || n < 0) return String(n);
  if (n < 100000) return teN0to99999(n);
  if (n < 10000000) {
    // lakh
    const lakhs = Math.floor(n / 100000);
    const r = n % 100000;
    if (r === 0) return lakhs === 1 ? 'ఒక లక్ష' : teN0to99(lakhs) + ' లక్షలు';
    const lakhWord = lakhs === 1 ? 'ఒక లక్ష' : teN0to99(lakhs) + ' లక్షల';
    return lakhWord + ' ' + teN0to99999(r);
  }
  // crore
  const crores = Math.floor(n / 10000000);
  const r = n % 10000000;
  if (r === 0) return crores === 1 ? 'ఒక కోటి' : teN0to99(crores) + ' కోట్లు';
  const croreWord = crores === 1 ? 'ఒక కోటి' : teN0to99(crores) + ' కోట్ల';
  // Recursively handle remainder up to 99,99,999
  let rWord: string;
  if (r < 100000) rWord = teN0to99999(r);
  else {
    const lakhs = Math.floor(r / 100000);
    const r2 = r % 100000;
    rWord = (lakhs === 1 ? 'ఒక లక్ష' : teN0to99(lakhs) + ' లక్షల') +
            (r2 === 0 ? '' : ' ' + teN0to99999(r2));
  }
  return croreWord + ' ' + rWord;
}

function teYearWord(year: number): string {
  // Indian/English convention: 1967 → "nineteen sixty-seven", 2016 → "two thousand sixteen"
  if (year >= 2000 && year < 3000) {
    const r = year - 2000;
    if (r === 0) return 'రెండు వేలు';
    return 'రెండు వేల ' + teN0to999(r);
  }
  if (year >= 1100 && year < 2000) {
    const century = Math.floor(year / 100);
    const r = year % 100;
    return teN0to99(century) + ' వందల' + (r ? ' ' + teN0to99(r) : '');
  }
  return teNumberWord(year);
}

function teDecimalWord(intPart: string, fracPart: string): string {
  const intWord = teNumberWord(parseInt(intPart, 10));
  // Read fractional part digit-by-digit (natural for decimals)
  const fracWord = fracPart.split('').map(d => TE_DIGIT[parseInt(d, 10)]).join(' ');
  return intWord + ' పాయింట్ ' + fracWord;
}

function preprocessTeluguNumbers(text: string): string {
  // 1. Percentages with decimals: "18.6%" → "పద్దెనిమిది పాయింట్ ఆరు శాతం"
  text = text.replace(/(\d+)\.(\d+)\s*%/g, (_m, a, b) => teDecimalWord(a, b) + ' శాతం');
  // 2. Percentages integer: "137%" → "నూట ముప్పై ఏడు శాతం"
  text = text.replace(/(\d+)\s*%/g, (_m, n) => teNumberWord(parseInt(n, 10)) + ' శాతం');
  // 3. Indian-comma format with optional decimal: "6,00,000" / "3,47,747" / "1,98,52,000"
  text = text.replace(/(\d{1,2}(?:,\d{2,3})+(?:\.\d+)?)/g, (m) => {
    const cleaned = m.replace(/,/g, '');
    if (cleaned.includes('.')) {
      const [i, f] = cleaned.split('.');
      return teDecimalWord(i, f);
    }
    return teNumberWord(parseInt(cleaned, 10));
  });
  // 4. Ranges: "10-15", "5-23" → "పది నుండి పదిహేను"
  text = text.replace(/\b(\d+)\s*[–-]\s*(\d+)\b/g, (_m, a, b) =>
    teNumberWord(parseInt(a, 10)) + ' నుండి ' + teNumberWord(parseInt(b, 10))
  );
  // 5. Years (4-digit standalone 1100-2099, NOT preceded by digit/dot/comma/letter/hyphen-letter)
  text = text.replace(/(?<![\d.,a-zA-Z-])(1[1-9]\d{2}|20\d{2})(?![\d.,a-zA-Z])/g, (_m, y) => teYearWord(parseInt(y, 10)));
  // 6. Decimal numbers: "18.6" → "పద్దెనిమిది పాయింట్ ఆరు"
  // Skip if attached to letters/hyphen-letters (e.g. "v1.2", but we don't have those here).
  text = text.replace(/(?<![a-zA-Z0-9-])(\d+)\.(\d+)(?![a-zA-Z0-9])/g, (_m, i, f) => teDecimalWord(i, f));
  // 7. Plain integers — CRITICAL: skip digits that are part of identifiers like
  // omega-3, B12, K2, CoQ10, Type-2, Vitamin-D3, T4, T3. Lookbehind blocks ASCII letter
  // and (letter)-, lookahead blocks ASCII letter directly after.
  text = text.replace(/(?<![a-zA-Z0-9-])(\d+)(?![a-zA-Z0-9])/g, (_m, n) => teNumberWord(parseInt(n, 10)));
  // 8. "+" suffix after numbers (already converted to words): "ఆరు లక్షలు+" → "ఆరు లక్షల పైగా"
  text = text.replace(/(లక్షలు|లక్షల|వేలు|వేల|వంద|వందలు|వందల|కోట్లు|కోట్ల|ఏడు|ఆరు|మూడు|రెండు|ఒకటి|నాలుగు|ఐదు|ఎనిమిది|తొమ్మిది|పది|శాతం)\+/g, '$1 పైగా');
  return text;
}

// ─── Hindi number-to-words preprocessor (Sir's directive 2026-05-31) ────
// Hindi 0-99 are IRREGULAR (each has its own word) — needs a lookup table.
// Same lookbehind/lookahead guards as Telugu to preserve omega-3, B12, K2 etc.
const HI_0_99: string[] = [
  'शून्य', 'एक', 'दो', 'तीन', 'चार', 'पाँच', 'छह', 'सात', 'आठ', 'नौ',
  'दस', 'ग्यारह', 'बारह', 'तेरह', 'चौदह', 'पंद्रह', 'सोलह', 'सत्रह', 'अठारह', 'उन्नीस',
  'बीस', 'इक्कीस', 'बाईस', 'तेईस', 'चौबीस', 'पच्चीस', 'छब्बीस', 'सत्ताईस', 'अट्ठाईस', 'उनतीस',
  'तीस', 'इकतीस', 'बत्तीस', 'तैंतीस', 'चौंतीस', 'पैंतीस', 'छत्तीस', 'सैंतीस', 'अड़तीस', 'उनतालीस',
  'चालीस', 'इकतालीस', 'बयालीस', 'तैंतालीस', 'चौवालीस', 'पैंतालीस', 'छियालीस', 'सैंतालीस', 'अड़तालीस', 'उनचास',
  'पचास', 'इक्यावन', 'बावन', 'तिरपन', 'चौवन', 'पचपन', 'छप्पन', 'सत्तावन', 'अट्ठावन', 'उनसठ',
  'साठ', 'इकसठ', 'बासठ', 'तिरसठ', 'चौंसठ', 'पैंसठ', 'छियासठ', 'सरसठ', 'अड़सठ', 'उनहत्तर',
  'सत्तर', 'इकहत्तर', 'बहत्तर', 'तिहत्तर', 'चौहत्तर', 'पचहत्तर', 'छिहत्तर', 'सतहत्तर', 'अठहत्तर', 'उन्यासी',
  'अस्सी', 'इक्यासी', 'बयासी', 'तिरासी', 'चौरासी', 'पचासी', 'छियासी', 'सत्तासी', 'अट्ठासी', 'नवासी',
  'नब्बे', 'इक्यानवे', 'बानवे', 'तिरानवे', 'चौरानवे', 'पचानवे', 'छियानवे', 'सत्तानवे', 'अट्ठानवे', 'निन्यानवे',
];

function hiN0to99(n: number): string {
  return HI_0_99[n] || String(n);
}

function hiN0to999(n: number): string {
  if (n < 100) return hiN0to99(n);
  const h = Math.floor(n / 100);
  const r = n % 100;
  const hWord = h === 1 ? 'सौ' : hiN0to99(h) + ' सौ';
  if (r === 0) return hWord;
  return hWord + ' ' + hiN0to99(r);
}

function hiN0to99999(n: number): string {
  if (n < 1000) return hiN0to999(n);
  const th = Math.floor(n / 1000);
  const r = n % 1000;
  if (r === 0) return th === 1 ? 'एक हज़ार' : hiN0to99(th) + ' हज़ार';
  const thWord = th === 1 ? 'एक हज़ार' : hiN0to99(th) + ' हज़ार';
  return thWord + ' ' + hiN0to999(r);
}

function hiNumberWord(n: number): string {
  if (isNaN(n) || n < 0) return String(n);
  if (n < 100000) return hiN0to99999(n);
  if (n < 10000000) {
    const lakhs = Math.floor(n / 100000);
    const r = n % 100000;
    const lakhWord = lakhs === 1 ? 'एक लाख' : hiN0to99(lakhs) + ' लाख';
    if (r === 0) return lakhWord;
    return lakhWord + ' ' + hiN0to99999(r);
  }
  // crore
  const crores = Math.floor(n / 10000000);
  const r = n % 10000000;
  const croreWord = crores === 1 ? 'एक करोड़' : hiN0to99(crores) + ' करोड़';
  if (r === 0) return croreWord;
  let rWord: string;
  if (r < 100000) rWord = hiN0to99999(r);
  else {
    const lakhs = Math.floor(r / 100000);
    const r2 = r % 100000;
    rWord = (lakhs === 1 ? 'एक लाख' : hiN0to99(lakhs) + ' लाख') +
            (r2 === 0 ? '' : ' ' + hiN0to99999(r2));
  }
  return croreWord + ' ' + rWord;
}

function hiYearWord(year: number): string {
  // 1967 → "उन्नीस सौ सरसठ" (nineteen + hundred + sixty-seven)
  // 2016 → "दो हज़ार सोलह" (two thousand + sixteen)
  if (year >= 2000 && year < 3000) {
    const r = year - 2000;
    if (r === 0) return 'दो हज़ार';
    return 'दो हज़ार ' + hiN0to999(r);
  }
  if (year >= 1100 && year < 2000) {
    const century = Math.floor(year / 100); // 19 for 1967
    const r = year % 100; // 67
    return hiN0to99(century) + ' सौ' + (r ? ' ' + hiN0to99(r) : '');
  }
  return hiNumberWord(year);
}

function hiDecimalWord(intPart: string, fracPart: string): string {
  const intWord = hiNumberWord(parseInt(intPart, 10));
  // Hindi decimal: "X point Y digit-by-digit" → "अठारह दशमलव छह"
  const fracWord = fracPart.split('').map(d => HI_0_99[parseInt(d, 10)]).join(' ');
  return intWord + ' दशमलव ' + fracWord;
}

function preprocessHindiNumbers(text: string): string {
  text = text.replace(/(\d+)\.(\d+)\s*%/g, (_m, a, b) => hiDecimalWord(a, b) + ' प्रतिशत');
  text = text.replace(/(\d+)\s*%/g, (_m, n) => hiNumberWord(parseInt(n, 10)) + ' प्रतिशत');
  text = text.replace(/(\d{1,2}(?:,\d{2,3})+(?:\.\d+)?)/g, (m) => {
    const cleaned = m.replace(/,/g, '');
    if (cleaned.includes('.')) {
      const [i, f] = cleaned.split('.');
      return hiDecimalWord(i, f);
    }
    return hiNumberWord(parseInt(cleaned, 10));
  });
  text = text.replace(/\b(\d+)\s*[–-]\s*(\d+)\b/g, (_m, a, b) =>
    hiNumberWord(parseInt(a, 10)) + ' से ' + hiNumberWord(parseInt(b, 10))
  );
  text = text.replace(/(?<![\d.,a-zA-Z-])(1[1-9]\d{2}|20\d{2})(?![\d.,a-zA-Z])/g, (_m, y) => hiYearWord(parseInt(y, 10)));
  text = text.replace(/(?<![a-zA-Z0-9-])(\d+)\.(\d+)(?![a-zA-Z0-9])/g, (_m, i, f) => hiDecimalWord(i, f));
  text = text.replace(/(?<![a-zA-Z0-9-])(\d+)(?![a-zA-Z0-9])/g, (_m, n) => hiNumberWord(parseInt(n, 10)));
  // "+" suffix after Hindi number words → "से अधिक" (more than)
  text = text.replace(/(लाख|हज़ार|सौ|करोड़|प्रतिशत|एक|दो|तीन|चार|पाँच|छह|सात|आठ|नौ|दस)\+/g, '$1 से अधिक');
  return text;
}

// ─── Kannada number-to-words preprocessor (R104 · Sir's directive) ──────────
// Kannada is REGULAR like Telugu (tens-place + ones-place) — mirrors te approach.
const KN_ONES = ['ಸೊನ್ನೆ', 'ಒಂದು', 'ಎರಡು', 'ಮೂರು', 'ನಾಲ್ಕು', 'ಐದು', 'ಆರು', 'ಏಳು', 'ಎಂಟು', 'ಒಂಬತ್ತು'];
const KN_TEENS = ['ಹತ್ತು', 'ಹನ್ನೊಂದು', 'ಹನ್ನೆರಡು', 'ಹದಿಮೂರು', 'ಹದಿನಾಲ್ಕು', 'ಹದಿನೈದು', 'ಹದಿನಾರು', 'ಹದಿನೇಳು', 'ಹದಿನೆಂಟು', 'ಹತ್ತೊಂಬತ್ತು'];
const KN_TENS = ['', '', 'ಇಪ್ಪತ್ತು', 'ಮೂವತ್ತು', 'ನಲವತ್ತು', 'ಐವತ್ತು', 'ಅರವತ್ತು', 'ಎಪ್ಪತ್ತು', 'ಎಂಬತ್ತು', 'ತೊಂಬತ್ತು'];

function knN0to99(n: number): string {
  if (n < 10) return KN_ONES[n];
  if (n < 20) return KN_TEENS[n - 10];
  const t = Math.floor(n / 10), u = n % 10;
  return KN_TENS[t] + (u ? ' ' + KN_ONES[u] : '');
}
function knN0to999(n: number): string {
  if (n < 100) return knN0to99(n);
  const h = Math.floor(n / 100), r = n % 100;
  if (r === 0) return knN0to99(h) + ' ನೂರು';
  return knN0to99(h) + ' ನೂರ ' + knN0to99(r);
}
function knNumberWord(n: number): string {
  if (isNaN(n) || n < 0) return String(n);
  if (n < 1000) return knN0to999(n);
  if (n < 100000) {
    const th = Math.floor(n / 1000), r = n % 1000;
    if (r === 0) return knN0to99(th) + ' ಸಾವಿರ';
    return knN0to99(th) + ' ಸಾವಿರದ ' + knN0to999(r);
  }
  if (n < 10000000) {
    const l = Math.floor(n / 100000), r = n % 100000;
    if (r === 0) return knN0to99(l) + ' ಲಕ್ಷ';
    return knN0to99(l) + ' ಲಕ್ಷದ ' + knNumberWord(r);
  }
  const c = Math.floor(n / 10000000), r = n % 10000000;
  if (r === 0) return knN0to99(c) + ' ಕೋಟಿ';
  return knN0to99(c) + ' ಕೋಟಿ ' + knNumberWord(r);
}
function knYearWord(year: number): string {
  if (year >= 2000 && year < 3000) {
    const r = year - 2000;
    return r === 0 ? 'ಎರಡು ಸಾವಿರ' : 'ಎರಡು ಸಾವಿರದ ' + knN0to999(r);
  }
  if (year >= 1100 && year < 2000) {
    const century = Math.floor(year / 100), r = year % 100;
    return knN0to99(century) + ' ನೂರ' + (r ? ' ' + knN0to99(r) : 'ು');
  }
  return knNumberWord(year);
}
function knDecimalWord(intPart: string, fracPart: string): string {
  return knNumberWord(parseInt(intPart, 10)) + ' ದಶಾಂಶ ' +
    fracPart.split('').map(d => KN_ONES[parseInt(d, 10)]).join(' ');
}
function preprocessKannadaNumbers(text: string): string {
  text = text.replace(/(\d+)\.(\d+)\s*%/g, (_m, a, b) => knDecimalWord(a, b) + ' ಶೇಕಡಾ');
  text = text.replace(/(\d+)\s*%/g, (_m, n) => knNumberWord(parseInt(n, 10)) + ' ಶೇಕಡಾ');
  text = text.replace(/(\d{1,2}(?:,\d{2,3})+(?:\.\d+)?)/g, (m) => {
    const cleaned = m.replace(/,/g, '');
    if (cleaned.includes('.')) { const [i, f] = cleaned.split('.'); return knDecimalWord(i, f); }
    return knNumberWord(parseInt(cleaned, 10));
  });
  text = text.replace(/\b(\d+)\s*[–-]\s*(\d+)\b/g, (_m, a, b) => knNumberWord(parseInt(a, 10)) + ' ರಿಂದ ' + knNumberWord(parseInt(b, 10)));
  text = text.replace(/(?<![\d.,a-zA-Z-])(1[1-9]\d{2}|20\d{2})(?![\d.,a-zA-Z])/g, (_m, y) => knYearWord(parseInt(y, 10)));
  text = text.replace(/(?<![a-zA-Z0-9-])(\d+)\.(\d+)(?![a-zA-Z0-9])/g, (_m, i, f) => knDecimalWord(i, f));
  text = text.replace(/(?<![a-zA-Z0-9-])(\d+)(?![a-zA-Z0-9])/g, (_m, n) => knNumberWord(parseInt(n, 10)));
  return text;
}

// ─── Speech text builder (matches LessonModal.tsx logic) ──────────────────
function lessonToSpeech(lesson: DailyLesson, lang: Lang = 'en'): string {
  const useTe = lang === 'te' && !!lesson.te;
  const useHi = lang === 'hi' && !!lesson.hi;
  const useKn = lang === 'kn' && !!lesson.kn;
  const src = useTe ? lesson.te! : useHi ? lesson.hi! : useKn ? lesson.kn! : lesson;
  const c = useTe
    ? {
        belief: 'చాలామంది నమ్ముతున్న మాట.',
        reality: 'పరిశోధన నిజంగా చూపిస్తున్న విషయం.',
        root: 'అసలు మూల కారణం ఇది.',
        actions: 'రోజువారీ ఆరోగ్యానికి ఉపయోగపడే చర్యలు.',
      }
    : useHi
    ? {
        belief: 'बहुत से लोग ऐसा मानते हैं।',
        reality: 'अनुसंधान सच में क्या दिखा रहा है।',
        root: 'असली मूल कारण यह है।',
        actions: 'आज से आप जो कदम उठा सकते हैं।',
      }
    : useKn
    ? {
        belief: 'ಬಹಳಷ್ಟು ಜನರು ನಂಬುವ ಮಾತು.',
        reality: 'ಸಂಶೋಧನೆ ನಿಜವಾಗಿ ತೋರಿಸುತ್ತಿರುವುದು.',
        root: 'ಅಸಲಿ ಮೂಲ ಕಾರಣ ಇದು.',
        actions: 'ಇಂದಿನಿಂದ ನೀವು ಆಚರಿಸಬಹುದಾದ ಹೆಜ್ಜೆಗಳು.',
      }
    : {
        belief: 'The common belief.',
        reality: 'What research actually shows.',
        root: 'Understanding the research context.',
        actions: 'Actions you can consider today.',
      };
  const lines = [
    `${src.title}.`,
    `${c.belief} ${src.commonBelief}`,
    `${c.reality} ${src.scientificReality}`,
    `${c.root} ${src.rootCauseTruth}`,
    `${c.actions}`,
    ...src.practicalActions.map((a, i) => `${i + 1}. ${a}`),
  ];
  let text = lines.join(' ');
  // Per-language number preprocessor (Sir's directive 2026-05-31)
  if (lang === 'te') text = preprocessTeluguNumbers(text);
  else if (lang === 'hi') text = preprocessHindiNumbers(text);
  else if (lang === 'kn') text = preprocessKannadaNumbers(text);
  return text;
}

// ─── Microsoft Edge TTS (FREE · no API key · Neural quality) ──────────────
// Uses Microsoft Edge browser's free TTS endpoint (Azure Neural voices).
// 100% free, no signup, no API key. Same Neural voices as Azure Speech Services.
//
// Implementation note: msedge-tts uses a WebSocket connection. We collect all
// data chunks, wait for 'end' (NOT 'close' — that fires too early on fast paths),
// then verify the buffer is non-empty before writing. Fresh MsEdgeTTS instance
// per call avoids state leakage between requests.
//
// CRITICAL: msedge-tts wraps text in SSML. XML special chars (&, <, >, ", ')
// must be escaped or the SSML becomes invalid and Edge drops the WebSocket.
function sanitizeForSsml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
    // Normalize unicode dashes & quotes that some TTS engines mishandle
    .replace(/[—–]/g, ', ')         // em-dash, en-dash → comma (natural pause)
    .replace(/["""]/g, '"')          // smart quotes → normal
    .replace(/[''']/g, "'");        // smart apostrophes → normal
}

async function generateEdge(text: string, outputPath: string): Promise<number> {
  // Dynamic import — only loads msedge-tts when actually used
  const { MsEdgeTTS, OUTPUT_FORMAT } = await import('msedge-tts');

  const safeText = sanitizeForSsml(text);
  const maxRetries = 3;
  let lastError: any = null;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const tts = new MsEdgeTTS();
      await tts.setMetadata(EDGE_VOICE, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
      const { audioStream } = tts.toStream(safeText);
      const chunks: Buffer[] = [];

      await new Promise<void>((resolve, reject) => {
        let endFired = false;
        const onEnd = () => {
          if (endFired) return;
          endFired = true;
          resolve();
        };
        audioStream.on('data', (chunk: Buffer) => chunks.push(chunk));
        audioStream.on('end', onEnd);
        audioStream.on('close', onEnd); // fallback if 'end' doesn't fire
        audioStream.on('error', (err: any) => reject(err));
        // Hard timeout: 60s max per lesson
        setTimeout(() => {
          if (!endFired) {
            endFired = true;
            reject(new Error('Edge TTS timeout after 60s'));
          }
        }, 60000);
      });

      const buf = Buffer.concat(chunks);
      if (buf.length < 1024) {
        throw new Error(`Empty/tiny audio (${buf.length} bytes) — likely WebSocket dropped`);
      }
      fs.writeFileSync(outputPath, buf);
      return text.length;
    } catch (err: any) {
      lastError = err;
      if (attempt < maxRetries) {
        console.log(`   ⚠️  Attempt ${attempt}/${maxRetries} failed (${err.message}). Retrying in 2s...`);
        await new Promise(r => setTimeout(r, 2000));
      }
    }
  }
  throw lastError || new Error('Edge TTS failed after all retries');
}

// ─── OpenAI TTS ───────────────────────────────────────────────────────────
async function generateOpenAI(text: string, outputPath: string): Promise<number> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error('OPENAI_API_KEY not set');
  const response = await fetch('https://api.openai.com/v1/audio/speech', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: OPENAI_MODEL,
      voice: OPENAI_VOICE,
      input: text,
      response_format: 'mp3',
    }),
  });
  if (!response.ok) {
    throw new Error(`OpenAI API ${response.status}: ${await response.text()}`);
  }
  const buffer = Buffer.from(await response.arrayBuffer());
  fs.writeFileSync(outputPath, buffer);
  return text.length;
}

// ─── ElevenLabs TTS ───────────────────────────────────────────────────────
async function generateElevenLabs(text: string, outputPath: string): Promise<number> {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey) throw new Error('ELEVENLABS_API_KEY not set');
  const response = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${ELEVENLABS_VOICE_ID}`,
    {
      method: 'POST',
      headers: {
        'xi-api-key': apiKey,
        'Content-Type': 'application/json',
        'Accept': 'audio/mpeg',
      },
      body: JSON.stringify({
        text,
        model_id: ELEVENLABS_MODEL,
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.75,
          style: 0.0,
          use_speaker_boost: true,
        },
      }),
    }
  );
  if (!response.ok) {
    throw new Error(`ElevenLabs API ${response.status}: ${await response.text()}`);
  }
  const buffer = Buffer.from(await response.arrayBuffer());
  fs.writeFileSync(outputPath, buffer);
  return text.length;
}

// ─── Gemini TTS ───────────────────────────────────────────────────────────
async function generateGemini(text: string, outputPath: string): Promise<number> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('GEMINI_API_KEY not set');
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text }] }],
        generationConfig: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: GEMINI_VOICE } },
          },
        },
      }),
    }
  );
  if (!response.ok) {
    throw new Error(`Gemini API ${response.status}: ${await response.text()}`);
  }
  const json = await response.json();
  const audioBase64 = json?.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!audioBase64) throw new Error('Gemini response missing audio data');
  // Gemini returns PCM audio at 24kHz — wrap as WAV for MP3 conversion later
  // For now, save as raw PCM; user can convert via ffmpeg if needed
  const pcmBuffer = Buffer.from(audioBase64, 'base64');
  const wavBuffer = pcmToWav(pcmBuffer, 24000, 1, 16);
  // Save as .wav since browser can play wav natively (or convert to mp3 with ffmpeg)
  const wavPath = outputPath.replace(/\.mp3$/, '.wav');
  fs.writeFileSync(wavPath, wavBuffer);
  console.warn(`⚠️  Gemini saves WAV (not MP3) — converted ${wavPath}. Use ffmpeg to convert: ffmpeg -i ${wavPath} ${outputPath}`);
  return text.length;
}

// ─── WAV header builder (for Gemini PCM output) ───────────────────────────
function pcmToWav(pcm: Buffer, sampleRate: number, numChannels: number, bitsPerSample: number): Buffer {
  const byteRate = sampleRate * numChannels * bitsPerSample / 8;
  const blockAlign = numChannels * bitsPerSample / 8;
  const dataSize = pcm.length;
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + dataSize, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36);
  header.writeUInt32LE(dataSize, 40);
  return Buffer.concat([header, pcm]);
}

// ─── Cost estimator ───────────────────────────────────────────────────────
function estimateCost(totalChars: number, provider: Provider): string {
  if (provider === 'edge') {
    return `$0.00 (Microsoft Edge TTS is free · no API key)`;
  }
  if (provider === 'openai') {
    const rate = OPENAI_MODEL === 'tts-1-hd' ? 0.030 : 0.015; // $/1K chars
    return `~$${((totalChars / 1000) * rate).toFixed(3)}`;
  }
  if (provider === 'elevenlabs') {
    // Starter plan: $5/30K chars = $0.000167/char
    return `${totalChars.toLocaleString()} chars (~$${((totalChars / 30000) * 5).toFixed(2)} on Starter plan; free tier ≤10K)`;
  }
  if (provider === 'gemini') {
    return `${totalChars.toLocaleString()} chars (varies by tier — see Google AI Studio pricing)`;
  }
  return 'unknown';
}

// ─── RANGE parser ─────────────────────────────────────────────────────────
// MAX_RANGE_DAYS is declared near the top of the file (Configuration section)
// because parseRange() runs at module init, before this point in source order.

function parseRange(rangeStr: string | undefined): Set<number> | null {
  if (!rangeStr) return null;
  const days = new Set<number>();
  const parts = rangeStr.split(',');
  for (const part of parts) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    if (trimmed.includes('-')) {
      const [left, right] = trimmed.split('-').map(s => s.trim());
      const start = parseInt(left, 10);
      const end = parseInt(right, 10);
      if (isNaN(start) || isNaN(end) || start > end) {
        console.error(`❌ Invalid RANGE: "${trimmed}" — malformed range (must be N-M where N ≤ M)`);
        process.exit(1);
      }
      if (start < 1) {
        console.error(`❌ Invalid RANGE: "${trimmed}" — days must be ≥ 1`);
        process.exit(1);
      }
      if (end - start + 1 > MAX_RANGE_DAYS) {
        console.error(`❌ Invalid RANGE: "${trimmed}" — range too large (max ${MAX_RANGE_DAYS} days). Real lesson corpus is only 50.`);
        process.exit(1);
      }
      for (let i = start; i <= end; i++) {
        days.add(i);
      }
    } else {
      const day = parseInt(trimmed, 10);
      if (isNaN(day)) {
        console.error(`❌ Invalid RANGE: "${trimmed}" — not a valid number`);
        process.exit(1);
      }
      if (day < 1) {
        console.error(`❌ Invalid RANGE: "${trimmed}" — days must be ≥ 1`);
        process.exit(1);
      }
      days.add(day);
    }
  }
  if (days.size > MAX_RANGE_DAYS) {
    console.error(`❌ Invalid RANGE: total ${days.size} days exceeds max ${MAX_RANGE_DAYS}. Real lesson corpus is only 50.`);
    process.exit(1);
  }
  return days;
}

// ─── Main orchestrator ────────────────────────────────────────────────────
async function main() {
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log(`🎙️  Lesson Audio Generator`);
  console.log(`📦 Provider: ${PROVIDER.toUpperCase()}`);
  if (PROVIDER === 'edge') console.log(`   Voice: ${EDGE_VOICE} (free · neural · no API key)`);
  console.log(`   Lang: ${LANG}`);
  if (PROVIDER === 'openai') console.log(`   Model: ${OPENAI_MODEL} · Voice: ${OPENAI_VOICE}`);
  if (PROVIDER === 'elevenlabs') console.log(`   Model: ${ELEVENLABS_MODEL} · Voice: ${ELEVENLABS_VOICE_ID}`);
  if (PROVIDER === 'gemini') console.log(`   Voice: ${GEMINI_VOICE}`);
  console.log(`📁 Output: ${OUTPUT_DIR}`);
  if (FORCE) console.log(`⚡ FORCE=1 — regenerating even if MP3 exists`);
  if (RANGE) {
    const sortedList = Array.from(RANGE).sort((a, b) => a - b).join(', ');
    console.log(`🎯 Range: ${sortedList}`);
  }
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  let generated = 0, skipped = 0, failed = 0, totalChars = 0, skippedOutOfRange = 0, wouldGenerate = 0;
  const startTime = Date.now();

  for (const lesson of LESSONS) {
    if (generated >= LIMIT) {
      console.log(`\n🛑 LIMIT=${LIMIT} reached — stopping (${LESSONS.length - lesson.day + 1} lessons remaining).`);
      break;
    }

    // RANGE check — skip lessons outside the specified range
    if (RANGE && !RANGE.has(lesson.day)) {
      skippedOutOfRange++;
      continue;
    }

    const suffix = LANG === 'te' ? '.te' : LANG === 'hi' ? '.hi' : LANG === 'kn' ? '.kn' : '';
    const outputPath = path.join(OUTPUT_DIR, `day-${lesson.day}${suffix}.mp3`);
    const titleSnippet = lesson.title.slice(0, 55);

    // Pending lessons can never be generated — skip in BOTH real and dry modes
    // (placed before DRY check so dry-run accurately reflects pending exclusion).
    if (lesson.themeTag.toLowerCase().includes('pending')) {
      console.log(`⏭️  [${lesson.day.toString().padStart(2, ' ')}/50] Skip (pending): ${titleSnippet}`);
      skipped++;
      continue;
    }

    // Telugu guard: skip lessons that don't have a Telugu translation
    if (LANG === 'te' && !lesson.te) {
      console.log(`⏭️  [${lesson.day.toString().padStart(2, ' ')}/50] Skip (no Telugu translation): ${titleSnippet}`);
      skipped++;
      continue;
    }
    // Hindi guard: skip lessons that don't have a Hindi translation
    if (LANG === 'hi' && !lesson.hi) {
      console.log(`⏭️  [${lesson.day.toString().padStart(2, ' ')}/50] Skip (no Hindi translation): ${titleSnippet}`);
      skipped++;
      continue;
    }
    // Kannada guard: skip lessons that don't have a Kannada translation
    if (LANG === 'kn' && !lesson.kn) {
      console.log(`⏭️  [${lesson.day.toString().padStart(2, ' ')}/50] Skip (no Kannada translation): ${titleSnippet}`);
      skipped++;
      continue;
    }

    const text = lessonToSpeech(lesson, LANG);

    // DRY mode: preview what WOULD be regenerated.
    // Placed before the exists-check so the dry-run shows the maximum regeneration
    // scope (equivalent to FORCE=1 preview). This matches the common workflow of
    // "show me which lessons RANGE=X-Y will hit if I run with FORCE=1".
    // Cost estimation still works via totalChars accumulation.
    if (DRY) {
      console.log(`📄 [${lesson.day.toString().padStart(2, ' ')}/50] Would generate: ${titleSnippet} (${text.length} chars)`);
      wouldGenerate++;
      totalChars += text.length;
      continue;
    }

    // Real mode: skip if file already exists and FORCE is not set
    if (!FORCE && fs.existsSync(outputPath)) {
      console.log(`⏭️  [${lesson.day.toString().padStart(2, ' ')}/50] Skip (exists): ${titleSnippet}`);
      skipped++;
      continue;
    }

    console.log(`🎙️  [${lesson.day.toString().padStart(2, ' ')}/50] ${titleSnippet}... (${text.length} chars)`);

    try {
      let chars = 0;
      if (PROVIDER === 'edge') chars = await generateEdge(text, outputPath);
      else if (PROVIDER === 'openai') chars = await generateOpenAI(text, outputPath);
      else if (PROVIDER === 'elevenlabs') chars = await generateElevenLabs(text, outputPath);
      else if (PROVIDER === 'gemini') chars = await generateGemini(text, outputPath);

      const sizeBytes = fs.existsSync(outputPath) ? fs.statSync(outputPath).size : 0;
      if (sizeBytes < 1024) {
        // File too small — delete and treat as failure
        try { fs.unlinkSync(outputPath); } catch {}
        throw new Error(`Output file too small (${sizeBytes} bytes) — incomplete audio`);
      }
      const sizeKB = (sizeBytes / 1024).toFixed(1);
      console.log(`✅ [${lesson.day.toString().padStart(2, ' ')}/50] Saved (${sizeKB} KB)`);
      generated++;
      totalChars += chars;
    } catch (err: any) {
      console.error(`❌ [${lesson.day.toString().padStart(2, ' ')}/50] Failed: ${err.message}`);
      failed++;
    }

    // Rate limit pause (be kind to APIs)
    await new Promise(r => setTimeout(r, 500));
  }

  const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log(`📊 SUMMARY${DRY ? ' (DRY RUN)' : ''}`);
  if (DRY) {
    console.log(`   Would generate: ${wouldGenerate}`);
  } else {
    console.log(`   Generated: ${generated}`);
  }
  console.log(`   Skipped:   ${skipped}`);
  if (skippedOutOfRange > 0) console.log(`   Skipped (out of range): ${skippedOutOfRange}`);
  console.log(`   Failed:    ${failed}`);
  console.log(`   Total chars: ${totalChars.toLocaleString()}`);
  console.log(`   Estimated cost:   ${estimateCost(totalChars, PROVIDER)}`);
  console.log(`   Time:      ${elapsed}s`);
  if (DRY) console.log(`   (dry run — no files changed)`);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  if (failed > 0) {
    console.log(`\n💡 Tip: rerun the script — it will skip successful ones and retry failures.`);
  }
}

main().catch(err => {
  console.error('\n💥 Fatal error:', err);
  process.exit(1);
});
