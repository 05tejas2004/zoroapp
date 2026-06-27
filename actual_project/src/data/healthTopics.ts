// ─────────────────────────────────────────────────────────────────────────────
// Health Topics — Educational reference content for chronic disease patients
//
// R104+ (2026-06-02) — Rule 12 retrofit: upgraded from {en, hi} 2-lang to
// all 4 langs (en/hi/te/kn) per Sir's directive. Per Rule 13 Tier 1, clinical
// concept terms kept English in all 4 langs (insulin/cholesterol/cortisol/
// melatonin/HbA1c/glycogen/triglyceride/Pillar/Protocol etc).
// ─────────────────────────────────────────────────────────────────────────────

type Lang = 'en' | 'hi' | 'te' | 'kn';

export interface TopicPoint {
  label: Record<Lang, string>;
  value: Record<Lang, string>;
}

export interface TopicSection {
  subtitle: Record<Lang, string>;
  text: Record<Lang, string>;
  points: TopicPoint[];
}

export interface HealthTopic {
  id: string;
  title: Record<Lang, string>;
  description: Record<Lang, string>;
  iconName: string; // lucide icon name
  tint: string; // tailwind tint class
  content: TopicSection[];
}

export const HEALTH_TOPICS: HealthTopic[] = [
  // ─── 1. Fats ────────────────────────────────────────────────────────────
  {
    id: 'fats',
    title: {
      en: 'The Truth About Fats',
      hi: 'वसा का सच',
      te: 'కొవ్వుల గురించి నిజం',
      kn: 'ಕೊಬ್ಬುಗಳ ಬಗ್ಗೆ ಸತ್ಯ',
    },
    description: {
      en: 'Saturated fats, ghee, cholesterol — myths cleared.',
      hi: 'घी, संतृप्त वसा, cholesterol — भ्रम दूर।',
      te: 'నెయ్యి, saturated కొవ్వు, cholesterol — భ్రమలు తొలగించబడ్డాయి.',
      kn: 'ತುಪ್ಪ, saturated ಕೊಬ್ಬು, cholesterol — ಭ್ರಮೆಗಳು ತೆರವುಗೊಂಡಿವೆ.',
    },
    iconName: 'Droplet',
    tint: 'tint-amber',
    content: [
      {
        subtitle: {
          en: 'What is Fat?',
          hi: 'वसा क्या है?',
          te: 'కొవ్వు అంటే ఏమిటి?',
          kn: 'ಕೊಬ್ಬು ಎಂದರೇನು?',
        },
        text: {
          en: 'Fats are essential macronutrients. They build cell membranes and help absorb vitamins A, D, E, K.',
          hi: 'वसा ज़रूरी macronutrient है। शरीर की cell membrane बनाती है और vitamin A, D, E, K सोखने में मदद करती है।',
          te: 'కొవ్వులు అత్యవసర macronutrients. ఇవి cell membranes నిర్మిస్తాయి, vitamin A, D, E, K శోషణకు సహాయపడతాయి.',
          kn: 'ಕೊಬ್ಬುಗಳು ಅತ್ಯಗತ್ಯ macronutrients. ಇವು cell membranes ನಿರ್ಮಿಸುತ್ತವೆ, vitamin A, D, E, K ಹೀರಿಕೆಗೆ ಸಹಾಯ ಮಾಡುತ್ತವೆ.',
        },
        points: [
          {
            label: {
              en: 'Hormone Production',
              hi: 'हार्मोन निर्माण',
              te: 'హార్మోన్ ఉత్పత్తి',
              kn: 'ಹಾರ್ಮೋನ್ ಉತ್ಪಾದನೆ',
            },
            value: {
              en: 'Building blocks of testosterone, estrogen, cortisol — fats are non-negotiable.',
              hi: 'Testosterone, estrogen, cortisol के लिए वसा ज़रूरी है।',
              te: 'Testosterone, estrogen, cortisol కోసం కొవ్వు తప్పనిసరి.',
              kn: 'Testosterone, estrogen, cortisol ಗಾಗಿ ಕೊಬ್ಬು ಅತ್ಯಗತ್ಯ.',
            },
          },
          {
            label: {
              en: 'Brain Health',
              hi: 'मस्तिष्क सेहत',
              te: 'మెదడు ఆరోగ్యం',
              kn: 'ಮೆದುಳಿನ ಆರೋಗ್ಯ',
            },
            value: {
              en: '60% of the brain is fat. Healthy fats are critical for memory and focus.',
              hi: 'दिमाग का 60% हिस्सा वसा से बना है। याददाश्त और focus के लिए ज़रूरी।',
              te: 'మెదడులో 60% కొవ్వే. జ్ఞాపకశక్తి, focus కు ఆరోగ్యకరమైన కొవ్వులు అత్యవసరం.',
              kn: 'ಮೆದುಳಿನ 60% ಭಾಗ ಕೊಬ್ಬು. ನೆನಪು, focus ಗೆ ಆರೋಗ್ಯಕರ ಕೊಬ್ಬುಗಳು ಅತ್ಯಗತ್ಯ.',
            },
          },
        ],
      },
      {
        subtitle: {
          en: 'Ghee is Not the Enemy',
          hi: 'घी दुश्मन नहीं है',
          te: 'నెయ్యి శత్రువు కాదు',
          kn: 'ತುಪ್ಪ ಶತ್ರು ಅಲ್ಲ',
        },
        text: {
          en: 'Saturated fats from ghee, butter, coconut oil are stable and not the cause of heart disease. Sugar and refined oils are.',
          hi: 'घी, मक्खन, नारियल तेल stable वसा हैं और दिल की बीमारी का कारण नहीं हैं। चीनी और refined oil असली कारण हैं।',
          te: 'నెయ్యి, వెన్న, కొబ్బరి నూనె లోని saturated కొవ్వులు stable, గుండె జబ్బుకు కారణం కాదు. చక్కెర, refined oils అసలు కారణం.',
          kn: 'ತುಪ್ಪ, ಬೆಣ್ಣೆ, ಕೊಬ್ಬರಿ ಎಣ್ಣೆಯ saturated ಕೊಬ್ಬುಗಳು stable, ಹೃದಯ ರೋಗಕ್ಕೆ ಕಾರಣವಲ್ಲ. ಸಕ್ಕರೆ, refined oils ಅಸಲಿ ಕಾರಣ.',
        },
        points: [
          {
            label: {
              en: 'LDL Truth',
              hi: 'LDL का सच',
              te: 'LDL నిజం',
              kn: 'LDL ಸತ್ಯ',
            },
            value: {
              en: 'Saturated fats raise large, fluffy LDL particles (Pattern A) — these are NOT harmful.',
              hi: 'संतृप्त वसा बड़े, हल्के LDL कण बनाती है — ये नुकसानदेह नहीं हैं।',
              te: 'Saturated కొవ్వులు పెద్ద, తేలికైన LDL particles (Pattern A) ను పెంచుతాయి — ఇవి హానికరం కాదు.',
              kn: 'Saturated ಕೊಬ್ಬುಗಳು ದೊಡ್ಡ, ಹಗುರ LDL particles (Pattern A) ಹೆಚ್ಚಿಸುತ್ತವೆ — ಇವು ಹಾನಿಕರವಲ್ಲ.',
            },
          },
          {
            label: {
              en: 'Cooking Stability',
              hi: 'पकाने की स्थिरता',
              te: 'వంట Stability',
              kn: 'ಅಡುಗೆ Stability',
            },
            value: {
              en: 'Ghee withstands high heat without oxidation. Refined seed oils oxidize and create trans fats.',
              hi: 'घी तेज़ गर्मी में भी खराब नहीं होता। Refined seed oil oxidize होकर trans fat बनाते हैं।',
              te: 'నెయ్యి అధిక వేడిని oxidation లేకుండా తట్టుకుంటుంది. Refined seed oils oxidize అయి trans fats తయారు చేస్తాయి.',
              kn: 'ತುಪ್ಪ ಹೆಚ್ಚಿನ ಶಾಖವನ್ನು oxidation ಇಲ್ಲದೆ ತಡೆಯುತ್ತದೆ. Refined seed oils oxidize ಆಗಿ trans fats ತಯಾರಿಸುತ್ತವೆ.',
            },
          },
        ],
      },
      {
        subtitle: {
          en: 'Common Myths',
          hi: 'आम भ्रम',
          te: 'సాధారణ భ్రమలు',
          kn: 'ಸಾಮಾನ್ಯ ಭ್ರಮೆಗಳು',
        },
        text: {
          en: 'The "Diet-Heart Hypothesis" was based on flawed studies. Modern research clears saturated fat.',
          hi: '"Diet-Heart Hypothesis" गलत data पर आधारित थी। नए शोध ने संतृप्त वसा को निर्दोष बताया।',
          te: '"Diet-Heart Hypothesis" తప్పుడు అధ్యయనాలపై ఆధారపడింది. ఆధునిక పరిశోధన saturated కొవ్వును నిర్దోషిగా చూపింది.',
          kn: '"Diet-Heart Hypothesis" ತಪ್ಪು ಅಧ್ಯಯನಗಳ ಆಧಾರಿತ. ಆಧುನಿಕ ಸಂಶೋಧನೆ saturated ಕೊಬ್ಬನ್ನು ನಿರ್ದೋಷಿ ಎಂದು ತೋರಿಸಿದೆ.',
        },
        points: [
          {
            label: { en: 'Myth 1', hi: 'भ्रम 1', te: 'భ్రమ 1', kn: 'ಭ್ರಮೆ 1' },
            value: {
              en: 'Saturated fat clogs arteries — FALSE. Arteries are living tissue, not pipes. Inflammation causes blockages.',
              hi: 'संतृप्त वसा से धमनियाँ बंद होती हैं — गलत। धमनियाँ जीवित ऊतक हैं, पाइप नहीं। Inflammation से blockage होती है।',
              te: 'Saturated కొవ్వు ధమనులను అడ్డుకుంటుంది — తప్పు. ధమనులు జీవించే కణజాలం, పైపులు కావు. Inflammation వల్ల blockage వస్తుంది.',
              kn: 'Saturated ಕೊಬ್ಬು ಧಮನಿಗಳನ್ನು ತಡೆಯುತ್ತದೆ — ತಪ್ಪು. ಧಮನಿಗಳು ಜೀವಂತ ಅಂಗಾಂಶ, ಪೈಪ್ ಅಲ್ಲ. Inflammation ನಿಂದ blockage ಆಗುತ್ತದೆ.',
            },
          },
          {
            label: { en: 'Myth 2', hi: 'भ्रम 2', te: 'భ్రమ 2', kn: 'ಭ್ರಮೆ 2' },
            value: {
              en: 'Eating cholesterol raises blood cholesterol — FALSE. Liver makes 80% of your cholesterol; diet has minimal impact.',
              hi: 'Cholesterol खाने से blood cholesterol बढ़ता है — गलत। 80% cholesterol liver बनाता है, आहार का असर बहुत कम।',
              te: 'Cholesterol తినడం వల్ల blood cholesterol పెరుగుతుంది — తప్పు. మీ cholesterol లో 80% liver తయారు చేస్తుంది; ఆహారం ప్రభావం చాలా తక్కువ.',
              kn: 'Cholesterol ತಿನ್ನುವುದರಿಂದ blood cholesterol ಹೆಚ್ಚುತ್ತದೆ — ತಪ್ಪು. ನಿಮ್ಮ cholesterol ನ 80% Liver ತಯಾರಿಸುತ್ತದೆ; ಆಹಾರದ ಪ್ರಭಾವ ಬಹಳ ಕಡಿಮೆ.',
            },
          },
        ],
      },
    ],
  },

  // ─── 2. Carbs ────────────────────────────────────────────────────────────
  {
    id: 'carbs',
    title: {
      en: 'Carbs & Metabolic Health',
      hi: 'Carbs और Metabolic Health',
      te: 'Carbs & Metabolic Health',
      kn: 'Carbs & Metabolic Health',
    },
    description: {
      en: 'How excess carbs cause insulin resistance, fatty liver, diabetes.',
      hi: 'अधिक carbs से कैसे insulin resistance, fatty liver, diabetes होते हैं।',
      te: 'అధిక carbs ఎలా insulin resistance, fatty liver, diabetes కు దారితీస్తాయి.',
      kn: 'ಹೆಚ್ಚಿನ carbs ಹೇಗೆ insulin resistance, fatty liver, diabetes ಕಾರಣವಾಗುತ್ತವೆ.',
    },
    iconName: 'Wheat',
    tint: 'tint-sepia',
    content: [
      {
        subtitle: {
          en: 'What are Carbohydrates?',
          hi: 'Carbs क्या हैं?',
          te: 'Carbohydrates అంటే ఏమిటి?',
          kn: 'Carbohydrates ಎಂದರೇನು?',
        },
        text: {
          en: 'Carbs break down to glucose — the main fuel for cells. But excess glucose is stored as fat.',
          hi: 'Carbs glucose में टूटते हैं — cells का मुख्य ईंधन। पर अतिरिक्त glucose वसा बन जाता है।',
          te: 'Carbs glucose గా విడిపోతాయి — cells ముఖ్య fuel. కానీ అదనపు glucose కొవ్వుగా నిల్వ అవుతుంది.',
          kn: 'Carbs glucose ಆಗಿ ವಿಭಜನೆಯಾಗುತ್ತವೆ — cells ಮುಖ್ಯ fuel. ಆದರೆ ಹೆಚ್ಚುವರಿ glucose ಕೊಬ್ಬಾಗಿ ಸಂಗ್ರಹವಾಗುತ್ತದೆ.',
        },
        points: [
          {
            label: {
              en: 'High-Carb Foods',
              hi: 'अधिक Carb वाले भोजन',
              te: 'అధిక Carb ఆహారాలు',
              kn: 'ಹೆಚ್ಚಿನ Carb ಆಹಾರಗಳು',
            },
            value: {
              en: 'Rice, wheat, maida, sugar, potato, banana — all rapidly become glucose.',
              hi: 'चावल, गेहूं, मैदा, चीनी, आलू, केला — सब तेज़ी से glucose बनते हैं।',
              te: 'బియ్యం, గోధుమ, మైదా, చక్కెర, బంగాళదుంప, అరటి — అన్నీ త్వరగా glucose అవుతాయి.',
              kn: 'ಅಕ್ಕಿ, ಗೋಧಿ, ಮೈದಾ, ಸಕ್ಕರೆ, ಆಲೂಗಡ್ಡೆ, ಬಾಳೆಹಣ್ಣು — ಎಲ್ಲವೂ ಬೇಗ glucose ಆಗುತ್ತವೆ.',
            },
          },
          {
            label: {
              en: 'Storage Path',
              hi: 'भंडारण',
              te: 'నిల్వ మార్గం',
              kn: 'ಸಂಗ್ರಹ ಮಾರ್ಗ',
            },
            value: {
              en: 'Excess glucose → glycogen in muscles/liver → once full, → FAT.',
              hi: 'अतिरिक्त glucose → मांसपेशियों/liver में glycogen → भर जाने पर → वसा।',
              te: 'అదనపు glucose → కండరాలు/Liver లో glycogen → నిండిపోతే → కొవ్వు.',
              kn: 'ಹೆಚ್ಚುವರಿ glucose → ಸ್ನಾಯು/Liver ನಲ್ಲಿ glycogen → ತುಂಬಿದರೆ → ಕೊಬ್ಬು.',
            },
          },
        ],
      },
      {
        subtitle: {
          en: 'The Glucose-to-Cholesterol Path',
          hi: 'Glucose से Cholesterol तक का रास्ता',
          te: 'Glucose నుండి Cholesterol వరకు మార్గం',
          kn: 'Glucose ನಿಂದ Cholesterol ವರೆಗಿನ ಮಾರ್ಗ',
        },
        text: {
          en: 'When glucose is not burned, the liver converts it into triglycerides and VLDL via De Novo Lipogenesis.',
          hi: 'Glucose जलता नहीं तो liver उसे De Novo Lipogenesis से triglycerides और VLDL बनाता है।',
          te: 'Glucose కాలకపోతే, liver దీన్ని De Novo Lipogenesis ద్వారా triglycerides, VLDL గా మారుస్తుంది.',
          kn: 'Glucose ಸುಡದಿದ್ದರೆ, liver ಇದನ್ನು De Novo Lipogenesis ಮೂಲಕ triglycerides, VLDL ಆಗಿ ಬದಲಿಸುತ್ತದೆ.',
        },
        points: [
          {
            label: {
              en: 'Heart Blockages',
              hi: 'दिल की Blockage',
              te: 'గుండె Blockages',
              kn: 'ಹೃದಯ Blockages',
            },
            value: {
              en: 'High insulin causes arterial inflammation. Small dense LDL gets oxidized and trapped.',
              hi: 'Insulin बढ़ा रहे = धमनियों में सूजन। Small dense LDL oxidize होकर फँसता है।',
              te: 'అధిక insulin ధమనుల్లో inflammation కలిగిస్తుంది. Small dense LDL oxidize అయి ఇరుక్కుంటుంది.',
              kn: 'ಹೆಚ್ಚಿನ insulin ಧಮನಿಗಳಲ್ಲಿ inflammation ಉಂಟುಮಾಡುತ್ತದೆ. Small dense LDL oxidize ಆಗಿ ಸಿಲುಕುತ್ತದೆ.',
            },
          },
          {
            label: {
              en: 'Fatty Liver',
              hi: 'Fatty Liver',
              te: 'Fatty Liver',
              kn: 'Fatty Liver',
            },
            value: {
              en: 'Fructose (fruit juice/sugar) is processed only by the liver — leads to NAFLD.',
              hi: 'Fructose (fruit juice/चीनी) सिर्फ liver process करता है — NAFLD होता है।',
              te: 'Fructose (fruit juice/చక్కెర) ను liver మాత్రమే process చేస్తుంది — NAFLD కు దారితీస్తుంది.',
              kn: 'Fructose (fruit juice/ಸಕ್ಕರೆ) ಅನ್ನು liver ಮಾತ್ರ process ಮಾಡುತ್ತದೆ — NAFLD ಗೆ ದಾರಿ.',
            },
          },
        ],
      },
      {
        subtitle: {
          en: 'Resulting Diseases',
          hi: 'होने वाली बीमारियाँ',
          te: 'ఫలితంగా వచ్చే వ్యాధులు',
          kn: 'ಫಲಿತಾಂಶ ರೋಗಗಳು',
        },
        text: {
          en: 'Chronic high-carb intake leads to metabolic syndrome — affecting every organ.',
          hi: 'लगातार अधिक carbs से metabolic syndrome — हर अंग प्रभावित।',
          te: 'దీర్ఘకాలిక అధిక carbs metabolic syndrome కు దారితీస్తుంది — ప్రతి అవయవం ప్రభావితం.',
          kn: 'ದೀರ್ಘಕಾಲಿಕ ಹೆಚ್ಚಿನ carbs metabolic syndrome ಗೆ ದಾರಿ — ಪ್ರತಿ ಅಂಗ ಬಾಧಿತ.',
        },
        points: [
          {
            label: { en: 'Type 2 Diabetes', hi: 'Type 2 Diabetes', te: 'Type 2 Diabetes', kn: 'Type 2 Diabetes' },
            value: {
              en: 'Cells stop responding to insulin → high blood sugar → diabetes.',
              hi: 'Cells insulin पर react करना बंद → blood sugar बढ़ा → diabetes।',
              te: 'Cells insulin కు ప్రతిస్పందించడం ఆపేస్తాయి → blood sugar పెరుగుతుంది → diabetes.',
              kn: 'Cells insulin ಗೆ ಪ್ರತಿಕ್ರಿಯಿಸುವುದನ್ನು ನಿಲ್ಲಿಸುತ್ತವೆ → blood sugar ಹೆಚ್ಚುತ್ತದೆ → diabetes.',
            },
          },
          {
            label: {
              en: 'Kidney Stones',
              hi: 'गुर्दे की पथरी',
              te: 'మూత్రపిండ రాళ్లు',
              kn: 'ಮೂತ್ರಪಿಂಡದ ಕಲ್ಲುಗಳು',
            },
            value: {
              en: 'High insulin increases calcium excretion in urine → stones.',
              hi: 'अधिक insulin urine में calcium निकालता है → पथरी।',
              te: 'అధిక insulin మూత్రంలో calcium విసర్జన పెంచుతుంది → రాళ్లు.',
              kn: 'ಹೆಚ್ಚಿನ insulin ಮೂತ್ರದಲ್ಲಿ calcium ವಿಸರ್ಜನೆ ಹೆಚ್ಚಿಸುತ್ತದೆ → ಕಲ್ಲುಗಳು.',
            },
          },
          {
            label: {
              en: 'Thyroid Health',
              hi: 'Thyroid',
              te: 'Thyroid ఆరోగ్యం',
              kn: 'Thyroid ಆರೋಗ್ಯ',
            },
            value: {
              en: 'Insulin resistance disrupts T4 to T3 conversion — fatigue and weight gain.',
              hi: 'Insulin resistance T4 को T3 में नहीं बदलने देती — थकान और वज़न।',
              te: 'Insulin resistance T4 ను T3 గా మార్చడాన్ని భంగపరుస్తుంది — అలసట, బరువు పెరగడం.',
              kn: 'Insulin resistance T4 ಅನ್ನು T3 ಗೆ ಬದಲಾಯಿಸುವುದನ್ನು ಭಂಗಗೊಳಿಸುತ್ತದೆ — ಆಯಾಸ, ತೂಕ ಹೆಚ್ಚಳ.',
            },
          },
        ],
      },
    ],
  },

  // ─── 3. Sleep ────────────────────────────────────────────────────────────
  {
    id: 'sleep',
    title: {
      en: 'The Power of Deep Sleep',
      hi: 'गहरी नींद की शक्ति',
      te: 'గాఢ నిద్ర శక్తి',
      kn: 'ಗಾಢ ನಿದ್ರೆಯ ಶಕ್ತಿ',
    },
    description: {
      en: 'The Golden Window 8:30 PM – 11:30 PM and hormonal repair.',
      hi: 'Golden Window 8:30 PM – 11:30 PM और हार्मोन की मरम्मत।',
      te: 'Golden Window 8:30 PM – 11:30 PM, hormonal repair.',
      kn: 'Golden Window 8:30 PM – 11:30 PM ಮತ್ತು hormonal repair.',
    },
    iconName: 'Moon',
    tint: 'tint-lavender',
    content: [
      {
        subtitle: {
          en: 'Why Sleep Matters',
          hi: 'नींद क्यों ज़रूरी',
          te: 'నిద్ర ఎందుకు ముఖ్యం',
          kn: 'ನಿದ್ರೆ ಏಕೆ ಮುಖ್ಯ',
        },
        text: {
          en: "Sleep is the body's primary repair, detox, and hormonal rebalancing time.",
          hi: 'नींद शरीर की मरम्मत, detox, और हार्मोन balance का मुख्य समय है।',
          te: 'నిద్ర శరీర ప్రాథమిక repair, detox, hormonal rebalancing సమయం.',
          kn: 'ನಿದ್ರೆ ಶರೀರದ ಪ್ರಾಥಮಿಕ repair, detox, hormonal rebalancing ಸಮಯ.',
        },
        points: [
          {
            label: {
              en: 'Hormonal Strength',
              hi: 'हार्मोन की मज़बूती',
              te: 'Hormonal బలం',
              kn: 'Hormonal ಬಲ',
            },
            value: {
              en: 'Growth hormone and testosterone release peak during deep sleep.',
              hi: 'Growth hormone और testosterone deep sleep में सबसे ज़्यादा निकलते हैं।',
              te: 'Growth hormone, testosterone విడుదల deep sleep లో గరిష్ఠం.',
              kn: 'Growth hormone, testosterone ಬಿಡುಗಡೆ deep sleep ನಲ್ಲಿ ಗರಿಷ್ಠ.',
            },
          },
          {
            label: {
              en: 'Mental Clarity',
              hi: 'मन की स्पष्टता',
              te: 'మానసిక స్పష్టత',
              kn: 'ಮಾನಸಿಕ ಸ್ಪಷ್ಟತೆ',
            },
            value: {
              en: 'The glymphatic system flushes toxins from the brain only during sleep.',
              hi: 'Glymphatic system दिमाग से toxins सिर्फ नींद में निकालती है।',
              te: 'Glymphatic system మెదడు నుండి toxins ను నిద్రలో మాత్రమే తొలగిస్తుంది.',
              kn: 'Glymphatic system ಮೆದುಳಿನಿಂದ toxins ಅನ್ನು ನಿದ್ರೆಯಲ್ಲಿ ಮಾತ್ರ ತೆಗೆದುಹಾಕುತ್ತದೆ.',
            },
          },
        ],
      },
      {
        subtitle: {
          en: 'The Golden Window (8:30 PM – 11:30 PM)',
          hi: 'Golden Window (8:30 PM – 11:30 PM)',
          te: 'Golden Window (8:30 PM – 11:30 PM)',
          kn: 'Golden Window (8:30 PM – 11:30 PM)',
        },
        text: {
          en: 'The most restorative repair happens BEFORE midnight. This is the glandular healing window.',
          hi: 'सबसे ज़्यादा मरम्मत आधी रात से पहले होती है। यह glandular healing window है।',
          te: 'అత్యంత restorative repair అర్ధరాత్రి కంటే ముందు జరుగుతుంది. ఇది glandular healing window.',
          kn: 'ಅತ್ಯಂತ restorative repair ಮಧ್ಯರಾತ್ರಿಯ ಮೊದಲು ಸಂಭವಿಸುತ್ತದೆ. ಇದು glandular healing window.',
        },
        points: [
          {
            label: {
              en: 'Liver Repair',
              hi: 'Liver की मरम्मत',
              te: 'Liver Repair',
              kn: 'Liver Repair',
            },
            value: {
              en: "Liver's deepest repair starts at 10 PM — sleep before that for full benefit.",
              hi: 'Liver की गहरी मरम्मत 10 बजे से शुरू — पहले सोने पर पूरा फायदा।',
              te: 'Liver లోతైన repair రాత్రి 10 గంటలకు మొదలవుతుంది — అంతకుముందు నిద్రపోవడం వల్ల పూర్తి లాభం.',
              kn: 'Liver ಆಳವಾದ repair ರಾತ್ರಿ 10 ಗಂಟೆಗೆ ಆರಂಭ — ಅದಕ್ಕೆ ಮೊದಲು ಮಲಗಿದರೆ ಪೂರ್ಣ ಲಾಭ.',
            },
          },
          {
            label: {
              en: 'Melatonin Peak',
              hi: 'Melatonin',
              te: 'Melatonin గరిష్ఠం',
              kn: 'Melatonin ಗರಿಷ್ಠ',
            },
            value: {
              en: 'Late-night blue light disrupts melatonin → poor sleep → morning fatigue.',
              hi: 'देर रात blue light से melatonin बिगड़ता → बुरी नींद → सुबह थकान।',
              te: 'రాత్రి blue light melatonin ను భంగపరుస్తుంది → చెడు నిద్ర → ఉదయం అలసట.',
              kn: 'ರಾತ್ರಿ blue light melatonin ಭಂಗಗೊಳಿಸುತ್ತದೆ → ಕೆಟ್ಟ ನಿದ್ರೆ → ಬೆಳಗಿನ ಆಯಾಸ.',
            },
          },
        ],
      },
    ],
  },

  // ─── 4. Cholesterol Myths ────────────────────────────────────────────────
  {
    id: 'cholesterol',
    title: {
      en: 'Cholesterol Myths Cleared',
      hi: 'Cholesterol के भ्रम',
      te: 'Cholesterol భ్రమలు తొలగించాయి',
      kn: 'Cholesterol ಭ್ರಮೆಗಳು ತೆರವು',
    },
    description: {
      en: 'LDL is not the villain. Inflammation is.',
      hi: 'LDL खलनायक नहीं है। असली कारण inflammation है।',
      te: 'LDL విలన్ కాదు. Inflammation అసలు కారణం.',
      kn: 'LDL ಖಳನಾಯಕನಲ್ಲ. Inflammation ಅಸಲಿ ಕಾರಣ.',
    },
    iconName: 'HeartPulse',
    tint: 'tint-rose',
    content: [
      {
        subtitle: {
          en: 'Cholesterol is Essential',
          hi: 'Cholesterol ज़रूरी है',
          te: 'Cholesterol అవసరం',
          kn: 'Cholesterol ಅಗತ್ಯ',
        },
        text: {
          en: 'Cholesterol builds every cell membrane, all sex hormones, vitamin D, and bile acids.',
          hi: 'Cholesterol हर cell membrane, सभी sex hormone, vitamin D, और bile acid बनाती है।',
          te: 'Cholesterol ప్రతి cell membrane, అన్ని sex hormones, vitamin D, bile acids ను నిర్మిస్తుంది.',
          kn: 'Cholesterol ಪ್ರತಿ cell membrane, ಎಲ್ಲಾ sex hormones, vitamin D, bile acids ನಿರ್ಮಿಸುತ್ತದೆ.',
        },
        points: [
          {
            label: {
              en: 'Liver Makes 80%',
              hi: '80% Liver बनाता है',
              te: 'Liver 80% తయారు చేస్తుంది',
              kn: 'Liver 80% ತಯಾರಿಸುತ್ತದೆ',
            },
            value: {
              en: 'Your liver produces most of your cholesterol — diet is a small player.',
              hi: 'अधिकतर cholesterol liver बनाता है — खाने का असर बहुत कम।',
              te: 'మీ cholesterol లో ఎక్కువ Liver తయారు చేస్తుంది — ఆహారం ప్రభావం తక్కువ.',
              kn: 'ನಿಮ್ಮ cholesterol ನ ಹೆಚ್ಚಿನದನ್ನು Liver ತಯಾರಿಸುತ್ತದೆ — ಆಹಾರದ ಪ್ರಭಾವ ಕಡಿಮೆ.',
            },
          },
        ],
      },
      {
        subtitle: {
          en: 'Pattern A vs Pattern B LDL',
          hi: 'Pattern A और Pattern B LDL',
          te: 'Pattern A vs Pattern B LDL',
          kn: 'Pattern A vs Pattern B LDL',
        },
        text: {
          en: 'Not all LDL is the same. Pattern A (large, fluffy) is benign. Pattern B (small, dense) is dangerous.',
          hi: 'सभी LDL एक जैसे नहीं। Pattern A (बड़ा, हल्का) नुकसान नहीं करता। Pattern B (छोटा, घना) खतरनाक है।',
          te: 'అన్ని LDL ఒకేలా ఉండవు. Pattern A (పెద్ద, తేలికైన) హానికరం కాదు. Pattern B (చిన్న, దట్టమైన) ప్రమాదకరం.',
          kn: 'ಎಲ್ಲಾ LDL ಒಂದೇ ರೀತಿ ಅಲ್ಲ. Pattern A (ದೊಡ್ಡ, ಹಗುರ) ಹಾನಿಕರವಲ್ಲ. Pattern B (ಸಣ್ಣ, ದಟ್ಟ) ಅಪಾಯಕಾರಿ.',
        },
        points: [
          {
            label: {
              en: 'What Causes Pattern B?',
              hi: 'Pattern B क्यों बनता?',
              te: 'Pattern B ఎందుకు ఏర్పడుతుంది?',
              kn: 'Pattern B ಏಕೆ ರೂಪುಗೊಳ್ಳುತ್ತದೆ?',
            },
            value: {
              en: 'High carb intake + high insulin + inflammation create dangerous small dense LDL.',
              hi: 'अधिक carbs + अधिक insulin + inflammation = खतरनाक छोटा LDL।',
              te: 'అధిక carb intake + అధిక insulin + inflammation ప్రమాదకర small dense LDL తయారు చేస్తాయి.',
              kn: 'ಹೆಚ್ಚಿನ carb + ಹೆಚ್ಚಿನ insulin + inflammation ಅಪಾಯಕಾರಿ small dense LDL ತಯಾರಿಸುತ್ತವೆ.',
            },
          },
          {
            label: {
              en: 'How to Reverse It?',
              hi: 'कैसे ठीक करें?',
              te: 'ఎలా తిప్పికొట్టాలి?',
              kn: 'ಹೇಗೆ ಹಿಮ್ಮೆಟ್ಟಿಸುವುದು?',
            },
            value: {
              en: 'Cut sugar and refined carbs. Add good fats. Walk daily. Sleep 8:30 PM.',
              hi: 'चीनी और refined carbs बंद। अच्छी वसा डालें। रोज़ चलें। 8:30 बजे सोएं।',
              te: 'చక్కెర, refined carbs ఆపండి. మంచి కొవ్వులు చేర్చండి. రోజూ నడవండి. 8:30 PM కి నిద్ర.',
              kn: 'ಸಕ್ಕರೆ, refined carbs ನಿಲ್ಲಿಸಿ. ಒಳ್ಳೆಯ ಕೊಬ್ಬುಗಳು ಸೇರಿಸಿ. ಪ್ರತಿದಿನ ನಡೆಯಿರಿ. 8:30 PM ಗೆ ನಿದ್ರೆ.',
            },
          },
        ],
      },
    ],
  },

  // ─── 5. Stress & Cortisol ────────────────────────────────────────────────
  {
    id: 'stress',
    title: {
      en: 'Stress, Cortisol & Disease',
      hi: 'तनाव, Cortisol और बीमारी',
      te: 'ఒత్తిడి, Cortisol & వ్యాధి',
      kn: 'ಒತ್ತಡ, Cortisol & ರೋಗ',
    },
    description: {
      en: 'How chronic stress drives weight gain, inflammation, and chronic disease.',
      hi: 'पुराना तनाव कैसे वज़न, inflammation, और बीमारी बढ़ाता है।',
      te: 'దీర్ఘకాలిక ఒత్తిడి ఎలా బరువు, inflammation, దీర్ఘకాలిక వ్యాధులను పెంచుతుంది.',
      kn: 'ದೀರ್ಘಕಾಲಿಕ ಒತ್ತಡ ಹೇಗೆ ತೂಕ, inflammation, ದೀರ್ಘಕಾಲಿಕ ರೋಗ ಹೆಚ್ಚಿಸುತ್ತದೆ.',
    },
    iconName: 'Brain',
    tint: 'tint-coral',
    content: [
      {
        subtitle: {
          en: 'Cortisol — The Stress Hormone',
          hi: 'Cortisol — तनाव का हार्मोन',
          te: 'Cortisol — ఒత్తిడి హార్మోన్',
          kn: 'Cortisol — ಒತ್ತಡದ ಹಾರ್ಮೋನ್',
        },
        text: {
          en: 'Chronic worry triggers continuous cortisol release. Cortisol breaks down muscle, raises blood sugar, and stores belly fat.',
          hi: 'पुरानी चिंता cortisol लगातार बढ़ाती है। Cortisol मांसपेशियाँ तोड़ता, blood sugar बढ़ाता, पेट पर वसा जमाता।',
          te: 'దీర్ఘకాలిక ఆందోళన cortisol విడుదలను నిరంతరం ప్రేరేపిస్తుంది. Cortisol కండరాలను విచ్ఛిన్నం చేస్తుంది, blood sugar పెంచుతుంది, పొట్ట కొవ్వు నిల్వ చేస్తుంది.',
          kn: 'ದೀರ್ಘಕಾಲಿಕ ಚಿಂತೆ cortisol ಬಿಡುಗಡೆಯನ್ನು ನಿರಂತರ ಪ್ರಚೋದಿಸುತ್ತದೆ. Cortisol ಸ್ನಾಯುಗಳನ್ನು ಮುರಿಯುತ್ತದೆ, blood sugar ಹೆಚ್ಚಿಸುತ್ತದೆ, ಹೊಟ್ಟೆ ಕೊಬ್ಬು ಸಂಗ್ರಹಿಸುತ್ತದೆ.',
        },
        points: [
          {
            label: {
              en: 'Belly Fat',
              hi: 'पेट की वसा',
              te: 'పొట్ట కొవ్వు',
              kn: 'ಹೊಟ್ಟೆಯ ಕೊಬ್ಬು',
            },
            value: {
              en: 'Cortisol specifically stores fat around the abdomen — visceral fat is deadly.',
              hi: 'Cortisol पेट के चारों ओर वसा जमाता है — visceral fat खतरनाक है।',
              te: 'Cortisol ప్రత్యేకంగా పొట్ట చుట్టూ కొవ్వు నిల్వ చేస్తుంది — visceral fat ప్రాణాంతకం.',
              kn: 'Cortisol ವಿಶೇಷವಾಗಿ ಹೊಟ್ಟೆಯ ಸುತ್ತ ಕೊಬ್ಬು ಸಂಗ್ರಹಿಸುತ್ತದೆ — visceral fat ಪ್ರಾಣಾಂತಕ.',
            },
          },
          {
            label: {
              en: 'Blood Sugar Spike',
              hi: 'Blood Sugar बढ़ना',
              te: 'Blood Sugar Spike',
              kn: 'Blood Sugar Spike',
            },
            value: {
              en: 'Even without food, cortisol raises blood sugar — explains why stressed people get diabetes.',
              hi: 'खाना नहीं भी हो तो cortisol blood sugar बढ़ा देता — तनाव से diabetes का कारण।',
              te: 'ఆహారం లేకుండానే cortisol blood sugar పెంచుతుంది — ఒత్తిడిగల వారికి diabetes ఎందుకు వస్తుందో వివరిస్తుంది.',
              kn: 'ಆಹಾರ ಇಲ್ಲದಿದ್ದರೂ cortisol blood sugar ಹೆಚ್ಚಿಸುತ್ತದೆ — ಒತ್ತಡದ ಜನರಿಗೆ diabetes ಬರುವ ಕಾರಣ.',
            },
          },
        ],
      },
      {
        subtitle: {
          en: 'How to Lower Cortisol',
          hi: 'Cortisol कैसे कम करें',
          te: 'Cortisol ఎలా తగ్గించాలి',
          kn: 'Cortisol ಹೇಗೆ ಕಡಿಮೆ ಮಾಡುವುದು',
        },
        text: {
          en: 'A peaceful mind is the foundation. Without it, food, exercise, and sleep cannot fully heal.',
          hi: 'शांत मन मूल आधार है। बिना इसके, भोजन, exercise, नींद पूरी तरह से ठीक नहीं कर सकते।',
          te: 'ప్రశాంత మనస్సే మూల ఆధారం. దాని లేకుండా ఆహారం, exercise, నిద్ర పూర్తిగా healing చేయలేవు.',
          kn: 'ಶಾಂತ ಮನಸ್ಸೇ ಮೂಲ ಆಧಾರ. ಅದು ಇಲ್ಲದೆ ಆಹಾರ, exercise, ನಿದ್ರೆ ಪೂರ್ಣವಾಗಿ healing ಮಾಡಲಾಗದು.',
        },
        points: [
          {
            label: {
              en: 'Daily Practices',
              hi: 'रोज़ की आदतें',
              te: 'రోజువారీ practices',
              kn: 'ದೈನಂದಿನ practices',
            },
            value: {
              en: '10 min meditation, gratitude journal, 30 min walking in sunlight, deep breathing.',
              hi: '10 मिनट ध्यान, कृतज्ञता journal, 30 मिनट धूप में चलना, गहरी सांस।',
              te: '10 ని ధ్యానం, gratitude journal, 30 ని ఎండలో నడక, లోతైన శ్వాస.',
              kn: '10 ನಿ ಧ್ಯಾನ, gratitude journal, 30 ನಿ ಬಿಸಿಲಿನಲ್ಲಿ ನಡಿಗೆ, ಆಳವಾದ ಉಸಿರಾಟ.',
            },
          },
        ],
      },
    ],
  },

  // ─── 6. Gut Health ────────────────────────────────────────────────────────
  {
    id: 'gut',
    title: {
      en: 'The Gut — Root of All Health',
      hi: 'आँत — सेहत की जड़',
      te: 'Gut — ఆరోగ్యానికి మూలం',
      kn: 'Gut — ಆರೋಗ್ಯದ ಬೇರು',
    },
    description: {
      en: 'Why the gut is the foundation of immunity, mood, and chronic disease prevention.',
      hi: 'आँत क्यों रोग-प्रतिरोधक, मनोदशा, और बीमारी रोकने का आधार है।',
      te: 'Gut ఎందుకు immunity, మనస్సు, దీర్ఘకాలిక వ్యాధి నివారణ యొక్క foundation.',
      kn: 'Gut ಏಕೆ immunity, ಮನಸ್ಥಿತಿ, ದೀರ್ಘಕಾಲಿಕ ರೋಗ ತಡೆಗಟ್ಟುವಿಕೆಯ foundation.',
    },
    iconName: 'Sparkles',
    tint: 'tint-mint',
    content: [
      {
        subtitle: {
          en: 'The Second Brain',
          hi: 'दूसरा दिमाग',
          te: 'రెండవ మెదడు',
          kn: 'ಎರಡನೇ ಮೆದುಳು',
        },
        text: {
          en: '90% of serotonin (happy hormone) is made in the gut. 70% of the immune system lives there.',
          hi: '90% serotonin (खुशी का हार्मोन) आँत में बनता है। 70% रोग-प्रतिरोधक भी वहीं।',
          te: '90% serotonin (happy hormone) gut లో తయారవుతుంది. 70% immune system అక్కడే ఉంటుంది.',
          kn: '90% serotonin (happy hormone) gut ನಲ್ಲಿ ತಯಾರಾಗುತ್ತದೆ. 70% immune system ಅಲ್ಲಿಯೇ ಇರುತ್ತದೆ.',
        },
        points: [
          {
            label: { en: 'Probiotics', hi: 'Probiotics', te: 'Probiotics', kn: 'Probiotics' },
            value: {
              en: 'Live good bacteria — found in Probiotic Milk, fermented foods, kefir, sauerkraut.',
              hi: 'जीवित अच्छे bacteria — Probiotic Milk, fermented foods, kefir, sauerkraut में।',
              te: 'జీవించే మంచి bacteria — Probiotic Milk, fermented foods, kefir, sauerkraut లో దొరుకుతాయి.',
              kn: 'ಜೀವಂತ ಒಳ್ಳೆಯ bacteria — Probiotic Milk, fermented foods, kefir, sauerkraut ನಲ್ಲಿ ಸಿಗುತ್ತವೆ.',
            },
          },
          {
            label: { en: 'Prebiotics', hi: 'Prebiotics', te: 'Prebiotics', kn: 'Prebiotics' },
            value: {
              en: 'Fiber that feeds good bacteria — garlic, onion, asparagus, flaxseed.',
              hi: 'अच्छे bacteria का भोजन — लहसुन, प्याज़, asparagus, अलसी।',
              te: 'మంచి bacteria కు ఆహారం ఇచ్చే fiber — వెల్లుల్లి, ఉల్లి, asparagus, అవిసె.',
              kn: 'ಒಳ್ಳೆಯ bacteria ಗೆ ಆಹಾರ ನೀಡುವ fiber — ಬೆಳ್ಳುಳ್ಳಿ, ಈರುಳ್ಳಿ, asparagus, ಅಗಸೆ.',
            },
          },
        ],
      },
      {
        subtitle: {
          en: 'Leaky Gut & Disease',
          hi: 'Leaky Gut और बीमारी',
          te: 'Leaky Gut & వ్యాధి',
          kn: 'Leaky Gut & ರೋಗ',
        },
        text: {
          en: 'Damaged gut lining lets toxins enter blood — triggers autoimmune disease, allergies, brain fog.',
          hi: 'टूटी हुई आँत की lining toxins खून में जाने देती — autoimmune, allergy, brain fog।',
          te: 'దెబ్బతిన్న gut lining toxins ను రక్తంలోకి అనుమతిస్తుంది — autoimmune disease, allergies, brain fog కు దారితీస్తుంది.',
          kn: 'ಹಾನಿಗೊಂಡ gut lining toxins ಅನ್ನು ರಕ್ತಕ್ಕೆ ಪ್ರವೇಶಿಸಲು ಬಿಡುತ್ತದೆ — autoimmune disease, allergies, brain fog ಗೆ ದಾರಿ.',
        },
        points: [
          {
            label: { en: 'Causes', hi: 'कारण', te: 'కారణాలు', kn: 'ಕಾರಣಗಳು' },
            value: {
              en: 'Antibiotics, NSAIDs, sugar, refined oils, stress, processed food.',
              hi: 'Antibiotics, painkillers, चीनी, refined oil, तनाव, processed भोजन।',
              te: 'Antibiotics, NSAIDs, చక్కెర, refined oils, ఒత్తిడి, processed food.',
              kn: 'Antibiotics, NSAIDs, ಸಕ್ಕರೆ, refined oils, ಒತ್ತಡ, processed food.',
            },
          },
          {
            label: {
              en: 'Heal With',
              hi: 'कैसे ठीक करें',
              te: 'వీటితో Heal చేయండి',
              kn: 'ಇವುಗಳಿಂದ Heal ಮಾಡಿ',
            },
            value: {
              en: 'Probiotic Milk daily, bone broth, glutamine-rich foods (cabbage juice), aloe vera.',
              hi: 'रोज़ Probiotic Milk, हड्डी का सूप, glutamine (पत्तागोभी रस), एलोवेरा।',
              te: 'రోజూ Probiotic Milk, ఎముకల ఉడకబెట్టిన నీరు, glutamine-rich foods (క్యాబేజ్ juice), aloe vera.',
              kn: 'ಪ್ರತಿದಿನ Probiotic Milk, ಎಲುಬಿನ ಸಾರು, glutamine-rich foods (ಎಲೆಕೋಸು juice), aloe vera.',
            },
          },
        ],
      },
    ],
  },

  // ─── 7. Intermittent Fasting ─────────────────────────────────────────────
  {
    id: 'fasting',
    title: {
      en: 'Time-Restricted Eating',
      hi: 'समय-सीमित भोजन',
      te: 'Time-Restricted Eating',
      kn: 'Time-Restricted Eating',
    },
    description: {
      en: 'Why WHEN you eat matters as much as WHAT you eat.',
      hi: 'कब खाते हैं यह उतना ही महत्वपूर्ण जितना क्या खाते हैं।',
      te: 'ఏది తింటారో అంతే ముఖ్యం ఎప్పుడు తింటారో కూడా.',
      kn: 'ಏನು ತಿನ್ನುತ್ತೀರಿ ಎಷ್ಟು ಮುಖ್ಯವೋ ಯಾವಾಗ ತಿನ್ನುತ್ತೀರಿ ಸಹ ಅಷ್ಟೇ ಮುಖ್ಯ.',
    },
    iconName: 'Hourglass',
    tint: 'tint-sky',
    content: [
      {
        subtitle: {
          en: 'What is Time-Restricted Eating?',
          hi: 'समय-सीमित भोजन क्या है',
          te: 'Time-Restricted Eating అంటే ఏమిటి?',
          kn: 'Time-Restricted Eating ಎಂದರೇನು?',
        },
        text: {
          en: 'Eating within a 6–10 hour window. Lets insulin drop, body burns stored fat, autophagy begins.',
          hi: '6–10 घंटे के बीच खाना। Insulin गिरता, शरीर वसा जलाता, autophagy शुरू।',
          te: '6–10 గంటల window లో తినడం. Insulin తగ్గుతుంది, శరీరం నిల్వ కొవ్వు కాలుస్తుంది, autophagy మొదలవుతుంది.',
          kn: '6–10 ಗಂಟೆಗಳ window ನಲ್ಲಿ ತಿನ್ನುವುದು. Insulin ಕಡಿಮೆಯಾಗುತ್ತದೆ, ಶರೀರ ಸಂಗ್ರಹಿತ ಕೊಬ್ಬು ಸುಡುತ್ತದೆ, autophagy ಆರಂಭವಾಗುತ್ತದೆ.',
        },
        points: [
          {
            label: { en: 'Autophagy', hi: 'Autophagy', te: 'Autophagy', kn: 'Autophagy' },
            value: {
              en: 'Cells "self-clean" — recycle damaged proteins. Triggered after 12+ hour fasts.',
              hi: 'Cells खुद की सफाई — टूटे प्रोटीन का recycle। 12+ घंटे उपवास से।',
              te: 'Cells "స్వయం-శుభ్రత" — దెబ్బతిన్న proteins recycle. 12+ గంటల ఉపవాసం తర్వాత ప్రేరేపితం.',
              kn: 'Cells "ಸ್ವಯಂ-ಶುಚಿತ್ವ" — ಹಾನಿಗೊಂಡ proteins recycle. 12+ ಗಂಟೆಗಳ ಉಪವಾಸದ ನಂತರ ಪ್ರಚೋದಿತ.',
            },
          },
          {
            label: {
              en: 'Insulin Reset',
              hi: 'Insulin Reset',
              te: 'Insulin Reset',
              kn: 'Insulin Reset',
            },
            value: {
              en: 'Fastest way to reverse insulin resistance, diabetes, and inflammation.',
              hi: 'Insulin resistance, diabetes, और inflammation ठीक करने का सबसे तेज़ तरीका।',
              te: 'Insulin resistance, diabetes, inflammation ను తిప్పికొట్టడానికి అత్యంత వేగవంతమైన మార్గం.',
              kn: 'Insulin resistance, diabetes, inflammation ಹಿಮ್ಮೆಟ್ಟಿಸಲು ಅತ್ಯಂತ ವೇಗದ ಮಾರ್ಗ.',
            },
          },
        ],
      },
    ],
  },

  // ─── 8. Pillars of Health ─────────────────────────────────────────────────
  {
    id: 'pillars',
    title: {
      en: 'The Four Pillars',
      hi: 'The Four Pillars',
      te: 'The Four Pillars',
      kn: 'The Four Pillars',
    },
    description: {
      en: 'Food, Workouts, Sleep, Mind — all four together heal the root.',
      hi: 'भोजन, व्यायाम, नींद, मन — चारों मिलकर जड़ ठीक करते हैं।',
      te: 'Food, Workouts, Sleep, Mind — నాలుగూ కలిసి మూలాన్ని heal చేస్తాయి.',
      kn: 'Food, Workouts, Sleep, Mind — ನಾಲ್ಕೂ ಒಟ್ಟಿಗೆ ಬೇರನ್ನು heal ಮಾಡುತ್ತವೆ.',
    },
    iconName: 'Layers',
    tint: 'tint-emerald',
    content: [
      {
        subtitle: {
          en: 'Why All Four',
          hi: 'चारों क्यों',
          te: 'నాలుగూ ఎందుకు',
          kn: 'ನಾಲ್ಕೂ ಏಕೆ',
        },
        text: {
          en: 'Each pillar supports the others. One weak pillar collapses the whole structure.',
          hi: 'हर Pillar दूसरे को सहारा देता है। एक कमज़ोर हुआ तो पूरी इमारत गिर जाती है।',
          te: 'ప్రతి Pillar మిగతా వాటికి మద్దతు ఇస్తుంది. ఒక్క Pillar బలహీనమైతే మొత్తం నిర్మాణం కూలిపోతుంది.',
          kn: 'ಪ್ರತಿ Pillar ಇತರವುಗಳಿಗೆ ಆಸರೆ ನೀಡುತ್ತದೆ. ಒಂದು Pillar ದುರ್ಬಲವಾದರೆ ಸಂಪೂರ್ಣ ರಚನೆ ಕುಸಿಯುತ್ತದೆ.',
        },
        points: [
          {
            label: {
              en: 'Food + Sleep',
              hi: 'भोजन + नींद',
              te: 'Food + Sleep',
              kn: 'Food + Sleep',
            },
            value: {
              en: 'Bad sleep → cravings → bad food. Good sleep → satiety → clean food choices.',
              hi: 'खराब नींद → cravings → गलत भोजन। अच्छी नींद → संतुष्टि → साफ भोजन।',
              te: 'చెడు నిద్ర → cravings → చెడు ఆహారం. మంచి నిద్ర → తృప్తి → శుభ్రమైన ఆహారం.',
              kn: 'ಕೆಟ್ಟ ನಿದ್ರೆ → cravings → ಕೆಟ್ಟ ಆಹಾರ. ಒಳ್ಳೆಯ ನಿದ್ರೆ → ತೃಪ್ತಿ → ಶುಚಿ ಆಹಾರ.',
            },
          },
          {
            label: {
              en: 'Workouts + Mind',
              hi: 'व्यायाम + मन',
              te: 'Workouts + Mind',
              kn: 'Workouts + Mind',
            },
            value: {
              en: 'Exercise releases endorphins → calm mind. Calm mind → better workout consistency.',
              hi: 'Exercise endorphins छोड़ता → मन शांत। शांत मन → workout में निरंतरता।',
              te: 'Exercise endorphins విడుదల చేస్తుంది → ప్రశాంత మనస్సు. ప్రశాంత మనస్సు → మెరుగైన workout consistency.',
              kn: 'Exercise endorphins ಬಿಡುಗಡೆ → ಶಾಂತ ಮನಸ್ಸು. ಶಾಂತ ಮನಸ್ಸು → ಉತ್ತಮ workout consistency.',
            },
          },
        ],
      },
    ],
  },
];
