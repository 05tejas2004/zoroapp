import React, { useEffect } from 'react';
import { X, Utensils, Dumbbell, Moon, Brain } from 'lucide-react';

export type Pillar = 'food' | 'workouts' | 'sleep' | 'mind';
type Lang = 'en' | 'hi' | 'te' | 'kn';

interface PillarInfoModalProps {
  pillar: Pillar;
  onClose: () => void;
}

interface PillarData {
  icon: React.ComponentType<{ className?: string }>;
  iconBg: string;
  title: Record<Lang, string>;
  subtitle: Record<Lang, string>;
  tint: string;
  textColor: string;
  paragraphs: Record<Lang, string>[];
}

// R103+ (2026-06-02) — Sir's directive + Rule 12: all 4 pillars must render in
// all 4 languages (en/hi/te/kn). Previous `{en, hi}` shape only handled 2 langs.
const PILLAR_DATA: Record<Pillar, PillarData> = {
  food: {
    icon: Utensils,
    iconBg: 'bg-[#E8F2EB]',
    title: { en: 'Food', hi: 'भोजन', te: 'ఆహారం', kn: 'ಆಹಾರ' },
    subtitle: {
      en: 'The Foundation of Health',
      hi: 'स्वास्थ्य की नींव',
      te: 'ఆరోగ్యానికి పునాది',
      kn: 'ಆರೋಗ್ಯದ ಅಡಿಪಾಯ',
    },
    tint: 'tint-emerald',
    textColor: 'text-[#1A3D28]',
    paragraphs: [
      {
        en: "Food is more than fuel — it's the information that runs your body. A balanced diet built on whole, unprocessed foods is the cornerstone of wellness.",
        hi: 'भोजन सिर्फ ईंधन नहीं — यह वह information है जो आपका शरीर चलाती है। पूरे, बिना प्रोसेस किए भोजन से बना संतुलित आहार स्वास्थ्य की नींव है।',
        te: 'ఆహారం కేవలం ఇంధనం కాదు — ఇది మీ శరీరాన్ని నడిపే information. పూర్తి, processed కాని ఆహారాలతో నిర్మించిన సమతుల్య ఆహారం ఆరోగ్యానికి పునాది.',
        kn: 'ಆಹಾರ ಕೇವಲ ಇಂಧನವಲ್ಲ — ಇದು ನಿಮ್ಮ ಶರೀರವನ್ನು ನಡೆಸುವ information. ಪೂರ್ತಿ, processed ಆಗದ ಆಹಾರಗಳಿಂದ ನಿರ್ಮಿತ ಸಮತೋಲನ ಆಹಾರವೇ ಆರೋಗ್ಯದ ಅಡಿಪಾಯ.',
      },
      {
        en: 'Macronutrients: Your body needs Protein for repair, healthy Fats (ghee, coconut oil) for hormones, and complex Carbs from vegetables for energy.',
        hi: 'Macronutrients: मरम्मत के लिए Protein, हार्मोन के लिए अच्छी वसा (घी, नारियल तेल), ऊर्जा के लिए सब्ज़ियों से complex Carbs।',
        te: 'Macronutrients: మరమ్మతుకు Protein, హార్మోన్లకు ఆరోగ్యకర Fats (నెయ్యి, కొబ్బరి నూనె), శక్తికి కూరగాయల నుండి complex Carbs.',
        kn: 'Macronutrients: ರಿಪೇರಿಗೆ Protein, ಹಾರ್ಮೋನುಗಳಿಗೆ ಆರೋಗ್ಯಕರ Fats (ತುಪ್ಪ, ತೆಂಗಿನ ಎಣ್ಣೆ), ಶಕ್ತಿಗೆ ತರಕಾರಿಗಳಿಂದ complex Carbs.',
      },
      {
        en: 'The Modern Problem: Refined grains (rice, wheat, maida) and sugar are inflammatory. They rapidly become glucose; excess glucose becomes cholesterol and stored fat.',
        hi: 'आधुनिक समस्या: Refined grains (चावल, गेहूं, मैदा) और चीनी inflammatory हैं। ये जल्दी glucose बनते हैं; अतिरिक्त glucose cholesterol और वसा बनती है।',
        te: 'ఆధునిక సమస్య: Refined grains (బియ్యం, గోధుమ, మైదా) మరియు చక్కెర inflammatory. అవి త్వరగా glucose గా మారతాయి; అదనపు glucose cholesterol మరియు నిల్వ fat గా మారుతుంది.',
        kn: 'ಆಧುನಿಕ ಸಮಸ್ಯೆ: Refined grains (ಅಕ್ಕಿ, ಗೋಧಿ, ಮೈದಾ) ಮತ್ತು ಸಕ್ಕರೆ inflammatory. ಅವು ಬೇಗ glucose ಆಗುತ್ತವೆ; ಹೆಚ್ಚುವರಿ glucose cholesterol ಮತ್ತು ಸಂಗ್ರಹಿತ fat ಆಗುತ್ತದೆ.',
      },
      {
        en: 'Healing Path: Cut inflammatory carbs. Add nutrient-dense vegetables, quality protein, good fats. Body activates its natural healing.',
        hi: 'उपचार का मार्ग: Inflammatory carbs बंद। पौष्टिक सब्ज़ियाँ, अच्छी quality का protein, अच्छी वसा। शरीर खुद ठीक होने लगता है।',
        te: 'Healing మార్గం: Inflammatory carbs తగ్గించండి. పోషకాహారాలతో నిండిన కూరగాయలు, నాణ్యమైన protein, మంచి fats జోడించండి. శరీరం దాని సహజ healing ను సక్రియం చేస్తుంది.',
        kn: 'Healing ಮಾರ್ಗ: Inflammatory carbs ಕಡಿಮೆ ಮಾಡಿ. ಪೋಷಕಾಂಶಭರಿತ ತರಕಾರಿಗಳು, ಗುಣಮಟ್ಟದ protein, ಒಳ್ಳೆಯ fats ಸೇರಿಸಿ. ಶರೀರ ತನ್ನ ಸ್ವಾಭಾವಿಕ healing ಅನ್ನು ಸಕ್ರಿಯಗೊಳಿಸುತ್ತದೆ.',
      },
    ],
  },
  workouts: {
    icon: Dumbbell,
    iconBg: 'bg-[#FDF3DC]',
    title: { en: 'Workouts', hi: 'व्यायाम', te: 'వ్యాయామం', kn: 'ವ್ಯಾಯಾಮ' },
    subtitle: {
      en: 'The Engine of Vitality',
      hi: 'जीवनशक्ति का Engine',
      te: 'జీవశక్తి Engine',
      kn: 'ಜೀವಶಕ್ತಿಯ Engine',
    },
    tint: 'tint-sky',
    textColor: 'text-[#1A3D28]',
    paragraphs: [
      {
        en: 'Workouts are a mandatory pillar — not an option for weight loss. Daily physical activity transforms body and mind.',
        hi: 'व्यायाम ज़रूरी Pillar है — सिर्फ वज़न घटाने का विकल्प नहीं। रोज़ की शारीरिक गतिविधि शरीर और मन दोनों बदलती है।',
        te: 'వ్యాయామం తప్పనిసరి Pillar — కేవలం బరువు తగ్గించుకునే option కాదు. రోజువారీ శారీరక శ్రమ శరీరం మరియు మనస్సు రెండింటినీ మారుస్తుంది.',
        kn: 'ವ್ಯಾಯಾಮ ಕಡ್ಡಾಯ Pillar — ಕೇವಲ ತೂಕ ಇಳಿಸುವ option ಅಲ್ಲ. ದೈನಂದಿನ ಶಾರೀರಿಕ ಚಟುವಟಿಕೆ ಶರೀರ ಮತ್ತು ಮನಸ್ಸನ್ನು ಬದಲಾಯಿಸುತ್ತದೆ.',
      },
      {
        en: 'Beyond Muscles: Exercise builds immunity, strengthens neural pathways for cognition, and improves blood flow that delivers nutrients to every organ.',
        hi: 'सिर्फ मांसपेशियाँ नहीं: Exercise रोग-प्रतिरोधक बढ़ाती, मस्तिष्क के रास्ते मज़बूत करती, और हर अंग तक पोषण पहुँचाती।',
        te: 'కండరాలకు మాత్రమే కాదు: Exercise రోగనిరోధక శక్తిని పెంచుతుంది, మెదడు మార్గాలను బలోపేతం చేస్తుంది, మరియు ప్రతి అవయవానికి పోషణ అందించే రక్త ప్రసరణను మెరుగుపరుస్తుంది.',
        kn: 'ಸ್ನಾಯುಗಳಿಗೆ ಮಾತ್ರವಲ್ಲ: Exercise ರೋಗನಿರೋಧಕ ಶಕ್ತಿಯನ್ನು ಹೆಚ್ಚಿಸುತ್ತದೆ, ಮೆದುಳಿನ ಮಾರ್ಗಗಳನ್ನು ಬಲಪಡಿಸುತ್ತದೆ, ಮತ್ತು ಪ್ರತಿ ಅಂಗಕ್ಕೆ ಪೋಷಣೆ ತಲುಪಿಸುವ ರಕ್ತ ಪ್ರವಾಹವನ್ನು ಸುಧಾರಿಸುತ್ತದೆ.',
      },
      {
        en: 'Hormonal Balance: Regular workouts regulate insulin, cortisol, growth hormone, and sex hormones. Lean muscle = better metabolism.',
        hi: 'हार्मोन संतुलन: नियमित व्यायाम insulin, cortisol, growth hormone, और sex hormones को balance करता है। Lean muscle = बेहतर metabolism।',
        te: 'హార్మోనల్ సమతుల్యత: క్రమం తప్పని వ్యాయామం insulin, cortisol, growth hormone, మరియు sex hormones ను నియంత్రిస్తుంది. Lean muscle = మెరుగైన metabolism.',
        kn: 'ಹಾರ್ಮೋನಲ್ ಸಮತೋಲನ: ನಿಯಮಿತ ವ್ಯಾಯಾಮ insulin, cortisol, growth hormone, ಮತ್ತು sex hormones ಅನ್ನು ನಿಯಂತ್ರಿಸುತ್ತದೆ. Lean muscle = ಉತ್ತಮ metabolism.',
      },
      {
        en: 'Minimum 1 hour daily — non-negotiable. Walking, yoga, weights, swimming — choose what fits, but show up daily.',
        hi: 'कम से कम रोज़ 1 घंटा — non-negotiable। चलना, योग, weights, तैराकी — कोई भी, पर रोज़।',
        te: 'రోజుకు కనీసం 1 గంట — non-negotiable. నడక, యోగా, weights, ఈత — మీకు సరిపోయేది ఎంచుకోండి, కానీ రోజూ చేయండి.',
        kn: 'ದಿನಕ್ಕೆ ಕನಿಷ್ಠ 1 ಗಂಟೆ — non-negotiable. ನಡಿಗೆ, ಯೋಗ, weights, ಈಜು — ನಿಮಗೆ ಸರಿಹೊಂದುವದನ್ನು ಆಯ್ಕೆ ಮಾಡಿ, ಆದರೆ ಪ್ರತಿದಿನ ಮಾಡಿ.',
      },
    ],
  },
  sleep: {
    icon: Moon,
    iconBg: 'bg-[#FDF3DC]',
    title: { en: 'Sleep', hi: 'नींद', te: 'నిద్ర', kn: 'ನಿದ್ರೆ' },
    subtitle: {
      en: 'The Ultimate Repair Cycle',
      hi: 'सर्वोच्च मरम्मत चक्र',
      te: 'అత్యున్నత Repair Cycle',
      kn: 'ಪರಮ Repair Cycle',
    },
    tint: 'tint-lavender',
    textColor: 'text-[#1A3D28]',
    paragraphs: [
      {
        en: 'Sleep is not passive rest — it is an active, critical period of repair and regeneration governed by your hormonal clock.',
        hi: 'नींद निष्क्रिय आराम नहीं — यह सक्रिय, ज़रूरी मरम्मत और पुनर्जनन का समय है जो आपकी हार्मोन घड़ी से चलती है।',
        te: 'నిద్ర నిష్క్రియ విశ్రాంతి కాదు — ఇది మీ హార్మోనల్ గడియారం చేత నియంత్రించబడే క్రియాశీల, కీలకమైన repair మరియు regeneration కాలం.',
        kn: 'ನಿದ್ರೆ ನಿಷ್ಕ್ರಿಯ ವಿಶ್ರಾಂತಿಯಲ್ಲ — ಇದು ನಿಮ್ಮ ಹಾರ್ಮೋನಲ್ ಗಡಿಯಾರದಿಂದ ನಿಯಂತ್ರಿಸಲ್ಪಡುವ ಸಕ್ರಿಯ, ನಿರ್ಣಾಯಕ repair ಮತ್ತು regeneration ಅವಧಿ.',
      },
      {
        en: 'The Healing Window: As per Ayurveda and naturopathy, the most crucial hormonal repair occurs between 8:30 PM and 11:30 PM. Sleeping after 10:00 PM disrupts this cycle.',
        hi: 'Healing Window: आयुर्वेद और naturopathy के अनुसार, सबसे ज़रूरी हार्मोनल मरम्मत 8:30 PM और 11:30 PM के बीच होती है। 10 बजे के बाद सोने से यह चक्र टूट जाता है।',
        te: 'Healing Window: ఆయుర్వేదం మరియు naturopathy ప్రకారం, అత్యంత కీలకమైన hormonal repair రాత్రి 8:30 మరియు 11:30 మధ్య జరుగుతుంది. 10 గంటల తరువాత నిద్రపోవడం ఈ చక్రాన్ని భంగపరుస్తుంది.',
        kn: 'Healing Window: ಆಯುರ್ವೇದ ಮತ್ತು naturopathy ಪ್ರಕಾರ, ಅತ್ಯಂತ ನಿರ್ಣಾಯಕ hormonal repair ರಾತ್ರಿ 8:30 ಮತ್ತು 11:30 ನಡುವೆ ಸಂಭವಿಸುತ್ತದೆ. 10 ಗಂಟೆಯ ನಂತರ ಮಲಗುವುದು ಈ ಚಕ್ರವನ್ನು ಭಂಗಗೊಳಿಸುತ್ತದೆ.',
      },
      {
        en: "Hormonal Impact: For everyone — especially women — missing this window drastically reduces the body's ability to balance cortisol and estrogen. Result: stress, weight gain, poor health.",
        hi: 'हार्मोनल प्रभाव: सबके लिए, विशेष रूप से महिलाओं के लिए — यह window चूकने पर शरीर cortisol और estrogen को balance नहीं कर पाता। नतीजा: तनाव, वज़न, खराब सेहत।',
        te: 'హార్మోనల్ ప్రభావం: అందరికీ — ముఖ్యంగా మహిళలకు — ఈ window మిస్ అవడం వల్ల శరీరం cortisol మరియు estrogen ను balance చేయగల సామర్థ్యం బాగా తగ్గుతుంది. ఫలితం: ఒత్తిడి, బరువు పెరగడం, చెడు ఆరోగ్యం.',
        kn: 'ಹಾರ್ಮೋನಲ್ ಪರಿಣಾಮ: ಎಲ್ಲರಿಗೂ — ವಿಶೇಷವಾಗಿ ಮಹಿಳೆಯರಿಗೆ — ಈ window miss ಆದರೆ ಶರೀರ cortisol ಮತ್ತು estrogen ಅನ್ನು balance ಮಾಡುವ ಸಾಮರ್ಥ್ಯ ತೀವ್ರವಾಗಿ ಕಡಿಮೆಯಾಗುತ್ತದೆ. ಫಲಿತಾಂಶ: ಒತ್ತಡ, ತೂಕ ಹೆಚ್ಚಳ, ಕೆಟ್ಟ ಆರೋಗ್ಯ.',
      },
      {
        en: 'Early bedtime is a medical necessity for hormonal health — not just a lifestyle preference.',
        hi: 'जल्दी सोना हार्मोनल सेहत की चिकित्सीय ज़रूरत है — सिर्फ शौक नहीं।',
        te: 'త్వరగా నిద్రపోవడం hormonal ఆరోగ్యానికి వైద్యపరమైన అవసరం — కేవలం lifestyle preference కాదు.',
        kn: 'ಬೇಗ ಮಲಗುವುದು hormonal ಆರೋಗ್ಯಕ್ಕೆ ವೈದ್ಯಕೀಯ ಅಗತ್ಯ — ಕೇವಲ lifestyle preference ಅಲ್ಲ.',
      },
    ],
  },
  mind: {
    icon: Brain,
    iconBg: 'bg-[#FDF3DC]',
    title: { en: 'Mind', hi: 'मन', te: 'మనస్సు', kn: 'ಮನಸ್ಸು' },
    subtitle: {
      en: 'The Director of Your Health',
      hi: 'आपकी सेहत का निर्देशक',
      te: 'మీ ఆరోగ్య నిర్దేశకుడు',
      kn: 'ನಿಮ್ಮ ಆರೋಗ್ಯದ ನಿರ್ದೇಶಕ',
    },
    tint: 'tint-amber',
    textColor: 'text-[#C9963A]',
    paragraphs: [
      {
        en: 'Your mental state directly commands your physical health. A calm, positive mind is essential for a thriving body.',
        hi: 'आपका मानसिक स्थिति आपके शरीर की सेहत को सीधा नियंत्रित करती है। शांत, सकारात्मक मन एक स्वस्थ शरीर के लिए ज़रूरी है।',
        te: 'మీ మానసిక స్థితి మీ శరీర ఆరోగ్యాన్ని నేరుగా నియంత్రిస్తుంది. ప్రశాంతమైన, సానుకూల మనస్సు ఆరోగ్యవంతమైన శరీరానికి అత్యవసరం.',
        kn: 'ನಿಮ್ಮ ಮಾನಸಿಕ ಸ್ಥಿತಿ ನಿಮ್ಮ ಶಾರೀರಿಕ ಆರೋಗ್ಯವನ್ನು ನೇರವಾಗಿ ನಿಯಂತ್ರಿಸುತ್ತದೆ. ಶಾಂತ, ಸಕಾರಾತ್ಮಕ ಮನಸ್ಸು ಆರೋಗ್ಯಕರ ಶರೀರಕ್ಕೆ ಅಗತ್ಯ.',
      },
      {
        en: 'Stress & Inflammation: Overthinking and worry trigger cortisol release. Cortisol promotes inflammation, disrupts sleep, encourages fat storage, and consumes the energy your body needs for healing.',
        hi: 'तनाव और सूजन: अधिक सोचना और चिंता cortisol छोड़ते हैं। Cortisol सूजन बढ़ाता, नींद बिगाड़ता, वसा जमाता, और healing के लिए ज़रूरी ऊर्जा खा जाता है।',
        te: 'ఒత్తిడి మరియు Inflammation: అతిగా ఆలోచించడం మరియు ఆందోళన cortisol విడుదలను ప్రేరేపిస్తాయి. Cortisol inflammation పెంచుతుంది, నిద్రను భంగపరుస్తుంది, fat storage ను ప్రోత్సహిస్తుంది, మరియు healing కోసం మీ శరీరానికి అవసరమైన శక్తిని వినియోగిస్తుంది.',
        kn: 'ಒತ್ತಡ ಮತ್ತು Inflammation: ಅತಿಯಾಗಿ ಯೋಚಿಸುವುದು ಮತ್ತು ಚಿಂತೆ cortisol ಬಿಡುಗಡೆಯನ್ನು ಪ್ರಚೋದಿಸುತ್ತದೆ. Cortisol inflammation ಹೆಚ್ಚಿಸುತ್ತದೆ, ನಿದ್ರೆಯನ್ನು ಭಂಗಗೊಳಿಸುತ್ತದೆ, fat storage ಅನ್ನು ಪ್ರೋತ್ಸಾಹಿಸುತ್ತದೆ, ಮತ್ತು healing ಗಾಗಿ ನಿಮ್ಮ ಶರೀರಕ್ಕೆ ಬೇಕಾದ ಶಕ್ತಿಯನ್ನು ಬಳಸುತ್ತದೆ.',
      },
      {
        en: 'The Hormone Connection: A relaxed mindset is crucial for hormonal balance. Calm allows the body to exit "fight-or-flight" and enter "rest-and-digest", where healing and nutrient absorption happen.',
        hi: 'हार्मोन Connection: शांत मन हार्मोन संतुलन के लिए ज़रूरी है। शांति से शरीर "fight-or-flight" से निकलकर "rest-and-digest" में जाता है — और वहीं healing और पोषण अवशोषण होता है।',
        te: 'హార్మోన్ Connection: ప్రశాంత mindset hormonal balance కి కీలకం. ప్రశాంతత శరీరాన్ని "fight-or-flight" నుండి బయటపడేసి "rest-and-digest" లోకి తీసుకువెళ్తుంది — అక్కడే healing మరియు పోషక శోషణ జరుగుతుంది.',
        kn: 'ಹಾರ್ಮೋನ್ Connection: ಶಾಂತ mindset hormonal balance ಗೆ ನಿರ್ಣಾಯಕ. ಶಾಂತಿ ಶರೀರವನ್ನು "fight-or-flight" ನಿಂದ ಹೊರತಂದು "rest-and-digest" ಗೆ ತರುತ್ತದೆ — ಅಲ್ಲಿಯೇ healing ಮತ್ತು ಪೋಷಕ ಹೀರಿಕೆ ಸಂಭವಿಸುತ್ತದೆ.',
      },
      {
        en: 'A peaceful mind is the foundation upon which the benefits of food, exercise, and sleep are built.',
        hi: 'शांत मन वह आधार है जिस पर भोजन, व्यायाम, और नींद के फायदे टिकते हैं।',
        te: 'ప్రశాంత మనస్సే ఆ పునాది — దాని మీద ఆహారం, వ్యాయామం, నిద్ర అన్నిటి ప్రయోజనాలు నిలుస్తాయి.',
        kn: 'ಶಾಂತ ಮನಸ್ಸೇ ಆ ಅಡಿಪಾಯ — ಅದರ ಮೇಲೆ ಆಹಾರ, ವ್ಯಾಯಾಮ, ಮತ್ತು ನಿದ್ರೆಯ ಪ್ರಯೋಜನಗಳು ನಿಲ್ಲುತ್ತವೆ.',
      },
    ],
  },
};

// R103+ — UI labels (eyebrow + button) per language
// R103+ (2026-06-02) — Sir's directive: "Pillar" concept ka literal translation
// (स्तंभ / స్తంభం / ಸ್ತಂಭ) BAD because it means "pole/post" — concept lost.
// Solution: keep "Pillar of Health" English in all 4 langs. Sir's voice rule:
// "अगर true translation हो रहा है तो English ही रखो" — concept-words stay
// English where literal translation distorts meaning. The body paragraphs
// remain fully native (Telugu/Hindi/Kannada) so the IDEA carries through.
const UI_LABELS: Record<Lang, { pillarOfHealth: string; gotIt: string }> = {
  en: { pillarOfHealth: 'Pillar of Health', gotIt: 'Got it' },
  hi: { pillarOfHealth: 'Pillar of Health', gotIt: 'समझ गए' },
  te: { pillarOfHealth: 'Pillar of Health', gotIt: 'అర్థమైంది' },
  kn: { pillarOfHealth: 'Pillar of Health', gotIt: 'ಅರ್ಥವಾಯಿತು' },
};

// Resolve current language from localStorage
const getCurrentLang = (): Lang => {
  if (typeof window === 'undefined') return 'en';
  const stored = localStorage.getItem('zoro_language');
  return (stored === 'hi' || stored === 'te' || stored === 'kn') ? stored as Lang : 'en';
};

const PillarInfoModal: React.FC<PillarInfoModalProps> = ({ pillar, onClose }) => {
  const data = PILLAR_DATA[pillar];
  const Icon = data.icon;
  const lang = getCurrentLang();
  const t = UI_LABELS[lang];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="bg-[#F7F3EC] rounded-[20px] shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className={`p-6 sm:p-8 border-b border-[#EDE7D9] ${data.tint} rounded-t-2xl relative overflow-hidden`}>
          <div className="absolute -top-10 -right-6 w-48 h-48 rounded-full bg-white/30 blur-3xl pointer-events-none" />
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-white/40 transition-colors z-10"
          >
            <X className="h-5 w-5 text-[#2D5A3D]" />
          </button>
          <div className="relative flex items-start gap-4">
            <div className={`${data.iconBg} h-16 w-16 rounded-[20px] flex items-center justify-center shrink-0 shadow-sm`}>
              <Icon className={`h-9 w-9 ${data.textColor}`} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#2D5A3D] mb-1">
                {t.pillarOfHealth}
              </p>
              <h2 className={`text-2xl sm:text-3xl sm:text-4xl font-bold ${data.textColor}`}>{data.title[lang]}</h2>
              <p className="text-sm text-[#2D5A3D] italic mt-2">
                {data.subtitle[lang]}
              </p>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-5">
          {data.paragraphs.map((p, i) => (
            <div key={i} className="space-y-1.5">
              <p className="text-base text-[#1A3D28] leading-relaxed">{p[lang]}</p>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[#EDE7D9] bg-[#F7F3EC] rounded-b-2xl">
          <button onClick={onClose} className="ui-button-primary w-full">
            {t.gotIt}
          </button>
        </div>
      </div>

      <style>{`
        @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
        .animate-fade-in { animation: fade-in 0.2s ease-out forwards; }
      `}</style>
    </div>
  );
};

export default PillarInfoModal;
