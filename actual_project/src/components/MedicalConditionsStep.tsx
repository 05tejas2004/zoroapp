import React, { useState } from 'react';
import { Stethoscope, ArrowRight, Check, AlertCircle } from 'lucide-react';
import type { UserData } from '../types';
import { sanitizeUserInput } from '../utils/htmlSafety';

// ─────────────────────────────────────────────────────────────────────────────
// MedicalConditionsStep — Sir's directive (2026-05-27, post-R69 audit):
// Restored the medical conditions slide that was missing between QuickStart
// and BaselineTestRequisition. Without this, BaselineTestRequisition received
// empty conditions/medications and only generated the generic 56-test panel —
// missing critical condition-specific tests (Anti-GAD for diabetes/LADA,
// Anti-TPO for thyroid/Hashimoto, AMH for PCOS, FibroScan for fatty liver).
//
// Flow: QuickStart (or OnboardingFlow) → MedicalConditionsStep → Commitment
//       → TinyWin → BaselineTestRequisition (now WITH conditions+medications)
//       → Dashboard
//
// Sir's clinical rules enforced:
//  - Diabetic patient → must add diabetes screening in urine + C-peptide + Anti-GAD
//  - Thyroid patient → must add TGA/TPO antibodies, Free T3/T4
//  - Both → all of the above
//  - Everyone → ultrasound (already in imagingTests in BaselineTestRequisition)
// ─────────────────────────────────────────────────────────────────────────────

type Lang = 'en' | 'hi' | 'kn' | 'te';

interface MedicalConditionsStepProps {
  patientName?: string;
  language: Lang;
  onComplete: (data: { otherConditions: string; medications: string }) => void;
  onSkip?: () => void;
}

interface ConditionOption {
  id: string;
  /**
   * SAFETY-CRITICAL English semantic value (R99-β · MEMORY Rule 3+5).
   * handleContinue() concatenates THIS string and passes it downstream to
   * BaselineTestRequisition.generateRequisition() AND patientGuard.ts, both of
   * which detect conditions via ENGLISH keyword regex (/diabetes|t2d/, /thyroid/,
   * /fatty liver|masld/, /ckd stage 4|5/, isPregnantCondition, hasInsulin …) —
   * there is NO Telugu in those detectors. Translating `label` would silently
   * disable condition-specific lab tests (Anti-GAD, Anti-TPO, AMH, FibroScan) and
   * safety archetypes (T1D fasting block, CKD3, pregnancy). KEEP IT ENGLISH.
   * For the patient-facing Telugu/other-language DISPLAY, use `labelLang` below.
   */
  label: string;
  /** R99-β: render-only language-aware DISPLAY label. Falls back to `label` (English). NEVER passed downstream. */
  labelLang?: Partial<Record<Lang, string>>;
  /** Sub-label / alias hints (English clinical default) */
  hint?: string;
  /** R99-β: render-only language-aware DISPLAY hint. Falls back to `hint`. Fixes Hindi/Kannada leak in Telugu view. */
  hintLang?: Partial<Record<Lang, string>>;
}

/** R99-β: pick a language-specific display string, falling back to the English default. Render-only. */
function pickLang(lang: Lang, map: Partial<Record<Lang, string>> | undefined, fallback: string): string {
  return (map && map[lang]) || fallback;
}

// R98-K (2026-05-28): 'diabetes' id maps to Type 2 Diabetes (T2D) ONLY in the patient-guard + diet-plan engine.
// Type 1 Diabetes (T1D), LADA, and juvenile-onset diabetes are detected via the medication list (insulin selection triggers T1D archetype which blocks IF protocols — see patientGuard.ts T1D_FASTING + LADA_T1D).
// DO NOT add a generic 'diabetes' catch-all label here without first updating downstream detectors — patient safety depends on this distinction (Rule 5 in MEMORY).
// Common chronic conditions — aligned with BaselineTestRequisition.generateRequisition() detectors
// so checked boxes correctly trigger condition-specific test additions.
// R99-β (2026-05-29): Telugu DISPLAY layer added via labelLang/hintLang. `label` (English)
// is unchanged — it is the safety-critical semantic value (see ConditionOption JSDoc).
// Sir's ruling: convert labels to Telugu + keep clinical acronyms (T2D, MASLD, NAFLD,
// PCOS, CKD, Post-MI) English; fix the Hindi/Kannada hint leak in the Telugu view.
const CONDITION_OPTIONS: ConditionOption[] = [
  {
    id: 'diabetes',
    label: 'Type 2 Diabetes (T2D)',
    labelLang: { te: 'టైప్ 2 మధుమేహం (T2D)' },
    hint: 'मधुमेह Type 2 · మధుమేహం Type 2 · ಮಧುಮೇಹ Type 2 — for Type 1 Diabetes (T1D / LADA / juvenile), do NOT check this; instead select insulin in medications below to trigger T1D-specific protocol',
    hintLang: { te: 'మధుమేహం టైప్ 2 — టైప్ 1 మధుమేహం (T1D / LADA / చిన్నతనంలో వచ్చేది) అయితే దీన్ని ఎంచుకోవద్దు; బదులుగా కింద మందుల్లో insulin ఎంచుకోండి — తద్వారా T1D-కి తగిన ప్రోటోకాల్ వర్తిస్తుంది' },
  },
  {
    id: 'thyroid',
    label: 'Thyroid disorder',
    labelLang: { te: 'థైరాయిడ్ సమస్య' },
    hint: 'Hypothyroid / Hyperthyroid / Hashimoto',
  },
  {
    id: 'pcos',
    label: 'PCOS / PCOD',
    hint: 'Polycystic ovary',
    hintLang: { te: 'పాలిసిస్టిక్ ఓవరీ' },
  },
  {
    id: 'heart',
    label: 'Heart disease / Post-MI',
    labelLang: { te: 'గుండె జబ్బు / Post-MI' },
    hint: 'CAD / Angina / Stent / Bypass',
  },
  {
    id: 'fatty_liver',
    label: 'Fatty liver / MASLD / NAFLD',
    labelLang: { te: 'కాలేయంలో కొవ్వు / MASLD / NAFLD' },
  },
  {
    id: 'hypertension',
    label: 'High Blood Pressure',
    labelLang: { te: 'అధిక రక్తపోటు' },
    hint: 'Hypertension · उच्च रक्तचाप',
    hintLang: { te: 'అధిక రక్తపోటు · Hypertension' },
  },
  {
    id: 'obesity',
    label: 'Obesity / Overweight',
    labelLang: { te: 'ఊబకాయం / అధిక బరువు' },
  },
  {
    id: 'kidney',
    label: 'Kidney disease / CKD',
    labelLang: { te: 'మూత్రపిండ వ్యాధి / CKD' },
  },
  {
    id: 'pregnancy',
    label: 'Pregnancy',
    labelLang: { te: 'గర్భం' },
  },
  {
    id: 'lactating',
    label: 'Breastfeeding / Lactating',
    labelLang: { te: 'తల్లిపాలు ఇస్తున్నారు' },
  },
];

// Common Indian medications grouped by class — quick-select chips
const MEDICATION_QUICK_PICKS: { id: string; label: string }[] = [
  { id: 'metformin', label: 'Metformin / Glycomet' },
  { id: 'insulin', label: 'Insulin (Wosulin / Lantus / Humalog)' },
  { id: 'glimepiride', label: 'Glimepiride / Amaryl' },
  { id: 'thyroxine', label: 'Thyroxine / Eltroxin' },
  { id: 'telmisartan', label: 'Telmisartan / Telma' },
  { id: 'amlodipine', label: 'Amlodipine' },
  { id: 'atorvastatin', label: 'Atorvastatin / Lipitor' },
  { id: 'aspirin', label: 'Aspirin / Ecosprin' },
];

const COPY: Record<Lang, {
  stepIndicator: string;
  title: string;
  subtitle: string;
  conditionsHeading: string;
  conditionsHelp: string;
  otherConditionsLabel: string;
  otherConditionsPlaceholder: string;
  medicationsHeading: string;
  medicationsHelp: string;
  medicationsPlaceholder: string;
  noneToggle: string;
  whyMatters: string;
  whyMattersDesc: string;
  continue: string;
  skip: string;
}> = {
  en: {
    stepIndicator: 'STEP 3 OF 3',
    title: 'Your medical history',
    subtitle: 'This personalises your lab test list and 90-day protocol. Honest answers = safer plan.',
    conditionsHeading: 'Do you have any of these?',
    conditionsHelp: 'Select all that apply. You can change these later in Settings.',
    otherConditionsLabel: 'Other conditions (optional)',
    otherConditionsPlaceholder: 'e.g. asthma, IBS, rheumatoid arthritis',
    medicationsHeading: 'Current medications',
    medicationsHelp: 'Include daily prescription medicines. Add doses if known.',
    medicationsPlaceholder: 'e.g. Metformin 500mg BD, Atorvastatin 10mg HS, Thyroxine 50mcg morning',
    noneToggle: "I have no conditions and take no medications",
    whyMatters: 'Why this matters',
    whyMattersDesc: 'Without this, we would give you a generic lab test list. Diabetic patients need C-Peptide + Anti-GAD. Thyroid patients need Anti-TPO + Anti-TG. Your honest answers ensure your panel is correct.',
    continue: 'Continue',
    skip: 'Skip for now',
  },
  hi: {
    stepIndicator: 'चरण 3 / 3',
    title: 'आपकी चिकित्सा जानकारी',
    subtitle: 'यह आपकी lab test list और 90-day protocol को personalize करता है। सच्चे जवाब = सुरक्षित plan।',
    conditionsHeading: 'क्या आपको इनमें से कुछ है?',
    conditionsHelp: 'जो लागू हो उन्हें चुनें। Settings में बाद में बदल सकते हैं।',
    otherConditionsLabel: 'अन्य स्थितियाँ (वैकल्पिक)',
    otherConditionsPlaceholder: 'जैसे asthma, IBS, rheumatoid arthritis',
    medicationsHeading: 'वर्तमान दवाइयाँ',
    medicationsHelp: 'दैनिक prescription दवाइयाँ शामिल करें। मात्रा भी जोड़ें।',
    medicationsPlaceholder: 'जैसे Metformin 500mg BD, Atorvastatin 10mg HS, Thyroxine 50mcg',
    noneToggle: 'मुझे कोई बीमारी नहीं है और कोई दवा नहीं लेता',
    whyMatters: 'यह क्यों ज़रूरी है',
    whyMattersDesc: 'इसके बिना हम आपको generic lab test list देंगे। Diabetic रोगियों को C-Peptide + Anti-GAD चाहिए। Thyroid रोगियों को Anti-TPO + Anti-TG चाहिए। सच्चे जवाब आपके panel को सही बनाते हैं।',
    continue: 'आगे बढ़ें',
    skip: 'बाद में करूँगा',
  },
  te: {
    stepIndicator: 'దశ 3 / 3',
    title: 'మీ వైద్య చరిత్ర',
    subtitle: 'ఇది మీ పరీక్షల జాబితాను, 90-రోజుల ప్రోటోకాల్‌ను మీకు తగినట్టుగా మలుస్తుంది. నిజమైన సమాధానాలు = సురక్షితమైన ప్రణాళిక.',
    conditionsHeading: 'మీకు ఇవి ఏవైనా ఉన్నాయా?',
    conditionsHelp: 'వర్తించేవన్నీ ఎంచుకోండి. వీటిని తర్వాత సెట్టింగ్స్‌లో మార్చుకోవచ్చు.',
    otherConditionsLabel: 'ఇతర పరిస్థితులు (ఐచ్ఛికం)',
    otherConditionsPlaceholder: 'ఉదా. asthma, IBS, rheumatoid arthritis',
    medicationsHeading: 'ప్రస్తుత మందులు',
    medicationsHelp: 'రోజూ వాడే, డాక్టర్ రాసిన మందులు చేర్చండి. మోతాదు తెలిస్తే దాన్నీ చేర్చండి.',
    medicationsPlaceholder: 'ఉదా. Metformin 500mg BD, Atorvastatin 10mg, Thyroxine 50mcg',
    noneToggle: 'నాకు ఏ పరిస్థితులూ లేవు, మందులూ తీసుకోను',
    whyMatters: 'ఇది ఎందుకు ముఖ్యం',
    whyMattersDesc: 'దీని లేకుండా మేము మీకు సాధారణ పరీక్షల జాబితా మాత్రమే ఇస్తాము. మధుమేహ రోగులకు C-Peptide + Anti-GAD అవసరం. థైరాయిడ్ రోగులకు Anti-TPO + Anti-TG అవసరం. మీ నిజమైన సమాధానాలు మీ పరీక్షల జాబితాను సరైనదిగా చేస్తాయి.',
    continue: 'కొనసాగించండి',
    skip: 'తరువాత చేస్తాను',
  },
  kn: {
    stepIndicator: 'ಹಂತ 3 / 3',
    title: 'ನಿಮ್ಮ ವೈದ್ಯಕೀಯ ಇತಿಹಾಸ',
    subtitle: 'ಇದು ನಿಮ್ಮ lab test ಪಟ್ಟಿ ಮತ್ತು 90-ದಿನ ಪ್ರೋಟೋಕಾಲ್ ಅನ್ನು personalize ಮಾಡುತ್ತದೆ. ಪ್ರಾಮಾಣಿಕ ಉತ್ತರಗಳು = ಸುರಕ್ಷಿತ ಯೋಜನೆ.',
    conditionsHeading: 'ನಿಮಗೆ ಇವುಗಳಲ್ಲಿ ಯಾವುದಾದರೂ ಇದೆಯೇ?',
    conditionsHelp: 'ಅನ್ವಯವಾಗುವ ಎಲ್ಲವನ್ನು ಆಯ್ಕೆಮಾಡಿ. Settings ನಲ್ಲಿ ನಂತರ ಬದಲಾಯಿಸಬಹುದು.',
    otherConditionsLabel: 'ಇತರ ಪರಿಸ್ಥಿತಿಗಳು (ಐಚ್ಛಿಕ)',
    otherConditionsPlaceholder: 'ಉದಾ. asthma, IBS, rheumatoid arthritis',
    medicationsHeading: 'ಪ್ರಸ್ತುತ ಔಷಧಿಗಳು',
    medicationsHelp: 'ದೈನಂದಿನ prescription ಔಷಧಿಗಳನ್ನು ಸೇರಿಸಿ. ಮಾತ್ರೆ ಪ್ರಮಾಣ ತಿಳಿದಿದ್ದರೆ ಸೇರಿಸಿ.',
    medicationsPlaceholder: 'ಉದಾ. Metformin 500mg BD, Atorvastatin 10mg, Thyroxine 50mcg',
    noneToggle: 'ನನಗೆ ಯಾವುದೇ ಪರಿಸ್ಥಿತಿಗಳಿಲ್ಲ ಮತ್ತು ಔಷಧಿಗಳನ್ನು ತೆಗೆದುಕೊಳ್ಳುವುದಿಲ್ಲ',
    whyMatters: 'ಇದು ಏಕೆ ಮುಖ್ಯ',
    whyMattersDesc: 'ಇದು ಇಲ್ಲದೆ ನಾವು ನಿಮಗೆ generic lab test ಪಟ್ಟಿ ನೀಡುತ್ತೇವೆ. Diabetic ರೋಗಿಗಳಿಗೆ C-Peptide + Anti-GAD ಅಗತ್ಯ. Thyroid ರೋಗಿಗಳಿಗೆ Anti-TPO + Anti-TG ಅಗತ್ಯ. ನಿಮ್ಮ ಪ್ರಾಮಾಣಿಕ ಉತ್ತರಗಳು panel ಅನ್ನು ಸರಿಪಡಿಸುತ್ತವೆ.',
    continue: 'ಮುಂದುವರಿಯಿರಿ',
    skip: 'ನಂತರ ಮಾಡುತ್ತೇನೆ',
  },
};

const MedicalConditionsStep: React.FC<MedicalConditionsStepProps> = ({
  patientName,
  language,
  onComplete,
  onSkip,
}) => {
  const t = COPY[language] ?? COPY.en;

  const [selectedConditions, setSelectedConditions] = useState<Set<string>>(new Set());
  const [otherConditions, setOtherConditions] = useState('');
  const [selectedMeds, setSelectedMeds] = useState<Set<string>>(new Set());
  const [otherMedications, setOtherMedications] = useState('');
  const [noneSelected, setNoneSelected] = useState(false);

  const toggleCondition = (id: string) => {
    if (noneSelected) setNoneSelected(false);
    setSelectedConditions(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleMedication = (id: string) => {
    if (noneSelected) setNoneSelected(false);
    setSelectedMeds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleNone = () => {
    const next = !noneSelected;
    setNoneSelected(next);
    if (next) {
      setSelectedConditions(new Set());
      setSelectedMeds(new Set());
      setOtherConditions('');
      setOtherMedications('');
    }
  };

  const handleContinue = () => {
    // Build condition string from checkboxes + freetext.
    // BaselineTestRequisition.generateRequisition() expects free-text with the
    // condition keywords inside (regex match). So we concatenate the picked
    // condition labels with the freetext.
    const conditionLabels: string[] = [];
    selectedConditions.forEach(id => {
      const opt = CONDITION_OPTIONS.find(o => o.id === id);
      if (opt) conditionLabels.push(opt.label);
    });
    const otherConditionsClean = sanitizeUserInput(otherConditions, 500);
    if (otherConditionsClean.trim()) conditionLabels.push(otherConditionsClean.trim());
    const finalConditions = conditionLabels.join(', ');

    const medLabels: string[] = [];
    selectedMeds.forEach(id => {
      const opt = MEDICATION_QUICK_PICKS.find(o => o.id === id);
      if (opt) medLabels.push(opt.label);
    });
    const otherMedsClean = sanitizeUserInput(otherMedications, 500);
    if (otherMedsClean.trim()) medLabels.push(otherMedsClean.trim());
    const finalMedications = medLabels.join(', ');

    onComplete({
      otherConditions: finalConditions,
      medications: finalMedications,
    });
  };

  // Continue enabled if user made an explicit choice (something selected OR explicit "none" toggle)
  const canContinue =
    noneSelected ||
    selectedConditions.size > 0 ||
    selectedMeds.size > 0 ||
    otherConditions.trim().length > 0 ||
    otherMedications.trim().length > 0;

  return (
    <div
      className="min-h-screen w-full flex items-start justify-center px-4 py-6 sm:py-10"
      style={{
        background: 'var(--cream)',
      }}
    >
      <div className="w-full max-w-2xl bg-white/95 backdrop-blur-md flex flex-col overflow-hidden" style={{ borderRadius: '20px', boxShadow: 'var(--shadow-lg)', border: '1.5px solid var(--cream-dark)' }}>
        {/* Header */}
        <header className="p-4 sm:p-6 flex items-center gap-3" style={{ borderBottom: '1px solid var(--forest-dark)' }}>
          <div className="h-11 w-11 rounded-[20px] bg-[#C9963A] flex items-center justify-center shrink-0" style={{ boxShadow: 'var(--shadow-sm)' }}>
            <Stethoscope className="h-6 w-6 text-white" aria-hidden="true" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[11px] font-bold tracking-wider text-[#F0C96B] uppercase">
              {t.stepIndicator}
            </p>
            <h1 className="text-lg sm:text-xl font-bold text-white leading-tight">
              {patientName ? `${patientName} — ${t.title}` : t.title}
            </h1>
          </div>
        </header>

        <p className="px-4 sm:px-6 pt-4 text-sm text-[#2D5A3D] leading-relaxed">
          {t.subtitle}
        </p>

        {/* Why this matters callout */}
        <div className="mx-4 sm:mx-6 mt-4 p-3 rounded-[20px] bg-[#FDF3DC] border border-[#FDF3DC] flex gap-2">
          <AlertCircle className="h-4 w-4 text-[#C9963A] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="text-[12px] text-[#C9963A] leading-relaxed">
            <strong>{t.whyMatters}</strong> — {t.whyMattersDesc}
          </div>
        </div>

        {/* Conditions section */}
        <section className="px-4 sm:px-6 mt-5">
          <h2 className="text-sm font-bold text-[#1A3D28] mb-1">{t.conditionsHeading}</h2>
          <p className="text-[12px] text-[#7A9A82] mb-3">{t.conditionsHelp}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {CONDITION_OPTIONS.map(opt => {
              const checked = selectedConditions.has(opt.id);
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => toggleCondition(opt.id)}
                  aria-pressed={checked}
                  className={`flex items-start gap-2 px-3 py-2.5 rounded-[20px] border text-left transition-colors min-h-[44px] ${
                    checked
                      ? 'bg-[#E8F2EB] border-[#3D7A52] ring-1 ring-[#C8E0CE]'
                      : 'bg-[#F7F3EC] border-[#EDE7D9] hover:border-[#C8E0CE] hover:bg-[#E8F2EB]/30'
                  }`}
                >
                  <span
                    className={`mt-0.5 h-4 w-4 rounded border flex items-center justify-center shrink-0 ${
                      checked ? 'bg-[#2D5A3D] border-[#2D5A3D]' : 'border-[#D5CCB8] bg-[#F7F3EC]'
                    }`}
                    aria-hidden="true"
                  >
                    {checked && <Check className="h-3 w-3 text-white" strokeWidth={3} />}
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block text-[13px] font-semibold text-[#1A3D28]">{pickLang(language, opt.labelLang, opt.label)}</span>
                    {opt.hint && (
                      <span className="block text-[11px] text-[#7A9A82] mt-0.5">{pickLang(language, opt.hintLang, opt.hint)}</span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Other conditions free text */}
          <label htmlFor="other-conditions-input" className="block mt-3">
            <span className="text-[12px] font-semibold text-[#2D5A3D]">{t.otherConditionsLabel}</span>
            <input
              id="other-conditions-input"
              type="text"
              value={otherConditions}
              onChange={(e) => {
                setOtherConditions(e.target.value);
                if (e.target.value.length > 0 && noneSelected) setNoneSelected(false);
              }}
              placeholder={t.otherConditionsPlaceholder}
              maxLength={500}
              className="mt-1 w-full px-3 py-2 text-[13px] rounded-[20px] border border-[#EDE7D9] focus:border-[#2D5A3D] focus:ring-2 focus:ring-[#E8F2EB] focus:outline-none"
              aria-label={t.otherConditionsLabel}
            />
          </label>
        </section>

        {/* Medications section */}
        <section className="px-4 sm:px-6 mt-5">
          <h2 className="text-sm font-bold text-[#1A3D28] mb-1">{t.medicationsHeading}</h2>
          <p className="text-[12px] text-[#7A9A82] mb-3">{t.medicationsHelp}</p>
          <div className="flex flex-wrap gap-2">
            {MEDICATION_QUICK_PICKS.map(opt => {
              const checked = selectedMeds.has(opt.id);
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => toggleMedication(opt.id)}
                  aria-pressed={checked}
                  className={`px-3 py-2 text-[12px] font-semibold rounded-full border transition-colors min-h-[36px] ${
                    checked
                      ? 'bg-[#2D5A3D] text-white border-[#2D5A3D]'
                      : 'bg-[#F7F3EC] text-[#2D5A3D] border-[#EDE7D9] hover:border-[#3D7A52] hover:text-[#2D5A3D]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {/* Other medications free text */}
          <label htmlFor="other-meds-input" className="block mt-3">
            <textarea
              id="other-meds-input"
              value={otherMedications}
              onChange={(e) => {
                setOtherMedications(e.target.value);
                if (e.target.value.length > 0 && noneSelected) setNoneSelected(false);
              }}
              placeholder={t.medicationsPlaceholder}
              maxLength={1000}
              rows={3}
              className="w-full px-3 py-2 text-[13px] rounded-[20px] border border-[#EDE7D9] focus:border-[#2D5A3D] focus:ring-2 focus:ring-[#E8F2EB] focus:outline-none resize-y"
              aria-label={t.medicationsHeading}
            />
          </label>
        </section>

        {/* None toggle */}
        <div className="px-4 sm:px-6 mt-4">
          <button
            type="button"
            onClick={toggleNone}
            aria-pressed={noneSelected}
            className={`w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-[20px] border text-[13px] transition-colors min-h-[44px] ${
              noneSelected
                ? 'bg-[#EDE7D9] border-[#2D5A3D] text-[#2D5A3D] font-semibold'
                : 'bg-[#F7F3EC] border-[#EDE7D9] text-[#2D5A3D] hover:border-[#D5CCB8]'
            }`}
          >
            <span
              className={`h-4 w-4 rounded border flex items-center justify-center ${
                noneSelected ? 'bg-[#1A3D28] border-[#1A3D28]' : 'border-[#D5CCB8] bg-[#F7F3EC]'
              }`}
              aria-hidden="true"
            >
              {noneSelected && <Check className="h-3 w-3 text-white" strokeWidth={3} />}
            </span>
            {t.noneToggle}
          </button>
        </div>

        {/* Footer CTAs */}
        <footer className="p-4 sm:p-6 mt-6 flex flex-col gap-2" style={{ borderTop: '1px solid var(--cream-dark)', background: 'var(--cream)' }}>
          <button
            type="button"
            onClick={handleContinue}
            disabled={!canContinue}
            className={`w-full flex items-center justify-center gap-2 px-4 py-3 font-bold text-white transition-all min-h-[48px] ${canContinue ? '' : 'cursor-not-allowed'}`}
            style={{
              borderRadius: '999px',
              background: canContinue ? 'var(--forest)' : 'var(--text-pale)',
              boxShadow: canContinue ? 'var(--shadow-md)' : 'none',
            }}
            aria-label={t.continue}
          >
            {t.continue}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
          {onSkip && (
            <button
              type="button"
              onClick={onSkip}
              className="w-full px-4 py-2 text-[13px] text-[#7A9A82] hover:text-[#2D5A3D] underline-offset-2 hover:underline min-h-[36px]"
            >
              {t.skip}
            </button>
          )}
        </footer>
      </div>
    </div>
  );
};

export default MedicalConditionsStep;

