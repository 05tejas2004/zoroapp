// ─────────────────────────────────────────────────────────────────────────────
// landingTranslations.ts — Multi-language strings for Landing Page.
//
// Sir's directive (2026-05-21): App ko bilingual mix-match NAHI karna hai.
// User pehle language chunega, phir saari content uss language mein dikhegi.
// Basic Indian languages: English (default) + Hindi + Kannada + Telugu.
//
// Strings are organised by Landing Page section. To add a new language,
// duplicate the EN block and translate. Keep medical terms in English where
// commonly used in clinical Indian conversations (e.g. "Diabetes", "BP").
// ─────────────────────────────────────────────────────────────────────────────

export type SupportedLanguage = 'en' | 'hi' | 'kn' | 'te';

export const LANGUAGE_LABELS: Record<SupportedLanguage, { native: string; latin: string }> = {
  en: { native: 'English', latin: 'English' },
  hi: { native: 'हिन्दी', latin: 'Hindi' },
  kn: { native: 'ಕನ್ನಡ', latin: 'Kannada' },
  te: { native: 'తెలుగు', latin: 'Telugu' },
};

export interface LandingStrings {
  // Top bar
  brandName: string;
  brandTagline: string;

  // Hero
  heroGreeting: string;
  heroTitle: string;
  heroSubtitle: string;
  heroConditions: string;
  /** R64 H5 — Trust attribution line (visible doctor identity for Authority signal) */
  heroAttribution?: string;
  ctaPrimary: string;
  ctaSecondary: string;
  trustPrivate: string;
  trustOffline: string;
  trustData: string;
  founderAuthorOf: string;

  // Social proof stats
  statStudies: string;
  statLanguages: string;
  statFeatures: string;
  statPrivate: string;

  // Conditions section
  conditionsTagline: string;
  conditionsTitle: string;
  conditionsDisclaimer: string;
  conditionDiabetes: string; conditionDiabetesTag: string;
  conditionPcos: string; conditionPcosTag: string;
  conditionFattyLiver: string; conditionFattyLiverTag: string;
  conditionHypertension: string; conditionHypertensionTag: string;
  conditionPreDiabetes: string; conditionPreDiabetesTag: string;
  conditionInsulinResistance: string; conditionInsulinResistanceTag: string;

  // Features section
  featuresTagline: string;
  featuresTitle: string;
  feature1Title: string; feature1Desc: string;
  feature2Title: string; feature2Desc: string;
  feature3Title: string; feature3Desc: string;
  feature4Title: string; feature4Desc: string;
  feature5Title: string; feature5Desc: string;
  feature6Title: string; feature6Desc: string;
  feature7Title: string; feature7Desc: string;
  feature8Title: string; feature8Desc: string;
  feature9Title: string; feature9Desc: string;
  feature10Title: string; feature10Desc: string;
  feature11Title: string; feature11Desc: string;
  feature12Title: string; feature12Desc: string;

  // Lessons preview
  lessonsBadge: string;
  lessonsTitle: string;
  lessonsSubtitle: string;
  lessonsDayLabel: string;
  lessonsSeeAll: string;

  // How it works
  stepsTagline: string;
  stepsTitle: string;
  step1Title: string; step1Desc: string;
  step2Title: string; step2Desc: string;
  step3Title: string; step3Desc: string;

  // Why differentiation
  whyTagline: string;
  whyTitle: string;
  why1Title: string; why1Desc: string;
  why2Title: string; why2Desc: string;
  why3Title: string; why3Desc: string;
  why4Title: string; why4Desc: string;

  // Founder section (kept in interface for back-compat; not rendered in app after R63b)
  /** @deprecated R63b — About Founder section deleted. No longer rendered. Remove in R65. */
  founderTagline: string;
  /** @deprecated R63b — About Founder section deleted. No longer rendered. Remove in R65. */
  founderBio1: string;
  /** @deprecated R63b — About Founder section deleted. No longer rendered. Remove in R65. */
  founderBio2: string;
  /** @deprecated R63b — About Founder section deleted. No longer rendered. Remove in R65. */
  founderBadge1: string;
  /** @deprecated R63b — About Founder section deleted. No longer rendered. Remove in R65. */
  founderBadge2: string;
  /** @deprecated R63b — About Founder section deleted. No longer rendered. Remove in R65. */
  founderBadge3: string;

  // R63b — Book CTA (replaces the founder section in the app)
  // R63c — Free download variant; added Free badge + footer note
  // R64 C4 — PDF readiness note shown when using default local path
  bookCtaPdfPending?: string;
  bookCtaTagline: string;
  bookCtaTitle: string;
  bookCtaSubtitle: string;
  bookCtaButton: string;
  bookCtaFreeBadge: string;
  bookCtaFooterNote: string;
  // R71 (2026-05-28) — QR code label + hint shown beside the download button
  bookCtaQrLabel: string;
  bookCtaQrHint: string;
  bookCtaOrSeparator: string;
  // R72-C (2026-05-28 late night) — Copy-link fallback for users without camera
  bookCtaCopyLink: string;
  bookCtaCopiedConfirm: string;
  // R75 (2026-05-28) — 5-slide flow navigation labels
  beginJourneyCta?: string;
  slide1Footer?: string;
  quizContinueCta?: string;
  navBack?: string;
  navNext?: string;

  // Final CTA
  finalCtaTagline: string;
  finalCtaTitle: string;
  finalCtaSubtitle: string;
  finalCtaButton: string;
  finalCtaNoSignup: string;
  finalCtaOffline: string;

  // Footer
  footerDisclaimer: string;
  footerCopyright: string;

  // Language picker
  pickerTitle: string;
  pickerSubtitle: string;
  pickerContinue: string;
  pickerStepLabel: string;     // "Step 1 of 2" — 4-lang per Rule 12
  quickStartStepLabel: string; // "Step 2 of 2" — 4-lang per Rule 12

  // QuickStart (minimal profile setup for non-Hindi users)
  quickStartTitle: string;
  quickStartSubtitle: string;
  quickStartName: string; quickStartNamePh: string;
  quickStartAge: string;
  quickStartGender: string;
  quickStartGenderFemale: string;
  quickStartGenderMale: string;
  quickStartGenderOther: string;
  quickStartWeight: string;
  quickStartHeight: string;
  quickStartDiet: string;
  quickStartDietVeg: string;
  quickStartDietEgg: string;
  quickStartDietNonveg: string;
  quickStartContinue: string;
  quickStartPrivacy: string;
}

// ─── ENGLISH ─────────────────────────────────────────────────────────────────
const EN: LandingStrings = {
  brandName: 'Zoro NutriDiet',
  brandTagline: 'Heal From The Root',

  heroGreeting: 'Welcome',
  heroTitle: 'Heal From The Root',
  heroSubtitle: 'Personalised, research-grounded chronic disease coaching — built on 50 peer-reviewed studies, on your phone.',
  heroConditions: 'Diabetes · PCOS · Fatty Liver · BP',
  heroAttribution: 'Srinivas Patel Punyala · Evidence-Based Nutrition Scientist · AROGYA RATNA · Author, "Heal From The Root" · Founder, Zoro NutriDiet',
  ctaPrimary: 'Start Free · 90-second setup',
  ctaSecondary: '50 Free Research Lessons',
  trustPrivate: '100% private',
  trustOffline: 'Works offline',
  trustData: 'Your data stays here',
  founderAuthorOf: 'Author of "Heal From The Root"',

  statStudies: 'Peer-reviewed\nstudies',
  statLanguages: 'Languages\nsupported',
  statFeatures: 'App features\nbuilt in',
  statPrivate: 'Private &\noffline-first',

  conditionsTagline: 'Built for chronic conditions',
  conditionsTitle: 'Conditions we help you understand',
  conditionsDisclaimer: 'Lifestyle research support — never a replacement for your treating physician\'s prescribed care.',
  conditionDiabetes: 'Type 2 Diabetes', conditionDiabetesTag: 'Insulin sensitivity · HbA1c',
  conditionPcos: 'PCOS', conditionPcosTag: 'Hormonal · Fertility · Inositol',
  conditionFattyLiver: 'Fatty Liver (MASLD)', conditionFattyLiverTag: 'Carbs · Movement · Liver enzymes',
  conditionHypertension: 'Hypertension', conditionHypertensionTag: 'Sodium · Stress · Sleep',
  conditionPreDiabetes: 'Pre-diabetes', conditionPreDiabetesTag: 'Early reversal window',
  conditionInsulinResistance: 'Insulin Resistance', conditionInsulinResistanceTag: 'Metabolic syndrome',

  featuresTagline: 'Everything inside, ready to use',
  featuresTitle: 'What you\'ll find in Zoro NutriDiet',
  feature1Title: '50 Daily Lessons', feature1Desc: 'One peer-reviewed study per day, explained simply.',
  feature2Title: 'Diet Planner', feature2Desc: 'Personalised meal plans by condition + cuisine.',
  feature3Title: 'Meal Logger', feature3Desc: 'Track every meal — plate composition + portions + timing.',
  feature4Title: 'Symptom Tracker', feature4Desc: 'Daily check-in: mood, energy, cravings.',
  feature5Title: 'Health Monitor', feature5Desc: 'Weight · BP · BG · Sleep trends.',
  feature6Title: 'Workout Library', feature6Desc: 'Routines for your condition + fitness level.',
  feature7Title: 'Fasting Tracker', feature7Desc: '16:8 · 14:10 · Custom protocols.',
  feature8Title: 'Doctor Reports', feature8Desc: 'Auto-generated PDFs for clinic visits.',
  feature9Title: 'Smart Reminders', feature9Desc: 'Meds · Meals · Movement · Water.',
  feature10Title: 'Streaks & Challenges', feature10Desc: 'Stay motivated with daily wins.',
  feature11Title: 'Recipes', feature11Desc: 'Indian recipes by condition.',
  feature12Title: '90-Day Protocol', feature12Desc: 'Day-by-day reversal journey.',

  lessonsBadge: '50 Daily Lessons Inside',
  lessonsTitle: 'One peer-reviewed study, every day',
  lessonsSubtitle: 'Real research papers explained in 5-minute reads. Sugar industry funding, vitamin D in India, exercise and diabetes — all sourced, all simplified.',
  lessonsDayLabel: 'Day',
  lessonsSeeAll: 'See all 50 lessons',

  stepsTagline: '3 simple steps',
  stepsTitle: 'How Zoro NutriDiet works',
  step1Title: 'Tell us about you', step1Desc: '90-second setup — age, condition, food preferences, language.',
  step2Title: 'Get your protocol', step2Desc: 'Personalised diet, lessons, reminders, trackers — all set up for you.',
  step3Title: 'Track daily · improve weekly', step3Desc: 'Log meals, follow the 90-day reversal protocol, see your trends.',

  whyTagline: 'Built different',
  whyTitle: 'Not another generic nutrition app',
  why1Title: 'Root-cause, not symptom-tracking',
  why1Desc: 'Most apps count calories. We address insulin resistance, inflammation, sleep, stress — the upstream drivers of chronic disease.',
  why2Title: 'Indian context, not generic Western',
  why2Desc: 'Ghee, dals, millets, vegetarian and non-vegetarian. Soil-depletion-aware micronutrients. Indian condition prevalences.',
  why3Title: 'Sourced research, not influencer claims',
  why3Desc: 'Every lesson cites a peer-reviewed paper with PubMed link. Reaven, Holick, Hammoud, Davis — real science, not opinions.',
  why4Title: 'Doctor-credentialed, not anonymous',
  why4Desc: 'Built by Srinivas Patel Punyala — Evidence-Based Nutrition Scientist, AROGYA RATNA · Author of "Heal From The Root" · Founder of Zoro NutriDiet.',

  founderTagline: 'Meet your guide',
  founderBio1: 'Author of "Heal From The Root" — a book built on 50 peer-reviewed studies showing how chronic conditions like diabetes, fatty liver, PCOS, and hypertension can be understood, managed, and often reversed through root-cause lifestyle interventions.',
  founderBio2: 'Based in Davanagere, Karnataka. This app is the digital companion to the book — daily lessons, personalised protocols, and tracking tools — for every reader who wants to do the work.',
  founderBadge1: 'Author',
  founderBadge2: 'Clinical Nutritionist',
  founderBadge3: 'Lifestyle Medicine',

  bookCtaTagline: 'Read the full protocol',
  bookCtaTitle: 'Download the Heal From The Root book',
  bookCtaSubtitle: 'The complete clinical framework — methodology, case studies, evidence, and the full 90-day protocol — lives in the book. The app is your daily companion for executing it.',
  bookCtaButton: 'Download Free PDF',
  bookCtaFreeBadge: '100% Free',
  bookCtaPdfPending: 'Preview version — full book chapters coming soon.',
  bookCtaFooterNote: 'No payment · No sign-up · PDF saved to your device',
  bookCtaQrLabel: 'Scan to download',
  bookCtaQrHint: 'Point your phone camera at the QR code',
  bookCtaOrSeparator: 'or',
  bookCtaCopyLink: 'Copy link',
  bookCtaCopiedConfirm: 'Copied!',
  beginJourneyCta: 'Begin Your Journey',
  slide1Footer: '4 quick slides · No signup required',
  quizContinueCta: 'See what you\'ll get',
  navBack: 'Back',
  navNext: 'Next',

  finalCtaTagline: 'Ready to start?',
  finalCtaTitle: 'Your healing journey starts with one decision.',
  finalCtaSubtitle: 'Open the app. Tell us about you in 90 seconds. Get your protocol. No credit card. No phone number. No commitment.',
  finalCtaButton: 'Get Started — Free',
  finalCtaNoSignup: 'No signup required',
  finalCtaOffline: 'Works offline',

  footerDisclaimer: 'Companion app to "Heal From The Root" by Srinivas Patel Punyala. For educational and lifestyle support only. Not a substitute for professional medical advice, diagnosis, or treatment. Always discuss with your treating physician.',
  footerCopyright: '© {YEAR} Srinivas Patel Punyala · AROGYA RATNA · Davanagere',

  pickerStepLabel: 'Step 1 of 2',
  quickStartStepLabel: 'Step 2 of 2',
  pickerTitle: 'Choose your language',
  pickerSubtitle: 'Select the language you\'re most comfortable with. You can change this later in Settings.',
  pickerContinue: 'Continue',

  quickStartTitle: 'Tell us about you',
  quickStartSubtitle: '90-second setup. Your data stays on this device.',
  quickStartName: 'Your name', quickStartNamePh: 'e.g. Anitha',
  quickStartAge: 'Age',
  quickStartGender: 'Gender',
  quickStartGenderFemale: 'Female',
  quickStartGenderMale: 'Male',
  quickStartGenderOther: 'Other',
  quickStartWeight: 'Weight (kg)',
  quickStartHeight: 'Height (cm)',
  quickStartDiet: 'Eating preference',
  quickStartDietVeg: 'Vegetarian',
  quickStartDietEgg: 'Eggetarian',
  quickStartDietNonveg: 'Non-vegetarian',
  quickStartContinue: 'Get Started',
  quickStartPrivacy: '🔒 No signup · No phone · Stays on your device',
};

// ─── HINDI ───────────────────────────────────────────────────────────────────
const HI: LandingStrings = {
  brandName: 'Zoro NutriDiet',
  brandTagline: 'मूल से उपचार',

  heroGreeting: 'नमस्ते',
  heroTitle: 'मूल से उपचार',
  heroSubtitle: '50 peer-reviewed शोध पर आधारित — व्यक्तिगत, साक्ष्य-समर्थित दीर्घकालिक बीमारी coaching — आपके फ़ोन पर।',
  heroConditions: 'Diabetes · PCOS · Fatty Liver · BP',
  heroAttribution: 'श्रीनिवास पटेल पुण्याला · Evidence-Based Nutrition Scientist · AROGYA RATNA · Author, "Heal From The Root" · Founder, Zoro NutriDiet',
  ctaPrimary: 'मुफ़्त शुरू करें · 90 सेकंड में सेटअप',
  ctaSecondary: '50 मुफ़्त शोध पाठ',
  trustPrivate: '100% निजी',
  trustOffline: 'Offline भी चलता है',
  trustData: 'आपका data यहीं रहता है',
  founderAuthorOf: '"Heal From The Root" पुस्तक के लेखक',

  statStudies: 'Peer-reviewed\nशोध',
  statLanguages: 'समर्थित\nभाषाएँ',
  statFeatures: 'App features\nउपलब्ध',
  statPrivate: 'निजी और\noffline-first',

  conditionsTagline: 'दीर्घकालिक बीमारियों के लिए बना',
  // R102 — Sir's locked sentence-meaning across hi/kn/te (te ref: मीकु अर्थं चेसुकोवडंलो मेमु सहकरिस्ताम्)
  conditionsTitle: 'आपके समझने में हम सहायता करते हैं',
  conditionsDisclaimer: 'Lifestyle research support — आपके treating physician की prescribed care का विकल्प नहीं।',
  // R102 bilingual labels — Sir's directive 2026-06-02
  conditionDiabetes: 'Type 2 Diabetes (टाइप 2 मधुमेह)', conditionDiabetesTag: 'Insulin sensitivity · HbA1c',
  conditionPcos: 'PCOS (पीसीओएस)', conditionPcosTag: 'Hormonal · Fertility · Inositol',
  conditionFattyLiver: 'Fatty Liver / MASLD (कलेजे में चर्बी)', conditionFattyLiverTag: 'Carbs · Movement · Liver enzymes',
  conditionHypertension: 'High BP (उच्च रक्तचाप)', conditionHypertensionTag: 'Sodium · Stress · Sleep',
  conditionPreDiabetes: 'Pre-diabetes (पूर्व-मधुमेह)', conditionPreDiabetesTag: 'Early reversal window',
  conditionInsulinResistance: 'Insulin Resistance (इन्सुलिन प्रतिरोध)', conditionInsulinResistanceTag: 'Metabolic syndrome',

  featuresTagline: 'सब कुछ अंदर, उपयोग के लिए तैयार',
  featuresTitle: 'Zoro NutriDiet में आपको क्या मिलेगा',
  feature1Title: '50 दैनिक पाठ (50 Daily Lessons)', feature1Desc: 'हर दिन एक peer-reviewed शोध, सरल भाषा में।',
  feature2Title: 'Diet Planner (आहार योजनाकार)', feature2Desc: 'आपकी condition + भोजन शैली के अनुसार।',
  feature3Title: 'Meal Logger (भोजन रिकॉर्ड)', feature3Desc: 'हर भोजन track करें — plate composition + portions + समय।',
  feature4Title: 'Symptom Tracker (लक्षण रिकॉर्ड)', feature4Desc: 'दैनिक check-in: mood, energy, cravings।',
  feature5Title: 'Health Monitor (स्वास्थ्य निगरानी)', feature5Desc: 'Weight · BP · BG · नींद के trends।',
  feature6Title: 'Workout Library (व्यायाम संग्रह)', feature6Desc: 'आपकी condition + fitness के अनुसार routines।',
  feature7Title: 'Fasting Tracker (उपवास रिकॉर्ड)', feature7Desc: '16:8 · 14:10 · Custom protocols।',
  feature8Title: 'Doctor Reports (चिकित्सक रिपोर्ट)', feature8Desc: 'Clinic visit के लिए auto-generated PDFs।',
  feature9Title: 'Smart Reminders (स्मार्ट याद-दहानी)', feature9Desc: 'दवा · भोजन · व्यायाम · पानी।',
  feature10Title: 'Streaks & Challenges (निरंतरता और चुनौतियाँ)', feature10Desc: 'दैनिक उपलब्धियों से प्रेरित रहें।',
  feature11Title: 'Recipes (व्यंजन)', feature11Desc: 'Condition-specific Indian व्यंजन।',
  feature12Title: '90-Day Protocol (90-दिन की योजना)', feature12Desc: 'दिन-प्रतिदिन की reversal यात्रा।',

  lessonsBadge: '50 दैनिक पाठ अंदर',
  lessonsTitle: 'हर दिन एक peer-reviewed शोध',
  lessonsSubtitle: '5 मिनट में पढ़े जाने वाले शोध पत्र। Sugar industry funding, India में Vitamin D, व्यायाम और diabetes — सब sourced, सब सरल।',
  lessonsDayLabel: 'दिन',
  lessonsSeeAll: 'सभी 50 पाठ देखें',

  stepsTagline: '3 आसान चरण',
  stepsTitle: 'Zoro NutriDiet कैसे काम करता है',
  step1Title: 'अपने बारे में बताएँ', step1Desc: '90-second setup — उम्र, condition, भोजन preferences, भाषा।',
  step2Title: 'अपना protocol पाएँ', step2Desc: 'व्यक्तिगत diet, पाठ, reminders, trackers — सब आपके लिए set।',
  step3Title: 'दैनिक track · साप्ताहिक प्रगति', step3Desc: 'भोजन log करें, 90-day reversal protocol follow करें, trends देखें।',

  whyTagline: 'अलग ढंग से बना',
  whyTitle: 'एक और सामान्य nutrition app नहीं',
  why1Title: 'मूल-कारण, सिर्फ़ लक्षण नहीं',
  why1Desc: 'अधिकांश apps calories गिनते हैं। हम insulin resistance, सूजन, नींद, तनाव को संबोधित करते हैं — दीर्घकालिक बीमारी के असली कारण।',
  why2Title: 'भारतीय संदर्भ, सामान्य पश्चिमी नहीं',
  why2Desc: 'घी, दाल, बाजरा, शाकाहारी और मांसाहारी। मिट्टी-क्षरण-aware micronutrients। भारतीय condition prevalence।',
  why3Title: 'Sourced शोध, influencer दावे नहीं',
  why3Desc: 'हर पाठ एक peer-reviewed paper को PubMed link के साथ cite करता है। Reaven, Holick, Hammoud, Davis — असली विज्ञान, राय नहीं।',
  why4Title: 'Doctor-प्रमाणित, गुमनाम नहीं',
  why4Desc: 'श्रीनिवास पटेल पुण्याला द्वारा निर्मित — Evidence-Based Nutrition Scientist, AROGYA RATNA · Author of "Heal From The Root" · Founder of Zoro NutriDiet।',

  founderTagline: 'अपने guide से मिलें',
  founderBio1: '"Heal From The Root" के लेखक — 50 peer-reviewed शोध पर आधारित पुस्तक जो दिखाती है कि diabetes, fatty liver, PCOS, और hypertension जैसी दीर्घकालिक स्थितियों को मूल-कारण lifestyle हस्तक्षेपों के माध्यम से समझा, प्रबंधित और अक्सर उलटा जा सकता है।',
  founderBio2: 'दावणगेरे, कर्नाटक में स्थित। यह app पुस्तक का डिजिटल साथी है — दैनिक पाठ, व्यक्तिगत protocols, और tracking tools — हर पाठक के लिए जो काम करना चाहता है।',
  founderBadge1: 'लेखक',
  founderBadge2: 'Clinical Nutritionist',
  founderBadge3: 'Lifestyle Medicine',

  bookCtaTagline: 'पूरा प्रोटोकॉल पढ़ें',
  bookCtaTitle: '"Heal From The Root" पुस्तक मुफ्त डाउनलोड करें',
  bookCtaSubtitle: 'पूरा clinical framework — methodology, case studies, साक्ष्य, और पूरा 90-दिन protocol — पुस्तक में है। यह app इसे लागू करने का आपका दैनिक साथी है।',
  bookCtaButton: 'मुफ्त PDF डाउनलोड करें',
  bookCtaFreeBadge: '100% मुफ्त',
  bookCtaPdfPending: 'Preview संस्करण — पूरी book के chapters जल्द आ रहे हैं।',
  bookCtaFooterNote: 'कोई payment नहीं · कोई sign-up नहीं · PDF आपके device में save होगा',
  bookCtaQrLabel: 'Scan करके download करें',
  bookCtaQrHint: 'अपने phone का camera QR code पर रखें',
  bookCtaOrSeparator: 'या',
  bookCtaCopyLink: 'Link copy करें',
  bookCtaCopiedConfirm: 'Copy हो गया!',
  beginJourneyCta: 'अपनी journey शुरू करें',
  slide1Footer: '4 quick slides · कोई signup नहीं',
  quizContinueCta: 'देखें क्या मिलेगा',
  navBack: 'पिछला',
  navNext: 'आगे',

  finalCtaTagline: 'शुरू करने के लिए तैयार?',
  finalCtaTitle: 'आपकी healing यात्रा एक निर्णय से शुरू होती है।',
  finalCtaSubtitle: 'App खोलें। 90 seconds में अपने बारे में बताएँ। अपना protocol पाएँ। कोई credit card नहीं। कोई phone number नहीं। कोई commitment नहीं।',
  finalCtaButton: 'मुफ़्त शुरू करें',
  finalCtaNoSignup: 'Signup ज़रूरी नहीं',
  finalCtaOffline: 'Offline चलता है',

  footerDisclaimer: 'Srinivas Patel Punyala द्वारा लिखित "Heal From The Root" के साथी app। केवल शैक्षिक और lifestyle support के लिए। पेशेवर चिकित्सकीय सलाह, निदान या उपचार का विकल्प नहीं। हमेशा अपने treating physician से चर्चा करें।',
  footerCopyright: '© {YEAR} श्रीनिवास पटेल पुण्याला · AROGYA RATNA · दावणगेरे',

  pickerStepLabel: 'चरण 1 / 2',
  quickStartStepLabel: 'चरण 2 / 2',
  pickerTitle: 'अपनी भाषा चुनें',
  pickerSubtitle: 'जिस भाषा में आप सबसे सहज हैं उसे चुनें। आप इसे बाद में Settings में बदल सकते हैं।',
  pickerContinue: 'जारी रखें',

  quickStartTitle: 'अपने बारे में बताएँ',
  quickStartSubtitle: '90-second setup। आपका data इसी device पर रहेगा।',
  quickStartName: 'आपका नाम', quickStartNamePh: 'जैसे, अनीता',
  quickStartAge: 'उम्र',
  quickStartGender: 'लिंग',
  quickStartGenderFemale: 'महिला',
  quickStartGenderMale: 'पुरुष',
  quickStartGenderOther: 'अन्य',
  quickStartWeight: 'वज़न (kg)',
  quickStartHeight: 'क़द (cm)',
  quickStartDiet: 'भोजन की पसंद',
  quickStartDietVeg: 'शाकाहारी',
  quickStartDietEgg: 'अंडाशाकाहारी',
  quickStartDietNonveg: 'मांसाहारी',
  quickStartContinue: 'शुरू करें',
  quickStartPrivacy: '🔒 कोई signup नहीं · कोई phone नहीं · आपके device पर रहता है',
};

// ─── KANNADA ─────────────────────────────────────────────────────────────────
const KN: LandingStrings = {
  brandName: 'Zoro NutriDiet',
  brandTagline: 'ಮೂಲದಿಂದ ಗುಣಪಡಿಸಿ',

  heroGreeting: 'ನಮಸ್ಕಾರ',
  heroTitle: 'ಮೂಲದಿಂದ ಗುಣಪಡಿಸಿ',
  heroSubtitle: '50 peer-reviewed ಅಧ್ಯಯನಗಳ ಆಧಾರಿತ — ವೈಯಕ್ತಿಕಗೊಳಿಸಿದ, ಸಂಶೋಧನೆ-ಆಧಾರಿತ ದೀರ್ಘಕಾಲಿಕ ರೋಗ coaching — ನಿಮ್ಮ ಫೋನ್‌ನಲ್ಲಿ.',
  heroConditions: 'Diabetes · PCOS · Fatty Liver · BP',
  heroAttribution: 'ಶ್ರೀನಿವಾಸ್ ಪಟೇಲ್ ಪುಣ್ಯಾಲ · Evidence-Based Nutrition Scientist · AROGYA RATNA · Author, "Heal From The Root" · Founder, Zoro NutriDiet',
  ctaPrimary: 'ಉಚಿತವಾಗಿ ಪ್ರಾರಂಭಿಸಿ · 90-ಸೆಕೆಂಡ್ setup',
  ctaSecondary: '50 ಉಚಿತ ಸಂಶೋಧನಾ ಪಾಠಗಳು',
  trustPrivate: '100% ಖಾಸಗಿ',
  trustOffline: 'Offline ಸಹ ಕೆಲಸ ಮಾಡುತ್ತದೆ',
  trustData: 'ನಿಮ್ಮ data ಇಲ್ಲಿಯೇ ಉಳಿಯುತ್ತದೆ',
  founderAuthorOf: '"Heal From The Root" ಪುಸ್ತಕದ ಲೇಖಕರು',

  statStudies: 'Peer-reviewed\nಅಧ್ಯಯನಗಳು',
  statLanguages: 'ಬೆಂಬಲಿತ\nಭಾಷೆಗಳು',
  statFeatures: 'App features\nಲಭ್ಯ',
  statPrivate: 'ಖಾಸಗಿ ಮತ್ತು\noffline-first',

  conditionsTagline: 'ದೀರ್ಘಕಾಲಿಕ ಪರಿಸ್ಥಿತಿಗಳಿಗಾಗಿ ನಿರ್ಮಿಸಲಾಗಿದೆ',
  // R102 — Sir's locked sentence-meaning across hi/kn/te (te ref: మీకు అర్థం చేసుకోవడంలో మేము సహకరిస్తాము)
  conditionsTitle: 'ನೀವು ಅರ್ಥಮಾಡಿಕೊಳ್ಳುವಲ್ಲಿ ನಾವು ಸಹಕರಿಸುತ್ತೇವೆ',
  conditionsDisclaimer: 'Lifestyle research support — ನಿಮ್ಮ treating physician prescribed care ಗೆ ಎಂದಿಗೂ ಪರ್ಯಾಯ ಅಲ್ಲ.',
  // R102 bilingual labels — Sir's directive 2026-06-02
  conditionDiabetes: 'Type 2 Diabetes (ಟೈಪ್ 2 ಮಧುಮೇಹ)', conditionDiabetesTag: 'Insulin sensitivity · HbA1c',
  conditionPcos: 'PCOS (ಪಿಸಿಒಎಸ್)', conditionPcosTag: 'Hormonal · Fertility · Inositol',
  conditionFattyLiver: 'Fatty Liver / MASLD (ಯಕೃತ್ತಿನಲ್ಲಿ ಕೊಬ್ಬು)', conditionFattyLiverTag: 'Carbs · Movement · Liver enzymes',
  conditionHypertension: 'High BP (ಅಧಿಕ ರಕ್ತದೊತ್ತಡ)', conditionHypertensionTag: 'Sodium · Stress · Sleep',
  conditionPreDiabetes: 'Pre-diabetes (ಪೂರ್ವ-ಮಧುಮೇಹ)', conditionPreDiabetesTag: 'Early reversal window',
  conditionInsulinResistance: 'Insulin Resistance (ಇನ್ಸುಲಿನ್ ಪ್ರತಿರೋಧ)', conditionInsulinResistanceTag: 'Metabolic syndrome',

  featuresTagline: 'ಎಲ್ಲವೂ ಒಳಗೆ, ಬಳಸಲು ಸಿದ್ಧ',
  featuresTitle: 'Zoro NutriDiet ನಲ್ಲಿ ನೀವು ಏನು ಕಾಣುತ್ತೀರಿ',
  feature1Title: '50 ದೈನಂದಿನ ಪಾಠಗಳು (50 Daily Lessons)', feature1Desc: 'ಪ್ರತಿ ದಿನ ಒಂದು peer-reviewed ಅಧ್ಯಯನ, ಸರಳವಾಗಿ.',
  feature2Title: 'Diet Planner (ಆಹಾರ ಯೋಜಕ)', feature2Desc: 'ನಿಮ್ಮ condition + ಆಹಾರ ಶೈಲಿಯ ಪ್ರಕಾರ.',
  feature3Title: 'Meal Logger (ಊಟದ ದಾಖಲೆ)', feature3Desc: 'ಪ್ರತಿ ಊಟ track ಮಾಡಿ — plate composition + portions + ಸಮಯ.',
  feature4Title: 'Symptom Tracker (ಲಕ್ಷಣ ದಾಖಲೆ)', feature4Desc: 'ದೈನಂದಿನ check-in: mood, energy, cravings.',
  feature5Title: 'Health Monitor (ಆರೋಗ್ಯ ಪರಿವೀಕ್ಷಣೆ)', feature5Desc: 'Weight · BP · BG · ನಿದ್ರೆಯ trends.',
  feature6Title: 'Workout Library (ವ್ಯಾಯಾಮ ಗ್ರಂಥಾಲಯ)', feature6Desc: 'ನಿಮ್ಮ condition + fitness ಗೆ ಸೂಕ್ತ routines.',
  feature7Title: 'Fasting Tracker (ಉಪವಾಸ ದಾಖಲೆ)', feature7Desc: '16:8 · 14:10 · Custom protocols.',
  feature8Title: 'Doctor Reports (ವೈದ್ಯ ವರದಿಗಳು)', feature8Desc: 'Clinic visit ಗಾಗಿ auto-generated PDFs.',
  feature9Title: 'Smart Reminders (ಸ್ಮಾರ್ಟ್ ಜ್ಞಾಪನೆಗಳು)', feature9Desc: 'ಔಷಧಿ · ಊಟ · ವ್ಯಾಯಾಮ · ನೀರು.',
  feature10Title: 'Streaks & Challenges (ನಿರಂತರತೆ ಮತ್ತು ಸವಾಲುಗಳು)', feature10Desc: 'ದೈನಂದಿನ ಸಾಧನೆಗಳಿಂದ ಪ್ರೇರೇಪಿತರಾಗಿರಿ.',
  feature11Title: 'Recipes (ಪಾಕವಿಧಾನಗಳು)', feature11Desc: 'Condition-specific ಭಾರತೀಯ ಪಾಕವಿಧಾನಗಳು.',
  feature12Title: '90-Day Protocol (90-ದಿನಗಳ ಯೋಜನೆ)', feature12Desc: 'ದಿನದಿಂದ ದಿನಕ್ಕೆ reversal ಪ್ರಯಾಣ.',

  lessonsBadge: '50 ದೈನಂದಿನ ಪಾಠಗಳು ಒಳಗೆ',
  lessonsTitle: 'ಪ್ರತಿ ದಿನ ಒಂದು peer-reviewed ಅಧ್ಯಯನ',
  lessonsSubtitle: '5 ನಿಮಿಷಗಳಲ್ಲಿ ಓದಬಲ್ಲ ಸಂಶೋಧನಾ ಪತ್ರಗಳು. Sugar industry funding, ಭಾರತದಲ್ಲಿ Vitamin D, ವ್ಯಾಯಾಮ ಮತ್ತು diabetes — ಎಲ್ಲವೂ sourced, ಎಲ್ಲವೂ ಸರಳ.',
  lessonsDayLabel: 'ದಿನ',
  lessonsSeeAll: 'ಎಲ್ಲಾ 50 ಪಾಠಗಳನ್ನು ನೋಡಿ',

  stepsTagline: '3 ಸುಲಭ ಹಂತಗಳು',
  stepsTitle: 'Zoro NutriDiet ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ',
  step1Title: 'ನಿಮ್ಮ ಬಗ್ಗೆ ಹೇಳಿ', step1Desc: '90-second setup — ವಯಸ್ಸು, condition, ಆಹಾರ preferences, ಭಾಷೆ.',
  step2Title: 'ನಿಮ್ಮ protocol ಪಡೆಯಿರಿ', step2Desc: 'ವೈಯಕ್ತಿಕ diet, ಪಾಠಗಳು, reminders, trackers — ಎಲ್ಲಾ ನಿಮಗಾಗಿ set.',
  step3Title: 'ದೈನಂದಿನ track · ಸಾಪ್ತಾಹಿಕ ಪ್ರಗತಿ', step3Desc: 'ಊಟ log ಮಾಡಿ, 90-day reversal protocol ಅನುಸರಿಸಿ, trends ನೋಡಿ.',

  whyTagline: 'ವಿಭಿನ್ನವಾಗಿ ನಿರ್ಮಿಸಲಾಗಿದೆ',
  whyTitle: 'ಮತ್ತೊಂದು ಸಾಮಾನ್ಯ nutrition app ಅಲ್ಲ',
  why1Title: 'ಮೂಲ-ಕಾರಣ, ಲಕ್ಷಣ-tracking ಅಲ್ಲ',
  why1Desc: 'ಹೆಚ್ಚಿನ apps calories ಎಣಿಸುತ್ತವೆ. ನಾವು insulin resistance, ಉರಿಯೂತ, ನಿದ್ರೆ, ಒತ್ತಡ — ದೀರ್ಘಕಾಲಿಕ ರೋಗಗಳ ಮೂಲ ಕಾರಣಗಳನ್ನು ಸಂಬೋಧಿಸುತ್ತೇವೆ.',
  why2Title: 'ಭಾರತೀಯ ಸಂದರ್ಭ, ಸಾಮಾನ್ಯ ಪಾಶ್ಚಿಮಾತ್ಯ ಅಲ್ಲ',
  why2Desc: 'ತುಪ್ಪ, ಬೇಳೆ, ರಾಗಿ, ಸಸ್ಯಾಹಾರಿ ಮತ್ತು ಮಾಂಸಾಹಾರಿ. ಮಣ್ಣಿನ-ಸವಕಳಿ-aware micronutrients. ಭಾರತೀಯ condition prevalence.',
  why3Title: 'Sourced ಸಂಶೋಧನೆ, influencer ಹಕ್ಕುಗಳಲ್ಲ',
  why3Desc: 'ಪ್ರತಿ ಪಾಠವು ಒಂದು peer-reviewed paper ಅನ್ನು PubMed link ನೊಂದಿಗೆ cite ಮಾಡುತ್ತದೆ. Reaven, Holick, Hammoud, Davis — ನಿಜವಾದ ವಿಜ್ಞಾನ, ಅಭಿಪ್ರಾಯಗಳಲ್ಲ.',
  why4Title: 'Doctor-ಪ್ರಮಾಣಿತ, ಅನಾಮಧೇಯ ಅಲ್ಲ',
  why4Desc: 'ಶ್ರೀನಿವಾಸ್ ಪಟೇಲ್ ಪುಣ್ಯಾಲ ಅವರಿಂದ ನಿರ್ಮಿಸಲಾಗಿದೆ — Evidence-Based Nutrition Scientist, AROGYA RATNA · Author of "Heal From The Root" · Founder of Zoro NutriDiet.',

  founderTagline: 'ನಿಮ್ಮ guide ರನ್ನು ಭೇಟಿ ಮಾಡಿ',
  founderBio1: '"Heal From The Root" ರ ಲೇಖಕರು — 50 peer-reviewed ಅಧ್ಯಯನಗಳ ಆಧಾರಿತ ಪುಸ್ತಕ ತೋರಿಸುತ್ತದೆ ಹೇಗೆ diabetes, fatty liver, PCOS, ಮತ್ತು hypertension ನಂತಹ ದೀರ್ಘಕಾಲಿಕ ಸ್ಥಿತಿಗಳನ್ನು ಮೂಲ-ಕಾರಣ lifestyle ಮಧ್ಯಸ್ಥಿಕೆಗಳ ಮೂಲಕ ಅರ್ಥಮಾಡಿಕೊಳ್ಳಬಹುದು, ನಿರ್ವಹಿಸಬಹುದು ಮತ್ತು ಆಗಾಗ್ಗೆ ಹಿಮ್ಮುಖಗೊಳಿಸಬಹುದು.',
  founderBio2: 'ದಾವಣಗೆರೆ, ಕರ್ನಾಟಕದಲ್ಲಿ ನೆಲೆಸಿದ್ದಾರೆ. ಈ app ಪುಸ್ತಕದ ಡಿಜಿಟಲ್ ಸಂಗಾತಿ — ದೈನಂದಿನ ಪಾಠಗಳು, ವೈಯಕ್ತಿಕ protocols, ಮತ್ತು tracking tools — ಕೆಲಸ ಮಾಡಲು ಬಯಸುವ ಪ್ರತಿ ಓದುಗನಿಗಾಗಿ.',
  founderBadge1: 'ಲೇಖಕ',
  founderBadge2: 'Clinical Nutritionist',
  founderBadge3: 'Lifestyle Medicine',

  bookCtaTagline: 'ಸಂಪೂರ್ಣ ಪ್ರೋಟೋಕಾಲ್ ಓದಿ',
  bookCtaTitle: '"Heal From The Root" ಪುಸ್ತಕವನ್ನು ಉಚಿತವಾಗಿ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ',
  bookCtaSubtitle: 'ಸಂಪೂರ್ಣ clinical framework — methodology, case studies, ಪುರಾವೆ, ಮತ್ತು ಪೂರ್ಣ 90-ದಿನದ protocol — ಪುಸ್ತಕದಲ್ಲಿದೆ. ಈ app ಅದನ್ನು ಜಾರಿಗೊಳಿಸಲು ನಿಮ್ಮ ದೈನಂದಿನ ಸಂಗಾತಿ.',
  bookCtaButton: 'ಉಚಿತ PDF ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ',
  bookCtaFreeBadge: '100% ಉಚಿತ',
  bookCtaPdfPending: 'Preview ಆವೃತ್ತಿ — ಸಂಪೂರ್ಣ ಪುಸ್ತಕದ ಅಧ್ಯಾಯಗಳು ಶೀಘ್ರದಲ್ಲಿ ಬರಲಿವೆ.',
  bookCtaFooterNote: 'payment ಇಲ್ಲ · sign-up ಇಲ್ಲ · PDF ನಿಮ್ಮ device ಗೆ save ಆಗುತ್ತದೆ',
  bookCtaQrLabel: 'Scan ಮಾಡಿ download ಮಾಡಿ',
  bookCtaQrHint: 'ನಿಮ್ಮ phone ನ camera ಅನ್ನು QR code ಮೇಲೆ ಇಡಿ',
  bookCtaOrSeparator: 'ಅಥವಾ',
  bookCtaCopyLink: 'Link copy ಮಾಡಿ',
  bookCtaCopiedConfirm: 'Copy ಆಗಿದೆ!',
  beginJourneyCta: 'ನಿಮ್ಮ journey ಪ್ರಾರಂಭಿಸಿ',
  slide1Footer: '4 ತ್ವರಿತ slides · signup ಇಲ್ಲ',
  quizContinueCta: 'ಮುಂದೆ ಏನು ಸಿಗುತ್ತದೆ ನೋಡಿ',
  navBack: 'ಹಿಂದೆ',
  navNext: 'ಮುಂದೆ',

  finalCtaTagline: 'ಪ್ರಾರಂಭಿಸಲು ಸಿದ್ಧವಾಗಿದ್ದೀರಾ?',
  finalCtaTitle: 'ನಿಮ್ಮ healing ಪ್ರಯಾಣ ಒಂದು ನಿರ್ಧಾರದಿಂದ ಪ್ರಾರಂಭವಾಗುತ್ತದೆ.',
  finalCtaSubtitle: 'App ತೆರೆಯಿರಿ. 90 ಸೆಕೆಂಡುಗಳಲ್ಲಿ ನಿಮ್ಮ ಬಗ್ಗೆ ಹೇಳಿ. ನಿಮ್ಮ protocol ಪಡೆಯಿರಿ. ಯಾವುದೇ credit card ಇಲ್ಲ. ಯಾವುದೇ phone number ಇಲ್ಲ. ಯಾವುದೇ commitment ಇಲ್ಲ.',
  finalCtaButton: 'ಉಚಿತವಾಗಿ ಪ್ರಾರಂಭಿಸಿ',
  finalCtaNoSignup: 'Signup ಅಗತ್ಯವಿಲ್ಲ',
  finalCtaOffline: 'Offline ಕೆಲಸ ಮಾಡುತ್ತದೆ',

  footerDisclaimer: 'Srinivas Patel Punyala ಅವರು ಬರೆದ "Heal From The Root" ಗೆ ಸಂಗಾತಿ app. ಕೇವಲ ಶೈಕ್ಷಣಿಕ ಮತ್ತು lifestyle support ಗಾಗಿ. ವೃತ್ತಿಪರ ವೈದ್ಯಕೀಯ ಸಲಹೆ, ರೋಗನಿರ್ಣಯ ಅಥವಾ ಚಿಕಿತ್ಸೆಗೆ ಬದಲಿಯಲ್ಲ. ಯಾವಾಗಲೂ ನಿಮ್ಮ treating physician ರೊಂದಿಗೆ ಚರ್ಚಿಸಿ.',
  footerCopyright: '© {YEAR} ಶ್ರೀನಿವಾಸ್ ಪಟೇಲ್ ಪುಣ್ಯಾಲ · AROGYA RATNA · ದಾವಣಗೆರೆ',

  pickerStepLabel: 'ಹಂತ 1 / 2',
  quickStartStepLabel: 'ಹಂತ 2 / 2',
  pickerTitle: 'ನಿಮ್ಮ ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ',
  pickerSubtitle: 'ನೀವು ಹೆಚ್ಚು ಸುಲಭವಾಗಿರುವ ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ. ನೀವು ಇದನ್ನು ನಂತರ Settings ನಲ್ಲಿ ಬದಲಾಯಿಸಬಹುದು.',
  pickerContinue: 'ಮುಂದುವರಿಸಿ',

  quickStartTitle: 'ನಿಮ್ಮ ಬಗ್ಗೆ ಹೇಳಿ',
  quickStartSubtitle: '90-ಸೆಕೆಂಡ್ setup. ನಿಮ್ಮ data ಈ device ನಲ್ಲಿಯೇ ಉಳಿಯುತ್ತದೆ.',
  quickStartName: 'ನಿಮ್ಮ ಹೆಸರು', quickStartNamePh: 'ಉದಾ., ಅನಿತಾ',
  quickStartAge: 'ವಯಸ್ಸು',
  quickStartGender: 'ಲಿಂಗ',
  quickStartGenderFemale: 'ಮಹಿಳೆ',
  quickStartGenderMale: 'ಪುರುಷ',
  quickStartGenderOther: 'ಇತರೆ',
  quickStartWeight: 'ತೂಕ (kg)',
  quickStartHeight: 'ಎತ್ತರ (cm)',
  quickStartDiet: 'ಆಹಾರ ಆದ್ಯತೆ',
  quickStartDietVeg: 'ಸಸ್ಯಾಹಾರಿ',
  quickStartDietEgg: 'ಎಗ್ಗೆಟೇರಿಯನ್',
  quickStartDietNonveg: 'ಮಾಂಸಾಹಾರಿ',
  quickStartContinue: 'ಪ್ರಾರಂಭಿಸಿ',
  quickStartPrivacy: '🔒 Signup ಇಲ್ಲ · Phone ಇಲ್ಲ · ನಿಮ್ಮ device ನಲ್ಲಿಯೇ ಉಳಿಯುತ್ತದೆ',
};

// ─── TELUGU ──────────────────────────────────────────────────────────────────
const TE: LandingStrings = {
  brandName: 'Zoro NutriDiet',
  brandTagline: 'మూలం నుండి నయం',

  heroGreeting: 'నమస్తే',
  heroTitle: 'మూలం నుండి నయం',
  heroSubtitle: '50 peer-reviewed అధ్యయనాల ఆధారంగా — వ్యక్తిగతీకరించిన, పరిశోధన-ఆధారిత దీర్ఘకాలిక వ్యాధి coaching — మీ ఫోన్‌లో.',
  heroConditions: 'Diabetes · PCOS · Fatty Liver · BP',
  heroAttribution: 'శ్రీనివాస్ పటేల్ పుణ్యాల · Evidence-Based Nutrition Scientist · AROGYA RATNA · Author, "Heal From The Root" · Founder, Zoro NutriDiet',
  ctaPrimary: 'ఉచితంగా ప్రారంభించండి · 90-సెకన్ల setup',
  ctaSecondary: '50 ఉచిత పరిశోధనా పాఠాలు',
  trustPrivate: '100% గోప్యం',
  trustOffline: 'Offline కూడా పని చేస్తుంది',
  trustData: 'మీ data ఇక్కడే ఉంటుంది',
  founderAuthorOf: '"Heal From The Root" పుస్తక రచయిత',

  statStudies: 'Peer-reviewed\nఅధ్యయనాలు',
  statLanguages: 'మద్దతు\nభాషలు',
  statFeatures: 'App features\nలభ్యం',
  statPrivate: 'గోప్యం మరియు\noffline-first',

  conditionsTagline: 'దీర్ఘకాలిక పరిస్థితుల కోసం నిర్మించబడింది',
  // R102 — Sir's exact dictated title (2026-06-02): statement form, not noun phrase.
  // Same SENTENCE-MEANING locked across hi / kn / te. English untouched per Sir.
  conditionsTitle: 'మీరు అర్థం చేసుకోవడంలో మేము సహకరిస్తాము',
  conditionsDisclaimer: 'Lifestyle research support — మీ treating physician prescribed care కి ఎన్నడూ ప్రత్యామ్నాయం కాదు.',
  // R102 bilingual labels — Sir's directive 2026-06-02: keep English (for those who read English)
  // + add native translation in brackets (for those who don't). Pattern: 'English (native)'.
  conditionDiabetes: 'Type 2 Diabetes (టైప్ 2 మధుమేహం)', conditionDiabetesTag: 'Insulin sensitivity · HbA1c',
  conditionPcos: 'PCOS (పీసీఓఎస్)', conditionPcosTag: 'Hormonal · Fertility · Inositol',
  conditionFattyLiver: 'Fatty Liver / MASLD (కాలేయంలో కొవ్వు)', conditionFattyLiverTag: 'Carbs · Movement · Liver enzymes',
  conditionHypertension: 'High BP (అధిక రక్తపోటు)', conditionHypertensionTag: 'Sodium · Stress · Sleep',
  conditionPreDiabetes: 'Pre-diabetes (మధుమేహ ముందస్థు దశ)', conditionPreDiabetesTag: 'Early reversal window',
  conditionInsulinResistance: 'Insulin Resistance (ఇన్సులిన్ నిరోధం)', conditionInsulinResistanceTag: 'Metabolic syndrome',

  featuresTagline: 'అన్నీ లోపల, ఉపయోగానికి సిద్ధం',
  featuresTitle: 'Zoro NutriDiet లో మీకు ఏమి దొరుకుతుంది',
  feature1Title: '50 రోజువారీ పాఠాలు (50 Daily Lessons)', feature1Desc: 'ప్రతి రోజు ఒక peer-reviewed అధ్యయనం, సరళంగా.',
  feature2Title: 'Diet Planner (ఆహార ప్రణాళిక)', feature2Desc: 'మీ condition + ఆహార శైలి ప్రకారం.',
  feature3Title: 'Meal Logger (భోజన నమోదు)', feature3Desc: 'ప్రతి భోజనం track చేయండి — plate composition + portions + సమయం.',
  feature4Title: 'Symptom Tracker (లక్షణ నమోదు)', feature4Desc: 'రోజువారీ check-in: mood, energy, cravings.',
  feature5Title: 'Health Monitor (ఆరోగ్య పర్యవేక్షణ)', feature5Desc: 'Weight · BP · BG · నిద్ర trends.',
  feature6Title: 'Workout Library (వ్యాయామ గ్రంథాలయం)', feature6Desc: 'మీ condition + fitness కు తగిన routines.',
  feature7Title: 'Fasting Tracker (ఉపవాస నమోదు)', feature7Desc: '16:8 · 14:10 · Custom protocols.',
  feature8Title: 'Doctor Reports (వైద్య నివేదికలు)', feature8Desc: 'Clinic visit కోసం auto-generated PDFs.',
  feature9Title: 'Smart Reminders (స్మార్ట్ గుర్తులు)', feature9Desc: 'మందులు · భోజనం · వ్యాయామం · నీరు.',
  feature10Title: 'Streaks & Challenges (విజయాలు మరియు సవాళ్లు)', feature10Desc: 'రోజువారీ విజయాలతో ప్రేరణ పొందండి.',
  feature11Title: 'Recipes (వంటకాలు)', feature11Desc: 'Condition-specific భారతీయ వంటకాలు.',
  feature12Title: '90-Day Protocol (90-రోజుల ప్రణాళిక)', feature12Desc: 'రోజు రోజుకీ reversal ప్రయాణం.',

  lessonsBadge: '50 రోజువారీ పాఠాలు లోపల',
  lessonsTitle: 'ప్రతి రోజు ఒక peer-reviewed అధ్యయనం',
  lessonsSubtitle: '5 నిమిషాలలో చదవగల పరిశోధనా పత్రాలు. Sugar industry funding, భారతదేశంలో Vitamin D, వ్యాయామం మరియు diabetes — అన్నీ sourced, అన్నీ సరళం.',
  lessonsDayLabel: 'రోజు',
  lessonsSeeAll: 'అన్ని 50 పాఠాలను చూడండి',

  stepsTagline: '3 సులభమైన దశలు',
  stepsTitle: 'Zoro NutriDiet ఎలా పనిచేస్తుంది',
  step1Title: 'మీ గురించి చెప్పండి', step1Desc: '90-second setup — వయసు, condition, ఆహార preferences, భాష.',
  step2Title: 'మీ protocol పొందండి', step2Desc: 'వ్యక్తిగతీకరించిన diet, పాఠాలు, reminders, trackers — అన్నీ మీ కోసం set.',
  step3Title: 'రోజువారీ track · వారాంతపు ప్రగతి', step3Desc: 'భోజనం log చేయండి, 90-day reversal protocol అనుసరించండి, trends చూడండి.',

  whyTagline: 'భిన్నంగా నిర్మించబడింది',
  whyTitle: 'మరొక సాధారణ nutrition app కాదు',
  why1Title: 'మూల-కారణం, లక్షణ-tracking కాదు',
  why1Desc: 'చాలా apps calories లెక్కిస్తాయి. మేము insulin resistance, వాపు, నిద్ర, ఒత్తిడిని సంబోధిస్తాము — దీర్ఘకాలిక వ్యాధుల అసలు కారణాలు.',
  why2Title: 'భారతీయ సందర్భం, సాధారణ పాశ్చాత్యం కాదు',
  why2Desc: 'నెయ్యి, పప్పులు, చిరుధాన్యాలు, శాకాహారం మరియు మాంసాహారం. మట్టి-క్షయ-aware micronutrients. భారతీయ condition prevalence.',
  why3Title: 'Sourced పరిశోధన, influencer వాదనలు కాదు',
  why3Desc: 'ప్రతి పాఠం ఒక peer-reviewed paper ను PubMed link తో cite చేస్తుంది. Reaven, Holick, Hammoud, Davis — నిజమైన science, అభిప్రాయాలు కాదు.',
  why4Title: 'Doctor-ధృవీకరించబడింది, అనామకం కాదు',
  why4Desc: 'శ్రీనివాస్ పటేల్ పుణ్యాల చేత నిర్మించబడింది — Evidence-Based Nutrition Scientist, AROGYA RATNA · Author of "Heal From The Root" · Founder of Zoro NutriDiet.',

  founderTagline: 'మీ guide ను కలుసుకోండి',
  founderBio1: '"Heal From The Root" రచయిత — 50 peer-reviewed అధ్యయనాల ఆధారంగా రాసిన పుస్తకం చూపిస్తుంది ఎలా diabetes, fatty liver, PCOS, మరియు hypertension వంటి దీర్ఘకాలిక పరిస్థితులను మూల-కారణ lifestyle interventions ద్వారా అర్థం చేసుకోవచ్చు, నిర్వహించవచ్చు మరియు తరచుగా తిరిగి మార్చవచ్చు.',
  founderBio2: 'దావణగెరె, కర్ణాటకలో స్థావరం. ఈ app పుస్తకానికి డిజిటల్ తోడు — రోజువారీ పాఠాలు, వ్యక్తిగత protocols, మరియు tracking tools — పని చేయాలనుకునే ప్రతి పాఠకుని కోసం.',
  founderBadge1: 'రచయిత',
  founderBadge2: 'Clinical Nutritionist',
  founderBadge3: 'Lifestyle Medicine',

  bookCtaTagline: 'పూర్తి protocol చదవండి',
  bookCtaTitle: '"Heal From The Root" పుస్తకాన్ని ఉచితంగా డౌన్‌లోడ్ చేయండి',
  bookCtaSubtitle: 'పూర్తి clinical framework — methodology, case studies, ఆధారాలు, మరియు పూర్తి 90-రోజుల protocol — పుస్తకంలో ఉంది. ఈ app దాన్ని అమలు చేయడానికి మీ దైనందిన సహచరి.',
  bookCtaButton: 'ఉచిత PDF డౌన్‌లోడ్ చేయండి',
  bookCtaFreeBadge: '100% ఉచితం',
  bookCtaPdfPending: 'Preview వెర్షన్ — పూర్తి పుస్తకం అధ్యాయాలు త్వరలో వస్తాయి.',
  bookCtaFooterNote: 'payment లేదు · sign-up లేదు · PDF మీ device లో save అవుతుంది',
  bookCtaQrLabel: 'Scan చేసి download చేయండి',
  bookCtaQrHint: 'మీ phone camera ను QR code పైన పెట్టండి',
  bookCtaOrSeparator: 'లేదా',
  bookCtaCopyLink: 'Link copy చేయండి',
  bookCtaCopiedConfirm: 'Copy అయింది!',
  beginJourneyCta: 'మీ journey ప్రారంభించండి',
  slide1Footer: '4 త్వరిత slides · signup లేదు',
  quizContinueCta: 'ముందు ఏమి దొరుకుతుందో చూడండి',
  navBack: 'వెనుకకు',
  navNext: 'తరువాత',

  finalCtaTagline: 'ప్రారంభించడానికి సిద్ధంగా ఉన్నారా?',
  finalCtaTitle: 'మీ healing ప్రయాణం ఒక నిర్ణయంతో ప్రారంభమవుతుంది.',
  finalCtaSubtitle: 'App తెరవండి. 90 సెకన్లలో మీ గురించి చెప్పండి. మీ protocol పొందండి. credit card లేదు. phone number లేదు. commitment లేదు.',
  finalCtaButton: 'ఉచితంగా ప్రారంభించండి',
  finalCtaNoSignup: 'Signup అవసరం లేదు',
  finalCtaOffline: 'Offline పనిచేస్తుంది',

  footerDisclaimer: 'Srinivas Patel Punyala గారు రాసిన "Heal From The Root" కు తోడు app. కేవలం విద్యా మరియు lifestyle support కోసం. వృత్తిపరమైన వైద్య సలహా, నిర్ధారణ లేదా చికిత్సకు ప్రత్యామ్నాయం కాదు. ఎల్లప్పుడూ మీ treating physician తో చర్చించండి.',
  footerCopyright: '© {YEAR} శ్రీనివాస్ పటేల్ పుణ్యాల · AROGYA RATNA · దావణగెరె',

  pickerStepLabel: 'అడుగు 1 / 2',
  quickStartStepLabel: 'అడుగు 2 / 2',
  pickerTitle: 'మీ భాషను ఎంచుకోండి',
  pickerSubtitle: 'మీరు అత్యంత సౌకర్యంగా ఉండే భాషను ఎంచుకోండి. మీరు దీన్ని తర్వాత Settings లో మార్చవచ్చు.',
  pickerContinue: 'కొనసాగించు',

  quickStartTitle: 'మీ గురించి చెప్పండి',
  quickStartSubtitle: '90-సెకన్ల setup. మీ data ఈ device లోనే ఉంటుంది.',
  quickStartName: 'మీ పేరు', quickStartNamePh: 'ఉదా., అనిత',
  quickStartAge: 'వయసు',
  quickStartGender: 'లింగం',
  quickStartGenderFemale: 'స్త్రీ',
  quickStartGenderMale: 'పురుషుడు',
  quickStartGenderOther: 'ఇతర',
  quickStartWeight: 'బరువు (kg)',
  quickStartHeight: 'ఎత్తు (cm)',
  quickStartDiet: 'ఆహార ప్రాధాన్యత',
  quickStartDietVeg: 'శాకాహారం',
  quickStartDietEgg: 'ఎగ్గెటేరియన్',
  quickStartDietNonveg: 'మాంసాహారం',
  quickStartContinue: 'ప్రారంభించండి',
  quickStartPrivacy: '🔒 Signup లేదు · Phone లేదు · మీ device లోనే ఉంటుంది',
};

// ─── Export map ──────────────────────────────────────────────────────────────
export const LANDING_T: Record<SupportedLanguage, LandingStrings> = {
  en: EN,
  hi: HI,
  kn: KN,
  te: TE,
};

// ─── localStorage key ────────────────────────────────────────────────────────
const STORAGE_KEY = 'zoro_language';

export function getStoredLanguage(): SupportedLanguage | null {
  if (typeof window === 'undefined') return null;
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored === 'en' || stored === 'hi' || stored === 'kn' || stored === 'te') {
    return stored;
  }
  return null;
}

export function setStoredLanguage(lang: SupportedLanguage): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, lang);
}
