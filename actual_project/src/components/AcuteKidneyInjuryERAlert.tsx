// Clinical Safety Sprint (2026-06-07) — Risk #9
// Acute Kidney Injury — Creatinine > 3.0 mg/dL (AKI Stage 2–3) ER overlay.
//
// Creatinine reference (KDIGO 2012 AKI staging):
//   Creatinine 0.7–1.2 mg/dL (women 0.6–1.1) → Normal
//   Creatinine 1.5–2.0 mg/dL → AKI Stage 1 / CKD caution zone
//   Creatinine 2.0–3.0 mg/dL → AKI Stage 2 — urgent medical review + stop nephrotoxins
//   Creatinine > 3.0 mg/dL   → AKI Stage 3 — THIS ALERT → ER, may need dialysis
//
// Why creatinine > 3.0 is an emergency in Sir's population:
//   - Sir explicitly manages CKD3 patients. An acute creatinine spike (especially
//     doubling from baseline) signals AKI — rapid loss of functioning kidney mass.
//   - AKI can become irreversible within hours without treatment.
//   - Drug toxicity is the #1 cause in India's urban T2D population:
//       • NSAIDs (ibuprofen/diclofenac) — universally OTC-available, widely overused
//         for pain; causes afferent arteriolar constriction → acute tubular necrosis
//       • Metformin: must be STOPPED at creatinine > 1.5–2.0 (risk of fatal lactic
//         acidosis as metformin accumulates when kidneys cannot clear it)
//       • Aminoglycosides: gentamicin (injected for infections) — direct tubular toxin
//       • Contrast agents: iodinated CT contrast in diabetic/CKD patients → contrast
//         nephropathy; patient may not know they received it
//       • Traditional/Ayurvedic: aristolochic acid in herb decoctions → aristolochic
//         acid nephropathy (irreversible fibrosis) — severely underreported in India
//
// ⚠ METFORMIN STOP ORDER (prop-gated):
//   If patient is on metformin AND creatinine > 3.0 → IMMEDIATE STOP required.
//   Continued metformin with AKI → lactic acidosis → 50% mortality.
//   This is shown as a critical amber box when onMetformin=true.
//
// ⚠ PROTOCOL NOTE:
//   Sir's low-carbohydrate whole-food protocol HELPS early CKD (KDIGO 2024 emerging
//   consensus: lower dietary advanced glycation end-products, less proteinuria, better
//   glycaemic control → slower progression). An acute creatinine spike during
//   protocol is NEVER from the diet — it is from drugs or dehydration.
//   Continue the diet. Stop the offending drug urgently.
//
// Triggers:
//   - Latest 'creatinine' HealthMetric value > 3.0 mg/dL
//   - Measurement within last 7 days
//
// Rule 12: 4-language lockstep en/hi/te/kn.

import React, { useState, useMemo } from 'react';
import { AlertTriangle, Phone } from 'lucide-react';
import type { HealthMetric } from '../types';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { CLINIC_CONFIG } from '../data/clinicConfig';

const ACK_STORAGE_PREFIX = 'zoro:aki_ack:';
const STALE_DAYS = 7;
const CRISIS_THRESHOLD = 3.0;   // mg/dL — AKI Stage 3

type Lang = 'en' | 'hi' | 'te' | 'kn';

function readLang(): Lang {
  try {
    const s = localStorage.getItem('zoro_language');
    if (s === 'hi') return 'hi';
    if (s === 'te') return 'te';
    if (s === 'kn') return 'kn';
  } catch { /* ignore */ }
  return 'en';
}

const COPY: Record<Lang, {
  erTitle: string;
  erSubtitle: string;
  erBody: string;
  erMetforminStop: string;
  erInstruction: string;
  erStopList: string;
  erProtocolNote: string;
  erWait: string;
  erAckText: string;
  erDismiss: string;
  emergencyLabel: string;
}> = {
  en: {
    erTitle: 'Emergency — Kidney Crisis Detected',
    erSubtitle: 'Severely Elevated Creatinine (Acute Kidney Injury)',
    erBody: 'Creatinine above 3.0 mg/dL indicates Acute Kidney Injury (AKI) Stage 3 — your kidneys have lost significant function rapidly. Without immediate medical intervention, this can become permanent kidney failure requiring dialysis. You need urgent hospital care now.',
    erMetforminStop: '🛑 STOP METFORMIN IMMEDIATELY — You are on metformin and your creatinine is critically high. Continued metformin use with reduced kidney function causes LACTIC ACIDOSIS — a condition with 50% mortality. Do not take your next metformin dose. Tell the emergency doctor you are on metformin.',
    erInstruction: 'Go to the nearest hospital emergency room immediately. Bring a list of ALL your current medications. Tell the doctor: creatinine level, all medications (especially NSAIDs like ibuprofen/diclofenac, any injection antibiotics, any herbal/ayurvedic preparations, any recent CT scan with contrast dye).',
    erStopList: 'STOP these immediately (do NOT wait for doctor): ibuprofen (Brufen/Combiflam), diclofenac (Voveran/Voltaren), naproxen, any other pain tablet except paracetamol (Crocin). These drugs reduce blood flow to damaged kidneys and will worsen the injury rapidly.',
    erProtocolNote: '✅ DIET PROTOCOL: Continue Sir\'s Heal-From-The-Root diet — it is protecting your kidneys by reducing glycation and blood sugar. Acute creatinine spikes are caused by drugs, dehydration, or acute illness — NEVER by this diet. Do not stop the diet.',
    erWait: 'Until you reach hospital: drink water (2–3 glasses if not already restricted by a doctor) — mild dehydration is a common reversible cause of AKI. Do NOT use any OTC pain medicine. Rest, no exercise. If you have reduced urine or no urine output — this is a medical emergency — call 108 NOW.',
    erAckText: 'I understand my kidneys need emergency care. I am going to the hospital now and will bring my medication list.',
    erDismiss: 'Dismiss alert (acknowledgement required)',
    emergencyLabel: 'Emergency contacts',
  },
  hi: {
    erTitle: 'Emergency — Kidney Crisis पाई गई',
    erSubtitle: 'गंभीर रूप से बढ़ा हुआ Creatinine (Acute Kidney Injury)',
    erBody: '3.0 mg/dL से अधिक creatinine Acute Kidney Injury (AKI) Stage 3 दर्शाता है — आपकी kidneys ने तेजी से काफी कार्यक्षमता खो दी है। तत्काल चिकित्सा हस्तक्षेप के बिना यह स्थायी kidney failure (dialysis) में बदल सकती है। आपको अभी अस्पताल जाना जरूरी है।',
    erMetforminStop: '🛑 METFORMIN तुरंत बंद करें — आप metformin ले रहे हैं और creatinine critically high है। Reduced kidney function के साथ metformin जारी रखने से LACTIC ACIDOSIS होती है — 50% mortality वाली स्थिति। अपनी अगली metformin dose न लें। Emergency doctor को बताएँ कि आप metformin पर हैं।',
    erInstruction: 'तुरंत नजदीकी hospital emergency में जाएँ। अपनी सभी दवाओं की सूची लेकर जाएँ। Doctor को बताएँ: creatinine level, सभी दवाएँ (खास तौर पर ibuprofen/diclofenac जैसे NSAIDs, कोई injection antibiotics, कोई herbal/ayurvedic preparation, कोई हालिया CT scan with contrast)।',
    erStopList: 'इन्हें तुरंत बंद करें (Doctor का इंतजार न करें): ibuprofen (Brufen/Combiflam), diclofenac (Voveran/Voltaren), naproxen, कोई भी pain tablet जो paracetamol (Crocin) नहीं है। ये दवाएँ damaged kidneys में blood flow कम करती हैं और चोट तेजी से बढ़ाती हैं।',
    erProtocolNote: '✅ DIET PROTOCOL: Sir का Heal-From-The-Root diet जारी रखें — यह glycation और blood sugar कम करके आपकी kidneys की रक्षा कर रहा है। Creatinine का अचानक बढ़ना दवाओं, dehydration, या acute बीमारी से होता है — इस diet से कभी नहीं। Diet बंद न करें।',
    erWait: 'अस्पताल पहुँचने तक: पानी पियें (2–3 गिलास, यदि doctor ने पहले से restrict न किया हो) — mild dehydration AKI का common reversible कारण है। कोई भी OTC pain medicine न लें। आराम करें, exercise नहीं। यदि पेशाब कम हो या बिल्कुल न आए — यह medical emergency है — अभी 108 कॉल करें।',
    erAckText: 'मैं समझता/समझती हूँ कि मेरी kidneys को emergency care चाहिए। मैं अभी अस्पताल जा रहा/रही हूँ और दवाओं की सूची साथ लेकर जाऊँगा/जाऊँगी।',
    erDismiss: 'alert बंद करें (acknowledgement आवश्यक है)',
    emergencyLabel: 'आपातकालीन संपर्क',
  },
  te: {
    erTitle: 'Emergency — Kidney Crisis గుర్తించబడింది',
    erSubtitle: 'తీవ్రంగా పెరిగిన Creatinine (Acute Kidney Injury)',
    erBody: '3.0 mg/dL కంటే ఎక్కువ creatinine Acute Kidney Injury (AKI) Stage 3 సూచిస్తుంది — మీ kidneys వేగంగా చాలా పని సామర్థ్యాన్ని కోల్పోయాయి. వెంటనే వైద్య సహాయం లేకుండా ఇది dialysis అవసరమయ్యే శాశ్వత kidney failure కావచ్చు. మీకు ఇప్పుడే ఆసుపత్రి సేవ అవసరం.',
    erMetforminStop: '🛑 METFORMIN వెంటనే ఆపండి — మీరు metformin తీసుకుంటున్నారు మరియు creatinine critically high గా ఉంది. తగ్గిన kidney function తో metformin కొనసాగించడం LACTIC ACIDOSIS కు కారణమవుతుంది — 50% mortality ఉన్న పరిస్థితి. మీ తదుపరి metformin మోతాదు తీసుకోకండి. Emergency doctor కు మీరు metformin వాడుతున్నారని చెప్పండి.',
    erInstruction: 'వెంటనే సమీప hospital emergency కి వెళ్ళండి. మీ అన్ని మందుల జాబితా తీసుకువెళ్ళండి. డాక్టర్ కు చెప్పండి: creatinine స్థాయి, అన్ని మందులు (ముఖ్యంగా ibuprofen/diclofenac వంటి NSAIDs, ఏదైనా injection antibiotics, herbal/ayurvedic preparations, ఇటీవలి contrast CT scan).',
    erStopList: 'వీటిని వెంటనే ఆపండి (డాక్టర్ కోసం వేచి ఉండకండి): ibuprofen (Brufen/Combiflam), diclofenac (Voveran/Voltaren), naproxen, paracetamol (Crocin) కాని ఏ pain tablet అయినా. ఈ మందులు దెబ్బతిన్న kidneys కు blood flow తగ్గిస్తాయి మరియు గాయాన్ని వేగంగా తీవ్రతరం చేస్తాయి.',
    erProtocolNote: '✅ DIET PROTOCOL: Sir యొక్క Heal-From-The-Root diet కొనసాగించండి — ఇది glycation మరియు blood sugar తగ్గించడం ద్వారా మీ kidneys ను రక్షిస్తోంది. Creatinine అకస్మాత్తుగా పెరగడం మందుల వల్ల, dehydration వల్ల, లేదా తీవ్రమైన అనారోగ్యం వల్ల జరుగుతుంది — ఈ diet వల్ల ఎప్పుడూ కాదు.',
    erWait: 'ఆసుపత్రికి చేరే వరకు: నీళ్ళు తాగండి (2–3 గ్లాసులు, డాక్టర్ ముందే restrict చేయకపోతే) — mild dehydration AKI యొక్క common reversible కారణం. ఏ OTC pain medicine తీసుకోకండి. విశ్రాంతి తీసుకోండి, exercise వద్దు. మూత్రం తక్కువగా వస్తే లేదా అస్సలు రాకపోతే — ఇది medical emergency — ఇప్పుడే 108 కాల్ చేయండి.',
    erAckText: 'నా kidneys కు emergency care అవసరం అని నాకు అర్థమైంది. నేను ఇప్పుడు ఆసుపత్రికి వెళ్తున్నాను మరియు నా మందుల జాబితా తీసుకువెళ్తాను.',
    erDismiss: 'alert మూసివేయండి (acknowledgement తప్పనిసరి)',
    emergencyLabel: 'అత్యవసర సంప్రదింపులు',
  },
  kn: {
    erTitle: 'Emergency — Kidney Crisis ಪತ್ತೆಯಾಗಿದೆ',
    erSubtitle: 'ತೀವ್ರವಾಗಿ ಏರಿದ Creatinine (Acute Kidney Injury)',
    erBody: '3.0 mg/dL ಗಿಂತ ಹೆಚ್ಚು creatinine Acute Kidney Injury (AKI) Stage 3 ಸೂಚಿಸುತ್ತದೆ — ನಿಮ್ಮ kidneys ವೇಗವಾಗಿ ಗಣನೀಯ ಕಾರ್ಯಕ್ಷಮತೆ ಕಳೆದುಕೊಂಡಿವೆ. ತಕ್ಷಣ ವೈದ್ಯಕೀಯ ಮಧ್ಯಸ್ಥಿಕೆ ಇಲ್ಲದೆ ಇದು dialysis ಅಗತ್ಯವಾಗುವ ಶಾಶ್ವತ kidney failure ಆಗಬಹುದು. ನಿಮಗೆ ಈಗಲೇ ಆಸ್ಪತ್ರೆ ಚಿಕಿತ್ಸೆ ಅಗತ್ಯ.',
    erMetforminStop: '🛑 METFORMIN ತಕ್ಷಣ ನಿಲ್ಲಿಸಿ — ನೀವು metformin ತೆಗೆದುಕೊಳ್ಳುತ್ತಿದ್ದೀರಿ ಮತ್ತು creatinine critically high ಆಗಿದೆ. ಕಡಿಮೆಯಾದ kidney ಕಾರ್ಯದೊಂದಿಗೆ metformin ಮುಂದುವರಿಸುವುದು LACTIC ACIDOSIS ಕಾರಣವಾಗುತ್ತದೆ — 50% mortality ಇರುವ ಸ್ಥಿತಿ. ಮುಂದಿನ metformin ಮೋತಾದು ತೆಗೆದುಕೊಳ್ಳಬೇಡಿ. Emergency doctor ಗೆ ನೀವು metformin ಮೇಲಿದ್ದೀರಿ ಎಂದು ತಿಳಿಸಿ.',
    erInstruction: 'ತಕ್ಷಣ ಹತ್ತಿರದ hospital emergency ಗೆ ಹೋಗಿ. ನಿಮ್ಮ ಎಲ್ಲಾ ಮದ್ದುಗಳ ಪಟ್ಟಿ ತೆಗೆದುಕೊಂಡು ಹೋಗಿ. ವೈದ್ಯರಿಗೆ ಹೇಳಿ: creatinine ಮಟ್ಟ, ಎಲ್ಲಾ ಮದ್ದುಗಳು (ಮುಖ್ಯವಾಗಿ ibuprofen/diclofenac ಮುಂತಾದ NSAIDs, ಯಾವುದೇ injection antibiotics, herbal/ayurvedic preparations, ಇತ್ತೀಚಿನ contrast CT scan).',
    erStopList: 'ಇವುಗಳನ್ನು ತಕ್ಷಣ ನಿಲ್ಲಿಸಿ (ವೈದ್ಯರಿಗಾಗಿ ಕಾಯಬೇಡಿ): ibuprofen (Brufen/Combiflam), diclofenac (Voveran/Voltaren), naproxen, paracetamol (Crocin) ಅಲ್ಲದ ಯಾವುದೇ pain tablet. ಈ ಮದ್ದುಗಳು ಹಾನಿಗೊಳಗಾದ kidneys ಗೆ blood flow ಕಡಿಮೆ ಮಾಡಿ ಗಾಯವನ್ನು ವೇಗವಾಗಿ ಹೆಚ್ಚಿಸುತ್ತವೆ.',
    erProtocolNote: '✅ DIET PROTOCOL: Sir ರ Heal-From-The-Root diet ಮುಂದುವರಿಸಿ — ಇದು glycation ಮತ್ತು blood sugar ಕಡಿಮೆ ಮಾಡಿ ನಿಮ್ಮ kidneys ಕಾಪಾಡುತ್ತಿದೆ. Creatinine ಇದ್ದಕ್ಕಿದ್ದಂತೆ ಏರುವುದು ಮದ್ದುಗಳಿಂದ, dehydration ನಿಂದ, ಅಥವಾ ತೀವ್ರ ಅನಾರೋಗ್ಯದಿಂದ ಆಗುತ್ತದೆ — ಈ diet ನಿಂದ ಎಂದಿಗೂ ಅಲ್ಲ.',
    erWait: 'ಆಸ್ಪತ್ರೆ ತಲುಪುವ ತನಕ: ನೀರು ಕುಡಿಯಿರಿ (2–3 ಲೋಟ, ವೈದ್ಯರು ಮೊದಲೇ restrict ಮಾಡಿಲ್ಲದಿದ್ದರೆ) — mild dehydration AKI ಯ common reversible ಕಾರಣ. ಯಾವ OTC pain medicine ತೆಗೆದುಕೊಳ್ಳಬೇಡಿ. ವಿಶ್ರಾಂತಿ ತೆಗೆಯಿರಿ, exercise ಬೇಡ. ಮೂತ್ರ ಕಡಿಮೆಯಾದರೆ ಅಥವಾ ಇಲ್ಲದಿದ್ದರೆ — medical emergency — ಈಗಲೇ 108 ಕರೆ ಮಾಡಿ.',
    erAckText: 'ನನ್ನ kidneys ಗೆ emergency care ಅಗತ್ಯ ಎಂದು ನನಗೆ ಅರ್ಥವಾಗಿದೆ. ನಾನು ಈಗ ಆಸ್ಪತ್ರೆಗೆ ಹೋಗುತ್ತೇನೆ ಮತ್ತು ನನ್ನ ಮದ್ದಿನ ಪಟ್ಟಿ ತೆಗೆದುಕೊಂಡು ಹೋಗುತ್ತೇನೆ.',
    erDismiss: 'alert ಮುಚ್ಚಿ (acknowledgement ಅಗತ್ಯ)',
    emergencyLabel: 'ತುರ್ತು ಸಂಪರ್ಕಗಳು',
  },
};

interface AcuteKidneyInjuryERAlertProps {
  healthData: HealthMetric[];
  language?: Lang;
  onMetformin?: boolean;  // shows critical STOP METFORMIN box when true
}

const AcuteKidneyInjuryERAlert: React.FC<AcuteKidneyInjuryERAlertProps> = ({
  healthData,
  language,
  onMetformin = false,
}) => {
  const lang = language ?? readLang();
  const t = COPY[lang] ?? COPY.en;

  const latestCrisis = useMemo(() => {
    const crises = healthData
      .filter(m => m.type === 'creatinine')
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

  const creatValue = parseFloat(latestCrisis.value);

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
      aria-labelledby="aki-title"
      aria-describedby="aki-body"
    >
      <div className="bg-[#F7F3EC] max-w-lg w-full rounded-[20px] shadow-2xl overflow-hidden animate-fade-in border-4 border-red-600">
        {/* Header */}
        <div className="bg-red-600 text-white p-5 flex items-center gap-3">
          <AlertTriangle className="h-10 w-10 shrink-0" aria-hidden="true" />
          <div>
            <h2 id="aki-title" className="text-xl font-extrabold uppercase tracking-wide">
              {t.erTitle}
            </h2>
            <p className="text-sm opacity-95">{t.erSubtitle}</p>
          </div>
        </div>

        {/* Body */}
        <div id="aki-body" className="p-5 space-y-4 text-[#1A3D28]">

          {/* Creatinine reading */}
          <div className="bg-red-50 border-2 border-red-400 rounded-lg p-4">
            <p className="text-xl sm:text-2xl font-bold text-red-700">
              Creatinine: {creatValue.toFixed(2)} mg/dL
              <span className="ml-2 text-sm animate-pulse">⚠ AKI STAGE 3</span>
            </p>
            <p className="text-xs text-red-700 mt-1">
              (Measured on {new Date(latestCrisis.date).toLocaleDateString('en-IN', {
                day: '2-digit', month: 'short', year: 'numeric',
              })})
            </p>
            <p className="text-xs text-red-800 mt-1 font-semibold">
              Normal: 0.7–1.2 mg/dL · AKI Stage 3: &gt; {CRISIS_THRESHOLD} mg/dL
            </p>
          </div>

          <div className="space-y-3 text-sm leading-relaxed">
            <p className="font-bold text-red-700">{t.erBody}</p>

            {/* METFORMIN STOP — only shown when patient is on metformin */}
            {onMetformin && (
              <div className="bg-red-100 border-2 border-red-600 rounded-lg p-3 text-xs text-red-900 font-bold">
                {t.erMetforminStop}
              </div>
            )}

            <p><strong>{t.erInstruction}</strong></p>

            {/* Stop list — NSAIDs etc */}
            <div className="bg-amber-50 border-l-4 border-amber-600 rounded-r-lg p-3 text-xs text-amber-900 font-semibold">
              🚫 {t.erStopList}
            </div>

            {/* Protocol reassurance */}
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
            htmlFor="aki-ack-check"
            className="flex items-start gap-2 cursor-pointer pt-2 border-t border-[#EDE7D9]"
          >
            <input
              id="aki-ack-check"
              name="akiAcknowledged"
              type="checkbox"
              checked={acknowledgeChecked}
              onChange={e => setAcknowledgeChecked(e.target.checked)}
              className="mt-1 h-5 w-5 cursor-pointer accent-red-600"
              aria-describedby="aki-ack-text"
            />
            <span id="aki-ack-text" className="text-sm text-[#2D5A3D]">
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

export default AcuteKidneyInjuryERAlert;
