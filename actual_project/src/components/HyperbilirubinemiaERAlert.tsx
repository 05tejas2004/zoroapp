// Clinical Safety Sprint (2026-06-07) — Risk #10
// Severe Hyperbilirubinemia (Bilirubin > 3.0 mg/dL) — jaundice / liver failure ER overlay.
//
// Bilirubin reference ranges (EASL / AASLD guidelines):
//   Bilirubin 0.2–1.0 mg/dL  → Normal
//   Bilirubin 1.0–2.9 mg/dL  → Subclinical elevation (no visible jaundice yet)
//   Bilirubin ≥ 3.0 mg/dL    → Visible jaundice — THIS ALERT → urgent evaluation
//   Bilirubin ≥ 5.0 mg/dL    → CRITICAL sub-threshold → acute liver failure / biliary obstruction
//
// Why bilirubin > 3.0 is an emergency in Sir's population:
//   Clinical jaundice (yellow skin/eyes/urine) is a hard sign that the liver is failing to
//   conjugate and excrete bilirubin. Three major causes, each requiring different urgent action:
//
//   1. HEPATOCELLULAR FAILURE (liver cell death):
//      - Drug-Induced Liver Injury (DILI): anti-TB drugs, statins, ayurvedic preparations
//      - Acute viral hepatitis (Hepatitis A, E — food/water-borne, very common in India)
//      - Acute decompensation of pre-existing MASLD (Sir's #1 patient group)
//      - Alcoholic hepatitis
//
//   2. CHOLESTASIS (bile duct obstruction):
//      - Gallstones (cholelithiasis) — painless jaundice with very high bilirubin = biliary obstruction
//      - Drug-induced cholestasis (flucloxacillin, erythromycin, oral contraceptives)
//      - Primary biliary cholangitis (PBC)
//
//   3. HAEMOLYSIS (red cell destruction):
//      - Sickle cell crisis, thalassaemia, G6PD deficiency — common in Indian population
//      - Immune haemolysis from drugs (many antibiotics)
//      - Malaria (in Sir's geographic area — Davanagere, Karnataka)
//
// ⚠ PROTOCOL NOTE:
//   Sir's Heal-From-The-Root protocol ACTIVELY improves liver function in MASLD.
//   Rising bilirubin during protocol almost always indicates a NEW insult (drug, infection,
//   obstruction) — NOT the diet. Continue the diet. Identify the new cause urgently.
//   EXCEPTION: if patient is on anti-TB drugs — this is DILI until proven otherwise.
//   STOP anti-TB drugs (under medical supervision) if bilirubin is rising sharply.
//
// ⚠ MALARIA NOTE (specific to Karnataka / India):
//   High bilirubin + fever + chills in Karnataka → rule out Plasmodium vivax/falciparum malaria.
//   Cerebral malaria has 25% mortality if untreated. Blood smear / RDT required urgently.
//
// Triggers:
//   - Latest 'bilirubin' HealthMetric value > 3.0 mg/dL
//   - Measurement within last 7 days
//
// Rule 12: 4-language lockstep en/hi/te/kn.

import React, { useState, useMemo } from 'react';
import { AlertTriangle, Phone } from 'lucide-react';
import type { HealthMetric } from '../types';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { CLINIC_CONFIG } from '../data/clinicConfig';

const ACK_STORAGE_PREFIX = 'zoro:hyperbili_ack:';
const STALE_DAYS = 7;
const CRISIS_THRESHOLD = 3.0;    // mg/dL — visible jaundice, urgent evaluation
const CRITICAL_THRESHOLD = 5.0;  // mg/dL — acute liver failure territory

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
  erCauses: string;
  erMalaria: string;
  erInstruction: string;
  erProtocolNote: string;
  erWait: string;
  erAckText: string;
  erDismiss: string;
  emergencyLabel: string;
}> = {
  en: {
    erTitle: 'Jaundice Detected — See Doctor Today',
    erSubtitle: 'Elevated Bilirubin — Liver or Blood Disorder',
    erBody: 'Bilirubin above 3 mg/dL causes visible jaundice (yellow skin, eyes, or dark urine). This level requires urgent medical evaluation to identify and treat the underlying cause. Left untreated, the cause can progress to acute liver failure.',
    erCritical: 'If bilirubin is above 5 mg/dL, or you have severe abdominal pain, fever, confusion, or bleeding — go to the emergency room IMMEDIATELY — this may be acute liver failure or biliary obstruction.',
    erCauses: 'Three main causes need to be ruled out by your doctor today: (1) Liver cell injury — from anti-TB drugs, statins, or hepatitis infection. (2) Bile duct blockage — gallstones causing cholestasis. (3) Blood cell destruction — sickle cell, thalassaemia, or G6PD deficiency.',
    erMalaria: '⚠ INDIA-SPECIFIC: If you also have fever, chills, or body aches — rule out malaria URGENTLY. Malaria (Plasmodium vivax/falciparum) is a common cause of jaundice + fever in Karnataka. A blood smear or rapid diagnostic test (RDT) is needed immediately.',
    erInstruction: 'See your doctor TODAY with this reading. Bring your complete medication list (especially anti-TB drugs, statins, antibiotics, herbal/ayurvedic preparations, oral contraceptives). Tell the doctor when the yellow colour first appeared.',
    erProtocolNote: '✅ DIET PROTOCOL: Continue Sir\'s Heal-From-The-Root diet — it actively improves liver function in MASLD. Rising bilirubin during the protocol almost always means a new drug, infection, or obstruction — not the diet. Do not stop the diet.',
    erWait: 'Until you see the doctor: avoid all alcohol (zero). Avoid paracetamol (even OTC cold medicine). Avoid fasting — light meals are fine. If jaundice appeared in 24–48 hours, this is very acute — do not wait — go to ER today.',
    erAckText: 'I understand this needs urgent medical attention. I will see a doctor today and bring my medication list.',
    erDismiss: 'Dismiss alert (acknowledgement required)',
    emergencyLabel: 'Emergency contacts',
  },
  hi: {
    erTitle: 'Jaundice पाई गई — आज डॉक्टर से मिलें',
    erSubtitle: 'बढ़ा हुआ Bilirubin — यकृत या रक्त विकार',
    erBody: '3 mg/dL से अधिक Bilirubin दिखाई देने वाला jaundice (त्वचा/आँखें पीली, गहरे रंग का मूत्र) उत्पन्न करता है। इस स्तर के लिए तत्काल चिकित्सकीय मूल्यांकन आवश्यक है। उपचार न होने पर acute liver failure हो सकता है।',
    erCritical: 'यदि bilirubin 5 mg/dL से अधिक हो, या तेज पेट दर्द, बुखार, भ्रम, या रक्तस्राव हो — तुरंत emergency room जाएँ — यह acute liver failure या biliary obstruction हो सकता है।',
    erCauses: 'आज डॉक्टर को 3 मुख्य कारणों का पता लगाना होगा: (1) Liver cell injury — anti-TB दवाओं, statins, या hepatitis infection से। (2) Bile duct blockage — gallstones से cholestasis। (3) रक्त कोशिकाओं का विघटन — sickle cell, thalassaemia, या G6PD deficiency।',
    erMalaria: '⚠ भारत-विशेष: यदि आपको बुखार, ठंड लगना, या शरीर दर्द भी है — मलेरिया तुरंत rule out करें। Karnataka में मलेरिया (Plasmodium vivax/falciparum) jaundice + बुखार का सामान्य कारण है। Blood smear या rapid test (RDT) तुरंत जरूरी है।',
    erInstruction: 'आज ही डॉक्टर से मिलें। अपनी पूरी दवाओं की सूची साथ ले जाएँ (विशेषकर anti-TB दवाएँ, statins, antibiotics, herbal/ayurvedic preparations, oral contraceptives)। डॉक्टर को बताएँ कि पीलापन कब से है।',
    erProtocolNote: '✅ DIET PROTOCOL: Sir का Heal-From-The-Root diet जारी रखें — यह MASLD में liver function actively सुधारता है। Protocol के दौरान bilirubin का बढ़ना लगभग हमेशा नई दवा, infection, या blockage से होता है — diet से नहीं।',
    erWait: 'डॉक्टर से मिलने तक: शराब बिल्कुल बंद करें। Paracetamol (OTC सर्दी की दवा भी) से बचें। उपवास न करें — हल्का खाना ठीक है। यदि jaundice 24–48 घंटों में आई हो तो प्रतीक्षा न करें — आज ही ER जाएँ।',
    erAckText: 'मैं समझता/समझती हूँ कि इसके लिए तत्काल चिकित्सा ध्यान जरूरी है। मैं आज डॉक्टर से मिलूँगा/मिलूँगी और दवाओं की सूची ले जाऊँगा/जाऊँगी।',
    erDismiss: 'alert बंद करें (acknowledgement आवश्यक है)',
    emergencyLabel: 'आपातकालीन संपर्क',
  },
  te: {
    erTitle: 'Jaundice గుర్తించబడింది — ఈ రోజే డాక్టర్ ను కలవండి',
    erSubtitle: 'పెరిగిన Bilirubin — కాలేయం లేదా రక్త సమస్య',
    erBody: '3 mg/dL కంటే ఎక్కువ Bilirubin కనిపించే jaundice (చర్మం/కళ్ళు పసుపు, ముదురు మూత్రం) కలిగిస్తుంది. ఈ స్థాయికి అంతర్లీన కారణాన్ని గుర్తించి చికిత్స చేయడానికి తక్షణ వైద్య మూల్యాంకనం అవసరం। చికిత్స లేకుండా వదిలితే acute liver failure కావచ్చు.',
    erCritical: 'Bilirubin 5 mg/dL కంటే ఎక్కువగా ఉంటే, లేదా తీవ్రమైన కడుపు నొప్పి, జ్వరం, గందరగోళం, లేదా రక్తస్రావం ఉంటే — వెంటనే emergency room కి వెళ్ళండి — ఇది acute liver failure లేదా biliary obstruction కావచ్చు.',
    erCauses: 'ఈ రోజు డాక్టర్ 3 ప్రధాన కారణాలు తనిఖీ చేయాలి: (1) Liver cell injury — anti-TB మందులు, statins, లేదా hepatitis infection. (2) Bile duct blockage — gallstones వల్ల cholestasis. (3) రక్తకణాల నాశనం — sickle cell, thalassaemia, లేదా G6PD deficiency.',
    erMalaria: '⚠ భారత-విశేష: మీకు జ్వరం, చలి, లేదా శరీర నొప్పి కూడా ఉంటే — మలేరియా వెంటనే rule out చేయండి. Karnataka లో malaria (Plasmodium vivax/falciparum) jaundice + జ్వరానికి సాధారణ కారణం. Blood smear లేదా rapid test (RDT) వెంటనే అవసరం.',
    erInstruction: 'ఈ రోజే మీ డాక్టర్ ను కలవండి. మీ సంపూర్ణ మందుల జాబితా తీసుకువెళ్ళండి (ముఖ్యంగా anti-TB మందులు, statins, antibiotics, herbal/ayurvedic preparations, oral contraceptives). పసుపు రంగు ఎప్పుడు మొదలైందో డాక్టర్ కు చెప్పండి.',
    erProtocolNote: '✅ DIET PROTOCOL: Sir యొక్క Heal-From-The-Root diet కొనసాగించండి — ఇది MASLD లో liver function ను చురుకుగా మెరుగుపరుస్తుంది. Protocol సమయంలో bilirubin పెరగడం దాదాపు ఎల్లప్పుడూ కొత్త మందు, infection, లేదా blockage వల్ల జరుగుతుంది — diet వల్ల కాదు.',
    erWait: 'డాక్టర్ దగ్గరకు వెళ్ళే వరకు: మద్యం పూర్తిగా మానుకోండి. Paracetamol (OTC జలుబు మందు కూడా) మానుకోండి. ఉపవాసం ఉండకండి — తేలికైన ఆహారం సరే. Jaundice 24–48 గంటల్లో వస్తే ఆగకండి — ఈ రోజే ER కి వెళ్ళండి.',
    erAckText: 'దీనికి తక్షణ వైద్య శ్రద్ధ అవసరం అని నాకు అర్థమైంది. నేను ఈ రోజు డాక్టర్ ను కలుసుకుంటాను మరియు మందుల జాబితా తీసుకువెళ్తాను.',
    erDismiss: 'alert మూసివేయండి (acknowledgement తప్పనిసరి)',
    emergencyLabel: 'అత్యవసర సంప్రదింపులు',
  },
  kn: {
    erTitle: 'Jaundice ಪತ್ತೆಯಾಗಿದೆ — ಇಂದೇ ವೈದ್ಯರನ್ನು ಕಾಣಿ',
    erSubtitle: 'ಏರಿದ Bilirubin — ಯಕೃತ್ ಅಥವಾ ರಕ್ತ ಸಮಸ್ಯೆ',
    erBody: '3 mg/dL ಗಿಂತ ಹೆಚ್ಚು Bilirubin ಕಾಣಿಸಿಕೊಳ್ಳುವ jaundice (ಚರ್ಮ/ಕಣ್ಣು ಹಳದಿ, ಕಡು ಮೂತ್ರ) ಉಂಟು ಮಾಡುತ್ತದೆ. ಈ ಮಟ್ಟಕ್ಕೆ ಅಂತರ್ಗತ ಕಾರಣ ಗುರುತಿಸಿ ಚಿಕಿತ್ಸೆ ನೀಡಲು ತಕ್ಷಣ ವೈದ್ಯಕೀಯ ಮೌಲ್ಯಮಾಪನ ಅಗತ್ಯ. ಚಿಕಿತ್ಸೆ ಇಲ್ಲದಿದ್ದರೆ acute liver failure ಆಗಬಹುದು.',
    erCritical: 'Bilirubin 5 mg/dL ಗಿಂತ ಹೆಚ್ಚಿದ್ದರೆ, ಅಥವಾ ತೀವ್ರ ಹೊಟ್ಟೆ ನೋವು, ಜ್ವರ, ಗೊಂದಲ, ಅಥವಾ ರಕ್ತಸ್ರಾವ ಇದ್ದರೆ — ತಕ್ಷಣ emergency room ಗೆ ಹೋಗಿ — ಇದು acute liver failure ಅಥವಾ biliary obstruction ಆಗಿರಬಹುದು.',
    erCauses: 'ಇಂದು ವೈದ್ಯರು 3 ಮುಖ್ಯ ಕಾರಣಗಳನ್ನು ಪರೀಕ್ಷಿಸಬೇಕು: (1) Liver cell injury — anti-TB ಮದ್ದುಗಳು, statins, ಅಥವಾ hepatitis infection. (2) Bile duct blockage — gallstones ನಿಂದ cholestasis. (3) ರಕ್ತಕಣ ನಾಶ — sickle cell, thalassaemia, ಅಥವಾ G6PD deficiency.',
    erMalaria: '⚠ ಭಾರತ-ವಿಶೇಷ: ನಿಮಗೆ ಜ್ವರ, ನಡುಕ, ಅಥವಾ ಮೈ ನೋವು ಇದ್ದರೆ — ಮಲೇರಿಯಾ ತಕ್ಷಣ rule out ಮಾಡಿ. Karnataka ನಲ್ಲಿ malaria (Plasmodium vivax/falciparum) jaundice + ಜ್ವರಕ್ಕೆ ಸಾಮಾನ್ಯ ಕಾರಣ. Blood smear ಅಥವಾ rapid test (RDT) ತಕ್ಷಣ ಅಗತ್ಯ.',
    erInstruction: 'ಇಂದೇ ನಿಮ್ಮ ವೈದ್ಯರನ್ನು ಭೇಟಿ ಮಾಡಿ. ನಿಮ್ಮ ಸಂಪೂರ್ಣ ಮದ್ದಿನ ಪಟ್ಟಿ ತೆಗೆದುಕೊಂಡು ಹೋಗಿ (ಮುಖ್ಯವಾಗಿ anti-TB ಮದ್ದುಗಳು, statins, antibiotics, herbal/ayurvedic preparations, oral contraceptives). ಹಳದಿ ಬಣ್ಣ ಯಾವಾಗ ಶುರುವಾಯಿತು ಎಂದು ವೈದ್ಯರಿಗೆ ಹೇಳಿ.',
    erProtocolNote: '✅ DIET PROTOCOL: Sir ರ Heal-From-The-Root diet ಮುಂದುವರಿಸಿ — ಇದು MASLD ನಲ್ಲಿ liver function ಅನ್ನು ಸಕ್ರಿಯವಾಗಿ ಸುಧಾರಿಸುತ್ತದೆ. Protocol ಸಮಯದಲ್ಲಿ bilirubin ಏರುವುದು ಯಾವಾಗಲೂ ಹೊಸ ಮದ್ದು, infection, ಅಥವಾ blockage ನಿಂದ — diet ನಿಂದ ಅಲ್ಲ.',
    erWait: 'ವೈದ್ಯರ ಬಳಿ ಹೋಗುವ ತನಕ: ಮದ್ಯ ಸಂಪೂರ್ಣ ಮಾನಿ. Paracetamol (OTC ಶೀತದ ಮದ್ದೂ ಸಹ) ತ್ಯಜಿಸಿ. ಉಪವಾಸ ಮಾಡಬೇಡಿ — ತಿಳಿ ಆಹಾರ ಸರಿ. 24–48 ಗಂಟೆಗಳಲ್ಲಿ jaundice ಬಂದಿದ್ದರೆ ಕಾಯಬೇಡಿ — ಇಂದೇ ER ಗೆ ಹೋಗಿ.',
    erAckText: 'ಇದಕ್ಕೆ ತಕ್ಷಣ ವೈದ್ಯಕೀಯ ಗಮನ ಅಗತ್ಯ ಎಂದು ನನಗೆ ಅರ್ಥವಾಗಿದೆ. ನಾನು ಇಂದು ವೈದ್ಯರನ್ನು ಭೇಟಿ ಮಾಡಿ ಮದ್ದಿನ ಪಟ್ಟಿ ತೆಗೆದುಕೊಂಡು ಹೋಗುತ್ತೇನೆ.',
    erDismiss: 'alert ಮುಚ್ಚಿ (acknowledgement ಅಗತ್ಯ)',
    emergencyLabel: 'ತುರ್ತು ಸಂಪರ್ಕಗಳು',
  },
};

interface HyperbilirubinemiaERAlertProps {
  healthData: HealthMetric[];
  language?: Lang;
}

const HyperbilirubinemiaERAlert: React.FC<HyperbilirubinemiaERAlertProps> = ({ healthData, language }) => {
  const lang = language ?? readLang();
  const t = COPY[lang] ?? COPY.en;

  const latestCrisis = useMemo(() => {
    const crises = healthData
      .filter(m => m.type === 'bilirubin')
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

  const biliValue = parseFloat(latestCrisis.value);
  const isCritical = biliValue >= CRITICAL_THRESHOLD;

  const handleAcknowledge = () => {
    if (!acknowledgeChecked || !ackKey) return;
    try { localStorage.setItem(ackKey, '1'); } catch { /* ignore */ }
    setAcknowledged(true);
  };

  const containerRef = useFocusTrap<HTMLDivElement>({
    active: true,
    dismissible: false,
  });

  // Amber/yellow theme — jaundice colour; critical sub-threshold flips to red
  return (
    <div
      ref={containerRef}
      className={`fixed inset-0 z-[9998] backdrop-blur-sm flex items-center justify-center p-4 ${
        isCritical ? 'bg-red-950/90' : 'bg-amber-950/90'
      }`}
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="hyperbili-title"
      aria-describedby="hyperbili-body"
    >
      <div className={`bg-[#F7F3EC] max-w-lg w-full rounded-[20px] shadow-2xl overflow-hidden animate-fade-in border-4 ${
        isCritical ? 'border-red-600' : 'border-amber-500'
      }`}>
        {/* Header */}
        <div className={`text-white p-5 flex items-center gap-3 ${isCritical ? 'bg-red-600' : 'bg-amber-500'}`}>
          <AlertTriangle className="h-10 w-10 shrink-0" aria-hidden="true" />
          <div>
            <h2 id="hyperbili-title" className="text-xl font-extrabold uppercase tracking-wide">
              {t.erTitle}
            </h2>
            <p className="text-sm opacity-95">{t.erSubtitle}</p>
          </div>
        </div>

        {/* Body */}
        <div id="hyperbili-body" className="p-5 space-y-4 text-[#1A3D28]">

          {/* Bilirubin reading */}
          <div className={`border-2 rounded-lg p-4 ${isCritical ? 'bg-red-50 border-red-400' : 'bg-amber-50 border-amber-300'}`}>
            <p className={`text-xl sm:text-2xl font-bold ${isCritical ? 'text-red-700' : 'text-amber-700'}`}>
              Bilirubin: {biliValue.toFixed(1)} mg/dL
              {isCritical && <span className="ml-2 text-sm animate-pulse">⚠ CRITICAL</span>}
            </p>
            <p className="text-xs text-amber-700 mt-1">
              (Measured on {new Date(latestCrisis.date).toLocaleDateString('en-IN', {
                day: '2-digit', month: 'short', year: 'numeric',
              })})
            </p>
            <p className="text-xs text-amber-800 mt-1 font-semibold">
              Normal: 0.2–1.0 mg/dL · Visible jaundice: &gt; {CRISIS_THRESHOLD} mg/dL · Critical: &gt; {CRITICAL_THRESHOLD} mg/dL
            </p>
          </div>

          <div className="space-y-3 text-sm leading-relaxed">
            <p className={`font-bold ${isCritical ? 'text-red-700' : 'text-amber-700'}`}>{t.erBody}</p>

            {/* Critical sub-threshold */}
            <div className="bg-red-50 border-l-4 border-red-600 rounded-r-lg p-3 text-xs text-red-900 font-semibold">
              🚨 {t.erCritical}
            </div>

            {/* 3 causes */}
            <div className="bg-amber-50 border-l-4 border-amber-500 rounded-r-lg p-3 text-xs text-amber-900">
              {t.erCauses}
            </div>

            {/* Malaria note — India specific */}
            <div className="bg-orange-50 border-l-4 border-orange-500 rounded-r-lg p-3 text-xs text-orange-900 font-semibold">
              {t.erMalaria}
            </div>

            <p><strong>{t.erInstruction}</strong></p>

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
            htmlFor="hyperbili-ack-check"
            className="flex items-start gap-2 cursor-pointer pt-2 border-t border-[#EDE7D9]"
          >
            <input
              id="hyperbili-ack-check"
              name="hyperbiliAcknowledged"
              type="checkbox"
              checked={acknowledgeChecked}
              onChange={e => setAcknowledgeChecked(e.target.checked)}
              className={`mt-1 h-5 w-5 cursor-pointer ${isCritical ? 'accent-red-600' : 'accent-amber-500'}`}
              aria-describedby="hyperbili-ack-text"
            />
            <span id="hyperbili-ack-text" className="text-sm text-[#2D5A3D]">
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
                  : 'bg-amber-500 hover:bg-amber-600 text-white'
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

export default HyperbilirubinemiaERAlert;
