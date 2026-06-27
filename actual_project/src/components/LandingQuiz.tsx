import React, { useState } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { getStoredLanguage } from '../data/landingTranslations';

// ─────────────────────────────────────────────────────────────────────────────
// LandingQuiz — Original 8 Curiosity Questions (R70 restore · R100 4-lang)
//
// HISTORY: Designed over 5+ hours in early sessions. R70 accidentally replaced
// with myth-vs-reality format. Restored R74. R100 (2026-06-02) — Sir's directive
// to cascade Telugu reference across all 4 languages same-to-same:
//   "हिंदी, English, Canada में भी तेलुगू की onboarding जैसा है यह fourteen
//    options जैसे आ रहे हैं... same to same आना चाहिए."
//
// Translation philosophy:
//   — Telugu is Sir's reference author voice (Eenadu-grade complete sentences)
//   — Code-switching: medical/scientific terms stay English; connective/
//     conversational parts in native script (HbA1c · Metformin · insulin)
//   — Rule 4 clinical framework: ghee · A2 milk · whole eggs THERAPEUTIC;
//     refined carbs / sunflower / soybean oil / refined atta = root cause.
//     ZERO Mediterranean / omega-3-benefit / low-fat / keto / paleo framings.
//   — NO correct/wrong options · NO score · every answer valid acknowledgment.
//
// Questions 1-8 (priority order):
//   1. 🌳 Grandparents — universally relatable opening
//   2. 📱 Social Media Confusion — validation of chaos
//   3. ⚖️ Friends Eat More, Stay Lean — metabolic frustration
//   4. 🏠 Home Food Paradox — "I eat well, still sick"
//   5. 💊 The Tablet Spiral — escalating medication fear
//   6. 🧬 Genetics vs Lifestyle — family disease patterns
//   7. 🩺 "Lifelong Medicine" — questioning inevitability
//   8. 🎓 Education Paradox — knowledge without framework
// ─────────────────────────────────────────────────────────────────────────────

type Lang = 'hi' | 'en' | 'te' | 'kn';
type L<T> = Record<Lang, T>;

interface QuizQuestion {
  icon: string;            // emoji shown in header chip
  heading: L<string>;      // short category label
  q: L<string>;            // main question text
  subQ: L<string>;         // English subtitle / second line
  options: L<string[]>;    // option text per language (same length per lang)
  wisdom: L<string>;       // Sir's gentle wisdom after any selection
}

const QUESTIONS: QuizQuestion[] = [
  {
    icon: '🌳',
    heading: {
      hi: 'दादा-दादी का राज़',
      en: 'The Grandparents\' Secret',
      te: 'తాతలు–నానమ్మల రహస్యం',
      kn: 'ಅಜ್ಜ–ಅಜ್ಜಿಯ ರಹಸ್ಯ',
    },
    q: {
      hi: 'क्या कभी सोचा कि आपके दादा-दादी आपसे ज़्यादा स्वस्थ क्यों थे?',
      en: 'Have you ever wondered why your grandparents stayed healthier than you do today?',
      te: 'మీ తాతలు–నానమ్మలు మీ కంటే ఎందుకు ఆరోగ్యంగా ఉండేవారో ఎప్పుడైనా ఆలోచించారా?',
      kn: 'ನಿಮ್ಮ ಅಜ್ಜ–ಅಜ್ಜಿಯರು ನಿಮಗಿಂತ ಏಕೆ ಹೆಚ್ಚು ಆರೋಗ್ಯವಾಗಿದ್ದರು ಎಂದು ಎಂದಾದರೂ ಯೋಚಿಸಿದ್ದೀರಾ?',
    },
    subQ: {
      hi: 'No gym, no supplements, no doctor visits — yet near-zero T2D, PCOS, or fatty liver.',
      en: 'No gym, no supplements, no doctor visits — yet near-zero T2D, PCOS, or fatty liver.',
      te: 'జిమ్ లేదు, supplements లేవు, doctor visits లేవు — అయినా T2D, PCOS, fatty liver దాదాపు సున్నా.',
      kn: 'ಜಿಮ್ ಇಲ್ಲ, supplements ಇಲ್ಲ, doctor visits ಇಲ್ಲ — ಆದರೂ T2D, PCOS, fatty liver ಬಹುತೇಕ ಶೂನ್ಯ.',
    },
    options: {
      hi: ['हाँ · कई बार सोचा है', 'कभी-कभी · Sometimes', 'सच कहूँ तो नहीं सोचा · Honestly, never thought'],
      en: ['Yes · I have wondered many times', 'Sometimes', 'Honestly, never thought about it'],
      te: ['అవును · చాలాసార్లు ఆలోచించాను', 'అప్పుడప్పుడూ · Sometimes', 'నిజం చెప్పాలంటే ఎప్పుడూ ఆలోచించలేదు'],
      kn: ['ಹೌದು · ಹಲವು ಬಾರಿ ಯೋಚಿಸಿದ್ದೇನೆ', 'ಕೆಲವೊಮ್ಮೆ · Sometimes', 'ನಿಜ ಹೇಳಬೇಕೆಂದರೆ ಯೋಚಿಸಲೇ ಇಲ್ಲ'],
    },
    wisdom: {
      hi: 'हमारे दादा-दादी A2 गाय का घी, पूरे अंडे yolk के साथ, full-fat दूध, और मौसमी सब्ज़ियाँ traditional fats में पकाकर खाते थे। Refined sunflower oil नहीं था। Packaged biscuits नहीं थे। Cereals को "healthy" बताने वाला marketing नहीं था। उनकी रसोई में ही जवाब था — हमने 50 साल में industry-funded research के मार्गदर्शन में धीरे-धीरे भुला दिया, जिसने sugar के बदले fat को दोषी ठहराया।',
      en: 'Our grandparents ate A2 cow ghee, whole eggs with yolk, full-fat milk, and seasonal vegetables cooked in traditional fats. No refined sunflower oil. No packaged biscuits. No cereals marketed as healthy. Their kitchens already had the answer — we slowly unlearned it over 50 years, guided by industry-funded research that blamed fat instead of sugar.',
      te: 'మన తాతలు–నానమ్మలు A2 ఆవు నెయ్యి, పచ్చసొనతో సహా పూర్తి గుడ్లు, full-fat పాలు, సీజనల్ కూరగాయలను traditional fats లో వండుకుని తినేవారు. Refined sunflower oil లేదు. Packaged biscuits లేవు. Cereals ను "healthy" అని చూపించే marketing లేదు. వారి వంటిల్లే సమాధానంగా ఉండేది — sugar కు బదులు fat ను దోషిగా చూపించిన industry-funded research మార్గదర్శనంలో మనం 50 ఏళ్లలో దీన్ని మెల్లగా మరచిపోయాము.',
      kn: 'ನಮ್ಮ ಅಜ್ಜ–ಅಜ್ಜಿಯರು A2 ಹಸುವಿನ ತುಪ್ಪ, ಹಳದಿ ಸಮೇತ ಪೂರ್ತಿ ಮೊಟ್ಟೆ, full-fat ಹಾಲು, ಋತುಮಾನದ ತರಕಾರಿಗಳನ್ನು traditional fats ನಲ್ಲಿ ಬೇಯಿಸಿ ತಿನ್ನುತ್ತಿದ್ದರು. Refined sunflower oil ಇರಲಿಲ್ಲ. Packaged biscuits ಇರಲಿಲ್ಲ. Cereals ಗಳನ್ನು "healthy" ಎಂದು ತೋರಿಸುವ marketing ಇರಲಿಲ್ಲ. ಅವರ ಅಡುಗೆಮನೆಯಲ್ಲೇ ಉತ್ತರವಿತ್ತು — sugar ಬದಲು fat ಅನ್ನು ದೋಷಿ ಎಂದು ತೋರಿಸಿದ industry-funded research ಮಾರ್ಗದರ್ಶನದಲ್ಲಿ ನಾವು 50 ವರ್ಷಗಳಲ್ಲಿ ಇದನ್ನು ಮೆಲ್ಲಗೆ ಮರೆತೆವು.',
    },
  },
  {
    icon: '📱',
    heading: {
      hi: 'Health Advice का Chaos',
      en: 'The Chaos of Health Advice',
      te: 'Health Advice లోని గందరగోళం',
      kn: 'Health Advice ನ ಗೊಂದಲ',
    },
    q: {
      hi: 'Social media पर रोज़ अलग-अलग health advice — क्या यह आपको confuse करती है?',
      en: 'Every day social media throws different health advice at you — does it leave you confused?',
      te: 'రోజూ social media లో రకరకాల health advice — ఇది మిమ్మల్ని గందరగోళానికి గురిచేస్తుందా?',
      kn: 'ಪ್ರತಿದಿನ social media ದಲ್ಲಿ ಬೇರೆ ಬೇರೆ health advice — ಇದು ನಿಮ್ಮನ್ನು ಗೊಂದಲಕ್ಕೆ ತಳ್ಳುತ್ತಿದೆಯೇ?',
    },
    subQ: {
      hi: 'One day avoid fat, next day avoid carbs. One expert says 6 meals, another says fast 16 hours.',
      en: 'One day avoid fat, next day avoid carbs. One expert says 6 meals, another says fast 16 hours.',
      te: 'ఒక రోజు fat తినవద్దు, మరో రోజు carbs తినవద్దు. ఒక expert 6 meals అంటారు, మరొకరు 16 గంటలు fast ఉండమంటారు.',
      kn: 'ಒಂದು ದಿನ fat ತಿನ್ನಬೇಡಿ, ಮರುದಿನ carbs ತಿನ್ನಬೇಡಿ. ಒಬ್ಬ expert 6 meals ಎನ್ನುತ್ತಾರೆ, ಇನ್ನೊಬ್ಬರು 16 ಗಂಟೆ fast ಎನ್ನುತ್ತಾರೆ.',
    },
    options: {
      hi: ['हर दिन · Confused daily', 'अक्सर · Often confused', 'कभी-कभी · Sometimes', 'नहीं · Not really'],
      en: ['Every day · Confused daily', 'Often confused', 'Sometimes', 'Not really'],
      te: ['ప్రతిరోజూ · Confused daily', 'తరచుగా · Often confused', 'అప్పుడప్పుడూ · Sometimes', 'లేదు · Not really'],
      kn: ['ಪ್ರತಿದಿನ · Confused daily', 'ಆಗಾಗ · Often confused', 'ಕೆಲವೊಮ್ಮೆ · Sometimes', 'ಇಲ್ಲ · Not really'],
    },
    wisdom: {
      hi: 'आप intelligence की कमी से confuse नहीं हैं। आप इसलिए confuse हैं क्योंकि health industry confusion से ही profit कमाती है। जब sugar-funded research ने पूरी दुनिया को बताया कि fat ही समस्या है, तब refined carbohydrate industry 50 साल तक फली-फूली। Dr. Srinivas का protocol एक ही root cause के साथ इस शोर को काटता है — 50 peer-reviewed studies से verified। एक बार आप इसे समझ लें, तो सारे विरोधाभास अपने आप घुल जाते हैं।',
      en: 'You are not confused because you lack intelligence. You are confused because the health industry profits from confusion. When sugar-funded research told the world that fat was the problem, the refined carbohydrate industry thrived for 50 years. Dr. Srinivas\'s protocol cuts through this noise with one root cause — verified across 50 peer-reviewed studies. Once you understand it, the contradictions dissolve.',
      te: 'మీరు తెలివితేటలు లేనందువల్ల గందరగోళంలో పడలేదు. Health industry గందరగోళం నుండే లాభం పొందుతుంది కాబట్టి మీరు గందరగోళంలో ఉన్నారు. Sugar-funded research ప్రపంచానికి "fat ఏ సమస్య" అని చెప్పినప్పుడు, refined carbohydrate industry 50 ఏళ్లపాటు వర్ధిల్లింది. Dr. Srinivas protocol ఒకే ఒక root cause తో ఈ గందరగోళాన్ని కోసేస్తుంది — 50 peer-reviewed studies ద్వారా verified. మీరు దీన్ని ఒక్కసారి అర్థం చేసుకుంటే, విరుద్ధ సమాచారం దానంతటదే కరిగిపోతుంది.',
      kn: 'ನೀವು ಬುದ್ಧಿಯ ಕೊರತೆಯಿಂದ ಗೊಂದಲದಲ್ಲಿಲ್ಲ. Health industry ಗೊಂದಲದಿಂದಲೇ ಲಾಭ ಪಡೆಯುತ್ತದೆ ಎಂಬ ಕಾರಣಕ್ಕೆ ನೀವು ಗೊಂದಲದಲ್ಲಿದ್ದೀರಿ. Sugar-funded research ಪ್ರಪಂಚಕ್ಕೆ "fat ಸಮಸ್ಯೆ" ಎಂದು ಹೇಳಿದಾಗ, refined carbohydrate industry 50 ವರ್ಷ ಬೆಳೆಯಿತು. Dr. Srinivas protocol ಒಂದೇ root cause ನೊಂದಿಗೆ ಈ ಗದ್ದಲವನ್ನು ಕತ್ತರಿಸುತ್ತದೆ — 50 peer-reviewed studies ನಿಂದ verified. ಒಮ್ಮೆ ಅರ್ಥವಾದರೆ, ವಿರೋಧಾಭಾಸಗಳು ತಾವಾಗಿಯೇ ಕರಗುತ್ತವೆ.',
    },
  },
  {
    icon: '⚖️',
    heading: {
      hi: 'वो खाते ज़्यादा · रहते पतले',
      en: 'They Eat More · Stay Lean',
      te: 'వారు ఎక్కువ తింటారు · సన్నగానే ఉంటారు',
      kn: 'ಅವರು ಹೆಚ್ಚು ತಿನ್ನುತ್ತಾರೆ · ತೆಳ್ಳಗೇ ಇರುತ್ತಾರೆ',
    },
    q: {
      hi: 'कभी लगा कि friends आपसे ज़्यादा खाते हैं — फिर भी lean रहते हैं?',
      en: 'Have you ever felt that friends eat more than you — yet stay lean?',
      te: 'మీ friends మీకంటే ఎక్కువ తింటారు — అయినా సన్నగానే ఉంటారు అనిపించిందా?',
      kn: 'ನಿಮ್ಮ friends ನಿಮಗಿಂತ ಹೆಚ್ಚು ತಿನ್ನುತ್ತಾರೆ — ಆದರೂ ತೆಳ್ಳಗೇ ಉಳಿಯುತ್ತಾರೆ ಎಂದು ಎಂದಾದರೂ ಅನಿಸಿದೆಯೇ?',
    },
    subQ: {
      hi: 'Same city, same office, similar exercise — yet different bodies. Felt this unfair difference?',
      en: 'Same city, same office, similar exercise — yet different bodies. Felt this unfair difference?',
      te: 'ఒకే నగరం, ఒకే office, దాదాపు ఒకే exercise — అయినా శరీరాలు వేరు. ఈ అన్యాయపు తేడాను అనుభవించారా?',
      kn: 'ಅದೇ ನಗರ, ಅದೇ office, ಬಹುತೇಕ ಅದೇ exercise — ಆದರೂ ದೇಹಗಳು ಬೇರೆ. ಈ ಅನ್ಯಾಯದ ವ್ಯತ್ಯಾಸವನ್ನು ಅನುಭವಿಸಿದ್ದೀರಾ?',
    },
    options: {
      hi: ['हाँ · यही frustration है', 'कभी-कभी notice करता / करती हूँ', 'नहीं · Not really'],
      en: ['Yes · this is exactly the frustration', 'I sometimes notice it', 'Not really'],
      te: ['అవును · ఇదే frustration', 'అప్పుడప్పుడూ గమనిస్తాను', 'లేదు · Not really'],
      kn: ['ಹೌದು · ಇದೇ frustration', 'ಕೆಲವೊಮ್ಮೆ ಗಮನಿಸುತ್ತೇನೆ', 'ಇಲ್ಲ · Not really'],
    },
    wisdom: {
      hi: 'फ़र्क़ faster metabolism का नहीं है — फ़र्क़ insulin response का है। ज़्यादा खाकर भी जो lean रहते हैं, वे आमतौर पर कम hidden refined carbohydrates खाते हैं, या उनकी insulin sensitivity अभी बरकरार है। जब लगातार refined carbs से insulin बढ़ा हुआ रहता है, total calories चाहे जो हों, fat storage बढ़ता ही है। Solution कभी "कम खाओ" नहीं था — हमेशा "सही खाओ" था।',
      en: 'The difference is not a faster metabolism — it is insulin response. People who stay lean despite eating more typically consume fewer hidden refined carbohydrates, or their insulin sensitivity is still intact. When insulin stays elevated from constant refined carb intake, fat storage increases regardless of total calories. The solution has never been eat less — it is always eat right.',
      te: 'తేడా metabolism వేగంలో కాదు — తేడా insulin response లో ఉంది. ఎక్కువ తిన్నా సన్నగా ఉండేవారు సాధారణంగా దాగి ఉన్న refined carbohydrates తక్కువ తింటారు, లేదా వారి insulin sensitivity ఇంకా చెక్కుచెదరకుండా ఉంటుంది. నిరంతరం refined carbs వల్ల insulin పెరిగే ఉన్నప్పుడు, total calories ఎన్నైనా fat storage పెరుగుతూనే ఉంటుంది. పరిష్కారం ఎప్పుడూ "తక్కువ తినండి" కాదు — ఎప్పుడూ "సరిగ్గా తినండి".',
      kn: 'ವ್ಯತ್ಯಾಸ metabolism ವೇಗದಲ್ಲಿಲ್ಲ — ವ್ಯತ್ಯಾಸ insulin response ನಲ್ಲಿದೆ. ಹೆಚ್ಚು ತಿಂದರೂ ತೆಳ್ಳಗೆ ಉಳಿಯುವವರು ಸಾಮಾನ್ಯವಾಗಿ ಮರೆಯಾಗಿರುವ refined carbohydrates ಕಡಿಮೆ ತಿನ್ನುತ್ತಾರೆ, ಅಥವಾ ಅವರ insulin sensitivity ಇನ್ನೂ ಹಾಗೆಯೇ ಇದೆ. ನಿರಂತರ refined carbs ನಿಂದ insulin ಏರಿಯೇ ಇದ್ದಾಗ, total calories ಎಷ್ಟಿದ್ದರೂ fat storage ಹೆಚ್ಚುತ್ತಲೇ ಇರುತ್ತದೆ. ಪರಿಹಾರ ಎಂದೂ "ಕಡಿಮೆ ತಿನ್ನಿ" ಆಗಿರಲಿಲ್ಲ — ಯಾವಾಗಲೂ "ಸರಿಯಾಗಿ ತಿನ್ನಿ" ಆಗಿತ್ತು.',
    },
  },
  {
    icon: '🏠',
    heading: {
      hi: 'घर का खाना · फिर भी बीमारी?',
      en: 'Home-Cooked · Still Sick?',
      te: 'ఇంటి తిండి · అయినా అనారోగ్యం?',
      kn: 'ಮನೆ ಊಟ · ಆದರೂ ಅನಾರೋಗ್ಯ?',
    },
    q: {
      hi: 'घर का ही खाना खाते हैं — फिर भी health ठीक क्यों नहीं रहती?',
      en: 'You eat home-cooked food only — yet why does your health not improve?',
      te: 'మీరు ఇంటి తిండే తింటారు — అయినా ఆరోగ్యం ఎందుకు మెరుగుపడదు?',
      kn: 'ನೀವು ಮನೆ ಊಟವನ್ನೇ ತಿನ್ನುತ್ತೀರಿ — ಆದರೂ ಆರೋಗ್ಯ ಏಕೆ ಸುಧಾರಿಸುತ್ತಿಲ್ಲ?',
    },
    subQ: {
      hi: 'Home-cooked food, limited eating out — yet HbA1c, weight, or energy will not improve?',
      en: 'Home-cooked food, limited eating out — yet HbA1c, weight, or energy will not improve?',
      te: 'ఇంటి తిండి, బయటి తిండి తక్కువ — అయినా HbA1c, weight, energy మెరుగుపడవా?',
      kn: 'ಮನೆ ಊಟ, ಹೊರಗಿನ ತಿಂಡಿ ಕಡಿಮೆ — ಆದರೂ HbA1c, weight, energy ಸುಧಾರಿಸುತ್ತಿಲ್ಲವೇ?',
    },
    options: {
      hi: ['हाँ · यही मेरा सवाल है', 'कभी-कभी सोचा है · Sometimes wondered', 'नहीं · Have not thought this'],
      en: ['Yes · this is exactly my question', 'I have sometimes wondered this', 'No · I have not thought of this'],
      te: ['అవును · ఇదే నా ప్రశ్న', 'అప్పుడప్పుడూ ఆలోచించాను', 'లేదు · ఇలా ఆలోచించలేదు'],
      kn: ['ಹೌದು · ಇದೇ ನನ್ನ ಪ್ರಶ್ನೆ', 'ಕೆಲವೊಮ್ಮೆ ಯೋಚಿಸಿದ್ದೇನೆ', 'ಇಲ್ಲ · ಹೀಗೆ ಯೋಚಿಸಿಲ್ಲ'],
    },
    wisdom: {
      hi: 'आज के India में घर का खाना चुपचाप बदल गया है। Refined आटा, polished सफ़ेद चावल, sunflower और soybean oils, packaged मसाले जिनमें added starches हैं, और रोज़ की रोटी में मैदा — ये "घर के खाने" ही हर साल insulin resistance को बढ़ाते हैं। Homemade अब traditional नहीं रहा। Root cause उसी में बसी है जो 1980 के बाद हमारी रसोई ने चुपचाप अपना लिया।',
      en: 'Home food in modern India has quietly transformed. Refined atta, polished white rice, sunflower and soybean oils, packaged masalas with added starches, and maida in daily rotis — these are home foods that silently drive insulin resistance year by year. Homemade no longer means traditional. The root cause lives inside what our kitchens quietly adopted from the 1980s onward.',
      te: 'ఇప్పటి India లో ఇంటి తిండి నిశ్శబ్దంగా మారిపోయింది. Refined ఆటా, polished తెల్ల బియ్యం, sunflower మరియు soybean oils, added starches తో packaged masalas, రోజువారీ rotis లో maida — ఇవి ఏటేటా నిశ్శబ్దంగా insulin resistance ను పెంచే "ఇంటి తిండులు". Homemade ఇక traditional అని అర్థం కాదు. Root cause 1980 ల తరువాత మన వంటిళ్లు నిశ్శబ్దంగా అలవాటు చేసుకున్న వాటిలోనే ఉంది.',
      kn: 'ಇಂದಿನ India ದಲ್ಲಿ ಮನೆ ಊಟ ಮೌನವಾಗಿ ಬದಲಾಗಿದೆ. Refined ಆಟಾ, polished ಬಿಳಿ ಅಕ್ಕಿ, sunflower ಮತ್ತು soybean oils, added starches ಇರುವ packaged masalas, ಪ್ರತಿದಿನದ rotis ನಲ್ಲಿ maida — ಇವು ಪ್ರತಿ ವರ್ಷ ಮೌನವಾಗಿ insulin resistance ಬೆಳೆಸುವ "ಮನೆ ಊಟ"ಗಳು. Homemade ಎಂದರೆ ಇನ್ನು traditional ಎಂಬ ಅರ್ಥವಿಲ್ಲ. Root cause 1980 ರ ನಂತರ ನಮ್ಮ ಅಡುಗೆಮನೆಗಳು ಮೌನವಾಗಿ ಅಳವಡಿಸಿಕೊಂಡದ್ದರಲ್ಲೇ ಇದೆ.',
    },
  },
  {
    icon: '💊',
    heading: {
      hi: 'एक से शुरू · बढ़ती गई',
      en: 'Started With One · Kept Growing',
      te: 'ఒక tablet తో మొదలు · పెరుగుతూనే ఉంది',
      kn: 'ಒಂದು tablet ನಿಂದ ಆರಂಭ · ಬೆಳೆಯುತ್ತಲೇ ಇದೆ',
    },
    q: {
      hi: 'एक tablet से शुरुआत हुई थी — हर साल dose या tablets बढ़ते जा रहे हैं?',
      en: 'It started with one tablet — yet every year does the dose or the number of tablets keep increasing?',
      te: 'ఒక tablet తో మొదలైంది — ప్రతి సంవత్సరం dose లేదా tablets పెరుగుతూనే ఉన్నాయా?',
      kn: 'ಒಂದು tablet ನಿಂದ ಆರಂಭವಾಯಿತು — ಪ್ರತಿ ವರ್ಷ dose ಅಥವಾ tablets ಗಳು ಹೆಚ್ಚುತ್ತಲೇ ಇವೆಯೇ?',
    },
    subQ: {
      hi: 'Metformin 500 → Metformin + Glimepiride → adding a third? Does this pattern feel familiar?',
      en: 'Metformin 500 → Metformin + Glimepiride → adding a third? Does this pattern feel familiar?',
      te: 'Metformin 500 → Metformin + Glimepiride → మూడోది కూడా జోడిస్తున్నారా? ఈ pattern మీకు తెలిసిందిగా అనిపిస్తోందా?',
      kn: 'Metformin 500 → Metformin + Glimepiride → ಮೂರನೆಯದನ್ನೂ ಸೇರಿಸುತ್ತಿದ್ದೀರಾ? ಈ pattern ನಿಮಗೆ ಪರಿಚಿತವಾಗಿ ಕಾಣಿಸುತ್ತಿದೆಯೇ?',
    },
    options: {
      hi: ['हाँ · यही मेरा सबसे बड़ा डर है', 'कभी-कभी यह डर लगता है', 'अभी 1-2 दवाइयाँ ही हैं', 'कोई दवा नहीं · Prevention mode'],
      en: ['Yes · this is my biggest fear', 'Sometimes this fear surfaces', 'I am on only 1-2 medicines right now', 'No medicines · Prevention mode'],
      te: ['అవును · ఇదే నా అతి పెద్ద భయం', 'అప్పుడప్పుడూ ఈ భయం వస్తుంది', 'ప్రస్తుతం 1-2 మందులే తీసుకుంటున్నాను', 'మందులు లేవు · Prevention mode'],
      kn: ['ಹೌದು · ಇದೇ ನನ್ನ ಅತಿ ದೊಡ್ಡ ಭಯ', 'ಕೆಲವೊಮ್ಮೆ ಈ ಭಯ ಕಾಡುತ್ತದೆ', 'ಸದ್ಯ 1-2 ಔಷಧಗಳಷ್ಟೇ ತೆಗೆದುಕೊಳ್ಳುತ್ತಿದ್ದೇನೆ', 'ಔಷಧಗಳಿಲ್ಲ · Prevention mode'],
    },
    wisdom: {
      hi: 'दवा बढ़ने का यह spiral inevitable नहीं है — root cause को छुए बिना केवल symptoms manage करने का यह predictable नतीजा है। जब medication blood sugar number दबा देती है पर insulin resistance को चलाने वाले refined carbohydrates वैसे ही चलते रहते हैं, तो बीमारी हर साल और बिगड़ती है। Dr. Srinivas ने HbA1c 8.2 से 5.8 तक reversal document किया है — medication reduction के साथ — root cause को सुधारकर, सिर्फ़ number को नहीं।',
      en: 'The escalating medicine spiral is not inevitable — it is the predictable outcome of managing symptoms without addressing the root cause. When medication suppresses the blood sugar number but the refined carbohydrates driving insulin resistance continue unchanged, the disease worsens every year. Dr. Srinivas has documented HbA1c reversal from 8.2 to 5.8 — with medication reduction — by correcting the dietary root cause, not just the number.',
      te: 'మందులు పెరిగే spiral అనివార్యమైనది కాదు — root cause ను తాకకుండా కేవలం symptoms ను manage చేసే predictable ఫలితం ఇది. Medication blood sugar number ను అణిచిపెట్టినా, insulin resistance ను నడిపే refined carbohydrates అలాగే కొనసాగితే, వ్యాధి ప్రతి సంవత్సరం మరింత తీవ్రమవుతుంది. Dr. Srinivas HbA1c 8.2 నుండి 5.8 వరకు reversal document చేశారు — medication reduction తో సహా — కేవలం number ను కాకుండా dietary root cause ను సరిచేసి.',
      kn: 'ಔಷಧ ಹೆಚ್ಚುತ್ತಾ ಹೋಗುವ spiral ಅನಿವಾರ್ಯವಲ್ಲ — root cause ಅನ್ನು ಮುಟ್ಟದೆ ಕೇವಲ symptoms ಗಳನ್ನು manage ಮಾಡುವ predictable ಫಲಿತಾಂಶ ಇದು. Medication blood sugar number ಅನ್ನು ಒತ್ತಿ ಹಿಡಿದರೂ, insulin resistance ನಡೆಸುವ refined carbohydrates ಹಾಗೆಯೇ ಮುಂದುವರಿದರೆ, ರೋಗ ಪ್ರತಿ ವರ್ಷ ಮತ್ತಷ್ಟು ಬಿಗಡಾಯಿಸುತ್ತದೆ. Dr. Srinivas HbA1c 8.2 ರಿಂದ 5.8 ಗೆ reversal document ಮಾಡಿದ್ದಾರೆ — medication reduction ಜೊತೆಗೆ — ಕೇವಲ number ಅಲ್ಲ, dietary root cause ಸರಿಪಡಿಸಿ.',
    },
  },
  {
    icon: '🧬',
    heading: {
      hi: 'Genes या हमारी Lifestyle?',
      en: 'Genes · Or Our Lifestyle?',
      te: 'Genes · లేదా మన Lifestyle?',
      kn: 'Genes · ಅಥವಾ ನಮ್ಮ Lifestyle?',
    },
    q: {
      hi: 'Family में बहुत लोगों को diabetes या BP है — क्या यह सच में genes की वजह है?',
      en: 'Many in your family have diabetes or BP — is it truly because of genes?',
      te: 'మీ family లో చాలామందికి diabetes లేదా BP ఉంది — ఇది నిజంగా genes వల్లనేనా?',
      kn: 'ನಿಮ್ಮ family ಯ ಹಲವರಿಗೆ diabetes ಅಥವಾ BP ಇದೆ — ಇದು ನಿಜವಾಗಿಯೂ genes ನಿಂದಲೇ ಆಗಿದೆಯೇ?',
    },
    subQ: {
      hi: 'Or is it because families share the same kitchen, same cooking fats, same daily routines for generations?',
      en: 'Or is it because families share the same kitchen, same cooking fats, same daily routines for generations?',
      te: 'లేదా తరతరాలుగా families ఒకే వంటిల్లు, ఒకే cooking fats, ఒకే daily routines పంచుకుంటున్నందువల్ల కావచ్చా?',
      kn: 'ಅಥವಾ ತಲೆಮಾರುಗಳಿಂದ families ಅದೇ ಅಡುಗೆಮನೆ, ಅದೇ cooking fats, ಅದೇ daily routines ಹಂಚಿಕೊಳ್ಳುತ್ತಿರುವುದರಿಂದಲೇ ಇರಬಹುದೇ?',
    },
    options: {
      hi: ['हाँ · family में बहुत हैं · चिंता है', '1-2 लोगों को है · 1-2 family members', 'कोई नहीं · पर डर है', 'अभी समझना है · Want to understand this'],
      en: ['Yes · many in my family · worried', '1-2 family members have it', 'None in family · but I am still afraid', 'I want to understand this clearly'],
      te: ['అవును · family లో చాలామంది · ఆందోళన', '1-2 family members కు ఉంది', 'ఎవరికీ లేదు · అయినా భయం', 'ఇప్పుడే అర్థం చేసుకోవాలి'],
      kn: ['ಹೌದು · family ಯಲ್ಲಿ ಹಲವರು · ಚಿಂತೆ ಇದೆ', '1-2 family members ಗೆ ಇದೆ', 'ಯಾರಿಗೂ ಇಲ್ಲ · ಆದರೂ ಭಯವಿದೆ', 'ಈಗಲೇ ಸ್ಪಷ್ಟವಾಗಿ ಅರ್ಥ ಮಾಡಿಕೊಳ್ಳಬೇಕು'],
    },
    wisdom: {
      hi: 'Genetics आपकी vulnerability तय करते हैं — आपकी destiny नहीं। Families एक ही रसोई share करते हैं, एक ही refined oils, पीढ़ियों तक एक ही atta-chawal-sugar pattern। जब वही dietary गलतियाँ बार-बार दोहराई जाती हैं, वही बीमारियाँ आती हैं — और हम इसे genetic कह देते हैं। Dr. Srinivas ने high-risk families में patients को पूरी तरह healthy रहते देखा है — जब एक पीढ़ी ने root cause सुधारा। Lifestyle वह master switch है जो genes को on या off करता है।',
      en: 'Genetics determine your vulnerability — not your destiny. Families share the same kitchen, the same refined oils, the same atta-chawal-sugar patterns across generations. When the same dietary mistakes repeat, the same diseases appear — and we call it genetic. Dr. Srinivas has seen patients in high-risk families stay completely healthy when one generation corrected the root cause. Lifestyle is the master switch that turns genes on or off.',
      te: 'Genetics మీ vulnerability ను నిర్ణయిస్తాయి — మీ destiny ను కాదు. Families ఒకే వంటిల్లు, ఒకే refined oils, తరతరాలుగా ఒకే atta-chawal-sugar pattern పంచుకుంటాయి. అదే dietary తప్పులు మళ్లీ మళ్లీ జరిగితే, అవే వ్యాధులు వస్తాయి — దాన్ని మనం genetic అంటాము. Dr. Srinivas high-risk families లోని patients ఒక తరం root cause ను సరిచేసుకుంటే పూర్తిగా ఆరోగ్యంగా ఉండడాన్ని చూశారు. Lifestyle అనేది genes ను on లేదా off చేసే master switch.',
      kn: 'Genetics ನಿಮ್ಮ vulnerability ಯನ್ನು ನಿರ್ಧರಿಸುತ್ತದೆ — ನಿಮ್ಮ destiny ಯನ್ನಲ್ಲ. Families ಅದೇ ಅಡುಗೆಮನೆ, ಅದೇ refined oils, ತಲೆಮಾರುಗಳಿಂದ ಅದೇ atta-chawal-sugar pattern ಅನ್ನು ಹಂಚಿಕೊಳ್ಳುತ್ತಾರೆ. ಅದೇ dietary ತಪ್ಪುಗಳು ಪುನರಾವರ್ತನೆಯಾದರೆ, ಅದೇ ರೋಗಗಳು ಬರುತ್ತವೆ — ಅದನ್ನು ನಾವು genetic ಎನ್ನುತ್ತೇವೆ. Dr. Srinivas high-risk families ಯ patients ಒಂದು ತಲೆಮಾರು root cause ಸರಿಪಡಿಸಿಕೊಂಡಾಗ ಸಂಪೂರ್ಣ ಆರೋಗ್ಯವಾಗಿ ಇರುವುದನ್ನು ನೋಡಿದ್ದಾರೆ. Lifestyle ಎಂಬುದು genes ಗಳನ್ನು on ಅಥವಾ off ಮಾಡುವ master switch.',
    },
  },
  {
    icon: '🩺',
    heading: {
      hi: '"Lifelong medicine" — सच या मान्यता?',
      en: '"Lifelong Medicine" — Truth or Belief?',
      te: '"Lifelong medicine" — నిజమా · నమ్మకమా?',
      kn: '"Lifelong medicine" — ನಿಜವೇ · ನಂಬಿಕೆಯೇ?',
    },
    q: {
      hi: 'Doctor ने कहा "lifelong medicine लेनी होगी" — क्या आपने यह सुना है?',
      en: 'Has a doctor told you "you will have to take medicine lifelong"?',
      te: 'Doctor "lifelong medicine తీసుకోవలసి ఉంటుంది" అని మీకు చెప్పారా?',
      kn: 'Doctor "lifelong medicine ತೆಗೆದುಕೊಳ್ಳಬೇಕಾಗುತ್ತದೆ" ಎಂದು ನಿಮಗೆ ಹೇಳಿದ್ದಾರೆಯೇ?',
    },
    subQ: {
      hi: 'Was this accepted as inevitable truth — or did something inside you quietly question it?',
      en: 'Was this accepted as inevitable truth — or did something inside you quietly question it?',
      te: 'మీరు దీన్ని తప్పనిసరి సత్యంగా అంగీకరించారా — లేదా మీలోపల ఏదో నిశ్శబ్దంగా దీన్ని ప్రశ్నించిందా?',
      kn: 'ನೀವು ಇದನ್ನು ಅನಿವಾರ್ಯ ಸತ್ಯವೆಂದು ಒಪ್ಪಿಕೊಂಡಿರಾ — ಅಥವಾ ನಿಮ್ಮೊಳಗೆ ಏನೋ ಮೌನವಾಗಿ ಇದನ್ನು ಪ್ರಶ್ನಿಸಿತೇ?',
    },
    options: {
      hi: ['हाँ · कहा गया — पर मन नहीं माना', 'मान लिया है · Accepted it', 'अभी तक नहीं कहा · Not told yet', 'छुड़ाना चाहता / चाहती हूँ · Want to stop someday'],
      en: ['Yes · was told — but my heart did not accept it', 'I have accepted it', 'Not told yet', 'I want to come off medicine someday'],
      te: ['అవును · చెప్పారు — కానీ నా మనసు అంగీకరించలేదు', 'అంగీకరించాను · Accepted it', 'ఇంకా చెప్పలేదు · Not told yet', 'ఎప్పుడైనా మానేయాలని ఉంది'],
      kn: ['ಹೌದು · ಹೇಳಿದ್ದಾರೆ — ಆದರೆ ಮನಸ್ಸು ಒಪ್ಪಲಿಲ್ಲ', 'ಒಪ್ಪಿಕೊಂಡಿದ್ದೇನೆ · Accepted it', 'ಇನ್ನೂ ಹೇಳಿಲ್ಲ · Not told yet', 'ಯಾವತ್ತಾದರೂ ಬಿಡಬೇಕೆಂದಿದೆ'],
    },
    wisdom: {
      hi: 'Lifelong एक conditional शब्द है — यह तभी lifelong है जब lifestyle नहीं बदले। T2D guidelines इसे progressive disease इसलिए कहती हैं क्योंकि वे मानती हैं कि root cause (refined carbohydrates) वैसा का वैसा चलता रहेगा। जब diet से root cause हटा दी जाती है, trajectory उलट जाती है। Dr. Srinivas के 60-70% patients 90 दिनों में medication कम या बंद कर देते हैं — physician supervision में, lab values से reversal confirmed करके। दवा अपने आप बंद कभी मत करें — हमेशा डॉक्टर के साथ।',
      en: 'Lifelong is conditional — it is lifelong only if the lifestyle does not change. T2D guidelines call it a progressive disease because they assume the root cause (refined carbohydrates) continues unchanged. When the root cause is removed through diet, the trajectory reverses. 60 to 70% of Dr. Srinivas\'s patients reduce or eliminate medication within 90 days — under physician supervision, with lab values confirming the reversal. Never stop prescribed medicine on your own — always under a physician.',
      te: 'Lifelong అనేది conditional పదం — lifestyle మారనప్పుడే అది lifelong. Root cause (refined carbohydrates) అలాగే కొనసాగుతుందని ఊహించడం వల్ల T2D guidelines దీన్ని progressive disease అంటాయి. Diet ద్వారా root cause తీసివేసినప్పుడు, trajectory తిరగబడుతుంది. Dr. Srinivas patients లో 60-70% మంది 90 రోజుల్లో medication తగ్గించుకుంటారు లేదా మానేస్తారు — physician supervision లో, lab values తో reversal confirm చేస్తూ. మందు ఎప్పుడూ సొంతంగా ఆపవద్దు — ఎల్లప్పుడూ doctor పర్యవేక్షణలోనే.',
      kn: 'Lifelong ಎಂಬುದು conditional ಪದ — lifestyle ಬದಲಾಗದಿದ್ದರೆ ಮಾತ್ರ ಅದು lifelong. Root cause (refined carbohydrates) ಹಾಗೆಯೇ ಮುಂದುವರಿಯುತ್ತದೆ ಎಂದು ಊಹಿಸುವುದರಿಂದ T2D guidelines ಇದನ್ನು progressive disease ಎನ್ನುತ್ತವೆ. Diet ಮೂಲಕ root cause ತೆಗೆದಾಗ, trajectory ತಿರುಗುತ್ತದೆ. Dr. Srinivas patients ಗಳಲ್ಲಿ 60-70% ಜನ 90 ದಿನಗಳಲ್ಲಿ medication ಕಡಿಮೆ ಮಾಡುತ್ತಾರೆ ಅಥವಾ ನಿಲ್ಲಿಸುತ್ತಾರೆ — physician supervision ನಲ್ಲಿ, lab values ನಿಂದ reversal confirm ಮಾಡಿಕೊಂಡು. ಔಷಧವನ್ನು ಸ್ವಂತವಾಗಿ ಎಂದೂ ನಿಲ್ಲಿಸಬೇಡಿ — ಯಾವಾಗಲೂ doctor ಮೇಲ್ವಿಚಾರಣೆಯಲ್ಲಿಯೇ.',
    },
  },
  {
    icon: '🎓',
    heading: {
      hi: 'पढ़े-लिखे हैं · फिर भी?',
      en: 'Educated · Yet Still?',
      te: 'చదువుకున్నారు · అయినా?',
      kn: 'ವಿದ್ಯಾವಂತರು · ಆದರೂ?',
    },
    q: {
      hi: 'हम पढ़े-लिखे हैं, सब जानते हैं — फिर भी unhealthy क्यों हैं?',
      en: 'We are educated and informed — so why are we still unhealthy?',
      te: 'మనం చదువుకున్నాం, అన్నీ తెలుసు — అయినా ఎందుకు unhealthy గా ఉన్నాము?',
      kn: 'ನಾವು ವಿದ್ಯಾವಂತರು, ಎಲ್ಲ ಗೊತ್ತು — ಆದರೂ ಏಕೆ unhealthy ಆಗಿದ್ದೇವೆ?',
    },
    subQ: {
      hi: 'Doctors, engineers, professors with chronic disease. Is more information really the answer?',
      en: 'Doctors, engineers, professors with chronic disease. Is more information really the answer?',
      te: 'Chronic disease తో doctors, engineers, professors. ఎక్కువ information నిజంగా సమాధానమేనా?',
      kn: 'Chronic disease ಇರುವ doctors, engineers, professors. ಹೆಚ್ಚು information ನಿಜವಾಗಿಯೂ ಉತ್ತರವೇ?',
    },
    options: {
      hi: ['हाँ · यही मेरा सवाल है', 'Information की कमी नहीं है · Too much already', 'Personalized guidance चाहिए · Need right guidance', 'कभी सोचा है · Sometimes wondered'],
      en: ['Yes · this is exactly my question', 'No shortage of information · already too much', 'I need personalised guidance', 'I have sometimes wondered'],
      te: ['అవును · ఇదే నా ప్రశ్న', 'Information కొరత లేదు · ఇప్పటికే చాలా ఎక్కువ', 'Personalised guidance కావాలి', 'అప్పుడప్పుడూ ఆలోచించాను'],
      kn: ['ಹೌದು · ಇದೇ ನನ್ನ ಪ್ರಶ್ನೆ', 'Information ಕೊರತೆಯಿಲ್ಲ · ಈಗಾಗಲೇ ತುಂಬಾ ಹೆಚ್ಚು', 'Personalised guidance ಬೇಕು', 'ಕೆಲವೊಮ್ಮೆ ಯೋಚಿಸಿದ್ದೇನೆ'],
    },
    wisdom: {
      hi: 'सही framework के बिना knowledge केवल शोर है। पढ़े-लिखे लोगों के पास health information ज़्यादा है — और confusion भी ज़्यादा — ठीक इसलिए क्योंकि standard advice ख़ुद से contradict करती है। Fat कम करो। Calories गिनो। हर चीज़ moderation में। ज़्यादा exercise करो। इनमें से कोई भी root cause को नहीं छूता। Dr. Srinivas का protocol और information नहीं है — यह एक बिल्कुल अलग framework है जो 50 peer-reviewed studies पर आधारित है और बताता है कि standard advice आपको बार-बार क्यों fail करती है।',
      en: 'Knowledge without the right framework is noise. Educated people have more health information — and more confusion — precisely because standard advice contradicts itself. Reduce fat. Count calories. Everything in moderation. Exercise more. None of this addresses the root cause. Dr. Srinivas\'s protocol is not more information — it is a completely different framework grounded in 50 peer-reviewed studies that explains why standard advice keeps failing you.',
      te: 'సరైన framework లేకుండా knowledge కేవలం శబ్దం. చదువుకున్నవారికి health information ఎక్కువగా ఉంటుంది — confusion కూడా ఎక్కువగానే ఉంటుంది — ఎందుకంటే standard advice తనకుతానే విరుద్ధంగా ఉంటుంది. Fat తగ్గించండి. Calories లెక్కించండి. ప్రతిదీ moderation లో. ఎక్కువ exercise చేయండి. వీటిలో ఏ ఒక్కటీ root cause ను తాకదు. Dr. Srinivas protocol అదనపు information కాదు — ఇది 50 peer-reviewed studies ఆధారంగా రూపొందించబడిన పూర్తిగా భిన్నమైన framework, standard advice మిమ్మల్ని ఎందుకు మాటిమాటికీ fail చేస్తుందో వివరిస్తుంది.',
      kn: 'ಸರಿಯಾದ framework ಇಲ್ಲದೆ knowledge ಕೇವಲ ಗದ್ದಲ. ವಿದ್ಯಾವಂತರಲ್ಲಿ health information ಹೆಚ್ಚಿರುತ್ತದೆ — confusion ಸಹ ಹೆಚ್ಚಿರುತ್ತದೆ — ಏಕೆಂದರೆ standard advice ತಾನೇ ತನಗೆ ವಿರುದ್ಧವಾಗಿರುತ್ತದೆ. Fat ಕಡಿಮೆ ಮಾಡಿ. Calories ಎಣಿಸಿ. ಪ್ರತಿಯೊಂದನ್ನೂ moderation ನಲ್ಲಿ. ಹೆಚ್ಚು exercise ಮಾಡಿ. ಇವುಗಳಲ್ಲಿ ಯಾವುದೂ root cause ಅನ್ನು ಮುಟ್ಟುವುದಿಲ್ಲ. Dr. Srinivas protocol ಹೆಚ್ಚುವರಿ information ಅಲ್ಲ — ಇದು 50 peer-reviewed studies ಆಧಾರಿತ ಸಂಪೂರ್ಣ ಭಿನ್ನ framework, standard advice ನಿಮ್ಮನ್ನು ಪದೇಪದೇ ಏಕೆ fail ಮಾಡುತ್ತದೆ ಎಂದು ವಿವರಿಸುತ್ತದೆ.',
    },
  },
];

// ─── UI labels per language ────────────────────────────────────────────────
const UI_LABELS: L<{
  perspective: string;
  next: string;
  begin: string;
  selectAnswer: string;
  questionOf: (a: number, b: number) => string;
  completionHeading: string;
  completionLine1Pre: string;
  completionLine1HealRoot: string;
  completionLine1Post: string;
  completionLine2: string;
  defaultCta: string;
}> = {
  hi: {
    perspective: 'Dr. Srinivas का नज़रिया',
    next: 'अगला सवाल',
    begin: 'शुरू करें — Begin',
    selectAnswer: 'अपना जवाब चुनिए',
    questionOf: (a, b) => `सवाल ${a} / ${b}`,
    completionHeading: 'आप सही सवाल पूछ रहे हैं 🙏',
    completionLine1Pre: 'ये 8 सवाल Dr. Srinivas के पास हर रोज़ आते हैं। इन्हीं के जवाब के लिए ',
    completionLine1HealRoot: 'Heal From The Root',
    completionLine1Post: ' protocol बनाया गया है।',
    completionLine2: 'T2D reversal · MASLD recovery · PCOS restoration · 50 peer-reviewed studies',
    defaultCta: 'अपनी healing यात्रा शुरू करें',
  },
  en: {
    perspective: "Dr. Srinivas's perspective",
    next: 'Next question',
    begin: 'Begin',
    selectAnswer: 'Select your answer',
    questionOf: (a, b) => `Question ${a} / ${b}`,
    completionHeading: 'You are asking the right questions 🙏',
    completionLine1Pre: 'These 8 questions come to Dr. Srinivas every single day. The ',
    completionLine1HealRoot: 'Heal From The Root',
    completionLine1Post: ' protocol was built to answer exactly these.',
    completionLine2: 'T2D reversal · MASLD recovery · PCOS restoration · 50 peer-reviewed studies',
    defaultCta: 'Start your healing journey',
  },
  te: {
    perspective: 'Dr. Srinivas దృష్టికోణం',
    next: 'తదుపరి ప్రశ్న',
    begin: 'మొదలుపెట్టండి — Begin',
    selectAnswer: 'మీ సమాధానాన్ని ఎంచుకోండి',
    questionOf: (a, b) => `ప్రశ్న ${a} / ${b}`,
    completionHeading: 'మీరు సరైన ప్రశ్నలు అడుగుతున్నారు 🙏',
    completionLine1Pre: 'ఈ 8 ప్రశ్నలు ప్రతిరోజూ Dr. Srinivas వద్దకు వస్తాయి. వీటికి సమాధానం ఇవ్వడానికే ',
    completionLine1HealRoot: 'Heal From The Root',
    completionLine1Post: ' protocol రూపొందించబడింది.',
    completionLine2: 'T2D reversal · MASLD recovery · PCOS restoration · 50 peer-reviewed studies',
    defaultCta: 'మీ healing ప్రయాణం మొదలుపెట్టండి',
  },
  kn: {
    perspective: 'Dr. Srinivas ಅವರ ದೃಷ್ಟಿಕೋನ',
    next: 'ಮುಂದಿನ ಪ್ರಶ್ನೆ',
    begin: 'ಪ್ರಾರಂಭಿಸಿ — Begin',
    selectAnswer: 'ನಿಮ್ಮ ಉತ್ತರವನ್ನು ಆಯ್ಕೆ ಮಾಡಿ',
    questionOf: (a, b) => `ಪ್ರಶ್ನೆ ${a} / ${b}`,
    completionHeading: 'ನೀವು ಸರಿಯಾದ ಪ್ರಶ್ನೆಗಳನ್ನು ಕೇಳುತ್ತಿದ್ದೀರಿ 🙏',
    completionLine1Pre: 'ಈ 8 ಪ್ರಶ್ನೆಗಳು ಪ್ರತಿದಿನ Dr. Srinivas ಬಳಿಗೆ ಬರುತ್ತವೆ. ಇವುಗಳಿಗೆ ಉತ್ತರ ನೀಡಲೆಂದೇ ',
    completionLine1HealRoot: 'Heal From The Root',
    completionLine1Post: ' protocol ರೂಪಿಸಲಾಗಿದೆ.',
    completionLine2: 'T2D reversal · MASLD recovery · PCOS restoration · 50 peer-reviewed studies',
    defaultCta: 'ನಿಮ್ಮ healing ಪ್ರಯಾಣ ಪ್ರಾರಂಭಿಸಿ',
  },
};

interface LandingQuizProps {
  onComplete?: () => void;
  /** Optional CTA label for the final button. Falls back to per-language default. */
  ctaLabel?: string;
  /** Click handler for the final CTA — scrolls to Start Free or opens Onboarding. */
  onCTAClick?: () => void;
}

const LandingQuiz: React.FC<LandingQuizProps> = ({
  onComplete,
  ctaLabel,
  onCTAClick,
}) => {
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);

  // Resolve current UI language (R100 — same-to-same cascade)
  const lang: Lang = (() => {
    const s = getStoredLanguage();
    return s === 'te' || s === 'hi' || s === 'kn' ? s : 'en';
  })();
  const t = UI_LABELS[lang];

  const total = QUESTIONS.length;
  const current = QUESTIONS[step];

  const handleSelect = (idx: number) => {
    if (selected !== null) return; // lock after first selection
    setSelected(idx);
  };

  const handleNext = () => {
    if (step < total - 1) {
      setStep(s => s + 1);
      setSelected(null);
    } else {
      setFinished(true);
      onComplete?.();
    }
  };

  // ─── Completion screen ─────────────────────────────────────────────────────
  if (finished) {
    return (
      <section
        className="relative z-10 px-4 sm:px-6 lg:px-8 py-12 style={{ background: 'var(--cream)' }}"
        aria-label="Health journey ready"
      >
        <div className="max-w-2xl mx-auto text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-[20px] bg-gradient-to-br from-[#2D5A3D] to-[#3D7A52] shadow-md mb-4">
            <Sparkles className="w-8 h-8 text-white" aria-hidden="true" />
          </div>
          <h2 className="text-xl sm:text-2xl sm:text-3xl font-bold text-[#1A3D28] mb-3">
            {t.completionHeading}
          </h2>
          <p className="text-[#2D5A3D] text-base mb-2 leading-relaxed max-w-lg mx-auto">
            {t.completionLine1Pre}
            <strong className="text-[#2D5A3D]">{t.completionLine1HealRoot}</strong>
            {t.completionLine1Post}
          </p>
          <p className="text-[13px] text-[#2D5A3D] font-medium mb-6">
            {t.completionLine2}
          </p>
          <button
            type="button"
            onClick={onCTAClick}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#2D5A3D] via-[#C9963A] to-[#F0C96B] text-white font-bold shadow-lg hover:shadow-xl transition-shadow min-h-[48px]"
          >
            {ctaLabel || t.defaultCta}
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </section>
    );
  }

  // ─── Question screen ───────────────────────────────────────────────────────
  const revealed = selected !== null;
  const heading = current.heading[lang];
  const q = current.q[lang];
  const subQ = current.subQ[lang];
  const options = current.options[lang];
  const wisdom = current.wisdom[lang];

  return (
    <section
      className="relative z-10 px-4 sm:px-6 lg:px-8 py-10 sm:py-12 bg-gradient-to-br from-[#E8F2EB]/40 via-[#F7F3EC] to-[#FDF3DC]/40"
      aria-label={t.questionOf(step + 1, total)}
    >
      <div className="max-w-2xl mx-auto">

        {/* ── Header chip ─────────────────────────────────────────────────── */}
        <div className="flex items-center gap-2 mb-3">
          <span
            className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#2D5A3D] to-[#3D7A52] flex items-center justify-center text-sm shrink-0"
            aria-hidden="true"
          >
            {current.icon}
          </span>
          <p className="text-[11px] font-bold tracking-wider text-[#2D5A3D] uppercase">
            {heading} &middot; {step + 1} / {total}
          </p>
        </div>

        {/* ── Progress bar ────────────────────────────────────────────────── */}
        <div
          className="w-full h-1.5 bg-[#EDE7D9]/60 rounded-full overflow-hidden mb-5"
          role="progressbar"
          aria-valuenow={step + 1}
          aria-valuemin={1}
          aria-valuemax={total}
          aria-label={t.questionOf(step + 1, total)}
        >
          <div
            className="h-full bg-gradient-to-r from-[#2D5A3D] to-[#3D7A52] transition-all duration-300"
            style={{ width: `${((step + 1) / total) * 100}%` }}
          />
        </div>

        {/* ── Question — R74 enlarged for prominence ─────────────────────── */}
        <h3 className="text-xl sm:text-2xl sm:text-3xl font-bold text-[#1A3D28] leading-tight mb-2">
          {q}
        </h3>
        <p className="text-[14px] sm:text-[15px] text-[#2D5A3D] mb-6 leading-relaxed">
          {subQ}
        </p>

        {/* ── Options ─────────────────────────────────────────────────────── */}
        {/* R74 (2026-05-28): Sir's directive — options bigger, bolder, more prominent.
            Bigger touch targets (64px min) · larger radio (24px) · semibold text size 15-16px ·
            wider spacing between options (gap-3.5) · larger rounded corners + subtle shadow
            on default · stronger violet ring on selection · gradient background on selected.
            Per WCAG 2.5.5 Target Size (AAA 44×44 minimum, we use 64px for emphasis). */}
        <div className="flex flex-col gap-3.5" role="group" aria-label={t.selectAnswer}>
          {options.map((optText, idx) => {
            const isSelected = selected === idx;
            const dimmed = revealed && !isSelected;

            return (
              <button
                key={idx}
                type="button"
                onClick={() => handleSelect(idx)}
                disabled={revealed}
                aria-pressed={isSelected}
                className={`text-left flex items-center gap-4 px-5 sm:px-6 py-4 sm:py-5 rounded-[20px] border-2 transition-all min-h-[64px] ${
                  isSelected
                    ? 'bg-gradient-to-r from-[#E8F2EB] to-[#FDF3DC] border-[#2D5A3D] ring-4 ring-[#2D5A3D]/20 shadow-md'
                    : dimmed
                    ? 'bg-[#F7F3EC]/60 border-[#EDE7D9] opacity-50 cursor-default'
                    : 'bg-[#F7F3EC] border-[#D5CCB8] shadow-sm hover:border-[#2D5A3D] hover:bg-[#E8F2EB]/40 hover:shadow-md cursor-pointer'
                }`}
              >
                {/* Radio-style indicator — larger (24px), no ✓ or ✗, just selection dot */}
                <span
              className={`shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                    isSelected ? 'bg-[#2D5A3D] border-[#2D5A3D] shadow-sm' : 'bg-[#F7F3EC] border-[#D5CCB8]'
                  }`}
                  aria-hidden="true"
                >
                  {isSelected && (
                    <span className="w-2.5 h-2.5 rounded-full bg-[#F7F3EC]" />
                  )}
                </span>
                <span
              className={`text-[15px] sm:text-base font-semibold leading-snug ${
                    isSelected ? 'text-[#1A3D28]' : 'text-[#1A3D28]'
                  }`}
                >
                  {optText}
                </span>
              </button>
            );
          })}
        </div>

        {/* ── Sir's wisdom reveal — R74 enlarged padding + text ───────────── */}
        {revealed && (
          <div
            className="mt-5 p-5 sm:p-6 rounded-[20px] bg-gradient-to-br from-[#FDF3DC] to-[#F7F3EC] border-2 border-[#EDE7D9] shadow-sm"
            role="status"
            aria-live="polite"
          >
            <p className="text-[12px] font-bold text-[#C9963A] uppercase tracking-wider mb-2">
              {t.perspective}
            </p>
            <p className="text-[14px] sm:text-[15px] text-[#4A4A4A] leading-relaxed">
              {wisdom}
            </p>
          </div>
        )}

        {/* ── Next / Begin button — R74 larger + brand gradient ───────────── */}
        {revealed && (
          <div className="mt-5 flex justify-end">
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-2 px-6 sm:px-7 py-3 sm:py-3.5 rounded-full bg-gradient-to-r from-[#2D5A3D] via-[#C9963A] to-[#F0C96B] text-white text-base font-bold shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-100 transition-all min-h-[48px]"
            >
              {step < total - 1 ? t.next : t.begin}
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        )}

      </div>
    </section>
  );
};

export default LandingQuiz;


