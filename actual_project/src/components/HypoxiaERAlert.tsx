// Clinical Safety Sprint (2026-06-07) — Risk #5
// Hypoxia / Low SpO2 (oxygen saturation < 92%) blocking ER overlay.
//
// Clinical thresholds:
//   SpO2 < 92% → Significant hypoxia → immediate evaluation required
//   SpO2 < 90% → Severe hypoxia → ER now
//   SpO2 < 85% → Critical → life-threatening within minutes
//
// At SpO2 < 92%, tissues — including the heart, brain, and kidneys — begin to
// receive insufficient oxygen. Sir's protocol increases physical activity
// (walking, exercise) which raises oxygen demand. Undetected hypoxia during
// exertion is a silent risk for obese, cardiac, and post-COVID patients.
//
// Sir's patient population at highest risk:
//   - Obese patients (BMI > 35) — obesity hypoventilation / sleep apnea
//   - Post-COVID lung damage (fibrosis, reduced diffusion capacity)
//   - Heart failure (HFrEF/HFpEF — pulmonary congestion)
//   - COPD / asthma / chronic smokers
//   - CKD with fluid overload (pulmonary oedema)
//
// NOTE: SpO2 readings are time-sensitive. A 7-day-old reading is clinically
// irrelevant for acute hypoxia management. This alert uses a 1-day window.
// Patients are advised to measure SpO2 with a pulse oximeter during symptoms.
//
// Triggers:
//   - Latest 'spo2' HealthMetric value < 92%
//   - Measurement within last 24 hours
//
// Rule 12: 4-language lockstep en/hi/te/kn.

import React, { useState, useMemo } from 'react';
import { AlertTriangle, Phone } from 'lucide-react';
import type { HealthMetric } from '../types';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { CLINIC_CONFIG } from '../data/clinicConfig';

const ACK_STORAGE_PREFIX = 'zoro:spo2_emergency_ack:';
const STALE_HOURS = 24;       // SpO2 is acute — only fire for very recent readings
const CRISIS_THRESHOLD = 92;  // % — below this is significant hypoxia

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
  erWait: string;
  erAckText: string;
  erDismiss: string;
  emergencyLabel: string;
}> = {
  en: {
    erTitle: 'Medical Emergency',
    erSubtitle: 'Dangerously Low Oxygen Level',
    erBody: 'Oxygen saturation below 92% means your vital organs — heart, brain, kidneys — are not receiving enough oxygen. This can cause organ damage, loss of consciousness, or cardiac arrest within minutes if severe.',
    erCritical: 'If SpO2 is below 88% or you feel breathless at rest, confusion, or bluish lips — call ambulance (108) IMMEDIATELY. Do not wait.',
    erInstruction: 'Go to the nearest emergency room NOW. Sit upright — do not lie flat (worsens breathing). Call someone to drive you. Do NOT exercise or exert yourself.',
    erWait: 'While waiting: sit upright and stay still. Open windows for fresh air. If you have a prescribed oxygen cylinder at home, use it now. Loosen tight clothing around chest. Breathe slowly and calmly.',
    erAckText: 'I understand this is a medical emergency. I will go to hospital immediately or call emergency services.',
    erDismiss: 'Dismiss alert (acknowledgement required)',
    emergencyLabel: 'Emergency contacts',
  },
  hi: {
    erTitle: 'चिकित्सा आपातकाल',
    erSubtitle: 'खतरनाक रूप से कम oxygen स्तर',
    erBody: '92% से कम oxygen saturation का मतलब है कि आपके महत्वपूर्ण अंग — दिल, दिमाग, गुर्दे — को पर्याप्त oxygen नहीं मिल रही। यदि गंभीर हो तो कुछ ही मिनटों में अंग क्षति, बेहोशी, या cardiac arrest हो सकता है।',
    erCritical: 'यदि SpO2 88% से कम हो या आराम में सांस फूलना, भ्रम, या होंठ नीले पड़ना हो — तुरंत ambulance (108) बुलाएँ। प्रतीक्षा न करें।',
    erInstruction: 'अभी तुरंत नजदीकी emergency room जाएँ। सीधे बैठें — लेटें नहीं (सांस और बिगड़ती है)। किसी को गाड़ी चलाने के लिए बुलाएँ। व्यायाम या शारीरिक परिश्रम बिल्कुल न करें।',
    erWait: 'प्रतीक्षा के दौरान: सीधे बैठें और शांत रहें। ताज़ी हवा के लिए खिड़की खोलें। यदि घर पर prescribed oxygen cylinder है तो अभी use करें। सीने के आसपास तंग कपड़े ढीले करें। धीरे और शांति से सांस लें।',
    erAckText: 'मैं समझता/समझती हूँ कि यह medical emergency है। मैं तुरंत अस्पताल जाऊँगा/जाऊँगी या emergency services को बुलाऊँगा/बुलाऊँगी।',
    erDismiss: 'alert बंद करें (acknowledgement आवश्यक है)',
    emergencyLabel: 'आपातकालीन संपर्क',
  },
  te: {
    erTitle: 'వైద్య అత్యవసరం',
    erSubtitle: 'ప్రమాదకరంగా తక్కువ oxygen స్థాయి',
    erBody: '92% కంటే తక్కువ oxygen saturation అంటే మీ ముఖ్యమైన అవయవాలకు — గుండె, మెదడు, మూత్రపిండాలకు — తగినంత oxygen అందడం లేదు. తీవ్రంగా ఉంటే కొద్ది నిమిషాల్లో అవయవ నష్టం, స్పృహ కోల్పోవడం, లేదా cardiac arrest జరుగుతుంది.',
    erCritical: 'SpO2 88% కంటే తక్కువగా ఉంటే లేదా విశ్రాంతిలో శ్వాస తీసుకోవడం కష్టంగా ఉంటే, అయోమయం, లేదా పెదవులు నీలంగా మారితే — వెంటనే ambulance (108) పిలవండి. ఆగకండి.',
    erInstruction: 'ఇప్పుడే దగ్గరలోని emergency room కి వెళ్ళండి. నేరుగా కూర్చోండి — పడుకోకండి (శ్వాస మరింత కష్టమవుతుంది). ఎవరైనా వాహనం నడపడానికి పిలవండి. వ్యాయామం లేదా శారీరక శ్రమ చేయకండి.',
    erWait: 'వేచి ఉండే సమయంలో: నేరుగా కూర్చుని ప్రశాంతంగా ఉండండి. తాజా గాలి కోసం కిటికీ తెరవండి. ఇంట్లో prescribed oxygen cylinder ఉంటే ఇప్పుడే వాడండి. గుండె చుట్టూ గట్టి దుస్తులు వదులు చేయండి. నెమ్మదిగా మరియు ప్రశాంతంగా శ్వాస తీసుకోండి.',
    erAckText: 'ఇది వైద్య అత్యవసరం అని నాకు అర్థమైంది. నేను వెంటనే ఆసుపత్రికి వెళ్తాను లేదా emergency services ని సంప్రదిస్తాను.',
    erDismiss: 'alert మూసివేయండి (acknowledgement తప్పనిసరి)',
    emergencyLabel: 'అత్యవసర సంప్రదింపులు',
  },
  kn: {
    erTitle: 'ವೈದ್ಯಕೀಯ ತುರ್ತು',
    erSubtitle: 'ಅಪಾಯಕಾರಿಯಾಗಿ ಕಡಿಮೆ oxygen ಮಟ್ಟ',
    erBody: '92% ಗಿಂತ ಕಡಿಮೆ oxygen saturation ಎಂದರೆ ನಿಮ್ಮ ಪ್ರಮುಖ ಅಂಗಗಳಿಗೆ — ಹೃದಯ, ಮೆದುಳು, ಮೂತ್ರಪಿಂಡಗಳಿಗೆ — ಸಾಕಷ್ಟು oxygen ಸಿಗುತ್ತಿಲ್ಲ. ತೀವ್ರವಾದರೆ ಕೆಲವೇ ನಿಮಿಷಗಳಲ್ಲಿ ಅಂಗ ಹಾನಿ, ಪ್ರಜ್ಞಾಹೀನತೆ, ಅಥವಾ cardiac arrest ಆಗಬಹುದು.',
    erCritical: 'SpO2 88% ಗಿಂತ ಕಡಿಮೆ ಇದ್ದರೆ ಅಥವಾ ವಿಶ್ರಾಂತಿಯಲ್ಲಿಯೂ ಉಸಿರಾಟ ಕಷ್ಟವಾದರೆ, ಗೊಂದಲ, ಅಥವಾ ತುಟಿ ನೀಲಿ ಬಣ್ಣಕ್ಕೆ ತಿರುಗಿದರೆ — ತಕ್ಷಣ ambulance (108) ಗೆ ಕರೆ ಮಾಡಿ. ಕಾಯಬೇಡಿ.',
    erInstruction: 'ಈಗಲೇ ಹತ್ತಿರದ emergency room ಗೆ ಹೋಗಿ. ನೇರವಾಗಿ ಕೂರಿ — ಮಲಗಬೇಡಿ (ಉಸಿರಾಟ ಇನ್ನಷ್ಟು ಕಷ್ಟವಾಗುತ್ತದೆ). ಯಾರಾದರೂ ವಾಹನ ಚಾಲನೆ ಮಾಡಲು ಕರೆ ಮಾಡಿ. ವ್ಯಾಯಾಮ ಅಥವಾ ದೈಹಿಕ ಶ್ರಮ ಮಾಡಬೇಡಿ.',
    erWait: 'ಕಾಯುವ ಸಮಯದಲ್ಲಿ: ನೇರವಾಗಿ ಕೂರಿ ಶಾಂತವಾಗಿರಿ. ತಾಜಾ ಗಾಲಿಗಾಗಿ ಕಿಟಕಿ ತೆರೆಯಿರಿ. ಮನೆಯಲ್ಲಿ prescribed oxygen cylinder ಇದ್ದರೆ ಈಗಲೇ ಬಳಸಿ. ಎದೆಯ ಸುತ್ತ ಬಿಗಿಯಾದ ಬಟ್ಟೆ ಸಡಿಲಿಸಿ. ನಿಧಾನವಾಗಿ ಮತ್ತು ಶಾಂತವಾಗಿ ಉಸಿರಾಡಿ.',
    erAckText: 'ಇದು ವೈದ್ಯಕೀಯ ತುರ್ತು ಎಂದು ನನಗೆ ಅರ್ಥವಾಗಿದೆ. ನಾನು ತಕ್ಷಣ ಆಸ್ಪತ್ರೆಗೆ ಹೋಗುತ್ತೇನೆ ಅಥವಾ emergency services ಗೆ ಸಂಪರ್ಕಿಸುತ್ತೇನೆ.',
    erDismiss: 'alert ಮುಚ್ಚಿ (acknowledgement ಅಗತ್ಯ)',
    emergencyLabel: 'ತುರ್ತು ಸಂಪರ್ಕಗಳು',
  },
};

interface HypoxiaERAlertProps {
  healthData: HealthMetric[];
  language?: Lang;
}

const HypoxiaERAlert: React.FC<HypoxiaERAlertProps> = ({ healthData, language }) => {
  const lang = language ?? readLang();
  const t = COPY[lang] ?? COPY.en;

  const latestCrisis = useMemo(() => {
    const crises = healthData
      .filter(m => m.type === 'spo2')
      .filter(m => {
        const v = parseFloat(m.value);
        return !Number.isNaN(v) && v < CRISIS_THRESHOLD;
      })
      .filter(m => {
        const ms = new Date(m.date).getTime();
        if (Number.isNaN(ms)) return false;
        const ageHours = (Date.now() - ms) / (1000 * 60 * 60);
        return ageHours <= STALE_HOURS;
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

  const spo2Value = parseFloat(latestCrisis.value);
  // Below 88% is severe — use deeper red header
  const isSevere = spo2Value < 88;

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
      aria-labelledby="hypoxia-title"
      aria-describedby="hypoxia-body"
    >
      <div className={`bg-[#F7F3EC] max-w-lg w-full rounded-[20px] shadow-2xl overflow-hidden animate-fade-in border-4 ${
        isSevere ? 'border-red-700' : 'border-red-500'
      }`}>
        {/* Header */}
        <div className={`text-white p-5 flex items-center gap-3 ${isSevere ? 'bg-red-700' : 'bg-red-500'}`}>
          <AlertTriangle className="h-10 w-10 shrink-0" aria-hidden="true" />
          <div>
            <h2 id="hypoxia-title" className="text-xl font-extrabold uppercase tracking-wide">
              {t.erTitle}
            </h2>
            <p className="text-sm opacity-95">{t.erSubtitle}</p>
          </div>
        </div>

        {/* Body */}
        <div id="hypoxia-body" className="p-5 space-y-4 text-[#1A3D28]">

          {/* SpO2 reading */}
          <div className={`border-2 rounded-lg p-4 ${isSevere ? 'bg-red-100 border-red-500' : 'bg-red-50 border-red-300'}`}>
            <p className={`text-xl sm:text-2xl font-bold ${isSevere ? 'text-red-800' : 'text-red-700'}`}>
              SpO2: {spo2Value.toFixed(0)}%
              {isSevere && <span className="ml-2 text-base font-bold animate-pulse">⚠ CRITICAL</span>}
            </p>
            <p className="text-xs text-red-700 mt-1">
              (Measured on {new Date(latestCrisis.date).toLocaleDateString('en-IN', {
                day: '2-digit', month: 'short', year: 'numeric',
              })})
            </p>
            <p className="text-xs text-red-800 mt-1 font-semibold">
              Normal: 95–100% · Significant hypoxia: &lt; 92% · Severe: &lt; 88%
            </p>
          </div>

          <div className="space-y-3 text-sm leading-relaxed">
            <p className="font-bold text-red-700">{t.erBody}</p>

            {/* Critical sub-threshold warning */}
            <div className="bg-red-100 border-l-4 border-red-700 rounded-r-lg p-3 text-xs text-red-900 font-semibold">
              🚨 {t.erCritical}
            </div>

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
            htmlFor="hypoxia-ack-check"
            className="flex items-start gap-2 cursor-pointer pt-2 border-t border-[#EDE7D9]"
          >
            <input
              id="hypoxia-ack-check"
              name="hypoxiaAcknowledged"
              type="checkbox"
              checked={acknowledgeChecked}
              onChange={e => setAcknowledgeChecked(e.target.checked)}
              className="mt-1 h-5 w-5 cursor-pointer accent-red-600"
              aria-describedby="hypoxia-ack-text"
            />
            <span id="hypoxia-ack-text" className="text-sm text-[#2D5A3D]">
              {t.erAckText}
            </span>
          </label>

          <button
            type="button"
            onClick={handleAcknowledge}
            disabled={!acknowledgeChecked}
            className={`w-full py-3 rounded-lg font-bold text-base transition-colors ${
              acknowledgeChecked
                ? `${isSevere ? 'bg-red-700 hover:bg-red-800' : 'bg-red-500 hover:bg-red-600'} text-white`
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

export default HypoxiaERAlert;
