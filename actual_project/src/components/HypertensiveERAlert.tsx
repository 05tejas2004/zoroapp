// Clinical Safety Sprint (2026-06-07) — Risk #2
// Hypertensive Crisis (BP ≥ 180/120 mmHg) blocking ER overlay.
//
// A patient with systolic ≥ 180 OR diastolic ≥ 120 is at immediate risk of:
//   - Haemorrhagic stroke
//   - Hypertensive encephalopathy
//   - Acute MI / aortic dissection
//   - Acute kidney injury
//
// Sir's Heal-From-The-Root protocol can cause rapid BP reduction (10–20 mmHg
// within 30–60 days) — but a STARTING crisis reading still requires ER evaluation
// before protocol continues. This component closes that safety gap.
//
// Triggers:
//   - Latest 'blood_pressure' HealthMetric value, parsed as "systolic/diastolic"
//   - systolic ≥ 180 OR diastolic ≥ 120
//   - Measurement within last 7 days
//
// Dismissal requires explicit acknowledgement checkbox + confirm button.
// Dismissed per measurement-id — new crisis reading fires fresh alert.
//
// Rule 12: 4-language lockstep en/hi/te/kn — a BP crisis overlay that a
// Hindi/Telugu/Kannada patient cannot read is an unacceptable safety gap.

import React, { useState, useMemo } from 'react';
import { AlertTriangle, Phone } from 'lucide-react';
import type { HealthMetric } from '../types';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { CLINIC_CONFIG } from '../data/clinicConfig';

const ACK_STORAGE_PREFIX = 'zoro:bp_emergency_ack:';
const STALE_DAYS = 7;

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

/** Parse "180/120 mmHg" or "180/120" → { systolic, diastolic } | null */
function parseBP(value: string): { systolic: number; diastolic: number } | null {
  const match = value.match(/(\d+)\s*\/\s*(\d+)/);
  if (!match) return null;
  const systolic = parseInt(match[1], 10);
  const diastolic = parseInt(match[2], 10);
  if (Number.isNaN(systolic) || Number.isNaN(diastolic)) return null;
  return { systolic, diastolic };
}

function isCrisis(bp: { systolic: number; diastolic: number }): boolean {
  return bp.systolic >= 180 || bp.diastolic >= 120;
}

const COPY: Record<Lang, {
  erTitle: string;
  erSubtitle: string;
  erBody: string;
  erInstruction: string;
  erWait: string;
  erAckText: string;
  erDismiss: string;
  emergencyLabel: string;
  systolicLabel: string;
  diastolicLabel: string;
}> = {
  en: {
    erTitle: 'Medical Emergency',
    erSubtitle: 'Hypertensive Crisis Detected',
    erBody: 'Blood pressure at this level can cause stroke, heart attack, aortic dissection, or acute kidney failure within minutes to hours.',
    erInstruction: 'Go to the nearest emergency room NOW. Do not drive yourself. Call a family member, neighbour, or ambulance immediately.',
    erWait: 'While waiting: sit upright and rest. Do NOT take extra BP medication without doctor instruction. Avoid physical exertion, stress, or caffeine.',
    erAckText: 'I acknowledge this is a medical emergency and I will seek immediate care or contact emergency services.',
    erDismiss: 'Dismiss alert (acknowledgement required)',
    emergencyLabel: 'Emergency contacts',
    systolicLabel: 'Systolic',
    diastolicLabel: 'Diastolic',
  },
  hi: {
    erTitle: 'चिकित्सा आपातकाल',
    erSubtitle: 'उच्च रक्तचाप संकट पाया गया',
    erBody: 'इस स्तर का रक्तचाप कुछ ही मिनटों से घंटों में stroke, heart attack, aortic dissection, या acute kidney failure का कारण बन सकता है।',
    erInstruction: 'अभी तुरंत नजदीकी emergency room जाएँ। खुद गाड़ी न चलाएँ। परिवार, पड़ोसी, या ambulance को तुरंत बुलाएँ।',
    erWait: 'प्रतीक्षा के दौरान: सीधे बैठकर आराम करें। डॉक्टर की सलाह के बिना अतिरिक्त BP दवा न लें। शारीरिक परिश्रम, तनाव, या caffeine से बचें।',
    erAckText: 'मैं मानता/मानती हूँ कि यह एक medical emergency है और तुरंत care लेने या emergency services से संपर्क करने की जरूरत है।',
    erDismiss: 'alert बंद करें (acknowledgement आवश्यक है)',
    emergencyLabel: 'आपातकालीन संपर्क',
    systolicLabel: 'Systolic (ऊपरी)',
    diastolicLabel: 'Diastolic (निचली)',
  },
  te: {
    erTitle: 'వైద్య అత్యవసరం',
    erSubtitle: 'అధిక రక్తపోటు సంక్షోభం గుర్తించబడింది',
    erBody: 'ఈ స్థాయి రక్తపోటు కొద్ది నిమిషాల నుండి గంటల్లో stroke, గుండెపోటు, aortic dissection లేదా తీవ్రమైన మూత్రపిండ వైఫల్యానికి దారితీయవచ్చు.',
    erInstruction: 'ఇప్పుడే దగ్గరలోని emergency room కి వెళ్ళండి. మీరే వాహనం నడపకండి. కుటుంబ సభ్యుడు, పొరుగువారు లేదా ambulance ని వెంటనే పిలవండి.',
    erWait: 'వేచి ఉండే సమయంలో: నేరుగా కూర్చుని విశ్రాంతి తీసుకోండి. డాక్టర్ సూచన లేకుండా అదనపు BP మందు వాడకండి. శారీరక శ్రమ, ఒత్తిడి, లేదా caffeine మానుకోండి.',
    erAckText: 'ఇది వైద్య అత్యవసరం అని నాకు తెలుసు మరియు నేను వెంటనే వైద్య సహాయం పొందుతాను లేదా emergency services ని సంప్రదిస్తాను.',
    erDismiss: 'alert మూసివేయండి (acknowledgement తప్పనిసరి)',
    emergencyLabel: 'అత్యవసర సంప్రదింపులు',
    systolicLabel: 'Systolic (పై)',
    diastolicLabel: 'Diastolic (కింది)',
  },
  kn: {
    erTitle: 'ವೈದ್ಯಕೀಯ ತುರ್ತು',
    erSubtitle: 'ಅಧಿಕ ರಕ್ತದೊತ್ತಡ ತುರ್ತುಸ್ಥಿತಿ ಪತ್ತೆಯಾಗಿದೆ',
    erBody: 'ಈ ಮಟ್ಟದ ರಕ್ತದೊತ್ತಡವು ಕೆಲವೇ ನಿಮಿಷಗಳಿಂದ ಗಂಟೆಗಳಲ್ಲಿ stroke, ಹೃದಯಾಘಾತ, aortic dissection ಅಥವಾ ತೀವ್ರ ಮೂತ್ರಪಿಂಡ ವೈಫಲ್ಯಕ್ಕೆ ಕಾರಣವಾಗಬಹುದು.',
    erInstruction: 'ಈಗಲೇ ಹತ್ತಿರದ emergency room ಗೆ ಹೋಗಿ. ಸ್ವತಃ ವಾಹನ ಚಾಲನೆ ಮಾಡಬೇಡಿ. ಕುಟುಂಬ ಸದಸ್ಯ, ನೆರೆಹೊರೆಯವರು, ಅಥವಾ ambulance ಗೆ ತಕ್ಷಣ ಕರೆ ಮಾಡಿ.',
    erWait: 'ಕಾಯುವ ಸಮಯದಲ್ಲಿ: ನೇರವಾಗಿ ಕುಳಿತು ವಿಶ್ರಾಂತಿ ತೆಗೆಯಿರಿ. ವೈದ್ಯರ ಸೂಚನೆ ಇಲ್ಲದೆ ಹೆಚ್ಚುವರಿ BP ಮದ್ದು ತೆಗೆದುಕೊಳ್ಳಬೇಡಿ. ದೈಹಿಕ ಶ್ರಮ, ಒತ್ತಡ, ಅಥವಾ caffeine ತಪ್ಪಿಸಿ.',
    erAckText: 'ಇದು ವೈದ್ಯಕೀಯ ತುರ್ತು ಎಂದು ನಾನು ಒಪ್ಪಿಕೊಳ್ಳುತ್ತೇನೆ ಮತ್ತು ತಕ್ಷಣ ವೈದ್ಯಕೀಯ ಸಹಾಯ ಪಡೆಯುತ್ತೇನೆ ಅಥವಾ emergency services ಗೆ ಸಂಪರ್ಕಿಸುತ್ತೇನೆ.',
    erDismiss: 'alert ಮುಚ್ಚಿ (acknowledgement ಅಗತ್ಯ)',
    emergencyLabel: 'ತುರ್ತು ಸಂಪರ್ಕಗಳು',
    systolicLabel: 'Systolic (ಮೇಲಿನ)',
    diastolicLabel: 'Diastolic (ಕೆಳಗಿನ)',
  },
};

interface HypertensiveERAlertProps {
  healthData: HealthMetric[];
  language?: Lang;
}

const HypertensiveERAlert: React.FC<HypertensiveERAlertProps> = ({ healthData, language }) => {
  const lang = language ?? readLang();
  const t = COPY[lang] ?? COPY.en;

  // Find latest blood_pressure reading that is a crisis value within STALE_DAYS.
  const latestCrisis = useMemo(() => {
    const crises = healthData
      .filter(m => m.type === 'blood_pressure')
      .filter(m => {
        const bp = parseBP(m.value);
        return bp !== null && isCrisis(bp);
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

  const bp = parseBP(latestCrisis.value)!;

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
      aria-labelledby="hypertensive-title"
      aria-describedby="hypertensive-body"
    >
      <div className="bg-[#F7F3EC] max-w-lg w-full rounded-[20px] shadow-2xl border-4 border-red-600 overflow-hidden animate-fade-in">
        {/* Header */}
        <div className="bg-red-600 text-white p-5 flex items-center gap-3">
          <AlertTriangle className="h-10 w-10 shrink-0" aria-hidden="true" />
          <div>
            <h2 id="hypertensive-title" className="text-xl font-extrabold uppercase tracking-wide">
              {t.erTitle}
            </h2>
            <p className="text-sm opacity-95">{t.erSubtitle}</p>
          </div>
        </div>

        {/* Body */}
        <div id="hypertensive-body" className="p-5 space-y-4 text-[#1A3D28]">

          {/* BP Reading */}
          <div className="bg-red-50 border-2 border-red-300 rounded-lg p-4">
            <p className="text-xl sm:text-2xl font-bold text-red-700">
              Blood Pressure: {bp.systolic}/{bp.diastolic} mmHg
            </p>
            <div className="flex gap-6 mt-2 text-sm text-red-800">
              <span>
                {t.systolicLabel}: <strong className={bp.systolic >= 180 ? 'text-red-700' : ''}>
                  {bp.systolic} mmHg {bp.systolic >= 180 ? '⚠' : ''}
                </strong>
              </span>
              <span>
                {t.diastolicLabel}: <strong className={bp.diastolic >= 120 ? 'text-red-700' : ''}>
                  {bp.diastolic} mmHg {bp.diastolic >= 120 ? '⚠' : ''}
                </strong>
              </span>
            </div>
            <p className="text-xs text-red-700 mt-1">
              (Measured on {new Date(latestCrisis.date).toLocaleDateString('en-IN', {
                day: '2-digit', month: 'short', year: 'numeric',
              })})
            </p>
          </div>

          <div className="space-y-2 text-sm leading-relaxed">
            <p className="font-bold text-red-700">{t.erBody}</p>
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
            htmlFor="hypertensive-ack-check"
            className="flex items-start gap-2 cursor-pointer pt-2 border-t border-[#EDE7D9]"
          >
            <input
              id="hypertensive-ack-check"
              name="hypertensiveAcknowledged"
              type="checkbox"
              checked={acknowledgeChecked}
              onChange={e => setAcknowledgeChecked(e.target.checked)}
              className="mt-1 h-5 w-5 cursor-pointer accent-red-600"
              aria-describedby="hypertensive-ack-text"
            />
            <span id="hypertensive-ack-text" className="text-sm text-[#2D5A3D]">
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

export default HypertensiveERAlert;
