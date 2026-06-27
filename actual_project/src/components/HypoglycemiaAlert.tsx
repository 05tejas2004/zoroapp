// Clinical Safety: Hypoglycemia Alert
// Triggers on blood glucose < 70 mg/dL (warning) or < 54 mg/dL (ER block).
// For patients on Glimepiride or Insulin the threshold is raised to < 80 mg/dL
// because sulfonylureas + aggressive carb restriction dramatically increases
// hypoglycemia risk (ADA Standards of Care 2024).
//
// Pattern: same as HyperkalemiaERAlert — full-screen non-dismissible for < 54,
// dismissible banner for < 70 (or < 80 for high-risk meds).
// 4 languages: en / hi / te / kn. Rule 12 lockstep.
// Rule 5 — Patient Safety Is Sacred.

import React, { useState, useMemo } from 'react';
import { AlertTriangle, Phone, X } from 'lucide-react';
import type { HealthMetric, UserData } from '../types';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { CLINIC_CONFIG } from '../data/clinicConfig';

type Lang = 'en' | 'hi' | 'te' | 'kn';

// Date-only strings (YYYY-MM-DD, 10 chars) from HealthMonitor parse as UTC midnight.
// Allow 24h for those; for full ISO timestamps keep 6h clinical staleness window.
const STALE_HOURS_ISO = 6;
const STALE_HOURS_DATE_ONLY = 24;
const BANNER_ACK_PREFIX = 'zoro:hypo_banner_ack:';
const ER_ACK_PREFIX = 'zoro:hypo_er_ack:';

interface HypoglycemiaAlertProps {
  healthData: HealthMetric[];
  userData?: UserData | null;
  language?: Lang;
}

function readLang(): Lang {
  try {
    const stored = localStorage.getItem('zoro:language');
    if (stored === 'hindi') return 'hi';
    if (stored === 'telugu') return 'te';
    if (stored === 'kannada') return 'kn';
  } catch { /* ignore */ }
  return 'en';
}

const COPY: Record<Lang, {
  erTitle: string;
  erSubtitle: string;
  erBody: string;
  erBullet1: string;
  erBullet2: string;
  erBullet3: string;
  /** erBullet3 variant for high-risk medication patients (threshold 80 not 70). */
  erBullet3_highRisk: string;
  erAvoid: string;
  erAckText: string;
  erDismiss: string;
  bannerTitle: string;
  bannerBody: string;
  bannerDismiss: string;
  emergency: string;
  clinic: string;
}> = {
  en: {
    erTitle: 'LOW BLOOD SUGAR — ACT NOW',
    erSubtitle: 'Critical hypoglycemia detected',
    erBody: 'Your blood glucose is dangerously low. This requires IMMEDIATE action. Do NOT wait.',
    erBullet1: 'Eat 15g of fast-acting carbs RIGHT NOW: 4–5 glucose tablets, ½ cup fruit juice, or 3 teaspoons sugar in water.',
    erBullet2: 'Sit down or lie down — do NOT drive or operate machinery.',
    erBullet3: 'Recheck glucose after 15 minutes. If still < 70 mg/dL, repeat carbs and call clinic.',
    erBullet3_highRisk: 'Recheck glucose after 15 minutes. If still < 80 mg/dL, repeat carbs and call clinic immediately. (High-risk medication — threshold is 80 mg/dL, not 70.)',
    erAvoid: 'Do NOT take extra insulin or skip the carbs. Untreated hypoglycemia can cause seizures, unconsciousness, or death.',
    erAckText: 'I have eaten fast-acting carbs and will recheck my glucose in 15 minutes.',
    erDismiss: 'Acknowledge and dismiss',
    bannerTitle: 'Blood sugar low',
    bannerBody: 'Glucose reading is below safe range. Eat 15g fast carbs (glucose tablets / juice / sugar-water) and recheck in 15 min.',
    bannerDismiss: 'Acknowledged',
    emergency: 'Ambulance (India): 108',
    clinic: 'Clinic',
  },
  hi: {
    erTitle: 'रक्त शर्करा बहुत कम — अभी कार्रवाई करें',
    erSubtitle: 'गंभीर hypoglycemia पाई गई',
    erBody: 'आपकी blood glucose खतरनाक स्तर पर है। तुरंत कदम उठाएँ। प्रतीक्षा न करें।',
    erBullet1: 'अभी 15g fast carbs खाएँ: 4–5 glucose tablets, आधा कप fruit juice, या 3 चम्मच चीनी पानी में।',
    erBullet2: 'बैठ जाएँ या लेट जाएँ — गाड़ी न चलाएँ।',
    erBullet3: '15 मिनट बाद glucose फिर से जाँचें। अगर अभी भी < 70 हो तो carbs फिर खाएँ और clinic call करें।',
    erBullet3_highRisk: '15 मिनट बाद glucose फिर से जाँचें। अगर अभी भी < 80 हो तो carbs फिर खाएँ और तुरंत clinic call करें। (High-risk दवा — threshold 80 mg/dL है, 70 नहीं।)',
    erAvoid: 'अतिरिक्त insulin न लें। untreated hypoglycemia से दौरे, बेहोशी या मृत्यु हो सकती है।',
    erAckText: 'मैंने fast carbs खा लिए हैं और 15 मिनट बाद glucose दोबारा जाँचूँगा/जाँचूँगी।',
    erDismiss: 'स्वीकार करें और बंद करें',
    bannerTitle: 'रक्त शर्करा कम है',
    bannerBody: 'glucose reading सुरक्षित स्तर से नीचे है। 15g fast carbs खाएँ और 15 मिनट बाद फिर जाँचें।',
    bannerDismiss: 'समझ लिया',
    emergency: 'एम्बुलेंस: 108',
    clinic: 'क्लीनिक',
  },
  te: {
    erTitle: 'రక్త పంచదార చాలా తక్కువ — ఇప్పుడే చర్య తీసుకోండి',
    erSubtitle: 'తీవ్రమైన hypoglycemia గుర్తించబడింది',
    erBody: 'మీ blood glucose చాలా తక్కువగా ఉంది. వెంటనే చర్య తీసుకోండి. ఆగకండి.',
    erBullet1: 'ఇప్పుడే 15g fast carbs తినండి: 4–5 glucose tablets, అర కప్పు fruit juice, లేదా 3 చెంచాల చక్కెర నీటిలో.',
    erBullet2: 'కూర్చోండి లేదా పడుకోండి — వాహనం నడపకండి.',
    erBullet3: '15 నిమిషాల తర్వాత glucose మళ్ళీ పరీక్షించండి. ఇంకా < 70 అయితే మళ్ళీ carbs తినండి, clinic కి call చేయండి.',
    erBullet3_highRisk: '15 నిమిషాల తర్వాత glucose మళ్ళీ పరీక్షించండి. ఇంకా < 80 అయితే మళ్ళీ carbs తినండి మరియు వెంటనే clinic కి call చేయండి. (High-risk మందు — threshold 80 mg/dL, 70 కాదు.)',
    erAvoid: 'అదనపు insulin తీసుకోకండి. చికిత్స చేయని hypoglycemia వల్ల మూర్ఛలు, స్పృహ కోల్పోవడం జరగవచ్చు.',
    erAckText: 'నేను fast carbs తిన్నాను మరియు 15 నిమిషాల తర్వాత glucose మళ్ళీ పరీక్షిస్తాను.',
    erDismiss: 'అంగీకరించి మూసివేయండి',
    bannerTitle: 'రక్త పంచదార తక్కువగా ఉంది',
    bannerBody: 'glucose reading సురక్షిత పరిధి కంటే తక్కువగా ఉంది. 15g fast carbs తినండి మరియు 15 నిమిషాల తర్వాత మళ్ళీ పరీక్షించండి.',
    bannerDismiss: 'అర్థమైంది',
    emergency: 'అంబులెన్స్: 108',
    clinic: 'క్లినిక్',
  },
  kn: {
    erTitle: 'ರಕ್ತದ ಸಕ್ಕರೆ ತುಂಬಾ ಕಡಿಮೆ — ಈಗಲೇ ಕ್ರಮ ತೆಗೆಯಿರಿ',
    erSubtitle: 'ತೀವ್ರ hypoglycemia ಪತ್ತೆಯಾಗಿದೆ',
    erBody: 'ನಿಮ್ಮ blood glucose ಅಪಾಯಕಾರಿ ಮಟ್ಟದಲ್ಲಿದೆ. ತಕ್ಷಣ ಕ್ರಮ ತೆಗೆಯಿರಿ. ಕಾಯಬೇಡಿ.',
    erBullet1: 'ಈಗಲೇ 15g fast carbs ತಿನ್ನಿ: 4–5 glucose tablets, ಅರ್ಧ ಕಪ್ fruit juice, ಅಥವಾ 3 ಚಮಚ ಸಕ್ಕರೆ ನೀರಿನಲ್ಲಿ.',
    erBullet2: 'ಕೂರಿ ಅಥವಾ ಮಲಗಿ — ವಾಹನ ಚಾಲನೆ ಮಾಡಬೇಡಿ.',
    erBullet3: '15 ನಿಮಿಷಗಳ ನಂತರ glucose ಮತ್ತೆ ಪರೀಕ್ಷಿಸಿ. ಇನ್ನೂ < 70 ಇದ್ದರೆ ಮತ್ತೆ carbs ತಿನ್ನಿ ಮತ್ತು clinic ಗೆ ಕರೆ ಮಾಡಿ.',
    erBullet3_highRisk: '15 ನಿಮಿಷಗಳ ನಂತರ glucose ಮತ್ತೆ ಪರೀಕ್ಷಿಸಿ. ಇನ್ನೂ < 80 ಇದ್ದರೆ ಮತ್ತೆ carbs ತಿನ್ನಿ ಮತ್ತು ತಕ್ಷಣ clinic ಗೆ ಕರೆ ಮಾಡಿ. (High-risk ಔಷಧ — threshold 80 mg/dL, 70 ಅಲ್ಲ.)',
    erAvoid: 'ಹೆಚ್ಚಿನ insulin ತೆಗೆದುಕೊಳ್ಳಬೇಡಿ. ಚಿಕಿತ್ಸೆ ಮಾಡದ hypoglycemia ಅಪಸ್ಮಾರ, ಪ್ರಜ್ಞಾಹೀನತೆ ಅಥವಾ ಮರಣಕ್ಕೆ ಕಾರಣವಾಗಬಹುದು.',
    erAckText: 'ನಾನು fast carbs ತಿಂದಿದ್ದೇನೆ ಮತ್ತು 15 ನಿಮಿಷಗಳ ನಂತರ glucose ಮತ್ತೆ ಪರೀಕ್ಷಿಸುತ್ತೇನೆ.',
    erDismiss: 'ಒಪ್ಪಿಕೊಂಡು ಮುಚ್ಚಿ',
    bannerTitle: 'ರಕ್ತದ ಸಕ್ಕರೆ ಕಡಿಮೆಯಾಗಿದೆ',
    bannerBody: 'glucose reading ಸುರಕ್ಷಿತ ಮಿತಿಗಿಂತ ಕಡಿಮೆಯಾಗಿದೆ. 15g fast carbs ತಿನ್ನಿ ಮತ್ತು 15 ನಿಮಿಷಗಳ ನಂತರ ಮತ್ತೆ ಪರೀಕ್ಷಿಸಿ.',
    bannerDismiss: 'ಅರ್ಥವಾಯಿತು',
    emergency: 'ಆಂಬ್ಯುಲೆನ್ಸ್: 108',
    clinic: 'ಕ್ಲಿನಿಕ್',
  },
};

function isHighRiskMedication(medications?: string): boolean {
  if (!medications) return false;
  const m = medications.toLowerCase();
  return /\bglimepiride\b|\bamaryl\b|\bglipizide\b|\bglyburide\b|\bglibenclamide\b|\bdaonil\b|\binsulin\b|\bwosulin\b|\blantus\b|\bhumalog\b|\bnovorapid\b/.test(m);
}

const HypoglycemiaAlert: React.FC<HypoglycemiaAlertProps> = ({
  healthData,
  userData,
  language,
}) => {
  const lang = language ?? readLang();
  const t = COPY[lang] ?? COPY.en;

  const highRisk = isHighRiskMedication(userData?.medications);
  // High-risk meds (sulfonylureas, insulin): threshold is 80 mg/dL for warning,
  // 60 mg/dL for ER block. Standard threshold: 70 / 54 mg/dL.
  const warningThreshold = highRisk ? 80 : 70;
  const erThreshold = highRisk ? 60 : 54;

  const latestLow = useMemo(() => {
    return healthData
      .filter(m => m.type === 'glucose')
      .filter(m => {
        const v = parseFloat(m.value);
        return !Number.isNaN(v) && v < warningThreshold;
      })
      .filter(m => {
        const ms = new Date(m.date).getTime();
        if (Number.isNaN(ms)) return false;
        const ageHours = (Date.now() - ms) / (1000 * 60 * 60);
        // date-only strings (e.g. '2026-06-06') parse as UTC midnight, so give them 24h
        const isDateOnly = m.date.length === 10;
        return ageHours <= (isDateOnly ? STALE_HOURS_DATE_ONLY : STALE_HOURS_ISO);
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0] ?? null;
  }, [healthData, warningThreshold]);

  const glucoseValue = latestLow ? parseFloat(latestLow.value) : null;
  const isER = glucoseValue !== null && glucoseValue < erThreshold;

  const erAckKey = latestLow ? `${ER_ACK_PREFIX}${latestLow.id}` : null;
  const bannerAckKey = latestLow ? `${BANNER_ACK_PREFIX}${latestLow.id}` : null;

  const alreadyAckedER = erAckKey ? (() => {
    try { return localStorage.getItem(erAckKey) === '1'; } catch { return false; }
  })() : false;

  const alreadyAckedBanner = bannerAckKey ? (() => {
    try { return localStorage.getItem(bannerAckKey) === '1'; } catch { return false; }
  })() : false;

  const [erAcked, setErAcked] = useState(alreadyAckedER);
  const [erCheckChecked, setErCheckChecked] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(alreadyAckedBanner);

  const containerRef = useFocusTrap<HTMLDivElement>({ active: isER && !erAcked, dismissible: false });

  if (!latestLow || glucoseValue === null) return null;

  // ── ER BLOCK (< erThreshold) ──────────────────────────────────────────────
  if (isER && !erAcked) {
    const handleErAck = () => {
      if (!erCheckChecked || !erAckKey) return;
      try { localStorage.setItem(erAckKey, '1'); } catch { /* ignore */ }
      setErAcked(true);
    };
    return (
      <div
        ref={containerRef}
        className="fixed inset-0 z-[9999] bg-orange-950/95 backdrop-blur-sm flex items-center justify-center p-4"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="hypo-er-title"
        aria-describedby="hypo-er-body"
      >
        <div className="bg-white max-w-lg w-full rounded-[20px] shadow-2xl border-4 border-orange-500 overflow-hidden">
          <div className="bg-orange-500 text-white p-5 flex items-center gap-3">
            <AlertTriangle className="h-10 w-10 shrink-0" aria-hidden="true" />
            <div>
              <h2 id="hypo-er-title" className="text-xl font-extrabold uppercase tracking-wide">
                {t.erTitle}
              </h2>
              <p className="text-sm opacity-95">{t.erSubtitle}</p>
            </div>
          </div>

          <div id="hypo-er-body" className="p-5 space-y-4 text-[#1A3D28]">
            <div className="bg-orange-50 border-2 border-orange-300 rounded-lg p-4">
              <p className="text-xl sm:text-2xl font-bold text-orange-700">
                Blood Glucose: {glucoseValue.toFixed(0)} mg/dL
              </p>
              <p className="text-sm text-orange-800 mt-1">
                (Measured: {new Date(latestLow.date).toLocaleString('en-IN', {
                  day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit',
                })})
                {highRisk && <span className="ml-2 font-semibold text-orange-700">⚠ High-risk medication detected</span>}
              </p>
            </div>

            <p className="font-bold text-orange-700">{t.erBody}</p>

            <ol className="space-y-2 text-sm leading-relaxed list-decimal list-inside">
              <li className="font-semibold">{t.erBullet1}</li>
              <li>{t.erBullet2}</li>
              <li>{highRisk ? t.erBullet3_highRisk : t.erBullet3}</li>
            </ol>

            <div className="bg-red-50 border border-red-300 rounded-lg p-3 text-sm text-red-800">
              {t.erAvoid}
            </div>

            <div className="bg-amber-50 border border-amber-300 rounded-lg p-3 space-y-2">
              <p className="text-xs font-bold uppercase tracking-wide text-amber-900">Emergency</p>
              <div className="flex flex-col gap-1.5 text-sm">
                <a href="tel:108" className="flex items-center gap-2 font-bold text-amber-900 hover:underline">
                  <Phone className="h-4 w-4" /> {t.emergency}
                </a>
                <a
                  href={`tel:+91${CLINIC_CONFIG.phoneNumbers[0]}`}
                  className="flex items-center gap-2 font-semibold text-amber-900 hover:underline"
                >
                  <Phone className="h-4 w-4" /> {t.clinic}: {CLINIC_CONFIG.phoneNumbers[0]}
                </a>
              </div>
            </div>

            <label htmlFor="hypo-er-ack" className="flex items-start gap-2 cursor-pointer pt-2 border-t border-[#EDE7D9]">
              <input
                id="hypo-er-ack"
                type="checkbox"
                checked={erCheckChecked}
                onChange={e => setErCheckChecked(e.target.checked)}
                className="mt-1 h-5 w-5 cursor-pointer accent-orange-500"
              />
              <span className="text-sm text-[#1A3D28]">{t.erAckText}</span>
            </label>

            <button
              type="button"
              onClick={handleErAck}
              disabled={!erCheckChecked}
              className={`w-full py-3 rounded-lg font-bold text-base transition-colors ${
                erCheckChecked
                  ? 'bg-[#C9963A] hover:bg-[#A07830] text-white'
                  : 'bg-[#EDE7D9] text-[#7A9A82] cursor-not-allowed'
              }`}
            >
              {t.erDismiss}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── WARNING BANNER (< warningThreshold but >= erThreshold) ────────────────
  if (!isER && !bannerDismissed) {
    const handleBannerDismiss = () => {
      if (bannerAckKey) {
        try { localStorage.setItem(bannerAckKey, '1'); } catch { /* ignore */ }
      }
      setBannerDismissed(true);
    };
    return (
      <div
        role="alert"
        className="fixed top-16 left-0 right-0 z-50 mx-3 mt-1"
      >
        <div className="bg-orange-50 border-2 border-orange-400 rounded-[20px] p-3 flex items-start gap-3 shadow-lg">
          <AlertTriangle className="h-5 w-5 text-orange-600 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-orange-800">
              {t.bannerTitle} — {glucoseValue.toFixed(0)} mg/dL
              {highRisk && <span className="ml-1 text-xs">(high-risk med)</span>}
            </p>
            <p className="text-xs text-orange-700 mt-0.5">{t.bannerBody}</p>
          </div>
          <button
            type="button"
            onClick={handleBannerDismiss}
            className="shrink-0 text-xs font-bold text-orange-700 bg-orange-100 hover:bg-orange-200 px-2 py-1 rounded-lg transition"
            aria-label={t.bannerDismiss}
          >
            {t.bannerDismiss}
          </button>
          <button
            type="button"
            onClick={handleBannerDismiss}
            className="shrink-0 text-orange-500 hover:text-orange-700 transition"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  return null;
};

export default HypoglycemiaAlert;
