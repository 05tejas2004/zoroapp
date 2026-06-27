// Clinical Safety Sprint (2026-06-07) — Risk #6
// Hyponatremia (Sodium < 125 mEq/L) blocking ER overlay.
//
// Sodium classification:
//   Na 130–135 mEq/L → Mild hyponatremia (monitor)
//   Na 125–129 mEq/L → Moderate (medical evaluation same day)
//   Na < 125 mEq/L   → Severe → brain swelling, seizures, coma, death (THIS ALERT)
//   Na < 120 mEq/L   → Critical → herniation risk within hours
//
// Mechanism: Low sodium → osmotic gradient reverses → water enters brain cells →
// cerebral oedema → seizures → brain herniation → death.
//
// ⚠ CRITICAL PROTOCOL NOTE FOR SIR'S APP:
// Sir's Heal-From-The-Root protocol includes high water intake (liquid phase —
// 2.5–3L/day), coconut water, and lemon water. For most patients this is
// therapeutic. But in patients with SIADH, heart failure on diuretics, or CKD,
// excess free water WORSENS hyponatremia. This alert must instruct patients to
// STOP excess water and NOT start the liquid phase until sodium is corrected.
//
// Sir's patient population at risk:
//   - HTN patients on thiazide diuretics (hydrochlorothiazide most common cause)
//   - Heart failure on loop diuretics (furosemide/torsemide)
//   - CKD patients (impaired sodium handling)
//   - Elderly patients (reduced renal concentrating ability)
//   - SIADH (cancer, lung TB, brain disease, hypothyroidism, SSRIs)
//   - Post-surgical patients
//
// Triggers:
//   - Latest 'sodium' HealthMetric value < 125 mEq/L
//   - Measurement within last 7 days
//
// Rule 12: 4-language lockstep en/hi/te/kn.

import React, { useState, useMemo } from 'react';
import { AlertTriangle, Phone } from 'lucide-react';
import type { HealthMetric } from '../types';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { CLINIC_CONFIG } from '../data/clinicConfig';

const ACK_STORAGE_PREFIX = 'zoro:sodium_emergency_ack:';
const STALE_DAYS = 7;
const CRISIS_THRESHOLD = 125; // mEq/L
const CRITICAL_THRESHOLD = 120; // mEq/L — herniation risk

type Lang = 'en' | 'hi' | 'te' | 'kn';

function readLang(): Lang {
  try {
    const s = localStorage.getItem('zoro:language');
    if (s === 'hindi') return 'hi';
    if (s === 'telugu') return 'te';
    if (s === 'kannada') return 'kn';
  } catch { /* ignore */ }
  return 'en';
}

const COPY: Record<Lang, {
  erTitle: string;
  erSubtitle: string;
  erBody: string;
  erCritical: string;
  erInstruction: string;
  erProtocolStop: string;
  erWait: string;
  erAckText: string;
  erDismiss: string;
  emergencyLabel: string;
}> = {
  en: {
    erTitle: 'Medical Emergency',
    erSubtitle: 'Critically Low Blood Sodium Detected',
    erBody: 'Sodium below 125 mEq/L causes brain swelling. Symptoms include severe headache, confusion, vomiting, seizures, and — if untreated — coma or death. This requires immediate hospital treatment with controlled IV sodium correction.',
    erCritical: 'If sodium is below 120 mEq/L, or you have a seizure, loss of consciousness, or cannot speak properly — call ambulance (108) IMMEDIATELY.',
    erInstruction: 'Go to the nearest emergency room NOW. Do NOT attempt to correct sodium at home. Rapid self-correction (eating excess salt) is as dangerous as the low sodium itself.',
    erProtocolStop: '🛑 PROTOCOL PAUSE: Stop the Zoro liquid phase (coconut water, lemon water, high water intake) until your doctor corrects sodium and clears you. Excess free water worsens low sodium.',
    erWait: 'While waiting: sit or lie with head slightly elevated. Restrict all fluids — do not drink extra water. A small amount of salty food (rock salt in water, salted buttermilk) is safer than plain water. Do not take any diuretics (water pills) until reviewed.',
    erAckText: 'I understand this is a medical emergency. I will go to hospital immediately and pause the diet protocol until my sodium is corrected.',
    erDismiss: 'Dismiss alert (acknowledgement required)',
    emergencyLabel: 'Emergency contacts',
  },
  hi: {
    erTitle: 'चिकित्सा आपातकाल',
    erSubtitle: 'खतरनाक रूप से कम blood sodium पाया गया',
    erBody: '125 mEq/L से कम sodium मस्तिष्क में सूजन पैदा करता है। लक्षणों में तेज सिरदर्द, भ्रम, उल्टी, दौरे, और — उपचार के बिना — कोमा या मृत्यु शामिल हैं। इसके लिए controlled IV sodium correction के साथ तत्काल अस्पताल उपचार आवश्यक है।',
    erCritical: 'यदि sodium 120 mEq/L से कम हो, या दौरा पड़े, बेहोशी आए, या सही से बोलने में तकलीफ हो — तुरंत ambulance (108) बुलाएँ।',
    erInstruction: 'अभी तुरंत नजदीकी emergency room जाएँ। घर पर sodium ठीक करने की कोशिश न करें। खुद ज़्यादा नमक खाना उतना ही खतरनाक है जितना कम sodium।',
    erProtocolStop: '🛑 PROTOCOL रोकें: Sodium ठीक होने और डॉक्टर की अनुमति मिलने तक Zoro liquid phase (coconut water, lemon water, ज़्यादा पानी पीना) बंद करें। अतिरिक्त पानी कम sodium को और बिगाड़ता है।',
    erWait: 'प्रतीक्षा के दौरान: सिर थोड़ा ऊंचा रखकर बैठें या लेटें। सभी fluids सीमित करें — अतिरिक्त पानी न पिएँ। सादे पानी की जगह थोड़ा नमकीन भोजन (सेंधा नमक वाला पानी, नमकीन छाछ) बेहतर है। डॉक्टर की समीक्षा होने तक कोई भी diuretic (पानी की गोली) न लें।',
    erAckText: 'मैं समझता/समझती हूँ कि यह medical emergency है। मैं तुरंत अस्पताल जाऊँगा/जाऊँगी और sodium ठीक होने तक diet protocol रोकूँगा/रोकूँगी।',
    erDismiss: 'alert बंद करें (acknowledgement आवश्यक है)',
    emergencyLabel: 'आपातकालीन संपर्क',
  },
  te: {
    erTitle: 'వైద్య అత్యవసరం',
    erSubtitle: 'ప్రమాదకరంగా తక్కువ blood sodium గుర్తించబడింది',
    erBody: '125 mEq/L కంటే తక్కువ sodium మెదడులో వాపు కలిగిస్తుంది. లక్షణాలలో తీవ్రమైన తలనొప్పి, అయోమయం, వాంతులు, మూర్ఛలు, మరియు — చికిత్స లేకుంటే — కోమా లేదా మరణం ఉన్నాయి. దీనికి controlled IV sodium correction తో వెంటనే ఆసుపత్రి చికిత్స అవసరం.',
    erCritical: 'Sodium 120 mEq/L కంటే తక్కువగా ఉంటే, లేదా మూర్ఛ వస్తే, స్పృహ కోల్పోతే, లేదా సరిగ్గా మాట్లాడలేకపోతే — వెంటనే ambulance (108) పిలవండి.',
    erInstruction: 'ఇప్పుడే దగ్గరలోని emergency room కి వెళ్ళండి. ఇంట్లో sodium సరిచేయడానికి ప్రయత్నించకండి. అదనంగా నప్పు తినడం తక్కువ sodium అంతే ప్రమాదకరం.',
    erProtocolStop: '🛑 PROTOCOL ఆపండి: Sodium సరిపడే వరకు మరియు డాక్టర్ అనుమతి వచ్చే వరకు Zoro liquid phase (coconut water, lemon water, ఎక్కువ నీళ్ళు తాగడం) ఆపండి. అదనపు నీళ్ళు తక్కువ sodium ను మరింత దిగజార్చుతాయి.',
    erWait: 'వేచి ఉండే సమయంలో: తల కొంచెం పైకి ఉంచి కూర్చోండి లేదా పడుకోండి. అన్ని fluids పరిమితం చేయండి — అదనంగా నీళ్ళు తాగకండి. సాదా నీళ్ళ కంటే కొద్దిగా నప్పు ఆహారం (rock salt నీళ్ళు, నప్పు మజ్జిగ) మేలు. సమీక్ష జరిగే వరకు ఏ diuretic (నీళ్ళ మాత్ర) వాడకండి.',
    erAckText: 'ఇది వైద్య అత్యవసరం అని నాకు అర్థమైంది. నేను వెంటనే ఆసుపత్రికి వెళ్తాను మరియు sodium సరిపడే వరకు diet protocol ఆపుతాను.',
    erDismiss: 'alert మూసివేయండి (acknowledgement తప్పనిసరి)',
    emergencyLabel: 'అత్యవసర సంప్రదింపులు',
  },
  kn: {
    erTitle: 'ವೈದ್ಯಕೀಯ ತುರ್ತು',
    erSubtitle: 'ಅಪಾಯಕಾರಿಯಾಗಿ ಕಡಿಮೆ blood sodium ಪತ್ತೆಯಾಗಿದೆ',
    erBody: '125 mEq/L ಗಿಂತ ಕಡಿಮೆ sodium ಮೆದುಳಿನಲ್ಲಿ ಊತ ಉಂಟುಮಾಡುತ್ತದೆ. ಲಕ್ಷಣಗಳಲ್ಲಿ ತೀವ್ರ ತಲೆನೋವು, ಗೊಂದಲ, ವಾಂತಿ, ಅಪಸ್ಮಾರ, ಮತ್ತು — ಚಿಕಿತ್ಸೆ ಇಲ್ಲದೆ — ಕೋಮಾ ಅಥವಾ ಮರಣ ಸೇರಿವೆ. ಇದಕ್ಕೆ controlled IV sodium correction ಜೊತೆ ತಕ್ಷಣ ಆಸ್ಪತ್ರೆ ಚಿಕಿತ್ಸೆ ಅಗತ್ಯ.',
    erCritical: 'Sodium 120 mEq/L ಗಿಂತ ಕಡಿಮೆ ಇದ್ದರೆ, ಅಥವಾ ಅಪಸ್ಮಾರ ಬಂದರೆ, ಪ್ರಜ್ಞಾಹೀನತೆ, ಅಥವಾ ಸರಿಯಾಗಿ ಮಾತನಾಡಲು ಕಷ್ಟವಾದರೆ — ತಕ್ಷಣ ambulance (108) ಗೆ ಕರೆ ಮಾಡಿ.',
    erInstruction: 'ಈಗಲೇ ಹತ್ತಿರದ emergency room ಗೆ ಹೋಗಿ. ಮನೆಯಲ್ಲಿ sodium ಸರಿಪಡಿಸಲು ಪ್ರಯತ್ನಿಸಬೇಡಿ. ಹೆಚ್ಚು ಉಪ್ಪು ತಿನ್ನುವುದು ಕಡಿಮೆ sodium ಅಷ್ಟೇ ಅಪಾಯಕಾರಿ.',
    erProtocolStop: '🛑 PROTOCOL ನಿಲ್ಲಿಸಿ: Sodium ಸರಿಯಾಗುವವರೆಗೆ ಮತ್ತು ವೈದ್ಯರ ಅನುಮತಿ ಸಿಗುವವರೆಗೆ Zoro liquid phase (coconut water, lemon water, ಹೆಚ್ಚು ನೀರು ಕುಡಿಯುವುದು) ನಿಲ್ಲಿಸಿ. ಅಧಿಕ ನೀರು ಕಡಿಮೆ sodium ಅನ್ನು ಇನ್ನಷ್ಟು ಹದಗೆಡಿಸುತ್ತದೆ.',
    erWait: 'ಕಾಯುವ ಸಮಯದಲ್ಲಿ: ತಲೆ ಸ್ವಲ್ಪ ಎತ್ತರಿಸಿ ಕೂರಿ ಅಥವಾ ಮಲಗಿ. ಎಲ್ಲಾ fluids ಮಿತಿಗೊಳಿಸಿ — ಹೆಚ್ಚು ನೀರು ಕುಡಿಯಬೇಡಿ. ಸಾದಾ ನೀರಿಗಿಂತ ಸ್ವಲ್ಪ ಉಪ್ಪು ಆಹಾರ (rock salt ನೀರು, ಉಪ್ಪು ಮಜ್ಜಿಗೆ) ಸುರಕ್ಷಿತ. ವಿಮರ್ಶೆ ನಡೆಯುವವರೆಗೆ ಯಾವುದೇ diuretic (ನೀರಿನ ಮಾತ್ರೆ) ತೆಗೆದುಕೊಳ್ಳಬೇಡಿ.',
    erAckText: 'ಇದು ವೈದ್ಯಕೀಯ ತುರ್ತು ಎಂದು ನನಗೆ ಅರ್ಥವಾಗಿದೆ. ನಾನು ತಕ್ಷಣ ಆಸ್ಪತ್ರೆಗೆ ಹೋಗುತ್ತೇನೆ ಮತ್ತು sodium ಸರಿಯಾಗುವವರೆಗೆ diet protocol ನಿಲ್ಲಿಸುತ್ತೇನೆ.',
    erDismiss: 'alert ಮುಚ್ಚಿ (acknowledgement ಅಗತ್ಯ)',
    emergencyLabel: 'ತುರ್ತು ಸಂಪರ್ಕಗಳು',
  },
};

interface HyponatremiaERAlertProps {
  healthData: HealthMetric[];
  language?: Lang;
}

const HyponatremiaERAlert: React.FC<HyponatremiaERAlertProps> = ({ healthData, language }) => {
  const lang = language ?? readLang();
  const t = COPY[lang] ?? COPY.en;

  const latestCrisis = useMemo(() => {
    const crises = healthData
      .filter(m => m.type === 'sodium')
      .filter(m => {
        const v = parseFloat(m.value);
        return !Number.isNaN(v) && v < CRISIS_THRESHOLD;
      })
      .filter(m => {
        const ms = new Date(m.date).getTime();
        if (Number.isNaN(ms)) return false;
        const ageDays = (Date.now() - ms) / (1000 * 60 * 60 * 24);
        return ageDays <= STALE_DAYS;
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    return crises[0] ?? null;
  }, [healthData]);

  const ackKey = latestCrisis ? `${ACK_STORAGE_PREFIX}${latestCrisis.id}` : null;
  const alreadyAcked = ackKey
    ? (() => { try { return localStorage.getItem(ackKey) === '1'; } catch { return false; } })()
    : false;

  const [acknowledged, setAcknowledged] = useState(alreadyAcked);
  const [acknowledgeChecked, setAcknowledgeChecked] = useState(false);

  if (!latestCrisis || acknowledged) return null;

  const naValue = parseFloat(latestCrisis.value);
  const isCritical = naValue < CRITICAL_THRESHOLD;

  const handleAcknowledge = () => {
    if (!acknowledgeChecked || !ackKey) return;
    try { localStorage.setItem(ackKey, '1'); } catch { /* ignore */ }
    setAcknowledged(true);
  };

  const containerRef = useFocusTrap<HTMLDivElement>({
    active: true,
    dismissible: false,
  });

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-[9999] bg-red-950/95 backdrop-blur-sm flex items-center justify-center p-4"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="hyponatremia-title"
      aria-describedby="hyponatremia-body"
    >
      <div className="bg-[#F7F3EC] max-w-lg w-full rounded-[20px] shadow-2xl border-4 border-red-600 overflow-hidden animate-fade-in">
        {/* Header */}
        <div className="bg-red-600 text-white p-5 flex items-center gap-3">
          <AlertTriangle className="h-10 w-10 shrink-0" aria-hidden="true" />
          <div>
            <h2 id="hyponatremia-title" className="text-xl font-extrabold uppercase tracking-wide">
              {t.erTitle}
            </h2>
            <p className="text-sm opacity-95">{t.erSubtitle}</p>
          </div>
        </div>

        {/* Body */}
        <div id="hyponatremia-body" className="p-5 space-y-4 text-[#1A3D28]">

          {/* Na reading */}
          <div className="bg-red-50 border-2 border-red-300 rounded-lg p-4">
            <p className="text-xl sm:text-2xl font-bold text-red-700">
              Serum Sodium: {naValue.toFixed(1)} mEq/L
              {isCritical && <span className="ml-2 text-sm animate-pulse">⚠ CRITICAL</span>}
            </p>
            <p className="text-xs text-red-700 mt-1">
              (Measured on {new Date(latestCrisis.date).toLocaleDateString('en-IN', {
                day: '2-digit', month: 'short', year: 'numeric',
              })})
            </p>
            <p className="text-xs text-red-800 mt-1 font-semibold">
              Normal: 135–145 mEq/L · Severe: &lt;125 · Critical: &lt;{CRITICAL_THRESHOLD} mEq/L
            </p>
          </div>

          <div className="space-y-3 text-sm leading-relaxed">
            <p className="font-bold text-red-700">{t.erBody}</p>

            {/* Critical threshold warning */}
            <div className="bg-red-100 border-l-4 border-red-700 rounded-r-lg p-3 text-xs text-red-900 font-semibold">
              🚨 {t.erCritical}
            </div>

            <p><strong>{t.erInstruction}</strong></p>

            {/* Protocol stop — unique to this alert */}
            <div className="bg-amber-50 border-l-4 border-amber-500 rounded-r-lg p-3 text-xs text-amber-900 font-semibold">
              {t.erProtocolStop}
            </div>

            <p className="text-[#2D5A3D]">{t.erWait}</p>
          </div>

          {/* Emergency contacts */}
          <div className="bg-amber-50 border border-amber-300 rounded-lg p-3 space-y-2">
            <p className="text-xs font-bold uppercase tracking-wide text-amber-900">
              {t.emergencyLabel}
            </p>
            <div className="flex flex-col gap-1.5 text-sm">
              <a href="tel:108" className="flex items-center gap-2 font-bold text-amber-900 hover:underline">
                <Phone className="h-4 w-4" /> Ambulance (India): 108
              </a>
              <a
                href={`tel:+91${CLINIC_CONFIG.phoneNumbers[0]}`}
                className="flex items-center gap-2 font-semibold text-amber-900 hover:underline"
              >
                <Phone className="h-4 w-4" /> Clinic: {CLINIC_CONFIG.phoneNumbers[0]}
              </a>
              <a
                href={`tel:+91${CLINIC_CONFIG.phoneNumbers[1] || CLINIC_CONFIG.phoneNumbers[0]}`}
                className="flex items-center gap-2 font-semibold text-amber-900 hover:underline"
              >
                <Phone className="h-4 w-4" /> Clinic alt: {CLINIC_CONFIG.phoneNumbers[1] || CLINIC_CONFIG.phoneNumbers[0]}
              </a>
            </div>
          </div>

          {/* Acknowledgement */}
          <label
            htmlFor="hyponatremia-ack-check"
            className="flex items-start gap-2 cursor-pointer pt-2 border-t border-[#EDE7D9]"
          >
            <input
              id="hyponatremia-ack-check"
              name="hyponatremiaAcknowledged"
              type="checkbox"
              checked={acknowledgeChecked}
              onChange={e => setAcknowledgeChecked(e.target.checked)}
              className="mt-1 h-5 w-5 cursor-pointer accent-red-600"
              aria-describedby="hyponatremia-ack-text"
            />
            <span id="hyponatremia-ack-text" className="text-sm text-[#2D5A3D]">
              {t.erAckText}
            </span>
          </label>

          <button
            type="button"
            onClick={handleAcknowledge}
            disabled={!acknowledgeChecked}
            className={`w-full py-3 rounded-lg font-bold text-base transition-colors ${
              acknowledgeChecked
                ? 'bg-red-600 hover:bg-red-700 text-white'
                : 'bg-[#D5CCB8] text-[#8AA08F] cursor-not-allowed'
            }`}
          >
            {t.erDismiss}
          </button>
        </div>
      </div>
    </div>
  );
};

export default HyponatremiaERAlert;
