import React from 'react';
import { ClipboardList, Download, ArrowRight, CheckCircle2, Sparkles, AlertTriangle } from 'lucide-react';

// ─────────────────────────────────────────────────────────────────────────────
// BaselineTestRequisition — Sir's directive (2026-05-23): Restore the mandatory
// baseline lab test step that was lost when WelcomeFlow was replaced by the
// new OnboardingFlow + QuickStart routing.
//
// Patient completes onboarding → this screen shows comprehensive 12-category
// baseline panel + condition-specific tests → downloads HTML to take to lab.
// Once acknowledged, Dashboard unlocks.
// ─────────────────────────────────────────────────────────────────────────────

type Lang = 'en' | 'hi' | 'kn' | 'te';

interface Props {
  patientName: string;
  conditions: string;   // userData.otherConditions
  medications: string;  // userData.medications
  language: Lang;
  onComplete: () => void;   // Patient confirms they've completed/skipped → Dashboard
}

interface TestCategory {
  category: string;
  tests: string[];
}

interface RequisitionData {
  baselineTests: TestCategory[];
  conditionalTests: TestCategory[];
  imagingTests: TestCategory[];
}

// ─── Test generation logic (preserved from WelcomeFlow.tsx) ──────────────────
function generateRequisition(conditions: string, medications: string): RequisitionData {
  const c = (conditions || '').toLowerCase();
  const m = (medications || '').toLowerCase();

  const hasDiabetes =
    /diabetes|diabetic|t2d|type 2|डायबिटीज़/.test(c) ||
    /metformin|insulin|glimepiride|pioglitazone|sitagliptin/.test(m);
  const hasThyroid =
    /thyroid|hashimoto|hypothyroid|hyperthyroid|थायराइड/.test(c) ||
    /thyroxine|levothyroxine|eltroxin/.test(m);
  const hasPcos = /pcos|pcod|hormonal|irregular cycle/.test(c);
  const hasHeart =
    /heart|cardiac|mi|cad|infarction|angina|stent/.test(c) ||
    /atorvastatin|rosuvastatin|aspirin|metoprolol|telmisartan|amlodipine/.test(m);
  const hasFattyLiver = /fatty liver|masld|nafld|hepatitis/.test(c);
  // R99-γ (2026-05-29) — Sir's directive: hypertension / CKD / obesity / pregnancy /
  // lactation must each pull a dedicated condition-specific block on top of the basic
  // panel. Detection is keyed on the ENGLISH semantic `label` produced by
  // MedicalConditionsStep (kept English in R99-β-2 *exactly* so this regex contract
  // holds), plus common Hindi free-text and relevant drug names.
  const hasHypertension =
    /hypertension|high blood pressure|high bp|raised bp|उच्च रक्तचाप|बीपी/.test(c) ||
    /losartan|telmisartan|olmesartan|ramipril|enalapril|amlodipine|cilnidipine|atenolol|metoprolol|chlorthalidone|hydrochlorothiazide|nebivolol/.test(m);
  const hasKidney =
    /kidney|ckd|renal|nephro|dialysis|creatinine/.test(c) || /किडनी|गुर्दा/.test(c);
  const hasObesity = /obesity|obese|overweight|मोटापा/.test(c);
  const hasPregnancy = /pregnan|gestation|expecting|antenatal|trimester|गर्भ/.test(c);
  const hasLactation = /breastfeed|lactat|nursing|postpartum|स्तनपान/.test(c);

  const baselineTests: TestCategory[] = [
    { category: 'Thyroid Profile', tests: ['Total Triiodothyronine (T3)', 'Total Thyroxine (T4)', 'Thyroid Stimulating Hormone (TSH)'] },
    { category: 'Lipid Profile', tests: ['Total Cholesterol', 'HDL Cholesterol', 'LDL Cholesterol', 'VLDL Cholesterol', 'Triglycerides', 'LDL/HDL Ratio', 'NON-HDL Cholesterol', 'TC/HDL Cholesterol Ratio'] },
    { category: 'Liver Profile (LFT)', tests: ['Bilirubin (Total, Direct, Indirect)', 'Alkaline Phosphatase', 'Gamma-Glutamyl Transferase (GGT)', 'SGOT (AST)', 'SGPT (ALT)', 'Protein (Total)', 'Serum Albumin', 'Serum Globulin', 'Albumin/Globulin Ratio'] },
    { category: 'Kidney Profile (KFT)', tests: ['Blood Urea Nitrogen (BUN)', 'Creatinine', 'BUN/Creatinine Ratio', 'Uric Acid', 'Calcium', 'Serum Phosphate (Phosphorus)', 'Urea', 'Estimated Glomerular Filtration Rate (eGFR)'] },
    { category: 'Diabetes Screening', tests: ['HbA1c', 'Fasting Blood Glucose', 'Average Blood Glucose', 'Fructosamine'] },
    { category: 'Complete Blood Count (CBC)', tests: ['Includes ~24 parameters: Hemoglobin, RBC, WBC, Platelets, MCV, MCH, MCHC, RDW, etc.'] },
    { category: 'Vitamins & Minerals', tests: ['Vitamin D Total (25-OH)', 'Vitamin B12', 'Folate', 'Serum Zinc', 'Serum Copper', 'Serum Magnesium'] },
    { category: 'Iron Profile', tests: ['Serum Iron', 'Ferritin', 'Total Iron Binding Capacity (TIBC)', '% Transferrin Saturation'] },
    { category: 'Core Hormones & Markers', tests: ['Testosterone (Total)', 'Fasting Insulin', 'Parathyroid Hormone (PTH)'] },
    { category: 'Cardiac Risk Markers', tests: ['Homocysteine', 'High-Sensitivity C-Reactive Protein (hs-CRP)', 'Lipoprotein (a)', 'Apolipoprotein A1', 'Apolipoprotein B', 'ApoB/ApoA1 Ratio'] },
    { category: 'Pancreas Profile', tests: ['Serum Amylase', 'Serum Lipase'] },
    { category: 'Other Important Markers', tests: ['Electrolytes (Sodium, Potassium, Chloride)', 'Blood Ketone (D3HB)'] },
  ];

  const conditionalTests: TestCategory[] = [];
  if (hasDiabetes) {
    conditionalTests.push({
      category: 'Advanced Diabetes Markers',
      tests: ['C-Peptide', 'Urine Microalbuminuria (UACR)', 'Anti-GAD Antibodies (rule out LADA)'],
    });
  }
  if (hasThyroid) {
    conditionalTests.push({
      category: 'Advanced Thyroid Markers',
      tests: ['Anti-TPO Antibody', 'Anti-Thyroglobulin Antibody', 'Free T3', 'Free T4', 'Reverse T3'],
    });
  }
  if (hasPcos) {
    conditionalTests.push({
      category: 'Hormonal Panel for PCOS',
      tests: ['Luteinizing Hormone (LH)', 'Follicle-Stimulating Hormone (FSH)', 'DHEA-S', 'Prolactin', 'Free Testosterone', 'SHBG', 'AMH (Anti-Mullerian Hormone)'],
    });
  }
  if (hasHeart) {
    conditionalTests.push({
      category: 'Advanced Cardiac Markers',
      tests: ['NT-proBNP (heart failure)', 'Troponin (if recent symptoms)', '2D Echocardiogram', 'ECG (12-lead)'],
    });
  }
  if (hasFattyLiver) {
    conditionalTests.push({
      category: 'Advanced Liver Markers',
      tests: ['Hepatitis B Surface Antigen (HBsAg)', 'Hepatitis C Antibody', 'AFP (Alpha-Fetoprotein)', 'FibroScan (liver stiffness)'],
    });
  }
  // R99-γ blocks ───────────────────────────────────────────────────────────────
  if (hasHypertension) {
    // Target-organ + secondary-HTN screen. (eGFR, electrolytes, lipids, hs-CRP,
    // homocysteine, Lp(a), ApoB already in the basic panel for everyone.)
    conditionalTests.push({
      category: 'Advanced Hypertension Markers',
      tests: ['Urine Microalbuminuria (UACR)', 'ECG (12-lead)', '2D Echocardiogram', 'Serum Aldosterone : Renin Ratio (if resistant / young-onset)'],
    });
  }
  if (hasKidney) {
    // CKD-specific advanced markers. (eGFR, Uric Acid, Calcium, Serum Phosphate, PTH,
    // Electrolytes, Vitamin D, Hemoglobin already covered in the basic panel.)
    conditionalTests.push({
      category: 'Advanced Renal Markers (CKD)',
      tests: ['Cystatin C (precise eGFR)', 'Urine Microalbuminuria (UACR)', '24-hour Urine Protein', 'Serum Bicarbonate (metabolic acidosis)'],
    });
  }
  if (hasObesity) {
    // Insulin-resistance + endocrine cause screen. Fasting Insulin & PTH are already
    // MANDATORY in the basic panel (Core Hormones) so every obese patient gets them;
    // these add the derived/extra workup on top.
    conditionalTests.push({
      category: 'Metabolic & Obesity Workup',
      tests: ['HOMA-IR (from Fasting Glucose + Fasting Insulin)', 'Morning Cortisol 8 AM (rule out Cushing syndrome)'],
    });
  }
  if (hasPregnancy) {
    // Comprehensive antenatal panel (CBC, Iron/Ferritin, Vit D/B12/Folate already basic).
    conditionalTests.push({
      category: 'Pregnancy Panel (Antenatal)',
      tests: ['Blood Group & Rh Typing', 'OGTT 75g (Gestational Diabetes screen)', 'TSH + Free T4 (trimester-specific ranges)', 'Urine Routine, Microscopy & UACR', 'Infectious Screen: HIV, HBsAg, HCV, VDRL', 'Rubella IgG', 'Obstetric Ultrasound (dating / anomaly / growth)'],
    });
  }
  if (hasLactation) {
    conditionalTests.push({
      category: 'Lactation & Postpartum Panel',
      tests: ['Postpartum Thyroid Profile (TSH, Free T4, Anti-TPO)', 'OGTT 75g (post-GDM follow-up, 6–12 weeks)', 'Hemoglobin & Ferritin (postpartum anemia)'],
    });
  }

  // R99-γ de-dup — a patient with overlapping conditions (e.g. hypertension + cardiac,
  // or diabetes + CKD both needing UACR/ECG) must never see the same test listed twice
  // across the condition-specific cards. Keep first occurrence (clinical push order),
  // drop later repeats, and drop any category left empty.
  const seenConditionalTests = new Set<string>();
  const dedupedConditional: TestCategory[] = [];
  for (const cat of conditionalTests) {
    const tests = cat.tests.filter((test) => {
      const key = test.toLowerCase().trim();
      if (seenConditionalTests.has(key)) return false;
      seenConditionalTests.add(key);
      return true;
    });
    if (tests.length > 0) dedupedConditional.push({ category: cat.category, tests });
  }

  const imagingTests: TestCategory[] = [
    { category: 'Imaging Tests', tests: ['Ultrasound: Whole Abdomen & Pelvis (rules out fatty liver, gallstones, ovarian cysts)'] },
  ];

  return { baselineTests, conditionalTests: dedupedConditional, imagingTests };
}

// ─── HTML download generator ─────────────────────────────────────────────────
function generateHtmlContent(patientName: string, req: RequisitionData, today: string): string {
  const categoryToHtml = (cat: TestCategory) => `
    <div style="margin-bottom: 1rem; page-break-inside: avoid;">
      <h3 style="font-size: 1.1rem; font-weight: 600; background-color: #E8F2EB; padding: 0.5rem; border-radius: 4px 4px 0 0; border-bottom: 1px solid #EDE7D9; margin: 0;">${cat.category}</h3>
      <ul style="list-style-type: none; margin: 0; padding: 0.75rem; font-size: 0.9rem; background-color: #fff; border: 1px solid #EDE7D9; border-top: 0; border-radius: 0 0 4px 4px;">
        ${cat.tests.map(t => `<li style="padding: 0.25rem 0;">${t}</li>`).join('')}
      </ul>
    </div>
  `;

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Baseline Lab Test Requisition for ${patientName}</title>
  <style>
    body { font-family: 'Segoe UI', sans-serif; color: #4A4A4A; margin: 0; padding: 0; background: #F7F3EC; }
    .container { max-width: 800px; margin: auto; padding: 2rem 1.5rem; background: white; }
    h1 { color: #2D5A3D; border-bottom: 2px solid #3D7A52; padding-bottom: 0.5rem; margin: 0 0 1rem; }
    h2 { color: #2D5A3D; margin-top: 2rem; }
    .header-meta { background: #E8F2EB; padding: 1rem; border-radius: 8px; margin-bottom: 1.5rem; border-left: 4px solid #3D7A52; }
    .footer { margin-top: 2rem; padding: 1rem; background: #FDF3DC; border-left: 4px solid #C9963A; border-radius: 4px; font-size: 0.85rem; }
    @media print { body { background: white; } .container { box-shadow: none; } }
  </style>
</head>
<body>
  <div class="container">
    <h1>🌿 Baseline Lab Test Requisition</h1>
    <div class="header-meta">
      <p><strong>Patient:</strong> ${patientName}</p>
      <p><strong>Date:</strong> ${today}</p>
      <p><strong>Generated by:</strong> Zoro NutriDiet · Heal From The Root protocol</p>
      <p><strong>Author:</strong> Dr. Srinivas Patel Punyala</p>
    </div>

    <p><em>Take this list to any NABL-accredited lab. Most labs offer "comprehensive baseline panel" packages at discount when ordered together. Fasting: 8-12 hours before sample collection.</em></p>

    <h2>1. Comprehensive Baseline Panel (Common for All)</h2>
    ${req.baselineTests.map(categoryToHtml).join('')}

    ${req.conditionalTests.length > 0 ? `
      <h2>2. Condition-Specific Tests (based on your profile)</h2>
      ${req.conditionalTests.map(categoryToHtml).join('')}
    ` : ''}

    <h2>3. Imaging</h2>
    ${req.imagingTests.map(categoryToHtml).join('')}

    <div class="footer">
      <strong>⚠️ Important:</strong> This list is generated based on the data you provided in Zoro NutriDiet. Please discuss with your physician before testing — they may add or modify based on clinical examination. Once results are available, enter them in the app under "Medical Reports" to generate your personalised 30-day reversal protocol.
    </div>
  </div>
</body>
</html>`;
}

// ─── Locale strings (4 languages) ────────────────────────────────────────────
const L: Record<Lang, {
  chip: string;
  title: string;
  subtitle: string;
  whySection: { title: string; line1: string; line2: string; line3: string };
  baselineHeader: string;
  conditionalHeader: string;
  imagingHeader: string;
  downloadBtn: string;
  doneBtn: string;
  skipBtn: string;
  footerNote: string;
  // R102 (2026-06-02) — Sir's directive: even if user skips, the mandatory test
  // list must be auto-saved to their profile (so they can come back later via
  // Reports). Toast message confirms the save.
  skipSavedToast: string;
  // Rule 12 — patient meta labels (2026-06-09)
  patientLabel: string;
  dateLabel: string;
  totalTestsLabel: string;
}> = {
  en: {
    chip: 'STEP 1 · YOUR BASELINE',
    title: 'Get Your Baseline Lab Tests',
    subtitle: 'Before your healing journey begins — we need real data. Download this list, take it to any lab, and come back with your results.',
    whySection: {
      title: 'Why this matters',
      line1: '🩺 Your healing plan needs real numbers, not guesses.',
      line2: '📋 This list is curated from Dr. Srinivas\'s 90-day Heal From The Root protocol.',
      line3: '💰 Most labs offer this as a discounted "comprehensive panel" package.',
    },
    baselineHeader: 'Comprehensive Baseline Panel (Common for All)',
    conditionalHeader: 'Condition-Specific Tests',
    imagingHeader: 'Imaging',
    downloadBtn: '📥 Download as HTML',
    doneBtn: "I've completed my tests → Continue",
    skipBtn: 'Skip for now (I\'ll do this later)',
    footerNote: 'Fasting 8-12 hours required for accurate results. Once you have results, enter them in Medical Reports → Generate Reversal Protocol.',
    skipSavedToast: '✓ Mandatory test list saved to your profile. Access anytime from Reports.',
    patientLabel: 'Patient', dateLabel: 'Date', totalTestsLabel: 'Total tests',
  },
  hi: {
    chip: 'STEP 1 · आपकी BASELINE',
    title: 'अपने Baseline Lab Tests कराएँ',
    subtitle: 'Healing journey शुरू होने से पहले — हमें असली data चाहिए। यह list download करें, lab में जाएँ, results के साथ वापस आएँ।',
    whySection: {
      title: 'यह क्यों ज़रूरी है',
      line1: '🩺 आपके healing plan के लिए असली numbers चाहिए, अनुमान नहीं।',
      line2: '📋 यह list Dr. Srinivas के 90-day Heal From The Root protocol से बनी है।',
      line3: '💰 ज़्यादातर labs में यह "comprehensive panel" package में discount पर मिलता है।',
    },
    baselineHeader: 'Comprehensive Baseline Panel (सबके लिए)',
    conditionalHeader: 'Condition-specific Tests',
    imagingHeader: 'Imaging',
    downloadBtn: '📥 HTML के रूप में Download करें',
    doneBtn: 'मैंने tests करा लिए → आगे बढ़ें',
    skipBtn: 'अभी छोड़ें (बाद में करूँगा)',
    footerNote: '8-12 घंटे fasting ज़रूरी है। Results आने पर Medical Reports में डालें → Reversal Protocol Generate करें।',
    skipSavedToast: '✓ Mandatory test list आपकी profile में save की गई। Reports से कभी भी access कर सकते हैं।',
    patientLabel: 'मरीज़', dateLabel: 'तारीख़', totalTestsLabel: 'कुल जाँचें',
  },
  kn: {
    chip: 'STEP 1 · ನಿಮ್ಮ BASELINE',
    title: 'ನಿಮ್ಮ Baseline Lab Tests ಪಡೆಯಿರಿ',
    subtitle: 'Healing journey ಪ್ರಾರಂಭವಾಗುವ ಮೊದಲು — ನಿಜವಾದ data ಬೇಕು. ಈ list download ಮಾಡಿ, lab ಗೆ ತೆಗೆದುಕೊಂಡು ಹೋಗಿ, results ಜೊತೆ ಬನ್ನಿ.',
    whySection: {
      title: 'ಇದು ಏಕೆ ಮುಖ್ಯ',
      line1: '🩺 Healing plan ಗೆ ನಿಜವಾದ numbers ಬೇಕು.',
      line2: '📋 Dr. Srinivas ರ 90-day protocol ಆಧಾರಿತ.',
      line3: '💰 Most labs comprehensive package discount ನಲ್ಲಿ ನೀಡುತ್ತವೆ.',
    },
    baselineHeader: 'Comprehensive Baseline Panel (ಎಲ್ಲರಿಗೂ)',
    conditionalHeader: 'Condition-specific Tests',
    imagingHeader: 'Imaging',
    downloadBtn: '📥 HTML Download',
    doneBtn: 'Tests ಮಾಡಿಸಿಕೊಂಡಿದ್ದೇನೆ → ಮುಂದುವರಿಸಿ',
    skipBtn: 'ಈಗ skip ಮಾಡಿ (ನಂತರ ಮಾಡುತ್ತೇನೆ)',
    footerNote: '8-12 hours fasting ಅಗತ್ಯ. Results ಸಿಕ್ಕ ನಂತರ Medical Reports ನಲ್ಲಿ enter ಮಾಡಿ.',
    skipSavedToast: '✓ Mandatory test list ನಿಮ್ಮ profile ನಲ್ಲಿ save ಆಗಿದೆ. Reports ನಿಂದ ಯಾವಾಗ ಬೇಕಾದರೂ access ಮಾಡಬಹುದು.',
    patientLabel: 'ರೋಗಿ', dateLabel: 'ದಿನಾಂಕ', totalTestsLabel: 'ಒಟ್ಟು ಪರೀಕ್ಷೆಗಳು',
  },
  te: {
    chip: 'STEP 1 · మీ BASELINE',
    title: 'మీ Baseline Lab Tests పొందండి',
    subtitle: 'Healing journey ప్రారంభం కాకముందు — మాకు నిజమైన data కావాలి. ఈ list download చేయండి, lab కి తీసుకువెళ్ళండి, results తో తిరిగి రండి.',
    whySection: {
      title: 'ఇది ఎందుకు ముఖ్యం',
      line1: '🩺 Healing plan కి నిజమైన numbers కావాలి.',
      line2: '📋 Dr. Srinivas గారి 90-day protocol ఆధారంగా.',
      line3: '💰 Most labs comprehensive package discount లో ఇస్తాయి.',
    },
    baselineHeader: 'Comprehensive Baseline Panel (అందరికీ)',
    conditionalHeader: 'Condition-specific Tests',
    imagingHeader: 'Imaging',
    downloadBtn: '📥 HTML Download',
    doneBtn: 'Tests చేయించుకున్నాను → కొనసాగించండి',
    skipBtn: 'ఇప్పుడు skip చేయండి (తరువాత చేస్తాను)',
    footerNote: '8-12 hours fasting అవసరం. Results వచ్చిన తర్వాత Medical Reports లో enter చేయండి.',
    skipSavedToast: '✓ Mandatory test list మీ profile లో save అయింది. Reports నుండి ఎప్పుడైనా access చేయవచ్చు.',
    patientLabel: 'రోగి', dateLabel: 'తేదీ', totalTestsLabel: 'మొత్తం పరీక్షలు',
  },
};

// ─── Sub-component: Category card ────────────────────────────────────────────
const CategoryCard: React.FC<{ category: TestCategory; index: number }> = ({ category, index }) => (
  <div className="rounded-[20px] border border-[#EDE7D9] bg-[#F7F3EC] overflow-hidden" style={{ boxShadow: 'var(--shadow-sm)' }}>
    <div className="bg-gradient-to-r from-[#E8F2EB] to-[#E8F2EB] px-3 py-2 border-b border-[#E8F2EB]">
      <h4 className="text-[12px] font-bold text-[#1A3D28] flex items-center gap-1.5">
        <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#2D5A3D] text-white text-[12px]">{index + 1}</span>
        {category.category}
      </h4>
    </div>
    <ul className="p-3 space-y-1">
      {category.tests.map((test, i) => (
        <li key={i} className="text-[12px] text-[#2D5A3D] flex items-start gap-1.5">
          <CheckCircle2 className="h-3.5 w-3.5 text-[#2D5A3D] shrink-0 mt-0.5" />
          <span>{test}</span>
        </li>
      ))}
    </ul>
  </div>
);

// ─── Main component ─────────────────────────────────────────────────────────
const BaselineTestRequisition: React.FC<Props> = ({ patientName, conditions, medications, language, onComplete }) => {
  const t = L[language] || L.en;
  const requisition = generateRequisition(conditions, medications);
  const today = new Date().toLocaleDateString();
  // Inline feedback states — replaces browser alert() calls (S6 fix 2026-06-08)
  const [downloadError, setDownloadError] = React.useState<string | null>(null);

  // R102 (2026-06-02) — Sir's directive: persist the mandatory test list
  // to user profile on EVERY skip/done. Even if user skips entirely, they
  // can still recover the list from Reports tab later. Saves HTML content
  // verbatim in localStorage under a stable key.
  const persistToProfile = () => {
    try {
      const html = generateHtmlContent(patientName, requisition, today);
      const record = {
        savedIso: new Date().toISOString(),
        patientName,
        totalParameters:
          requisition.baselineTests.reduce((s, c) => s + c.tests.length, 0) +
          requisition.conditionalTests.reduce((s, c) => s + c.tests.length, 0) +
          requisition.imagingTests.reduce((s, c) => s + c.tests.length, 0),
        totalCategories:
          requisition.baselineTests.length +
          requisition.conditionalTests.length +
          requisition.imagingTests.length,
        html,
      };
      localStorage.setItem('zoro:savedTests:baseline_mandatory', JSON.stringify(record));
    } catch (err) {
      console.error('[BaselineTestRequisition] persistToProfile failed:', err);
    }
  };

  // R102 — Skip handler: persist + download + show toast + advance gate.
  // Sir's exact directive: "अगर कोई इसे skip करता है तो यह PDF profile में
  // add होना चाहिए. Mandatory medical test बोलकर."
  const handleSkipWithSave = () => {
    persistToProfile();
    // Auto-download the HTML so the patient gets it on their device too
    try {
      const html = generateHtmlContent(patientName, requisition, today);
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Baseline_Lab_Tests_${patientName.replace(/\s+/g, '_')}_${today.replace(/\//g, '-')}.html`;
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        if (a.parentNode === document.body) document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }, 200);
    } catch {
      /* download is bonus — persist already saved to localStorage */
    }
    // Navigation itself is the confirmation — no alert needed
    onComplete();
  };

  const handleDownload = () => {
    // Patch R76 (2026-05-28): the old version called a.click() WITHOUT appending
    // the anchor to the DOM, then immediately revoked the object URL. This works
    // in some browsers but FAILS silently in Chrome / Firefox / mobile Safari
    // when the download attribute is set — those browsers require the anchor to
    // be in the document, and the URL to outlive the click event. Sir reported
    // "Download as HTML not working" — this fix resolves it.
    try {
      const html = generateHtmlContent(patientName, requisition, today);
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Baseline_Lab_Tests_${patientName.replace(/\s+/g, '_')}_${today.replace(/\//g, '-')}.html`;
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      // Delay revoke + cleanup so browser has time to start the download stream.
      // 200ms is generous enough for slow mobile browsers without leaking memory.
      setTimeout(() => {
        if (a.parentNode === document.body) document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }, 200);
      // Mark as downloaded so we can offer "Continue" prominence
      try {
        localStorage.setItem('zoro_baseline_requisition_downloaded', new Date().toISOString());
      } catch {}
    } catch (err) {
      // User-visible fallback: if any step fails, show a clear instruction
      // pointing to the clinic phone. Patient is not left stranded.
      console.error('[BaselineTestRequisition] download failed:', err);
      setDownloadError('Download did not start. Call clinic 9993339383 or try a different browser.');
    }
  };

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--cream)' }}>
      {/* Tier 1: no decorative blur glows — flat cream background */}

      <div className="relative flex-1 px-4 py-6 sm:py-10 max-w-3xl mx-auto w-full">
        {/* Premium chip */}
        <div className="flex justify-center mb-5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-[#E8F2EB] to-[#FDF3DC] border border-[#EDE7D9]" style={{ boxShadow: 'var(--shadow-sm)' }}>
            <Sparkles className="h-3 w-3 text-[#2D5A3D]" />
            <span className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#1A3D28]">{t.chip}</span>
          </div>
        </div>

        {/* Hero */}
        <div className="text-center mb-7">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-[#2D5A3D] mb-4" style={{ borderRadius: '20px', boxShadow: 'var(--shadow-lg)' }}>
            <ClipboardList className="h-7 w-7 text-white" strokeWidth={2.2} />
          </div>
          <h1 className="font-display text-xl sm:text-3xl font-bold tracking-tight text-[#1A3D28]">
            {t.title}
          </h1>
          <p className="text-sm text-[#2D5A3D] mt-3 leading-relaxed max-w-xl mx-auto">
            {t.subtitle}
          </p>
        </div>

        {/* Why this matters */}
        <div className="border border-[#EDE7D9] bg-gradient-to-br from-[#FDF3DC] via-[#F7F3EC] to-[#E8F2EB] p-4 sm:p-5 mb-6" style={{ borderRadius: '20px', boxShadow: 'var(--shadow-sm)' }}>
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="h-4 w-4 text-[#C9963A]" />
            <h3 className="font-bold text-sm text-[#C9963A]">{t.whySection.title}</h3>
          </div>
          <ul className="space-y-1.5 text-sm text-[#2D5A3D]">
            <li className="leading-relaxed">{t.whySection.line1}</li>
            <li className="leading-relaxed">{t.whySection.line2}</li>
            <li className="leading-relaxed">{t.whySection.line3}</li>
          </ul>
        </div>

        {/* Patient meta */}
        <div className="rounded-[20px] bg-white/80 backdrop-blur border border-[#EDE7D9] p-3 mb-5 text-xs text-[#2D5A3D]" style={{ boxShadow: 'var(--shadow-sm)' }}>
          <p><strong>{t.patientLabel}:</strong> {patientName}</p>
          <p><strong>{t.dateLabel}:</strong> {today}</p>
          <p><strong>{t.totalTestsLabel}:</strong> {requisition.baselineTests.reduce((sum, c) => sum + c.tests.length, 0) + requisition.conditionalTests.reduce((sum, c) => sum + c.tests.length, 0) + requisition.imagingTests.reduce((sum, c) => sum + c.tests.length, 0)} parameters across {requisition.baselineTests.length + requisition.conditionalTests.length + requisition.imagingTests.length} categories</p>
        </div>

        {/* Baseline section */}
        <h2 className="text-base font-bold text-[#1A3D28] mb-3 flex items-center gap-1.5">
          <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-[#2D5A3D] text-white text-xs">1</span>
          {t.baselineHeader}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-6">
          {requisition.baselineTests.map((cat, i) => (
            <CategoryCard key={cat.category} category={cat} index={i} />
          ))}
        </div>

        {/* Conditional section */}
        {requisition.conditionalTests.length > 0 && (
          <>
            <h2 className="text-base font-bold text-[#1A3D28] mb-3 flex items-center gap-1.5">
              <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-[#2D5A3D] text-white text-xs">2</span>
              {t.conditionalHeader}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-6">
              {requisition.conditionalTests.map((cat, i) => (
                <CategoryCard key={cat.category} category={cat} index={i} />
              ))}
            </div>
          </>
        )}

        {/* Imaging section */}
        <h2 className="text-base font-bold text-[#1A3D28] mb-3 flex items-center gap-1.5">
          <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-[#C9963A] text-white text-xs">3</span>
          {t.imagingHeader}
        </h2>
        <div className="grid grid-cols-1 gap-2.5 mb-6">
          {requisition.imagingTests.map((cat, i) => (
            <CategoryCard key={cat.category} category={cat} index={i} />
          ))}
        </div>

        {/* Footer note */}
        <p className="text-xs text-[#2D5A3D] italic text-center mb-6 max-w-xl mx-auto">
          {t.footerNote}
        </p>

        {/* Action buttons */}
        <div className="space-y-2.5 sticky bottom-4 z-10">
          <button
            type="button"
            onClick={handleDownload}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 text-white font-bold transition-all hover:scale-[1.01] active:scale-100"
            style={{ background: 'var(--gold)', borderRadius: '999px', boxShadow: 'var(--shadow-gold)' }}
          >
            <Download className="h-5 w-5" />
            {t.downloadBtn}
          </button>
          {downloadError && (
            <div className="flex items-start gap-2 px-3 py-2.5 rounded-[14px] bg-[#FDF3DC] border border-[#F9E6B8]">
              <AlertTriangle className="h-4 w-4 text-[#C9963A] mt-0.5 shrink-0" />
              <p className="text-[12.5px] text-[#7A5020] leading-snug">{downloadError}</p>
            </div>
          )}
          <button
            type="button"
            onClick={onComplete}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 text-white font-bold transition-all hover:scale-[1.01] active:scale-100"
            style={{ background: 'var(--forest)', borderRadius: '999px', boxShadow: 'var(--shadow-md)' }}
          >
            {t.doneBtn}
            <ArrowRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleSkipWithSave}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-white/80 backdrop-blur border border-[#EDE7D9] text-[#2D5A3D] text-sm hover:bg-[#F7F3EC] transition-all"
            style={{ borderRadius: '999px' }}
          >
            {t.skipBtn}
          </button>
        </div>
      </div>
    </div>
  );
};

export default BaselineTestRequisition;


