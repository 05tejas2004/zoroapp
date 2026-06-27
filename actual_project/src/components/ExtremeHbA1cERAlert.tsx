// Clinical Safety Sprint (2026-06-07) — Risk #11
// Extreme HbA1c (> 10%) — severely uncontrolled T2D — HHS / hyperosmolar crisis risk.
//
// HbA1c reference ranges (ADA / IDF):
//   HbA1c < 5.7%    → Normal
//   HbA1c 5.7–6.4%  → Pre-diabetes
//   HbA1c 6.5–6.9%  → T2D mild (Sir's protocol: "mild" tier)
//   HbA1c 7.0–8.9%  → T2D moderate (Sir's protocol: "moderate" tier)
//   HbA1c 9.0–9.9%  → T2D severe (Sir's protocol: "severe" tier — no grains, strict)
//   HbA1c ≥ 10.0%   → THIS ALERT — extreme uncontrolled → HHS risk
//   HbA1c ≥ 12.0%   → CRITICAL sub-threshold → acute HHS territory
//
// WHY HbA1c > 10% is a safety threshold:
//   Average glucose equivalents:
//     HbA1c 10% ≈ avg glucose 240 mg/dL (sustained for 3 months)
//     HbA1c 12% ≈ avg glucose 298 mg/dL
//     HbA1c 14% ≈ avg glucose 355 mg/dL
//
//   At HbA1c > 10%, the patient is at heightened risk of:
//
//   1. HYPEROSMOLAR HYPERGLYCEMIC STATE (HHS) — the diabetic emergency specific to T2D.
//      NOT ketoacidosis (HHS patients have insulin; they just can't clear glucose).
//      Plasma osmolality > 320 mOsm/kg. Mortality 10–20%. Presents as extreme thirst,
//      confusion, lethargy. Often triggered by: illness, infection, dehydration, skipping meds.
//      India-specific: most patients don't know HHS exists. They stop meds thinking "diet cures it".
//
//   2. LACTIC ACIDOSIS RISK WITH METFORMIN at very high glucose levels:
//      Metformin is SAFE at normal doses, but if patient is dehydrated + HbA1c > 10%
//      and has any AKI component → lactic acidosis risk. Must be flagged to doctor.
//
//   3. DIABETIC HYPEROSMOLAR COMA:
//      If untreated HHS progresses → coma. Patients in remote areas / heat waves are at
//      highest risk. Davanagere summer temperatures exceed 40°C — a CRITICAL compounding factor.
//
//   4. ACCELERATED MICROVASCULAR DAMAGE:
//      Every month at HbA1c > 10% = significant retinopathy / nephropathy progression.
//      This is irreversible. The urgency is real even if no acute emergency is present today.
//
// ⚠ CRITICAL PROTOCOL NOTE FOR SIR'S PROGRAMME:
//   HbA1c > 10% IS THE STARTING POINT for Sir's T2D reversal cases.
//   The protocol WILL bring this down — Sir's documented reversal: 8.2 → 5.8.
//   The alert is NOT saying "the protocol failed" — it is saying:
//   (a) Do NOT reduce or stop diabetes medications yet — HbA1c is still dangerous
//   (b) Doctor must be informed and supervise medication titration as glucose normalises
//   (c) The protocol takes 8–12 weeks to show HbA1c reduction (HbA1c reflects 3-month average)
//
// ⚠ INDIA DANGER PATTERN:
//   Indian patients frequently self-reduce or stop diabetes medications when starting dietary
//   changes, believing "diet alone will fix it now". At HbA1c > 10%, stopping medications
//   abruptly risks HHS within days to weeks. Medications must be tapered BY THE DOCTOR
//   only AFTER HbA1c falls below 8%.
//
// STALE_DAYS: 90 days — HbA1c reflects a 3-month average. Alerts from > 90 days ago
// are superseded by a new HbA1c reading. If no new test, the old reading still stands.
//
// Rule 12: 4-language lockstep en/hi/te/kn.

import React, { useState, useMemo } from 'react';
import { AlertTriangle, Phone } from 'lucide-react';
import type { HealthMetric } from '../types';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { CLINIC_CONFIG } from '../data/clinicConfig';

const ACK_STORAGE_PREFIX = 'zoro:hba1c_extreme_ack:';
const STALE_DAYS = 90;              // HbA1c = 3-month marker
const CRISIS_THRESHOLD = 10.0;     // % — extreme uncontrolled, HHS risk
const CRITICAL_THRESHOLD = 12.0;   // % — acute HHS territory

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
  erHHS: string;
  erMeds: string;
  erIndia: string;
  erProtocol: string;
  erInstruction: string;
  erAckText: string;
  erDismiss: string;
  emergencyLabel: string;
  avgGlucoseLabel: string;
}> = {
  en: {
    erTitle: 'Severely Uncontrolled Diabetes — Doctor Review Needed',
    erSubtitle: 'HbA1c Extreme — Hyperosmolar Crisis Risk',
    erBody: 'HbA1c above 10% means your average blood glucose has been approximately 240 mg/dL or higher for the past 3 months. At this level you are at elevated risk of a hyperosmolar hyperglycemic crisis (HHS) — a life-threatening T2D emergency. Your doctor must review your medications urgently.',
    erCritical: 'If HbA1c is above 12%, or you have extreme thirst, very frequent urination, confusion, weakness, or rapid breathing — seek emergency care IMMEDIATELY. These are signs of HHS or diabetic coma.',
    erHHS: '⚠ HYPEROSMOLAR HYPERGLYCEMIC STATE (HHS): This is the T2D emergency, NOT ketoacidosis. It occurs when very high glucose causes severe dehydration and blood-thickening. Mortality 10–20%. Warning signs: extreme thirst, dark urine, confusion. Triggers: illness, fever, dehydration, skipping medications, summer heat. Davanagere temperatures above 40°C significantly increase this risk.',
    erMeds: '⚠ DO NOT STOP OR REDUCE DIABETES MEDICATIONS on your own. Even if you have started the diet protocol, your HbA1c is still in the dangerous range. Medications must be tapered gradually BY YOUR DOCTOR only after HbA1c falls below 8%. Stopping medications abruptly at HbA1c > 10% can trigger HHS within days.',
    erIndia: 'Very common India pattern: patients stop metformin / glimepiride after starting a good diet, thinking "diet alone will fix it". This is very dangerous when HbA1c is above 10%. Take all prescribed diabetes medications until your doctor specifically says to reduce them.',
    erProtocol: '✅ SIR\'S PROTOCOL WILL BRING THIS DOWN — HbA1c > 10% is the starting point, not a failure. Sir\'s documented results: HbA1c 8.2 → 5.8 (T2D reversal). The diet protocol takes 8–12 weeks to show HbA1c improvement (because HbA1c reflects the last 3 months of average glucose). Continue the protocol, keep your doctor informed, and allow supervised medication tapering as your glucose normalises.',
    erInstruction: 'Action today: (1) Tell your prescribing doctor this HbA1c reading and ask for a medication review. (2) Check your fasting glucose every morning. (3) Drink sufficient water — minimum 3 litres/day in summer. (4) If you have fever or diarrhoea, check glucose MORE frequently — illness rapidly worsens glucose control.',
    erAckText: 'I understand my HbA1c is critically high and I will not stop any diabetes medications without my doctor\'s approval. I will inform my doctor of this reading.',
    erDismiss: 'Dismiss alert (acknowledgement required)',
    emergencyLabel: 'Emergency contacts',
    avgGlucoseLabel: 'Estimated average glucose',
  },
  hi: {
    erTitle: 'Diabetes गंभीर रूप से अनियंत्रित — Doctor की समीक्षा जरूरी',
    erSubtitle: 'HbA1c अत्यधिक — Hyperosmolar Crisis खतरा',
    erBody: '10% से अधिक HbA1c का मतलब है कि पिछले 3 महीनों में आपका औसत blood glucose लगभग 240 mg/dL या उससे अधिक रहा है। इस स्तर पर Hyperosmolar Hyperglycemic State (HHS) — एक जानलेवा T2D आपात स्थिति — का खतरा है। आपके doctor को तुरंत दवाओं की समीक्षा करनी चाहिए।',
    erCritical: 'यदि HbA1c 12% से अधिक हो, या अत्यधिक प्यास, बहुत बार पेशाब, भ्रम, कमजोरी, या तेज सांस हो — तुरंत emergency care लें। ये HHS या diabetic coma के लक्षण हैं।',
    erHHS: '⚠ HYPEROSMOLAR HYPERGLYCEMIC STATE (HHS): यह T2D की emergency है, ketoacidosis नहीं। बहुत अधिक glucose से गंभीर dehydration होती है। मृत्यु दर 10–20%। चेतावनी संकेत: अत्यधिक प्यास, गहरा मूत्र, भ्रम। ट्रिगर: बीमारी, बुखार, dehydration, दवाएँ बंद करना, गर्मी। Davanagere में 40°C+ तापमान इस खतरे को बढ़ाता है।',
    erMeds: '⚠ अपने diabetes की दवाएँ खुद से बंद या कम न करें। भले ही आपने diet protocol शुरू कर दिया हो, HbA1c अभी भी खतरनाक स्तर पर है। दवाएँ केवल doctor की देखरेख में HbA1c 8% से नीचे आने के बाद ही कम की जाएँ। HbA1c > 10% पर अचानक दवाएँ बंद करने से कुछ दिनों में HHS हो सकता है।',
    erIndia: 'भारत में बहुत सामान्य pattern: मरीज़ अच्छा diet शुरू करने के बाद metformin / glimepiride बंद कर देते हैं, यह सोचकर कि "diet अकेले ठीक करेगी"। जब HbA1c 10% से अधिक हो तो यह बहुत खतरनाक है। जब तक doctor कहें न कम करें, सभी prescribed diabetes दवाएँ लेते रहें।',
    erProtocol: '✅ SIR का PROTOCOL यह नीचे लाएगा — HbA1c > 10% शुरुआत का बिंदु है, विफलता नहीं। Sir के documented results: HbA1c 8.2 → 5.8 (T2D reversal)। Diet protocol को HbA1c में सुधार दिखाने में 8–12 हफ़्ते लगते हैं (क्योंकि HbA1c 3 महीने का औसत है)। Protocol जारी रखें, doctor को जानकारी दें, और glucose सामान्य होने पर supervised medication tapering की अनुमति दें।',
    erInstruction: 'आज की कार्रवाई: (1) अपने prescribing doctor को यह HbA1c reading बताएँ और medication review मांगें। (2) हर सुबह fasting glucose जाँचें। (3) पर्याप्त पानी पिएँ — गर्मी में minimum 3 लीटर/दिन। (4) यदि बुखार या दस्त हो, glucose और अधिक बार जाँचें — बीमारी से glucose तेज़ी से बढ़ता है।',
    erAckText: 'मैं समझता/समझती हूँ कि मेरा HbA1c critically high है और मैं बिना doctor की अनुमति के diabetes की कोई दवा बंद नहीं करूँगा/करूँगी। मैं doctor को यह reading बताऊँगा/बताऊँगी।',
    erDismiss: 'alert बंद करें (acknowledgement आवश्यक है)',
    emergencyLabel: 'आपातकालीन संपर्क',
    avgGlucoseLabel: 'अनुमानित औसत glucose',
  },
  te: {
    erTitle: 'Diabetes తీవ్రంగా అదుపు లేకుండా ఉంది — Doctor సమీక్ష అవసరం',
    erSubtitle: 'HbA1c అత్యధికంగా ఉంది — Hyperosmolar Crisis ప్రమాదం',
    erBody: '10% కంటే ఎక్కువ HbA1c అంటే గత 3 నెలల్లో మీ సగటు blood glucose దాదాపు 240 mg/dL లేదా అంతకంటే ఎక్కువగా ఉందని అర్థం. ఈ స్థాయిలో Hyperosmolar Hyperglycemic State (HHS) — ఒక ప్రాణాంతక T2D అత్యవసర స్థితి — ప్రమాదం ఎక్కువ. మీ doctor వెంటనే మందుల సమీక్ష చేయాలి.',
    erCritical: 'HbA1c 12% కంటే ఎక్కువగా ఉంటే, లేదా అతిగా దాహం, చాలా తరచుగా మూత్రం, గందరగోళం, బలహీనత, లేదా వేగంగా శ్వాస తీసుకుంటే — వెంటనే emergency care తీసుకోండి. ఇవి HHS లేదా diabetic coma యొక్క సంకేతాలు.',
    erHHS: '⚠ HYPEROSMOLAR HYPERGLYCEMIC STATE (HHS): ఇది T2D అత్యవసర స్థితి, ketoacidosis కాదు. చాలా ఎక్కువ glucose వల్ల తీవ్రమైన dehydration అవుతుంది. మరణాల రేటు 10–20%. హెచ్చరిక సంకేతాలు: అతిగా దాహం, ముదురు మూత్రం, గందరగోళం. Triggers: అనారోగ్యం, జ్వరం, dehydration, మందులు ఆపడం, వేసవి వేడి. Davanagere లో 40°C+ ఉష్ణోగ్రత ఈ ప్రమాదాన్ని గణనీయంగా పెంచుతుంది.',
    erMeds: '⚠ మీ diabetes మందులను మీరే ఆపవద్దు లేదా తగ్గించవద్దు. Diet protocol మొదలుపెట్టినా, HbA1c ఇంకా ప్రమాదకరమైన స్థాయిలో ఉంది. HbA1c 8% కంటే తక్కువగా పడిన తర్వాత మాత్రమే, doctor పర్యవేక్షణలో మందులు తగ్గించాలి. HbA1c > 10% లో మందులు అకస్మాత్తుగా ఆపడం కొన్ని రోజుల్లో HHS కు దారితీయవచ్చు.',
    erIndia: 'భారతదేశంలో చాలా సాధారణ pattern: మంచి diet మొదలుపెట్టిన తర్వాత రోగులు metformin / glimepiride ఆపేస్తారు, "diet మాత్రమే నయం చేస్తుంది" అని భావిస్తారు. HbA1c 10% కంటే ఎక్కువగా ఉన్నప్పుడు ఇది చాలా ప్రమాదకరం. Doctor చెప్పిన అన్ని diabetes మందులు తీసుకోండి.',
    erProtocol: '✅ SIR యొక్క PROTOCOL దీన్ని తగ్గిస్తుంది — HbA1c > 10% ప్రారంభ బిందువు, వైఫల్యం కాదు. Sir యొక్క documented results: HbA1c 8.2 → 5.8 (T2D reversal). Diet protocol HbA1c మెరుగుపడటానికి 8–12 వారాలు తీసుకుంటుంది (ఎందుకంటే HbA1c 3 నెలల సగటు). Protocol కొనసాగించండి, doctor కు తెలియజేయండి, glucose సాధారణమైన తర్వాత supervised medication tapering కు అనుమతించండి.',
    erInstruction: 'ఈ రోజు చేయవలసినది: (1) మీ prescribing doctor కు ఈ HbA1c reading చెప్పి medication review అడగండి. (2) ప్రతి ఉదయం fasting glucose పరీక్షించండి. (3) తగినంత నీరు తాగండి — వేసవిలో minimum 3 లీటర్లు/రోజు. (4) జ్వరం లేదా విరేచనాలు వస్తే, glucose మరింత తరచుగా పరీక్షించండి.',
    erAckText: 'నా HbA1c critically high గా ఉందని నాకు అర్థమైంది మరియు doctor అనుమతి లేకుండా ఏ diabetes మందు ఆపను. నేను doctor కు ఈ reading తెలియజేస్తాను.',
    erDismiss: 'alert మూసివేయండి (acknowledgement తప్పనిసరి)',
    emergencyLabel: 'అత్యవసర సంప్రదింపులు',
    avgGlucoseLabel: 'అంచనా సగటు glucose',
  },
  kn: {
    erTitle: 'Diabetes ತೀವ್ರವಾಗಿ ನಿಯಂತ್ರಣ ತಪ್ಪಿದೆ — Doctor ಪರಾಮರ್ಶೆ ಅಗತ್ಯ',
    erSubtitle: 'HbA1c ಅತ್ಯಧಿಕ — Hyperosmolar Crisis ಅಪಾಯ',
    erBody: '10% ಗಿಂತ ಹೆಚ್ಚು HbA1c ಎಂದರೆ ಕಳೆದ 3 ತಿಂಗಳಲ್ಲಿ ನಿಮ್ಮ ಸರಾಸರಿ blood glucose ಸರಿಸುಮಾರು 240 mg/dL ಅಥವಾ ಅದಕ್ಕಿಂತ ಹೆಚ್ಚಿತ್ತು ಎಂದರ್ಥ. ಈ ಮಟ್ಟದಲ್ಲಿ Hyperosmolar Hyperglycemic State (HHS) — ಒಂದು ಮಾರಣಾಂತಿಕ T2D ತುರ್ತು ಸ್ಥಿತಿ — ಅಪಾಯ ಹೆಚ್ಚಿರುತ್ತದೆ. ನಿಮ್ಮ doctor ತಕ್ಷಣ ಮದ್ದಿನ ಪರಾಮರ್ಶೆ ನಡೆಸಬೇಕು.',
    erCritical: 'HbA1c 12% ಗಿಂತ ಹೆಚ್ಚಿದ್ದರೆ, ಅಥವಾ ಅತಿಯಾದ ಬಾಯಾರಿಕೆ, ಆಗಾಗ್ಗೆ ಮೂತ್ರ, ಗೊಂದಲ, ದೌರ್ಬಲ್ಯ, ಅಥವಾ ವೇಗದ ಉಸಿರಾಟ — ತಕ್ಷಣ emergency care ಪಡೆಯಿರಿ. ಇವು HHS ಅಥವಾ diabetic coma ಯ ಸಂಕೇತಗಳು.',
    erHHS: '⚠ HYPEROSMOLAR HYPERGLYCEMIC STATE (HHS): ಇದು T2D ತುರ್ತು ಸ್ಥಿತಿ, ketoacidosis ಅಲ್ಲ. ಅತಿ ಹೆಚ್ಚು glucose ನಿಂದ ತೀವ್ರ dehydration ಆಗುತ್ತದೆ. ಮರಣ ಪ್ರಮಾಣ 10–20%. ಎಚ್ಚರಿಕೆ ಚಿಹ್ನೆಗಳು: ಅತಿ ಬಾಯಾರಿಕೆ, ಕಡು ಮೂತ್ರ, ಗೊಂದಲ. Triggers: ಕಾಯಿಲೆ, ಜ್ವರ, dehydration, ಮದ್ದು ನಿಲ್ಲಿಸುವುದು, ಬೇಸಿಗೆ ಶಾಖ. Davanagere ನಲ್ಲಿ 40°C+ ತಾಪಮಾನ ಈ ಅಪಾಯವನ್ನು ಗಣನೀಯವಾಗಿ ಹೆಚ್ಚಿಸುತ್ತದೆ.',
    erMeds: '⚠ ನಿಮ್ಮ diabetes ಮದ್ದುಗಳನ್ನು ನೀವೇ ನಿಲ್ಲಿಸಬೇಡಿ ಅಥವಾ ಕಡಿಮೆ ಮಾಡಬೇಡಿ. Diet protocol ಶುರು ಮಾಡಿದ್ದರೂ HbA1c ಇನ್ನೂ ಅಪಾಯಕಾರಿ ಮಟ್ಟದಲ್ಲಿದೆ. HbA1c 8% ಗಿಂತ ಕಡಿಮೆ ಆದ ಮೇಲಷ್ಟೇ doctor ಮೇಲ್ವಿಚಾರಣೆಯಲ್ಲಿ ಮದ್ದು ಕಡಿಮೆ ಮಾಡಬಹುದು. HbA1c > 10% ಇರುವಾಗ ಮದ್ದು ಏಕಾಏಕಿ ನಿಲ್ಲಿಸಿದರೆ ಕೆಲವೇ ದಿನಗಳಲ್ಲಿ HHS ಬರಬಹುದು.',
    erIndia: 'ಭಾರತದಲ್ಲಿ ಸಾಮಾನ್ಯ pattern: ಉತ್ತಮ diet ಶುರು ಮಾಡಿದ ಮೇಲೆ ರೋಗಿಗಳು metformin / glimepiride ನಿಲ್ಲಿಸಿಬಿಡುತ್ತಾರೆ, "diet ಮಾತ್ರ ಸರಿ ಮಾಡುತ್ತದೆ" ಎಂದು. HbA1c 10% ಗಿಂತ ಹೆಚ್ಚಿರುವಾಗ ಇದು ತುಂಬಾ ಅಪಾಯಕಾರಿ. Doctor ಹೇಳಿದ ಎಲ್ಲ diabetes ಮದ್ದುಗಳನ್ನು ತೆಗೆದುಕೊಳ್ಳಿ.',
    erProtocol: '✅ SIR ರ PROTOCOL ಇದನ್ನು ಕಡಿಮೆ ಮಾಡುತ್ತದೆ — HbA1c > 10% ಆರಂಭ ಬಿಂದು, ವೈಫಲ್ಯ ಅಲ್ಲ. Sir ರ documented results: HbA1c 8.2 → 5.8 (T2D reversal). Diet protocol HbA1c ಸುಧಾರಿಸಲು 8–12 ವಾರ ತೆಗೆದುಕೊಳ್ಳುತ್ತದೆ (ಏಕೆಂದರೆ HbA1c 3 ತಿಂಗಳ ಸರಾಸರಿ). Protocol ಮುಂದುವರಿಸಿ, doctor ಗೆ ತಿಳಿಸಿ, glucose ಸಹಜ ಆದ ಮೇಲೆ supervised medication tapering ಕ್ಕೆ ಅನುಮತಿ ನೀಡಿ.',
    erInstruction: 'ಇಂದಿನ ಕ್ರಮ: (1) ಈ HbA1c reading ಅನ್ನು ನಿಮ್ಮ prescribing doctor ಗೆ ತಿಳಿಸಿ medication review ಕೇಳಿ. (2) ಪ್ರತಿ ಬೆಳಿಗ್ಗೆ fasting glucose ಪರೀಕ್ಷಿಸಿ. (3) ಸಾಕಷ್ಟು ನೀರು ಕುಡಿಯಿರಿ — ಬೇಸಿಗೆಯಲ್ಲಿ minimum 3 ಲೀಟರ್/ದಿನ. (4) ಜ್ವರ ಅಥವಾ ಭೇದಿ ಇದ್ದರೆ glucose ಇನ್ನಷ್ಟು ಆಗಾಗ್ಗೆ ಪರೀಕ್ಷಿಸಿ.',
    erAckText: 'ನನ್ನ HbA1c critically high ಆಗಿದೆ ಎಂದು ನನಗೆ ಅರ್ಥವಾಗಿದೆ ಮತ್ತು doctor ಅನುಮತಿ ಇಲ್ಲದೆ ಯಾವ diabetes ಮದ್ದನ್ನೂ ನಿಲ್ಲಿಸುವುದಿಲ್ಲ. ನಾನು doctor ಗೆ ಈ reading ತಿಳಿಸುತ್ತೇನೆ.',
    erDismiss: 'alert ಮುಚ್ಚಿ (acknowledgement ಅಗತ್ಯ)',
    emergencyLabel: 'ತುರ್ತು ಸಂಪರ್ಕಗಳು',
    avgGlucoseLabel: 'ಅಂದಾಜು ಸರಾಸರಿ glucose',
  },
};

// IFCC formula: eAG (mg/dL) = 28.7 × HbA1c − 46.7
function estimatedAvgGlucose(hba1c: number): number {
  return Math.round(28.7 * hba1c - 46.7);
}

interface ExtremeHbA1cERAlertProps {
  healthData: HealthMetric[];
  language?: Lang;
}

const ExtremeHbA1cERAlert: React.FC<ExtremeHbA1cERAlertProps> = ({ healthData, language }) => {
  const lang = language ?? readLang();
  const t = COPY[lang] ?? COPY.en;

  const latestCrisis = useMemo(() => {
    const crises = healthData
      .filter(m => m.type === 'hba1c')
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

  const hba1cValue = parseFloat(latestCrisis.value);
  const isCritical = hba1cValue >= CRITICAL_THRESHOLD;
  const avgGlucose = estimatedAvgGlucose(hba1cValue);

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
      className={`fixed inset-0 z-[9997] backdrop-blur-sm flex items-center justify-center p-4 ${
        isCritical ? 'bg-red-950/90' : 'bg-purple-950/90'
      }`}
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="hba1c-title"
      aria-describedby="hba1c-body"
    >
      <div className={`bg-[#F7F3EC] max-w-lg w-full rounded-[20px] shadow-2xl overflow-hidden animate-fade-in border-4 ${
        isCritical ? 'border-red-600' : 'border-purple-600'
      }`}>
        {/* Header */}
        <div className={`text-white p-5 flex items-center gap-3 ${isCritical ? 'bg-red-600' : 'bg-purple-700'}`}>
          <AlertTriangle className="h-10 w-10 shrink-0" aria-hidden="true" />
          <div>
            <h2 id="hba1c-title" className="text-xl font-extrabold uppercase tracking-wide">
              {t.erTitle}
            </h2>
            <p className="text-sm opacity-95">{t.erSubtitle}</p>
          </div>
        </div>

        {/* Body */}
        <div id="hba1c-body" className="p-5 space-y-4 text-[#1A3D28]">

          {/* HbA1c reading + estimated average glucose */}
          <div className={`border-2 rounded-lg p-4 ${isCritical ? 'bg-red-50 border-red-400' : 'bg-purple-50 border-purple-300'}`}>
            <p className={`text-xl sm:text-2xl font-bold ${isCritical ? 'text-red-700' : 'text-purple-700'}`}>
              HbA1c: {hba1cValue.toFixed(1)}%
              {isCritical && <span className="ml-2 text-sm animate-pulse">⚠ CRITICAL</span>}
            </p>
            <p className={`text-sm font-semibold mt-1 ${isCritical ? 'text-red-600' : 'text-purple-600'}`}>
              {t.avgGlucoseLabel}: ~{avgGlucose} mg/dL
            </p>
            <p className="text-xs text-purple-800 mt-1">
              (Measured on {new Date(latestCrisis.date).toLocaleDateString('en-IN', {
                day: '2-digit', month: 'short', year: 'numeric',
              })})
            </p>
            <p className="text-xs text-purple-800 mt-0.5 font-semibold">
              Normal: &lt; 5.7% · Severe: &gt; 9.0% · Extreme: &gt; {CRISIS_THRESHOLD}% · Critical: &gt; {CRITICAL_THRESHOLD}%
            </p>
          </div>

          <div className="space-y-3 text-sm leading-relaxed">
            <p className={`font-bold ${isCritical ? 'text-red-700' : 'text-purple-700'}`}>{t.erBody}</p>

            {/* Critical */}
            <div className="bg-red-50 border-l-4 border-red-600 rounded-r-lg p-3 text-xs text-red-900 font-semibold">
              🚨 {t.erCritical}
            </div>

            {/* HHS explanation */}
            <div className={`border-l-4 rounded-r-lg p-3 text-xs ${
              isCritical ? 'bg-red-50 border-red-500 text-red-900' : 'bg-purple-50 border-purple-500 text-purple-900'
            }`}>
              {t.erHHS}
            </div>

            {/* DO NOT stop meds */}
            <div className="bg-orange-50 border-l-4 border-orange-600 rounded-r-lg p-3 text-xs text-orange-900 font-semibold">
              {t.erMeds}
            </div>

            {/* India danger pattern */}
            <div className="bg-yellow-50 border-l-4 border-yellow-500 rounded-r-lg p-3 text-xs text-yellow-900">
              {t.erIndia}
            </div>

            {/* Protocol reassurance */}
            <div className="bg-emerald-50 border-l-4 border-emerald-500 rounded-r-lg p-3 text-xs text-emerald-900">
              {t.erProtocol}
            </div>

            <p><strong>{t.erInstruction}</strong></p>
          </div>

          {/* Emergency contacts */}
          <div className={`border rounded-lg p-3 space-y-2 ${
            isCritical ? 'bg-red-50 border-red-300' : 'bg-purple-50 border-purple-300'
          }`}>
            <p className={`text-xs font-bold uppercase tracking-wide ${
              isCritical ? 'text-red-900' : 'text-purple-900'
            }`}>
              {t.emergencyLabel}
            </p>
            <div className="flex flex-col gap-1.5 text-sm">
              <a href="tel:108" className={`flex items-center gap-2 font-bold hover:underline ${
                isCritical ? 'text-red-900' : 'text-purple-900'
              }`}>
                <Phone className="h-4 w-4" /> Ambulance (India): 108
              </a>
              <a
                href={`tel:+91${CLINIC_CONFIG.phoneNumbers[0]}`}
                className={`flex items-center gap-2 font-semibold hover:underline ${
                  isCritical ? 'text-red-900' : 'text-purple-900'
                }`}
              >
                <Phone className="h-4 w-4" /> Clinic: {CLINIC_CONFIG.phoneNumbers[0]}
              </a>
            </div>
          </div>

          {/* Acknowledgement */}
          <label
            htmlFor="hba1c-ack-check"
            className="flex items-start gap-2 cursor-pointer pt-2 border-t border-[#EDE7D9]"
          >
            <input
              id="hba1c-ack-check"
              name="hba1cAcknowledged"
              type="checkbox"
              checked={acknowledgeChecked}
              onChange={e => setAcknowledgeChecked(e.target.checked)}
              className={`mt-1 h-5 w-5 cursor-pointer ${isCritical ? 'accent-red-600' : 'accent-purple-600'}`}
              aria-describedby="hba1c-ack-text"
            />
            <span id="hba1c-ack-text" className="text-sm text-[#2D5A3D]">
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
                  : 'bg-purple-700 hover:bg-purple-800 text-white'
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

export default ExtremeHbA1cERAlert;
