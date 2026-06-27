// Patch R53 (2026-05-27) — Round 29 C6-F3 CRITICAL fix:
// Hyperkalemia (K+ > 6.0 mEq/L) blocking ER overlay.
// Patient with K+ > 6.0 is at risk of cardiac arrest — a scrollable banner is
// grossly insufficient. This component renders a full-screen non-dismissible
// overlay requiring explicit acknowledgement that this is an emergency.
//
// Triggers:
//   - Latest 'potassium' HealthMetric value > 6.0
//   - Date of measurement within last 7 days (older readings may be stale)
//
// Dismissal requires checking "I acknowledge this is an emergency" + confirm.
// Dismissal flag is stored per-measurement-id so the same alert doesn't refire
// after acknowledgement — but a NEW K+ > 6.0 reading triggers fresh alert.
//
// Sir's Heal-From-The-Root protocol increases potassium load (coconut water,
// leafy greens, lemon water). Combined with ACE-i / ARB / spironolactone =
// real, documented hyperkalemia risk. This component closes that loop.

import React, { useState, useMemo } from 'react';
import { AlertTriangle, Phone } from 'lucide-react';
import type { HealthMetric } from '../types';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { CLINIC_CONFIG } from '../data/clinicConfig';

const ACK_STORAGE_PREFIX = 'zoro:k_emergency_ack:';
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

// Clinical Safety Sprint (2026-06-07): Blocking Issue #3
// HyperkalemiaERAlert was English-only. A K+ > 6.0 cardiac arrest overlay that
// a Hindi/Telugu/Kannada-speaking patient cannot read is an unacceptable safety gap.
// Rule 12 — 4-language lockstep: en / hi / te / kn.
const COPY: Record<Lang, {
  erTitle: string;
  erSubtitle: string;
  erBody: string;
  erInstruction: string;
  erWait: string;
  erAckText: string;
  erDismiss: string;
  emergencyLabel: string;
}> = {
  en: {
    erTitle: 'Medical Emergency',
    erSubtitle: 'Critical lab value detected',
    erBody: 'Potassium above 6.0 mEq/L can cause cardiac arrhythmia or cardiac arrest.',
    erInstruction: 'Go to the nearest emergency room NOW. Do not drive yourself. Call a family member, neighbour, or ambulance.',
    erWait: 'While waiting: avoid coconut water, leafy greens, bananas, potatoes, and salt-substitutes (which contain potassium chloride).',
    erAckText: 'I acknowledge this is a medical emergency and I will seek immediate care or contact emergency services.',
    erDismiss: 'Dismiss alert (acknowledgement required)',
    emergencyLabel: 'Emergency contacts',
  },
  hi: {
    erTitle: 'चिकित्सा आपातकाल',
    erSubtitle: 'गंभीर lab value पाई गई',
    erBody: 'Potassium 6.0 mEq/L से अधिक होने पर cardiac arrhythmia या cardiac arrest का खतरा होता है।',
    erInstruction: 'अभी तुरंत नजदीकी emergency room जाएँ। खुद गाड़ी न चलाएँ। परिवार, पड़ोसी, या ambulance को बुलाएँ।',
    erWait: 'प्रतीक्षा के दौरान: coconut water, पत्तेदार सब्जियाँ, केला, आलू, और salt-substitutes (जिनमें potassium chloride होता है) से बचें।',
    erAckText: 'मैं मानता/मानती हूँ कि यह एक medical emergency है और तुरंत care लेने या emergency services से संपर्क करने की जरूरत है।',
    erDismiss: 'alert बंद करें (acknowledgement आवश्यक है)',
    emergencyLabel: 'आपातकालीन संपर्क',
  },
  te: {
    erTitle: 'వైద్య అత్యవసరం',
    erSubtitle: 'తీవ్రమైన lab విలువ గుర్తించబడింది',
    erBody: 'Potassium 6.0 mEq/L కంటే అధికంగా ఉంటే cardiac arrhythmia లేదా cardiac arrest వస్తుంది.',
    erInstruction: 'ఇప్పుడే దగ్గరలోని emergency room కి వెళ్ళండి. మీరే వాహనం నడపకండి. కుటుంబ సభ్యుడు, పొరుగువారు లేదా ambulance కి పిలవండి.',
    erWait: 'వేచి ఉండే సమయంలో: coconut water, ఆకు కూరలు, అరటి పండు, బంగాళదుంపలు మరియు salt-substitutes (potassium chloride కలిగి ఉంటాయి) వాడకండి.',
    erAckText: 'ఇది వైద్య అత్యవసరం అని నాకు తెలుసు మరియు నేను వెంటనే వైద్య సహాయం పొందుతాను లేదా emergency services ని సంప్రదిస్తాను.',
    erDismiss: 'alert మూసివేయండి (acknowledgement తప్పనిసరి)',
    emergencyLabel: 'అత్యవసర సంప్రదింపులు',
  },
  kn: {
    erTitle: 'ವೈದ್ಯಕೀಯ ತುರ್ತು',
    erSubtitle: 'ಗಂಭೀರ lab ಮೌಲ್ಯ ಪತ್ತೆಯಾಗಿದೆ',
    erBody: 'Potassium 6.0 mEq/L ಗಿಂತ ಹೆಚ್ಚಾದರೆ cardiac arrhythmia ಅಥವಾ cardiac arrest ಆಗಬಹುದು.',
    erInstruction: 'ಈಗಲೇ ಹತ್ತಿರದ emergency room ಗೆ ಹೋಗಿ. ಸ್ವತಃ ವಾಹನ ಚಾಲನೆ ಮಾಡಬೇಡಿ. ಕುಟುಂಬ ಸದಸ್ಯ, ನೆರೆಹೊರೆಯವರು, ಅಥವಾ ambulance ಗೆ ಕರೆ ಮಾಡಿ.',
    erWait: 'ಕಾಯುವ ಸಮಯದಲ್ಲಿ: coconut water, ಸೊಪ್ಪಿನ ತರಕಾರಿಗಳು, ಬಾಳೆಹಣ್ಣು, ಆಲೂಗಡ್ಡೆ ಮತ್ತು salt-substitutes (potassium chloride ಹೊಂದಿರುವ) ತಿನ್ನಬೇಡಿ.',
    erAckText: 'ಇದು ವೈದ್ಯಕೀಯ ತುರ್ತು ಎಂದು ನಾನು ಒಪ್ಪಿಕೊಳ್ಳುತ್ತೇನೆ ಮತ್ತು ತಕ್ಷಣ ವೈದ್ಯಕೀಯ ಸಹಾಯ ಪಡೆಯುತ್ತೇನೆ ಅಥವಾ emergency services ಗೆ ಸಂಪರ್ಕಿಸುತ್ತೇನೆ.',
    erDismiss: 'alert ಮುಚ್ಚಿ (acknowledgement ಅಗತ್ಯ)',
    emergencyLabel: 'ತುರ್ತು ಸಂಪರ್ಕಗಳು',
  },
};

interface HyperkalemiaERAlertProps {
  healthData: HealthMetric[];
  language?: Lang;
}

const HyperkalemiaERAlert: React.FC<HyperkalemiaERAlertProps> = ({ healthData, language }) => {
  const lang = language ?? readLang();
  const t = COPY[lang] ?? COPY.en;

  // Find latest potassium reading. K+ entries have type === 'potassium'.
  const latestK = useMemo(() => {
    const ks = healthData
      .filter(m => m.type === 'potassium')
      .filter(m => {
        const value = parseFloat(m.value);
        return !Number.isNaN(value) && value > 6.0;
      })
      .filter(m => {
        // Only fire for measurements within last STALE_DAYS days.
        const ms = new Date(m.date).getTime();
        if (Number.isNaN(ms)) return false;
        const ageDays = (Date.now() - ms) / (1000 * 60 * 60 * 24);
        return ageDays <= STALE_DAYS;
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    return ks[0] ?? null;
  }, [healthData]);

  // Was THIS specific measurement already acknowledged?
  const ackKey = latestK ? `${ACK_STORAGE_PREFIX}${latestK.id}` : null;
  const alreadyAcked = ackKey
    ? (() => {
        try { return localStorage.getItem(ackKey) === '1'; } catch { return false; }
      })()
    : false;

  const [acknowledged, setAcknowledged] = useState(alreadyAcked);
  const [acknowledgeChecked, setAcknowledgeChecked] = useState(false);

  if (!latestK || acknowledged) return null;

  const value = parseFloat(latestK.value);
  const handleAcknowledge = () => {
    if (!acknowledgeChecked || !ackKey) return;
    try { localStorage.setItem(ackKey, '1'); } catch { /* ignore */ }
    setAcknowledged(true);
  };

  // R62 M7: focus trap, NON-dismissible. Patient cannot Escape past a K+ > 6.0
  // emergency alert — they must explicitly check the acknowledgement box and
  // click the button. Tab still cycles within the alert for keyboard users.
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
      aria-labelledby="hyperkalemia-title"
      aria-describedby="hyperkalemia-body"
    >
      <div className="bg-[#F7F3EC] max-w-lg w-full rounded-[20px] shadow-2xl border-4 border-red-600 overflow-hidden animate-fade-in">
        {/* Header */}
        <div className="bg-red-600 text-white p-5 flex items-center gap-3">
          <AlertTriangle className="h-10 w-10 shrink-0" aria-hidden="true" />
          <div>
            <h2 id="hyperkalemia-title" className="text-xl font-extrabold uppercase tracking-wide">
              {t.erTitle}
            </h2>
            <p className="text-sm opacity-95">{t.erSubtitle}</p>
          </div>
        </div>

        {/* Body */}
        <div id="hyperkalemia-body" className="p-5 space-y-4 text-[#1A3D28]">
          <div className="bg-red-50 border-2 border-red-300 rounded-lg p-4">
            <p className="text-xl sm:text-2xl font-bold text-red-700">
              Serum Potassium: {value.toFixed(1)} mEq/L
            </p>
            <p className="text-sm text-red-800 mt-1">
              (Measured on {new Date(latestK.date).toLocaleDateString('en-IN', {
                day: '2-digit', month: 'short', year: 'numeric',
              })})
            </p>
          </div>

          <div className="space-y-2 text-sm leading-relaxed">
            <p className="font-bold text-red-700">
              {t.erBody}
            </p>
            <p>
              <strong>{t.erInstruction}</strong>
            </p>
            <p className="text-[#2D5A3D]">
              {t.erWait}
            </p>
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
              {/* R63b: removed doctor personal-name attribution.
                  Phone tel: links retained — clinically necessary for ER scenario. */}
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
          <label htmlFor="hyperkalemia-ack-check" className="flex items-start gap-2 cursor-pointer pt-2 border-t border-[#EDE7D9]">
            <input
              id="hyperkalemia-ack-check"
              name="hyperkalemiaAcknowledged"
              type="checkbox"
              checked={acknowledgeChecked}
              onChange={e => setAcknowledgeChecked(e.target.checked)}
              className="mt-1 h-5 w-5 cursor-pointer accent-red-600"
              aria-describedby="hyperkalemia-ack-text"
            />
            <span id="hyperkalemia-ack-text" className="text-sm text-[#2D5A3D]">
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

export default HyperkalemiaERAlert;

