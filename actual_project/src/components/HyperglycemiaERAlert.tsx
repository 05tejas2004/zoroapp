// Clinical Safety Sprint (2026-06-07) — Risk #3
// Hyperglycemic Crisis (glucose ≥ 400 mg/dL) blocking ER overlay.
//
// A patient with blood glucose ≥ 400 mg/dL is at immediate risk of:
//   - Diabetic Ketoacidosis (DKA) — T1D, LADA, SGLT2 patients
//   - Hyperosmolar Hyperglycaemic State (HHS) — T2D patients (mortality 5–20%)
//   - Dehydration, electrolyte collapse, coma
//
// SGLT2 SPECIAL NOTE: Euglycemic DKA can occur at normal/near-normal glucose
// (180–250 mg/dL) in patients on Forxiga/Jardiance/Invokana. This alert fires
// at ≥ 400 for the general population. SGLT2 patients with DKA symptoms at
// lower glucose are warned separately via the SGLT2 diet guard in localDietService.
//
// Triggers:
//   - Latest 'glucose' HealthMetric value ≥ 400 mg/dL
//   - Measurement within last 7 days
//
// Dismissal requires explicit acknowledgement checkbox + confirm button.
// Dismissed per measurement-id — new crisis reading fires fresh alert.
//
// Rule 12: 4-language lockstep en/hi/te/kn.

import React, { useState, useMemo } from 'react';
import { AlertTriangle, Phone } from 'lucide-react';
import type { HealthMetric } from '../types';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { CLINIC_CONFIG } from '../data/clinicConfig';

const ACK_STORAGE_PREFIX = 'zoro:glucose_emergency_ack:';
const STALE_DAYS = 7;
const CRISIS_THRESHOLD = 400; // mg/dL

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
  erSGLT2Note: string;
  erInstruction: string;
  erWait: string;
  erAckText: string;
  erDismiss: string;
  emergencyLabel: string;
}> = {
  en: {
    erTitle: 'Medical Emergency',
    erSubtitle: 'Dangerous Blood Sugar Level Detected',
    erBody: 'Blood glucose at this level indicates a hyperglycaemic crisis — either Diabetic Ketoacidosis (DKA) or Hyperosmolar Hyperglycaemic State (HHS). Both are life-threatening and require immediate hospital treatment.',
    erSGLT2Note: '⚠ If you are on Forxiga, Jardiance, or Invokana (SGLT2 inhibitors): DKA can occur even at lower glucose readings. If you feel breathless, nauseous, or confused — go to ER immediately regardless of your glucose number.',
    erInstruction: 'Go to the nearest emergency room NOW. Do not drive yourself. Do NOT take extra insulin without hospital guidance — this can cause dangerous hypoglycaemia.',
    erWait: 'While waiting: drink plain water (sip slowly). Do NOT eat or drink sugary items. Do NOT exercise. Sit or lie down. Check for signs of DKA: nausea, vomiting, fruity breath odour, confusion.',
    erAckText: 'I acknowledge this is a medical emergency and I will seek immediate hospital care or call emergency services.',
    erDismiss: 'Dismiss alert (acknowledgement required)',
    emergencyLabel: 'Emergency contacts',
  },
  hi: {
    erTitle: 'चिकित्सा आपातकाल',
    erSubtitle: 'खतरनाक blood sugar स्तर पाया गया',
    erBody: 'इस स्तर का blood glucose Diabetic Ketoacidosis (DKA) या Hyperosmolar Hyperglycaemic State (HHS) का संकेत है। दोनों ही जानलेवा हैं और तुरंत अस्पताल में उपचार की आवश्यकता है।',
    erSGLT2Note: '⚠ यदि आप Forxiga, Jardiance, या Invokana (SGLT2 inhibitors) ले रहे हैं: DKA कम glucose reading पर भी हो सकता है। यदि सांस लेने में तकलीफ, उल्टी, या भ्रम हो — glucose number चाहे जो भी हो, तुरंत ER जाएँ।',
    erInstruction: 'अभी तुरंत नजदीकी emergency room जाएँ। खुद गाड़ी न चलाएँ। अस्पताल की देखरेख के बिना अतिरिक्त insulin न लें — यह खतरनाक hypoglycaemia का कारण बन सकता है।',
    erWait: 'प्रतीक्षा के दौरान: सादा पानी धीरे-धीरे पिएँ। मीठी चीजें न खाएँ, न पिएँ। व्यायाम न करें। बैठें या लेटें। DKA के लक्षण जाँचें: मतली, उल्टी, मुँह से फलों की बदबू, भ्रम।',
    erAckText: 'मैं मानता/मानती हूँ कि यह एक medical emergency है और तुरंत अस्पताल जाने या emergency services को बुलाने की जरूरत है।',
    erDismiss: 'alert बंद करें (acknowledgement आवश्यक है)',
    emergencyLabel: 'आपातकालीन संपर्क',
  },
  te: {
    erTitle: 'వైద్య అత్యవసరం',
    erSubtitle: 'ప్రమాదకరమైన రక్తంలో చక్కెర స్థాయి గుర్తించబడింది',
    erBody: 'ఈ స్థాయి blood glucose Diabetic Ketoacidosis (DKA) లేదా Hyperosmolar Hyperglycaemic State (HHS) సూచిస్తుంది। రెండూ ప్రాణాంతకమైనవి మరియు వెంటనే ఆసుపత్రి చికిత్స అవసరం.',
    erSGLT2Note: '⚠ మీరు Forxiga, Jardiance, లేదా Invokana (SGLT2 inhibitors) వాడుతున్నారంటే: తక్కువ glucose reading తో కూడా DKA వస్తుంది. శ్వాస తీసుకోవడంలో ఇబ్బంది, వాంతులు, లేదా గందరగోళం అనిపిస్తే — glucose ఎంత ఉన్నా వెంటనే ER కి వెళ్ళండి.',
    erInstruction: 'ఇప్పుడే దగ్గరలోని emergency room కి వెళ్ళండి. మీరే వాహనం నడపకండి. ఆసుపత్రి మార్గదర్శకత్వం లేకుండా అదనపు insulin వేసుకోకండి — ఇది ప్రమాదకరమైన hypoglycaemia కి దారితీయవచ్చు.',
    erWait: 'వేచి ఉండే సమయంలో: మెల్లగా సాదా నీళ్ళు తాగండి. తీపి పదార్థాలు తినకండి, తాగకండి. వ్యాయామం చేయకండి. కూర్చోండి లేదా పడుకోండి. DKA లక్షణాలు గమనించండి: వికారం, వాంతులు, నోటి నుండి పండ్ల వాసన, అయోమయం.',
    erAckText: 'ఇది వైద్య అత్యవసరం అని నాకు తెలుసు మరియు నేను వెంటనే ఆసుపత్రికి వెళ్తాను లేదా emergency services ని సంప్రదిస్తాను.',
    erDismiss: 'alert మూసివేయండి (acknowledgement తప్పనిసరి)',
    emergencyLabel: 'అత్యవసర సంప్రదింపులు',
  },
  kn: {
    erTitle: 'ವೈದ್ಯಕೀಯ ತುರ್ತು',
    erSubtitle: 'ಅಪಾಯಕಾರಿ ರಕ್ತದ ಸಕ್ಕರೆ ಮಟ್ಟ ಪತ್ತೆಯಾಗಿದೆ',
    erBody: 'ಈ ಮಟ್ಟದ blood glucose Diabetic Ketoacidosis (DKA) ಅಥವಾ Hyperosmolar Hyperglycaemic State (HHS) ಸೂಚಿಸುತ್ತದೆ. ಎರಡೂ ಜೀವಕ್ಕೆ ಅಪಾಯಕಾರಿ ಮತ್ತು ತಕ್ಷಣ ಆಸ್ಪತ್ರೆ ಚಿಕಿತ್ಸೆ ಅಗತ್ಯ.',
    erSGLT2Note: '⚠ ನೀವು Forxiga, Jardiance, ಅಥವಾ Invokana (SGLT2 inhibitors) ತೆಗೆದುಕೊಳ್ಳುತ್ತಿದ್ದರೆ: ಕಡಿಮೆ glucose reading ನಲ್ಲೂ DKA ಬರಬಹುದು. ಉಸಿರಾಟದಲ್ಲಿ ತೊಂದರೆ, ವಾಂತಿ, ಅಥವಾ ಗೊಂದಲ ಆದರೆ — glucose ಎಷ್ಟೇ ಇದ್ದರೂ ತಕ್ಷಣ ER ಗೆ ಹೋಗಿ.',
    erInstruction: 'ಈಗಲೇ ಹತ್ತಿರದ emergency room ಗೆ ಹೋಗಿ. ಸ್ವತಃ ವಾಹನ ಚಾಲನೆ ಮಾಡಬೇಡಿ. ಆಸ್ಪತ್ರೆ ಮಾರ್ಗದರ್ಶನ ಇಲ್ಲದೆ ಹೆಚ್ಚುವರಿ insulin ತೆಗೆದುಕೊಳ್ಳಬೇಡಿ — ಇದು ಅಪಾಯಕಾರಿ hypoglycaemia ಉಂಟುಮಾಡಬಹುದು.',
    erWait: 'ಕಾಯುವ ಸಮಯದಲ್ಲಿ: ನಿಧಾನವಾಗಿ ಸಾದಾ ನೀರು ಕುಡಿಯಿರಿ. ಸಿಹಿ ಪದಾರ್ಥಗಳನ್ನು ತಿನ್ನಬೇಡಿ, ಕುಡಿಯಬೇಡಿ. ವ್ಯಾಯಾಮ ಮಾಡಬೇಡಿ. ಕೂರಿ ಅಥವಾ ಮಲಗಿ. DKA ಲಕ್ಷಣಗಳನ್ನು ಗಮನಿಸಿ: ವಾಕರಿಕೆ, ವಾಂತಿ, ಬಾಯಿಯಿಂದ ಹಣ್ಣಿನ ವಾಸನೆ, ಗೊಂದಲ.',
    erAckText: 'ಇದು ವೈದ್ಯಕೀಯ ತುರ್ತು ಎಂದು ನಾನು ಒಪ್ಪಿಕೊಳ್ಳುತ್ತೇನೆ ಮತ್ತು ತಕ್ಷಣ ಆಸ್ಪತ್ರೆಗೆ ಹೋಗುತ್ತೇನೆ ಅಥವಾ emergency services ಗೆ ಸಂಪರ್ಕಿಸುತ್ತೇನೆ.',
    erDismiss: 'alert ಮುಚ್ಚಿ (acknowledgement ಅಗತ್ಯ)',
    emergencyLabel: 'ತುರ್ತು ಸಂಪರ್ಕಗಳು',
  },
};

interface HyperglycemiaERAlertProps {
  healthData: HealthMetric[];
  language?: Lang;
  /** Pass true if patient is on SGLT2 inhibitor (Forxiga/Jardiance/Invokana) */
  onSGLT2?: boolean;
}

const HyperglycemiaERAlert: React.FC<HyperglycemiaERAlertProps> = ({
  healthData,
  language,
  onSGLT2 = false,
}) => {
  const lang = language ?? readLang();
  const t = COPY[lang] ?? COPY.en;

  const latestCrisis = useMemo(() => {
    const crises = healthData
      .filter(m => m.type === 'glucose')
      .filter(m => {
        const v = parseFloat(m.value);
        return !Number.isNaN(v) && v >= CRISIS_THRESHOLD;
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

  const glucoseValue = parseFloat(latestCrisis.value);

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
      aria-labelledby="hyperglycemia-title"
      aria-describedby="hyperglycemia-body"
    >
      <div className="bg-[#F7F3EC] max-w-lg w-full rounded-[20px] shadow-2xl border-4 border-red-600 overflow-hidden animate-fade-in">
        {/* Header */}
        <div className="bg-red-600 text-white p-5 flex items-center gap-3">
          <AlertTriangle className="h-10 w-10 shrink-0" aria-hidden="true" />
          <div>
            <h2 id="hyperglycemia-title" className="text-xl font-extrabold uppercase tracking-wide">
              {t.erTitle}
            </h2>
            <p className="text-sm opacity-95">{t.erSubtitle}</p>
          </div>
        </div>

        {/* Body */}
        <div id="hyperglycemia-body" className="p-5 space-y-4 text-[#1A3D28]">

          {/* Glucose reading */}
          <div className="bg-red-50 border-2 border-red-300 rounded-lg p-4">
            <p className="text-xl sm:text-2xl font-bold text-red-700">
              Blood Glucose: {glucoseValue.toFixed(0)} mg/dL
            </p>
            <p className="text-xs text-red-700 mt-1">
              (Measured on {new Date(latestCrisis.date).toLocaleDateString('en-IN', {
                day: '2-digit', month: 'short', year: 'numeric',
              })})
            </p>
            <p className="text-xs text-red-800 mt-1 font-semibold">
              Dangerous range: ≥ {CRISIS_THRESHOLD} mg/dL → DKA / HHS risk
            </p>
          </div>

          <div className="space-y-2 text-sm leading-relaxed">
            <p className="font-bold text-red-700">{t.erBody}</p>

            {/* SGLT2 special warning */}
            {onSGLT2 && (
              <div className="bg-orange-50 border-l-4 border-orange-500 rounded-r-lg p-3 text-xs text-orange-900">
                {t.erSGLT2Note}
              </div>
            )}

            <p><strong>{t.erInstruction}</strong></p>
            <p className="text-[#2D5A3D]">{t.erWait}</p>
          </div>

          {/* Emergency contacts */}
          <div className="bg-amber-50 border border-amber-300 rounded-lg p-3 space-y-2">
            <p className="text-xs font-bold uppercase tracking-wide text-amber-900">
              {t.emergencyLabel}
            </p>
            <div className="flex flex-col gap-1.5 text-sm">
              <a
                href="tel:108"
                className="flex items-center gap-2 font-bold text-amber-900 hover:underline"
              >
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
            htmlFor="hyperglycemia-ack-check"
            className="flex items-start gap-2 cursor-pointer pt-2 border-t border-[#EDE7D9]"
          >
            <input
              id="hyperglycemia-ack-check"
              name="hyperglycemiaAcknowledged"
              type="checkbox"
              checked={acknowledgeChecked}
              onChange={e => setAcknowledgeChecked(e.target.checked)}
              className="mt-1 h-5 w-5 cursor-pointer accent-red-600"
              aria-describedby="hyperglycemia-ack-text"
            />
            <span id="hyperglycemia-ack-text" className="text-sm text-[#2D5A3D]">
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

export default HyperglycemiaERAlert;
