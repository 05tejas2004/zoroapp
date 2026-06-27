// Clinical Safety Sprint (2026-06-07) — Risk #8
// Severe Hypokalemia (K < 2.5 mEq/L) — cardiac arrhythmia ER overlay.
//
// Potassium reference ranges:
//   K 3.5–5.0 mEq/L  → Normal
//   K 3.0–3.5 mEq/L  → Mild hypokalemia (dietary correction + monitor)
//   K 2.5–3.0 mEq/L  → Moderate hypokalemia (urgent medical review, oral K±)
//   K < 2.5 mEq/L    → SEVERE — THIS ALERT → ER / IV potassium required
//
// Why severe hypokalemia is a cardiac emergency:
//   Low extracellular K prolongs QT interval → torsades de pointes (a form of VT)
//   → Ventricular fibrillation → sudden cardiac death.
//   Every 0.3 mEq/L drop below 3.5 doubles arrhythmia risk in patients with any
//   cardiac history (HTN, CAD, HF — all common in Sir's population).
//
// Sir's patient population at high risk:
//   - Patients on loop diuretics (furosemide) — most common cause; K wasting
//   - Patients on thiazide diuretics (HCTZ, chlorthalidone) — for HTN
//   - Patients on insulin therapy (insulin drives K into cells)
//   - Post-gastroenteritis / vomiting / severe diarrhea (GI K losses)
//   - Laxative overuse (common in constipation-prone T2D patients)
//   - Hypomagnesaemia (low Mg prevents K repletion — refractory hypokalemia)
//
// CRITICAL drug interaction:
//   Furosemide + digoxin: hypokalemia potentiates digoxin toxicity → very narrow
//   therapeutic window → can be lethal. If patient is on both, treat urgently.
//
// ⚠ PROTOCOL NOTE:
//   Sir's Heal-From-The-Root protocol naturally provides K through whole foods:
//   leafy greens, avocado, coconut water, ridge gourd, bottle gourd, drumstick.
//   An acute K drop during protocol is almost always from a diuretic dose or
//   acute illness (vomiting/diarrhea) — NOT from the diet.
//   CRITICAL WARNING: Do NOT self-supplement K tablets without doctor guidance.
//   Oral K supplements can overshoot to hyperkalemia (K > 6.0 = opposite danger).
//   Coconut water (high K) is appropriate for mild-moderate hypokalemia but NOT
//   if patient is simultaneously hyponatremic (Na < 130) — conflict with
//   HyponatremiaERAlert's fluid restriction instruction.
//
// Triggers:
//   - Latest 'potassium' HealthMetric value < 2.5 mEq/L
//   - Measurement within last 7 days
//
// Rule 12: 4-language lockstep en/hi/te/kn.

import React, { useState, useMemo } from 'react';
import { AlertTriangle, Phone } from 'lucide-react';
import type { HealthMetric } from '../types';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { CLINIC_CONFIG } from '../data/clinicConfig';

const ACK_STORAGE_PREFIX = 'zoro:hypokalemia_ack:';
const STALE_DAYS = 7;
const CRISIS_THRESHOLD = 2.5;   // mEq/L — severe, ER
const WARNING_THRESHOLD = 3.0;  // mEq/L — moderate, urgent but can be managed same-day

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
  erModerate: string;
  erInstruction: string;
  erProtocolNote: string;
  erNoSupplement: string;
  erWait: string;
  erAckText: string;
  erDismiss: string;
  emergencyLabel: string;
}> = {
  en: {
    erTitle: 'Emergency — Go to Hospital Now',
    erSubtitle: 'Critically Low Potassium (K⁺) Detected',
    erBody: 'Potassium below 2.5 mEq/L is a life-threatening cardiac emergency. This level causes dangerous heart rhythm abnormalities (QT prolongation, torsades de pointes, ventricular fibrillation) that can lead to sudden cardiac arrest. You need IV potassium under medical supervision — this cannot be treated safely at home.',
    erModerate: 'Note: If your K is between 2.5 and 3.0 mEq/L (moderate), you still need to see a doctor TODAY — your physician will decide if oral potassium supplementation is safe for you.',
    erInstruction: 'Go to the nearest hospital emergency room immediately. Show them your potassium reading. If you are on furosemide (lasix) or any water tablet, or on digoxin — tell the doctor immediately, as the combination is especially dangerous.',
    erProtocolNote: '✅ DIET PROTOCOL: Continue Sir\'s Heal-From-The-Root diet — it naturally provides potassium through whole foods (leafy greens, coconut water, ridge gourd, drumstick). A sudden K drop is almost always from a diuretic drug or acute illness, not the diet.',
    erNoSupplement: '⚠ DO NOT take potassium tablets or supplements on your own. Oral K supplementation without medical monitoring can overshoot to dangerously HIGH potassium (hyperkalemia) — an equally deadly problem. Let the doctor decide the dose and method.',
    erWait: 'While waiting / en route to hospital: sit calmly, avoid exertion. If you feel palpitations, chest pain, or muscle paralysis — call 108 immediately and lie down. Do not drive yourself if you feel weak or dizzy.',
    erAckText: 'I understand this is a cardiac emergency. I am going to the hospital now and will show them this potassium reading.',
    erDismiss: 'Dismiss alert (acknowledgement required)',
    emergencyLabel: 'Emergency contacts',
  },
  hi: {
    erTitle: 'Emergency — अभी अस्पताल जाएँ',
    erSubtitle: 'अत्यंत कम Potassium (K⁺) पाया गया',
    erBody: '2.5 mEq/L से कम potassium जानलेवा cardiac emergency है। इस स्तर पर खतरनाक heart rhythm abnormalities (QT prolongation, torsades de pointes, ventricular fibrillation) होती हैं जो sudden cardiac arrest का कारण बन सकती हैं। आपको medical supervision में IV potassium चाहिए — इसे घर पर सुरक्षित रूप से ठीक नहीं किया जा सकता।',
    erModerate: 'नोट: यदि K 2.5 से 3.0 mEq/L के बीच है (moderate), तब भी आज ही डॉक्टर से मिलें — डॉक्टर तय करेंगे कि oral potassium supplementation आपके लिए सुरक्षित है या नहीं।',
    erInstruction: 'तुरंत नजदीकी hospital emergency में जाएँ। उन्हें यह potassium reading दिखाएँ। यदि आप furosemide (lasix) या कोई water tablet ले रहे हैं, या digoxin पर हैं — डॉक्टर को तुरंत बताएँ, यह combination अत्यंत खतरनाक है।',
    erProtocolNote: '✅ DIET PROTOCOL: Sir का Heal-From-The-Root diet जारी रखें — यह naturally whole foods (हरी पत्तेदार सब्जियाँ, नारियल पानी, तोरई, सहजन) के जरिए potassium प्रदान करता है। K में अचानक गिरावट लगभग हमेशा किसी diuretic दवा या acute बीमारी से होती है, diet से नहीं।',
    erNoSupplement: '⚠ खुद से potassium tablets या supplements न लें। Medical monitoring के बिना oral K supplementation overshoot होकर खतरनाक HIGH potassium (hyperkalemia) बना सकता है — यह भी उतनी ही जानलेवा समस्या है। डॉक्टर को dose और method तय करने दें।',
    erWait: 'अस्पताल जाते समय: शांति से बैठें, कोई मेहनत न करें। यदि आपको palpitations, सीने में दर्द, या मांसपेशियों में कमजोरी हो — तुरंत 108 कॉल करें और लेट जाएँ। यदि चक्कर या कमजोरी हो तो खुद गाड़ी न चलाएँ।',
    erAckText: 'मैं समझता/समझती हूँ कि यह cardiac emergency है। मैं अभी अस्पताल जा रहा/रही हूँ और उन्हें यह potassium reading दिखाऊँगा/दिखाऊँगी।',
    erDismiss: 'alert बंद करें (acknowledgement आवश्यक है)',
    emergencyLabel: 'आपातकालीन संपर्क',
  },
  te: {
    erTitle: 'Emergency — ఇప్పుడే ఆసుపత్రికి వెళ్ళండి',
    erSubtitle: 'చాలా తక్కువ Potassium (K⁺) గుర్తించబడింది',
    erBody: '2.5 mEq/L కంటే తక్కువ potassium ప్రాణాంతక cardiac emergency. ఈ స్థాయిలో ప్రమాదకరమైన heart rhythm అసంగతాలు (QT prolongation, torsades de pointes, ventricular fibrillation) ఏర్పడతాయి, ఇవి sudden cardiac arrest కు దారితీయవచ్చు. మీకు medical supervision లో IV potassium అవసరం — దీన్ని ఇంట్లో సురక్షితంగా చికిత్స చేయడం సాధ్యం కాదు.',
    erModerate: 'గమనిక: K 2.5 నుండి 3.0 mEq/L మధ్య ఉంటే (moderate), అప్పటికీ ఈ రోజే డాక్టర్ ను కలవండి — oral potassium మీకు సురక్షితమా అని డాక్టర్ నిర్ణయిస్తారు.',
    erInstruction: 'వెంటనే సమీప hospital emergency కి వెళ్ళండి. ఈ potassium reading చూపించండి. మీరు furosemide (lasix) లేదా water tablet తీసుకుంటే, లేదా digoxin వాడుతుంటే — డాక్టర్ కు వెంటనే చెప్పండి, ఆ కలయిక చాలా ప్రమాదకరం.',
    erProtocolNote: '✅ DIET PROTOCOL: Sir యొక్క Heal-From-The-Root diet కొనసాగించండి — ఇది naturally whole foods (ఆకు కూరలు, కొబ్బరి నీళ్ళు, బీర, మునగ) ద్వారా potassium అందిస్తుంది. K అకస్మాత్తుగా తగ్గడం దాదాపు ఎల్లప్పుడూ diuretic మందు వల్ల లేదా తీవ్రమైన అనారోగ్యం వల్ల జరుగుతుంది, diet వల్ల కాదు.',
    erNoSupplement: '⚠ మీరు స్వంతంగా potassium tablets లేదా supplements తీసుకోకండి. Medical monitoring లేకుండా oral K supplementation ప్రమాదకరంగా HIGH potassium (hyperkalemia) కు దారితీయవచ్చు — ఇది కూడా అంతే ప్రాణాంతకం. మోతాదు మరియు పద్ధతిని డాక్టర్ నిర్ణయించనివ్వండి.',
    erWait: 'ఆసుపత్రికి వెళ్ళే వరకు: ప్రశాంతంగా కూర్చోండి, శ్రమించకండి. గుండె దడ, ఛాతీ నొప్పి, లేదా కండరాల బలహీనత అనిపిస్తే — వెంటనే 108 కు కాల్ చేసి పడుకోండి. బలహీనంగా లేదా తల తిరుగుతున్నట్లు అనిపిస్తే మీరే వాహనం నడపకండి.',
    erAckText: 'ఇది cardiac emergency అని నాకు అర్థమైంది. నేను ఇప్పుడే ఆసుపత్రికి వెళ్తున్నాను మరియు ఈ potassium reading చూపిస్తాను.',
    erDismiss: 'alert మూసివేయండి (acknowledgement తప్పనిసరి)',
    emergencyLabel: 'అత్యవసర సంప్రదింపులు',
  },
  kn: {
    erTitle: 'Emergency — ಈಗಲೇ ಆಸ್ಪತ್ರೆಗೆ ಹೋಗಿ',
    erSubtitle: 'ಅತ್ಯಂತ ಕಡಿಮೆ Potassium (K⁺) ಪತ್ತೆಯಾಗಿದೆ',
    erBody: '2.5 mEq/L ಗಿಂತ ಕಡಿಮೆ potassium ಜೀವಕ್ಕೆ ಅಪಾಯಕಾರಿ cardiac emergency. ಈ ಮಟ್ಟದಲ್ಲಿ ಅಪಾಯಕಾರಿ heart rhythm ವ್ಯತ್ಯಾಸಗಳು (QT prolongation, torsades de pointes, ventricular fibrillation) ಉಂಟಾಗುತ್ತವೆ, ಇವು sudden cardiac arrest ಕಾರಣವಾಗಬಹುದು. ನಿಮಗೆ medical supervision ಅಡಿ IV potassium ಅಗತ್ಯ — ಇದನ್ನು ಮನೆಯಲ್ಲಿ ಸುರಕ್ಷಿತವಾಗಿ ಚಿಕಿತ್ಸೆ ಮಾಡಲು ಸಾಧ್ಯವಿಲ್ಲ.',
    erModerate: 'ಗಮನಿಸಿ: K 2.5 ರಿಂದ 3.0 mEq/L ನಡುವೆ ಇದ್ದರೆ (moderate), ಆಗಲೂ ಇಂದೇ ವೈದ್ಯರನ್ನು ಭೇಟಿ ಮಾಡಿ — oral potassium ನಿಮಗೆ ಸುರಕ್ಷಿತವೇ ಎಂದು ವೈದ್ಯರು ನಿರ್ಧರಿಸುತ್ತಾರೆ.',
    erInstruction: 'ತಕ್ಷಣ ಹತ್ತಿರದ hospital emergency ಗೆ ಹೋಗಿ. ಈ potassium reading ತೋರಿಸಿ. ನೀವು furosemide (lasix) ಅಥವಾ water tablet ತೆಗೆದುಕೊಳ್ಳುತ್ತಿದ್ದರೆ, ಅಥವಾ digoxin ಮೇಲಿದ್ದರೆ — ವೈದ್ಯರಿಗೆ ತಕ್ಷಣ ತಿಳಿಸಿ, ಆ ಸಂಯೋಜನೆ ತುಂಬಾ ಅಪಾಯಕಾರಿ.',
    erProtocolNote: '✅ DIET PROTOCOL: Sir ರ Heal-From-The-Root diet ಮುಂದುವರಿಸಿ — ಇದು naturally whole foods (ಎಲೆ ತರಕಾರಿ, ತೆಂಗಿನ ನೀರು, ಹೀರೆಕಾಯಿ, ನುಗ್ಗೆ) ಮೂಲಕ potassium ಒದಗಿಸುತ್ತದೆ. K ಇದ್ದಕ್ಕಿದ್ದಂತೆ ಕಡಿಮೆಯಾಗುವುದು ಯಾವಾಗಲೂ diuretic ಮದ್ದು ಅಥವಾ ತೀವ್ರ ಅನಾರೋಗ್ಯದಿಂದ ಆಗುತ್ತದೆ, diet ನಿಂದ ಅಲ್ಲ.',
    erNoSupplement: '⚠ ನೀವೇ potassium tablets ಅಥವಾ supplements ತೆಗೆದುಕೊಳ್ಳಬೇಡಿ. Medical monitoring ಇಲ್ಲದೆ oral K supplementation ಅಪಾಯಕಾರಿ HIGH potassium (hyperkalemia) ಕ್ಕೆ ಕಾರಣವಾಗಬಹುದು — ಅದೂ ಅಷ್ಟೇ ಮಾರಕ. ಪ್ರಮಾಣ ಮತ್ತು ವಿಧಾನ ವೈದ್ಯರು ನಿರ್ಧರಿಸಲಿ.',
    erWait: 'ಆಸ್ಪತ್ರೆಗೆ ಹೋಗುವ ತನಕ: ಶಾಂತವಾಗಿ ಕುಳಿತುಕೊಳ್ಳಿ, ಪರಿಶ್ರಮ ಮಾಡಬೇಡಿ. ಎದೆ ಬಡಿತ, ಎದೆ ನೋವು, ಅಥವಾ ಕೈಕಾಲು ಕಟ್ಟಿದಂತಾದರೆ — ತಕ್ಷಣ 108 ಕರೆ ಮಾಡಿ ಮಲಗಿಕೊಳ್ಳಿ. ದುರ್ಬಲತೆ ಅಥವಾ ತಲೆ ತಿರುಗಿದರೆ ನೀವೇ ವಾಹನ ಚಾಲನೆ ಮಾಡಬೇಡಿ.',
    erAckText: 'ಇದು cardiac emergency ಎಂದು ನನಗೆ ಅರ್ಥವಾಗಿದೆ. ನಾನು ಈಗಲೇ ಆಸ್ಪತ್ರೆಗೆ ಹೋಗುತ್ತೇನೆ ಮತ್ತು ಈ potassium reading ತೋರಿಸುತ್ತೇನೆ.',
    erDismiss: 'alert ಮುಚ್ಚಿ (acknowledgement ಅಗತ್ಯ)',
    emergencyLabel: 'ತುರ್ತು ಸಂಪರ್ಕಗಳು',
  },
};

interface HypokalemiaERAlertProps {
  healthData: HealthMetric[];
  language?: Lang;
}

const HypokalemiaERAlert: React.FC<HypokalemiaERAlertProps> = ({ healthData, language }) => {
  const lang = language ?? readLang();
  const t = COPY[lang] ?? COPY.en;

  const latestCrisis = useMemo(() => {
    const crises = healthData
      .filter(m => m.type === 'potassium')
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

  const kValue = parseFloat(latestCrisis.value);
  // Moderate band: 2.5 ≤ K < 3.0 → show the "moderate" note instead of full ER text
  const isModerate = kValue >= WARNING_THRESHOLD;  // can't happen here (filter is < 2.5) — future-proof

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
      className="fixed inset-0 z-[9999] bg-red-950/90 backdrop-blur-sm flex items-center justify-center p-4"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="hypokalemia-title"
      aria-describedby="hypokalemia-body"
    >
      <div className="bg-[#F7F3EC] max-w-lg w-full rounded-[20px] shadow-2xl overflow-hidden animate-fade-in border-4 border-red-600">
        {/* Header */}
        <div className="bg-red-600 text-white p-5 flex items-center gap-3">
          <AlertTriangle className="h-10 w-10 shrink-0" aria-hidden="true" />
          <div>
            <h2 id="hypokalemia-title" className="text-xl font-extrabold uppercase tracking-wide">
              {t.erTitle}
            </h2>
            <p className="text-sm opacity-95">{t.erSubtitle}</p>
          </div>
        </div>

        {/* Body */}
        <div id="hypokalemia-body" className="p-5 space-y-4 text-[#1A3D28]">

          {/* K reading */}
          <div className="bg-red-50 border-2 border-red-400 rounded-lg p-4">
            <p className="text-xl sm:text-2xl font-bold text-red-700">
              K⁺: {kValue.toFixed(1)} mEq/L
              <span className="ml-2 text-sm animate-pulse">⚠ SEVERE</span>
            </p>
            <p className="text-xs text-red-700 mt-1">
              (Measured on {new Date(latestCrisis.date).toLocaleDateString('en-IN', {
                day: '2-digit', month: 'short', year: 'numeric',
              })})
            </p>
            <p className="text-xs text-red-800 mt-1 font-semibold">
              Normal: 3.5–5.0 mEq/L · Severe low: &lt; {CRISIS_THRESHOLD} mEq/L
            </p>
          </div>

          <div className="space-y-3 text-sm leading-relaxed">
            <p className="font-bold text-red-700">{t.erBody}</p>

            {/* Moderate band note */}
            <div className="bg-amber-50 border-l-4 border-amber-500 rounded-r-lg p-3 text-xs text-amber-900">
              ℹ️ {t.erModerate}
            </div>

            <p><strong>{t.erInstruction}</strong></p>

            {/* Protocol reassurance */}
            <div className="bg-emerald-50 border-l-4 border-emerald-500 rounded-r-lg p-3 text-xs text-emerald-900">
              {t.erProtocolNote}
            </div>

            {/* No self-supplement warning */}
            <div className="bg-red-50 border-l-4 border-red-500 rounded-r-lg p-3 text-xs text-red-900 font-semibold">
              {t.erNoSupplement}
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
            htmlFor="hypokalemia-ack-check"
            className="flex items-start gap-2 cursor-pointer pt-2 border-t border-[#EDE7D9]"
          >
            <input
              id="hypokalemia-ack-check"
              name="hypokalemiaAcknowledged"
              type="checkbox"
              checked={acknowledgeChecked}
              onChange={e => setAcknowledgeChecked(e.target.checked)}
              className="mt-1 h-5 w-5 cursor-pointer accent-red-600"
              aria-describedby="hypokalemia-ack-text"
            />
            <span id="hypokalemia-ack-text" className="text-sm text-[#2D5A3D]">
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

export default HypokalemiaERAlert;
