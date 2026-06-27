// Clinical Safety Sprint (2026-06-07) — Risk #7
// Severe Liver Enzyme Spike (ALT > 200 U/L = 5× ULN) blocking ER overlay.
//
// Clinical thresholds (based on DILI Network / EASL 2023 guidelines):
//   ALT 40–120 U/L  (1–3× ULN) → Elevated, monitor closely
//   ALT 120–200 U/L (3–5× ULN) → Significant, medication review needed
//   ALT > 200 U/L   (> 5× ULN) → Severe DILI — THIS ALERT — stop offending drug
//   ALT > 400 U/L   (> 10× ULN) → Critical — acute hepatitis, hospitalize
//
// Drug-Induced Liver Injury (DILI) is the most common cause of acute liver failure
// in India. Sir's patient population is high risk:
//   - Anti-TB drugs (Rifampicin + Isoniazid → 10–20% develop elevated enzymes;
//     4% develop clinical hepatitis; monitoring mandatory every 2–4 weeks)
//   - Statins (atorvastatin/rosuvastatin — ~1% significant DILI)
//   - Metformin (rare DILI, but patients on MASLD protocol may already have
//     elevated baseline, masking a new rise)
//   - Antifungals (fluconazole/itraconazole — dose-dependent hepatotoxicity)
//   - Ayurvedic/herbal preparations — underreported major cause in India
//
// ⚠ PROTOCOL NOTE:
// Sir's Heal-From-The-Root protocol IMPROVES ALT in MASLD patients (target:
// ALT normalisation within 90 days). A gradual ALT fall is the goal.
// However, an ACUTE RISE > 200 U/L during protocol likely indicates DILI from a
// medication — NOT the diet. The diet should NOT be stopped, but the medication
// must be urgently reviewed.
//
// Triggers:
//   - Latest 'alt' HealthMetric value > 200 U/L
//   - Measurement within last 14 days
//
// Rule 12: 4-language lockstep en/hi/te/kn.

import React, { useState, useMemo } from 'react';
import { AlertTriangle, Phone } from 'lucide-react';
import type { HealthMetric } from '../types';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { CLINIC_CONFIG } from '../data/clinicConfig';

const ACK_STORAGE_PREFIX = 'zoro:alt_emergency_ack:';
const STALE_DAYS = 14;          // ALT can stay elevated for weeks — 14-day window
const CRISIS_THRESHOLD = 200;   // U/L — 5× ULN
const CRITICAL_THRESHOLD = 400; // U/L — 10× ULN → acute hepatitis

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
  erProtocolNote: string;
  erWait: string;
  erAckText: string;
  erDismiss: string;
  emergencyLabel: string;
}> = {
  en: {
    erTitle: 'Urgent Medical Attention Required',
    erSubtitle: 'Severe Liver Enzyme Elevation Detected (ALT)',
    erBody: 'ALT above 200 U/L (5× normal limit) indicates significant liver stress, most commonly from a medication causing Drug-Induced Liver Injury (DILI). Without stopping the offending drug and medical supervision, this can progress to acute liver failure.',
    erCritical: 'If ALT is above 400 U/L, or you have yellowing of skin/eyes (jaundice), severe abdominal pain, very dark urine, or extreme fatigue — go to hospital TODAY without delay.',
    erInstruction: 'See your doctor TODAY and show this reading. Do NOT stop any prescription medication without medical guidance — sudden stopping can cause withdrawal or worsening. The doctor will identify and stop the offending drug in a controlled manner.',
    erProtocolNote: '✅ DIET PROTOCOL: Continue Sir\'s Heal-From-The-Root diet — it is HELPING your liver, not harming it. An acute ALT spike during the protocol is almost always from a medication, not the diet. Do not stop the diet.',
    erWait: 'Until you see the doctor: avoid all alcohol (zero tolerance). Avoid paracetamol (even OTC cold medicine). Avoid starting any new supplement or herbal preparation. Avoid fatty heavy meals. Rest well.',
    erAckText: 'I understand this needs urgent medical attention. I will see a doctor today and show them this ALT reading.',
    erDismiss: 'Dismiss alert (acknowledgement required)',
    emergencyLabel: 'Emergency contacts',
  },
  hi: {
    erTitle: 'तत्काल चिकित्सा आवश्यक',
    erSubtitle: 'गंभीर liver enzyme वृद्धि पाई गई (ALT)',
    erBody: '200 U/L से अधिक ALT (सामान्य सीमा का 5 गुना) दवा-प्रेरित यकृत चोट (Drug-Induced Liver Injury — DILI) का संकेत है। यदि दोषी दवा बंद नहीं की गई और चिकित्सकीय देखरेख नहीं ली गई तो यह acute liver failure में बदल सकता है।',
    erCritical: 'यदि ALT 400 U/L से अधिक हो, या त्वचा/आँखों में पीलापन (jaundice), तेज पेट दर्द, बहुत गहरे रंग का मूत्र, या अत्यधिक थकान हो — आज बिना देरी के अस्पताल जाएँ।',
    erInstruction: 'आज ही डॉक्टर से मिलें और यह reading दिखाएँ। चिकित्सकीय मार्गदर्शन के बिना कोई भी prescription दवा अचानक बंद न करें — अचानक बंद करना withdrawal या स्थिति बिगड़ने का कारण बन सकता है। डॉक्टर नियंत्रित तरीके से दोषी दवा पहचानकर बंद करेंगे।',
    erProtocolNote: '✅ DIET PROTOCOL: Sir का Heal-From-The-Root diet जारी रखें — यह आपके liver की मदद कर रहा है, नुकसान नहीं। Protocol के दौरान ALT का अचानक बढ़ना लगभग हमेशा किसी दवा से होता है, diet से नहीं। Diet बंद न करें।',
    erWait: 'डॉक्टर से मिलने तक: सभी शराब बिल्कुल बंद करें। Paracetamol (OTC सर्दी की दवा भी) से बचें। कोई नया supplement या herbal preparation शुरू न करें। भारी तैलीय भोजन से बचें। अच्छी तरह आराम करें।',
    erAckText: 'मैं समझता/समझती हूँ कि इसके लिए तत्काल चिकित्सा ध्यान जरूरी है। मैं आज डॉक्टर से मिलूँगा/मिलूँगी और उन्हें यह ALT reading दिखाऊँगा/दिखाऊँगी।',
    erDismiss: 'alert बंद करें (acknowledgement आवश्यक है)',
    emergencyLabel: 'आपातकालीन संपर्क',
  },
  te: {
    erTitle: 'తక్షణ వైద్య సహాయం అవసరం',
    erSubtitle: 'తీవ్రమైన liver enzyme పెరుగుదల గుర్తించబడింది (ALT)',
    erBody: '200 U/L కంటే ఎక్కువ ALT (సాధారణ పరిమితికి 5 రెట్లు) Drug-Induced Liver Injury (DILI) సూచిస్తుంది. హాని చేసే మందు ఆపకుండా మరియు వైద్య పర్యవేక్షణ లేకుండా ఇది acute liver failure కి దారితీయవచ్చు.',
    erCritical: 'ALT 400 U/L కంటే ఎక్కువగా ఉంటే, లేదా చర్మం/కళ్ళు పసుపు పడితే (jaundice), తీవ్రమైన కడుపు నొప్పి, చాలా ముదురు రంగు మూత్రం, లేదా అత్యంత అలసట ఉంటే — ఈ రోజే ఆలస్యం లేకుండా ఆసుపత్రికి వెళ్ళండి.',
    erInstruction: 'ఈ రోజే మీ డాక్టర్ ను కలవండి మరియు ఈ reading చూపించండి. వైద్య మార్గదర్శకత్వం లేకుండా ఏ prescription మందు అకస్మాత్తుగా ఆపకండి — ఆకస్మిక ఆపడం withdrawal లేదా స్థితి మరింత దిగజారడానికి దారితీయవచ్చు.',
    erProtocolNote: '✅ DIET PROTOCOL: Sir యొక్క Heal-From-The-Root diet కొనసాగించండి — ఇది మీ liver కు సహాయం చేస్తోంది, హాని కాదు. Protocol సమయంలో ALT అకస్మాత్తుగా పెరగడం దాదాపు ఎల్లప్పుడూ ఒక మందు వల్ల జరుగుతుంది, diet వల్ల కాదు.',
    erWait: 'డాక్టర్ దగ్గరకు వెళ్ళే వరకు: అన్ని రకాల మద్యం పూర్తిగా మానుకోండి. Paracetamol (OTC జలుబు మందు కూడా) మానుకోండి. కొత్త supplement లేదా herbal preparation ప్రారంభించకండి. భారీ నూనె ఆహారాన్ని మానుకోండి. సరిగ్గా విశ్రాంతి తీసుకోండి.',
    erAckText: 'దీనికి తక్షణ వైద్య శ్రద్ధ అవసరం అని నాకు అర్థమైంది. నేను ఈ రోజు డాక్టర్ ను కలుసుకుంటాను మరియు ఈ ALT reading చూపిస్తాను.',
    erDismiss: 'alert మూసివేయండి (acknowledgement తప్పనిసరి)',
    emergencyLabel: 'అత్యవసర సంప్రదింపులు',
  },
  kn: {
    erTitle: 'ತಕ್ಷಣ ವೈದ್ಯಕೀಯ ಗಮನ ಅಗತ್ಯ',
    erSubtitle: 'ತೀವ್ರ liver enzyme ಏರಿಕೆ ಪತ್ತೆಯಾಗಿದೆ (ALT)',
    erBody: '200 U/L ಗಿಂತ ಹೆಚ್ಚು ALT (ಸಾಮಾನ್ಯ ಮಿತಿಯ 5 ಪಟ್ಟು) Drug-Induced Liver Injury (DILI) ಸೂಚಿಸುತ್ತದೆ. ಹಾನಿಕಾರಕ ಮದ್ದನ್ನು ನಿಲ್ಲಿಸದೆ ಮತ್ತು ವೈದ್ಯಕೀಯ ಮೇಲ್ವಿಚಾರಣೆ ಇಲ್ಲದೆ ಇದು acute liver failure ಗೆ ಕಾರಣವಾಗಬಹುದು.',
    erCritical: 'ALT 400 U/L ಗಿಂತ ಹೆಚ್ಚಿದ್ದರೆ, ಅಥವಾ ಚರ್ಮ/ಕಣ್ಣು ಹಳದಿಯಾದರೆ (jaundice), ತೀವ್ರ ಹೊಟ್ಟೆ ನೋವು, ತುಂಬಾ ಕಡು ಬಣ್ಣದ ಮೂತ್ರ, ಅಥವಾ ತೀವ್ರ ಆಯಾಸ ಇದ್ದರೆ — ಇಂದೇ ತಡಮಾಡದೆ ಆಸ್ಪತ್ರೆಗೆ ಹೋಗಿ.',
    erInstruction: 'ಇಂದೇ ನಿಮ್ಮ ವೈದ್ಯರನ್ನು ಭೇಟಿ ಮಾಡಿ ಮತ್ತು ಈ reading ತೋರಿಸಿ. ವೈದ್ಯಕೀಯ ಮಾರ್ಗದರ್ಶನ ಇಲ್ಲದೆ ಯಾವುದೇ prescription ಮದ್ದನ್ನು ಇದ್ದಕ್ಕಿದ್ದಂತೆ ನಿಲ್ಲಿಸಬೇಡಿ.',
    erProtocolNote: '✅ DIET PROTOCOL: Sir ರ Heal-From-The-Root diet ಮುಂದುವರಿಸಿ — ಇದು ನಿಮ್ಮ liver ಗೆ ಸಹಾಯ ಮಾಡುತ್ತಿದೆ, ಹಾನಿ ಮಾಡುತ್ತಿಲ್ಲ. Protocol ಸಮಯದಲ್ಲಿ ALT ಇದ್ದಕ್ಕಿದ್ದಂತೆ ಏರುವುದು ಯಾವಾಗಲೂ ಒಂದು ಮದ್ದಿನಿಂದ ಆಗುತ್ತದೆ, diet ನಿಂದ ಅಲ್ಲ.',
    erWait: 'ವೈದ್ಯರ ಬಳಿ ಹೋಗುವ ತನಕ: ಎಲ್ಲಾ ಮದ್ಯವನ್ನು ಸಂಪೂರ್ಣವಾಗಿ ತ್ಯಜಿಸಿ. Paracetamol (OTC ಶೀತದ ಮದ್ದೂ ಸಹ) ಮಾನಿ. ಹೊಸ supplement ಅಥವಾ herbal preparation ಪ್ರಾರಂಭಿಸಬೇಡಿ. ಭಾರ ಎಣ್ಣೆಯ ಆಹಾರ ಮಾನಿ. ಚೆನ್ನಾಗಿ ವಿಶ್ರಾಂತಿ ತೆಗೆಯಿರಿ.',
    erAckText: 'ಇದಕ್ಕೆ ತಕ್ಷಣ ವೈದ್ಯಕೀಯ ಗಮನ ಅಗತ್ಯ ಎಂದು ನನಗೆ ಅರ್ಥವಾಗಿದೆ. ನಾನು ಇಂದು ವೈದ್ಯರನ್ನು ಭೇಟಿ ಮಾಡಿ ಈ ALT reading ತೋರಿಸುತ್ತೇನೆ.',
    erDismiss: 'alert ಮುಚ್ಚಿ (acknowledgement ಅಗತ್ಯ)',
    emergencyLabel: 'ತುರ್ತು ಸಂಪರ್ಕಗಳು',
  },
};

interface HepatotoxicityERAlertProps {
  healthData: HealthMetric[];
  language?: Lang;
}

const HepatotoxicityERAlert: React.FC<HepatotoxicityERAlertProps> = ({ healthData, language }) => {
  const lang = language ?? readLang();
  const t = COPY[lang] ?? COPY.en;

  const latestCrisis = useMemo(() => {
    const crises = healthData
      .filter(m => m.type === 'alt')
      .filter(m => {
        const v = parseFloat(m.value);
        return !Number.isNaN(v) && v > CRISIS_THRESHOLD;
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

  const altValue = parseFloat(latestCrisis.value);
  const isCritical = altValue > CRITICAL_THRESHOLD;

  const handleAcknowledge = () => {
    if (!acknowledgeChecked || !ackKey) return;
    try { localStorage.setItem(ackKey, '1'); } catch { /* ignore */ }
    setAcknowledged(true);
  };

  const containerRef = useFocusTrap<HTMLDivElement>({
    active: true,
    dismissible: false,
  });

  // Orange theme — urgent today, not immediate ER (unless critical/jaundice)
  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-[9998] bg-orange-950/90 backdrop-blur-sm flex items-center justify-center p-4"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="hepatotox-title"
      aria-describedby="hepatotox-body"
    >
      <div className={`bg-[#F7F3EC] max-w-lg w-full rounded-[20px] shadow-2xl overflow-hidden animate-fade-in border-4 ${
        isCritical ? 'border-red-600' : 'border-orange-500'
      }`}>
        {/* Header */}
        <div className={`text-white p-5 flex items-center gap-3 ${isCritical ? 'bg-red-600' : 'bg-orange-500'}`}>
          <AlertTriangle className="h-10 w-10 shrink-0" aria-hidden="true" />
          <div>
            <h2 id="hepatotox-title" className="text-xl font-extrabold uppercase tracking-wide">
              {t.erTitle}
            </h2>
            <p className="text-sm opacity-95">{t.erSubtitle}</p>
          </div>
        </div>

        {/* Body */}
        <div id="hepatotox-body" className="p-5 space-y-4 text-[#1A3D28]">

          {/* ALT reading */}
          <div className={`border-2 rounded-lg p-4 ${isCritical ? 'bg-red-50 border-red-400' : 'bg-orange-50 border-orange-300'}`}>
            <p className={`text-xl sm:text-2xl font-bold ${isCritical ? 'text-red-700' : 'text-orange-700'}`}>
              ALT: {altValue.toFixed(0)} U/L
              {isCritical && <span className="ml-2 text-sm animate-pulse">⚠ CRITICAL</span>}
            </p>
            <p className="text-xs text-orange-700 mt-1">
              (Measured on {new Date(latestCrisis.date).toLocaleDateString('en-IN', {
                day: '2-digit', month: 'short', year: 'numeric',
              })})
            </p>
            <p className="text-xs text-orange-800 mt-1 font-semibold">
              Normal: &lt; 40 U/L · Significant: &gt; 200 U/L (5× ULN) · Critical: &gt; {CRITICAL_THRESHOLD} U/L (10× ULN)
            </p>
          </div>

          <div className="space-y-3 text-sm leading-relaxed">
            <p className={`font-bold ${isCritical ? 'text-red-700' : 'text-orange-700'}`}>{t.erBody}</p>

            {/* Critical jaundice warning */}
            <div className="bg-red-50 border-l-4 border-red-600 rounded-r-lg p-3 text-xs text-red-900 font-semibold">
              🚨 {t.erCritical}
            </div>

            <p><strong>{t.erInstruction}</strong></p>

            {/* Protocol reassurance — unique to this alert */}
            <div className="bg-emerald-50 border-l-4 border-emerald-500 rounded-r-lg p-3 text-xs text-emerald-900">
              {t.erProtocolNote}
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
            htmlFor="hepatotox-ack-check"
            className="flex items-start gap-2 cursor-pointer pt-2 border-t border-[#EDE7D9]"
          >
            <input
              id="hepatotox-ack-check"
              name="hepatotoxAcknowledged"
              type="checkbox"
              checked={acknowledgeChecked}
              onChange={e => setAcknowledgeChecked(e.target.checked)}
              className="mt-1 h-5 w-5 cursor-pointer accent-orange-500"
              aria-describedby="hepatotox-ack-text"
            />
            <span id="hepatotox-ack-text" className="text-sm text-[#2D5A3D]">
              {t.erAckText}
            </span>
          </label>

          <button
            type="button"
            onClick={handleAcknowledge}
            disabled={!acknowledgeChecked}
            className={`w-full py-3 rounded-lg font-bold text-base transition-colors ${
              acknowledgeChecked
                ? isCritical
                  ? 'bg-red-600 hover:bg-red-700 text-white'
                  : 'bg-orange-500 hover:bg-orange-600 text-white'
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

export default HepatotoxicityERAlert;
