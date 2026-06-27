// Clinical Safety Sprint (2026-06-07) — Risk #4
// Severe Anemia (Hemoglobin < 7 g/dL) blocking ER overlay.
//
// WHO classification:
//   - Hb < 7.0 g/dL  → Severe anemia  (this alert — immediate hospital care)
//   - Hb 7–9.9 g/dL  → Moderate anemia (managed with supplementation + diet)
//   - Hb 10–11.9 g/dL → Mild (women) / 10–12.9 g/dL mild (men)
//
// At Hb < 7 g/dL the heart compensates by increasing cardiac output (tachycardia).
// Sustained → high-output cardiac failure, especially in patients already on
// Sir's protocol (initial electrolyte shifts, increased physical activity).
//
// Sir's patient population at highest risk:
//   - PCOS patients with heavy menstrual blood loss
//   - Postpartum women
//   - CKD patients (erythropoietin deficiency)
//   - Iron-deficient vegetarians (no red meat, low heme-iron intake)
//   - Elderly patients on multiple medications
//
// Triggers:
//   - Latest 'hemoglobin' HealthMetric value < 7.0 g/dL
//   - Measurement within last 30 days (anemia values are more stable; longer window)
//
// Dismissal requires explicit acknowledgement. Per measurement-id.
//
// Rule 12: 4-language lockstep en/hi/te/kn.

import React, { useState, useMemo } from 'react';
import { AlertTriangle, Phone } from 'lucide-react';
import type { HealthMetric } from '../types';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { CLINIC_CONFIG } from '../data/clinicConfig';

const ACK_STORAGE_PREFIX = 'zoro:anemia_emergency_ack:';
const STALE_DAYS = 30; // Hb values are stable — 30-day window is clinically appropriate
const CRISIS_THRESHOLD = 7.0; // g/dL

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
  erInstruction: string;
  erSymptoms: string;
  erWait: string;
  erAckText: string;
  erDismiss: string;
  emergencyLabel: string;
}> = {
  en: {
    erTitle: 'Urgent Medical Attention Required',
    erSubtitle: 'Severely Low Hemoglobin Detected',
    erBody: 'Hemoglobin below 7 g/dL is classified as severe anemia. Your heart is working harder than normal to deliver oxygen. Without treatment, this can lead to heart failure, organ damage, or loss of consciousness.',
    erInstruction: 'Visit your doctor or hospital TODAY — do not wait. If you feel breathless at rest, have chest pain, or faint — call ambulance immediately (108).',
    erSymptoms: 'Warning signs that need immediate 108 call: breathlessness at rest · chest pain or palpitations · confusion or fainting · lips or fingernails turning bluish.',
    erWait: 'While waiting for your appointment: rest as much as possible. Avoid exertion. Do NOT start iron supplements on your own without knowing the cause — in some conditions (thalassaemia, haemolysis) iron can cause harm.',
    erAckText: 'I understand this is serious and I will see a doctor today or call emergency services if my symptoms worsen.',
    erDismiss: 'Dismiss alert (acknowledgement required)',
    emergencyLabel: 'Emergency contacts',
  },
  hi: {
    erTitle: 'तत्काल चिकित्सा आवश्यक',
    erSubtitle: 'गंभीर रूप से कम hemoglobin पाई गई',
    erBody: '7 g/dL से कम hemoglobin को severe anemia माना जाता है। आपका दिल oxygen पहुँचाने के लिए सामान्य से अधिक मेहनत कर रहा है। उपचार के बिना यह heart failure, अंग क्षति, या बेहोशी का कारण बन सकता है।',
    erInstruction: 'आज ही डॉक्टर या अस्पताल जाएँ — प्रतीक्षा न करें। यदि आराम के समय भी सांस फूलती है, सीने में दर्द हो, या बेहोशी आए — तुरंत ambulance (108) बुलाएँ।',
    erSymptoms: 'तुरंत 108 बुलाने के संकेत: आराम में भी सांस फूलना · सीने में दर्द या धड़कन तेज होना · भ्रम या बेहोशी · होंठ या नाखून नीले पड़ना।',
    erWait: 'appointment तक: जितना हो सके आराम करें। शारीरिक परिश्रम से बचें। कारण जाने बिना अपने आप iron supplements न लें — कुछ स्थितियों में (thalassaemia, haemolysis) iron नुकसान पहुँचा सकता है।',
    erAckText: 'मैं समझता/समझती हूँ कि यह गंभीर है और आज ही डॉक्टर के पास जाऊँगा/जाऊँगी या लक्षण बिगड़ने पर emergency services को बुलाऊँगा/बुलाऊँगी।',
    erDismiss: 'alert बंद करें (acknowledgement आवश्यक है)',
    emergencyLabel: 'आपातकालीन संपर्क',
  },
  te: {
    erTitle: 'తక్షణ వైద్య సహాయం అవసరం',
    erSubtitle: 'తీవ్రంగా తక్కువ hemoglobin గుర్తించబడింది',
    erBody: '7 g/dL కంటే తక్కువ hemoglobin ను severe anemia గా వర్గీకరిస్తారు. మీ గుండె oxygen అందించడానికి సాధారణం కంటే ఎక్కువ పని చేస్తోంది. చికిత్స లేకుండా ఇది heart failure, అవయవ నష్టం, లేదా స్పృహ కోల్పోవడానికి దారితీయవచ్చు.',
    erInstruction: 'ఈ రోజే డాక్టర్ లేదా ఆసుపత్రికి వెళ్ళండి — ఆగకండి. విశ్రాంతిలో కూడా శ్వాస తీసుకోవడం కష్టంగా ఉంటే, గుండె నొప్పి లేదా మూర్ఛపోతే — వెంటనే ambulance (108) పిలవండి.',
    erSymptoms: 'వెంటనే 108 కి పిలవాల్సిన సంకేతాలు: విశ్రాంతిలో కూడా శ్వాస తీసుకోవడం కష్టం · గుండె నొప్పి లేదా గుండె వేగంగా కొట్టుకోవడం · అయోమయం లేదా మూర్ఛ · పెదవులు లేదా గోళ్ళు నీలం రంగుకు మారడం.',
    erWait: 'appointment వరకు: వీలైనంత ఎక్కువ విశ్రాంతి తీసుకోండి. శారీరక శ్రమ మానుకోండి. కారణం తెలుసుకోకుండా సొంతంగా iron supplements వాడకండి — కొన్ని పరిస్థితుల్లో (thalassaemia, haemolysis) iron హాని చేయవచ్చు.',
    erAckText: 'ఇది తీవ్రమైనదని నాకు అర్థమైంది మరియు నేను ఈ రోజే డాక్టర్ దగ్గరకు వెళ్తాను లేదా లక్షణాలు మరింత తీవ్రమైతే emergency services ని సంప్రదిస్తాను.',
    erDismiss: 'alert మూసివేయండి (acknowledgement తప్పనిసరి)',
    emergencyLabel: 'అత్యవసర సంప్రదింపులు',
  },
  kn: {
    erTitle: 'ತಕ್ಷಣ ವೈದ್ಯಕೀಯ ಗಮನ ಅಗತ್ಯ',
    erSubtitle: 'ತೀವ್ರ ಕಡಿಮೆ hemoglobin ಪತ್ತೆಯಾಗಿದೆ',
    erBody: '7 g/dL ಗಿಂತ ಕಡಿಮೆ hemoglobin ಅನ್ನು severe anemia ಎಂದು ವರ್ಗೀಕರಿಸಲಾಗುತ್ತದೆ. ನಿಮ್ಮ ಹೃದಯ oxygen ತಲುಪಿಸಲು ಸಾಮಾನ್ಯಕ್ಕಿಂತ ಹೆಚ್ಚು ಕೆಲಸ ಮಾಡುತ್ತಿದೆ. ಚಿಕಿತ್ಸೆ ಇಲ್ಲದೆ ಇದು heart failure, ಅಂಗ ಹಾನಿ, ಅಥವಾ ಪ್ರಜ್ಞಾಹೀನತೆಗೆ ಕಾರಣವಾಗಬಹುದು.',
    erInstruction: 'ಇಂದೇ ವೈದ್ಯರ ಬಳಿ ಅಥವಾ ಆಸ್ಪತ್ರೆಗೆ ಹೋಗಿ — ಕಾಯಬೇಡಿ. ವಿಶ್ರಾಂತಿಯಲ್ಲಿಯೂ ಉಸಿರಾಟ ಕಷ್ಟವಾದರೆ, ಎದೆ ನೋವು ಅಥವಾ ಮೂರ್ಛೆ ಬಂದರೆ — ತಕ್ಷಣ ambulance (108) ಗೆ ಕರೆ ಮಾಡಿ.',
    erSymptoms: 'ತಕ್ಷಣ 108 ಗೆ ಕರೆ ಮಾಡಬೇಕಾದ ಸಂಕೇತಗಳು: ವಿಶ್ರಾಂತಿಯಲ್ಲಿಯೂ ಉಸಿರಾಟ ಕಷ್ಟ · ಎದೆ ನೋವು ಅಥವಾ ಹೃದಯ ವೇಗವಾಗಿ ಬಡಿಯುವುದು · ಗೊಂದಲ ಅಥವಾ ಮೂರ್ಛೆ · ತುಟಿ ಅಥವಾ ಉಗುರುಗಳು ನೀಲಿ ಬಣ್ಣಕ್ಕೆ ತಿರುಗುವುದು.',
    erWait: 'appointment ವರೆಗೆ: ಸಾಧ್ಯವಾದಷ್ಟು ವಿಶ್ರಾಂತಿ ತೆಗೆಯಿರಿ. ದೈಹಿಕ ಶ್ರಮ ತಪ್ಪಿಸಿ. ಕಾರಣ ತಿಳಿಯದೆ ಸ್ವಂತವಾಗಿ iron supplements ತೆಗೆದುಕೊಳ್ಳಬೇಡಿ — ಕೆಲವು ಸ್ಥಿತಿಗಳಲ್ಲಿ (thalassaemia, haemolysis) iron ಹಾನಿ ಮಾಡಬಹುದು.',
    erAckText: 'ಇದು ಗಂಭೀರವೆಂದು ನನಗೆ ಅರ್ಥವಾಗಿದೆ ಮತ್ತು ನಾನು ಇಂದೇ ವೈದ್ಯರ ಬಳಿ ಹೋಗುತ್ತೇನೆ ಅಥವಾ ಲಕ್ಷಣಗಳು ಉಲ್ಬಣಗೊಂಡರೆ emergency services ಗೆ ಸಂಪರ್ಕಿಸುತ್ತೇನೆ.',
    erDismiss: 'alert ಮುಚ್ಚಿ (acknowledgement ಅಗತ್ಯ)',
    emergencyLabel: 'ತುರ್ತು ಸಂಪರ್ಕಗಳು',
  },
};

interface SevereAnemiaERAlertProps {
  healthData: HealthMetric[];
  language?: Lang;
}

const SevereAnemiaERAlert: React.FC<SevereAnemiaERAlertProps> = ({ healthData, language }) => {
  const lang = language ?? readLang();
  const t = COPY[lang] ?? COPY.en;

  const latestCrisis = useMemo(() => {
    const crises = healthData
      .filter(m => m.type === 'hemoglobin')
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

  const hbValue = parseFloat(latestCrisis.value);

  const handleAcknowledge = () => {
    if (!acknowledgeChecked || !ackKey) return;
    try { localStorage.setItem(ackKey, '1'); } catch { /* ignore */ }
    setAcknowledged(true);
  };

  // Use amber/orange theme — urgent but not red-emergency like cardiac/DKA alerts
  const containerRef = useFocusTrap<HTMLDivElement>({
    active: true,
    dismissible: false,
  });

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-[9998] bg-orange-950/90 backdrop-blur-sm flex items-center justify-center p-4"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="anemia-title"
      aria-describedby="anemia-body"
    >
      <div className="bg-[#F7F3EC] max-w-lg w-full rounded-[20px] shadow-2xl border-4 border-orange-500 overflow-hidden animate-fade-in">
        {/* Header — orange (urgent, not immediate ER like red) */}
        <div className="bg-orange-500 text-white p-5 flex items-center gap-3">
          <AlertTriangle className="h-10 w-10 shrink-0" aria-hidden="true" />
          <div>
            <h2 id="anemia-title" className="text-xl font-extrabold uppercase tracking-wide">
              {t.erTitle}
            </h2>
            <p className="text-sm opacity-95">{t.erSubtitle}</p>
          </div>
        </div>

        {/* Body */}
        <div id="anemia-body" className="p-5 space-y-4 text-[#1A3D28]">

          {/* Hb reading */}
          <div className="bg-orange-50 border-2 border-orange-300 rounded-lg p-4">
            <p className="text-xl sm:text-2xl font-bold text-orange-700">
              Hemoglobin: {hbValue.toFixed(1)} g/dL
            </p>
            <p className="text-xs text-orange-700 mt-1">
              (Measured on {new Date(latestCrisis.date).toLocaleDateString('en-IN', {
                day: '2-digit', month: 'short', year: 'numeric',
              })})
            </p>
            <p className="text-xs text-orange-800 mt-1 font-semibold">
              Severe anemia: &lt; {CRISIS_THRESHOLD} g/dL · Normal: Women ≥ 12 g/dL · Men ≥ 13 g/dL
            </p>
          </div>

          <div className="space-y-3 text-sm leading-relaxed">
            <p className="font-bold text-orange-700">{t.erBody}</p>
            <p><strong>{t.erInstruction}</strong></p>

            {/* Warning symptoms */}
            <div className="bg-red-50 border-l-4 border-red-500 rounded-r-lg p-3 text-xs text-red-900">
              <strong>🚨 {t.erSymptoms}</strong>
            </div>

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
            htmlFor="anemia-ack-check"
            className="flex items-start gap-2 cursor-pointer pt-2 border-t border-[#EDE7D9]"
          >
            <input
              id="anemia-ack-check"
              name="anemiaAcknowledged"
              type="checkbox"
              checked={acknowledgeChecked}
              onChange={e => setAcknowledgeChecked(e.target.checked)}
              className="mt-1 h-5 w-5 cursor-pointer accent-orange-500"
              aria-describedby="anemia-ack-text"
            />
            <span id="anemia-ack-text" className="text-sm text-[#2D5A3D]">
              {t.erAckText}
            </span>
          </label>

          <button
            type="button"
            onClick={handleAcknowledge}
            disabled={!acknowledgeChecked}
            className={`w-full py-3 rounded-lg font-bold text-base transition-colors ${
              acknowledgeChecked
                ? 'bg-orange-500 hover:bg-orange-600 text-white'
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

export default SevereAnemiaERAlert;
