



import React, { useState, useRef, useEffect, useMemo } from 'react';
import type { UserData, SpeechRecognition } from '../types';
import { DIET_TYPE_OPTIONS, vegModeForDietType } from '../types';
import MacroDistributionSelector from './MacroDistributionSelector';
import { useAppContext } from './AppContext';
// Patch R50 (2026-05-26) — Round 27 S2-C2 XSS defense in depth
import { sanitizeUserInput } from '../utils/htmlSafety';

type UIF_Lang = 'en' | 'hi' | 'te' | 'kn';
interface UIF_Strings {
  corePrinciplesTitle: string; corePrinciplesSubtitle: string;
  noRiceWheat: string; noSugar: string; noRefinedOils: string;
  mandatoryExercise: string; sleepWindow: string; stressManagement: string;
  sectionPersonal: string; sectionLifestyle: string; sectionDietaryPrefs: string; sectionTargets: string;
  metricBtn: string; imperialBtn: string; profileNote: string;
  labelAge: string; labelGender: string; labelWeight: string; labelHeight: string;
  genderMale: string; genderFemale: string; genderOther: string;
  equivalentFtIn: (ft: string, inch: string) => string;
  equivalentCm: (cm: string) => string;
  labelActivity: string;
  actSedentary: string; actLight: string; actModerate: string; actActive: string; actVeryActive: string;
  labelGoal: string; goalLoseWeight: string; goalMaintain: string; goalGainMuscle: string;
  bmiNote: (bmi: string, goal: string) => string;
  labelReligion: string; religionNote: string;
  religionNone: string; religionHindu: string; religionMuslim: string;
  religionSikh: string; religionJain: string; religionChristian: string; religionBuddhist: string;
  labelMorningProtein: string; mpProbiotic: string; mpZeroCarb: string; mpNote: string;
  labelDietarySystem: string; labelVegMode: string; vegModeNote: string;
  vegNonVeg: string; vegVeg: string; vegEgg: string; vegMixed: string;
  labelCuisine: string; cuisineNote: string; cuisineMixMode: string;
  cuisineGroupIndian: string; cuisineGroupIntl: string; cuisineGroupPrinciple: string;
  labelAllergies: string; allergiesPlaceholder: string; dietImpliedNote: string;
  labelPreferences: string; preferencesPlaceholder: string;
  labelMacro: string; labelStartDate: string; endDateNote: (date: string) => string;
  btnGenerating: string; btnGenerate: string;
}
const UIF_T: Record<UIF_Lang, UIF_Strings> = {
  en: {
    corePrinciplesTitle: 'Core Dietary Principles',
    corePrinciplesSubtitle: 'All generated plans strictly adhere to the following non-negotiable rules for your health and safety:',
    noRiceWheat: 'No Rice, Wheat, or Refined Flour', noSugar: 'No Sugar, Honey, or Sweeteners',
    noRefinedOils: 'No Refined Oils or Alcohol', mandatoryExercise: 'Mandatory Daily Exercise',
    sleepWindow: 'Sleep Window: 9:30 PM – 5:30 AM', stressManagement: 'Stress Management',
    sectionPersonal: 'Personal Details', sectionLifestyle: 'Lifestyle & Goals',
    sectionDietaryPrefs: 'Dietary Preferences', sectionTargets: 'Targets & Plan Dates',
    metricBtn: 'Metric', imperialBtn: 'Imperial',
    profileNote: 'Core profile data is set during onboarding. To make changes, please visit your Profile Settings (click your profile icon in the header).',
    labelAge: 'Age', labelGender: 'Gender', labelWeight: 'Weight', labelHeight: 'Height',
    genderMale: 'Male', genderFemale: 'Female', genderOther: 'Other',
    equivalentFtIn: (ft, inch) => `Equivalent to: ${ft} feet ${inch} inches`,
    equivalentCm: (cm) => `Equivalent to: ${cm} cm`,
    labelActivity: 'Activity Level',
    actSedentary: 'Sedentary (little or no exercise)',
    actLight: 'Lightly active (light exercise/sports 1-3 days/week)',
    actModerate: 'Moderately active (moderate exercise/sports 3-5 days/week)',
    actActive: 'Very active (hard exercise/sports 6-7 days a week)',
    actVeryActive: 'Extra active (very hard exercise/sports & physical job)',
    labelGoal: 'Primary Goal', goalLoseWeight: 'Lose Weight',
    goalMaintain: 'Maintain Weight', goalGainMuscle: 'Gain Muscle',
    bmiNote: (bmi, goal) => `Your BMI is ${bmi}. Based on this, we recommend a goal of '${goal}'.`,
    labelReligion: 'Religion / Culture',
    religionNone: 'No restriction · कोई प्रतिबंध नहीं', religionHindu: 'Hindu (no beef) · हिन्दू',
    religionMuslim: 'Muslim (no pork, halal) · मुस्लिम', religionSikh: 'Sikh (jhatka) · सिख',
    religionJain: 'Jain (no root veg, no eggs) · जैन', religionChristian: 'Christian · ईसाई',
    religionBuddhist: 'Buddhist · बौद्ध',
    religionNote: 'Used to filter forbidden ingredients during diet generation.',
    labelMorningProtein: 'Morning Protein Window',
    mpProbiotic: 'Probiotic Milk (Default) · Probiotic Milk',
    mpZeroCarb: 'Zero-Carb Morning (Diabetic / Low-Carb)',
    mpNote: 'Diabetic patients should choose Zero-Carb Morning.',
    labelDietarySystem: 'Dietary System', labelVegMode: 'Vegetarian/Non-Vegetarian',
    vegModeNote: 'This is controlled by your selected Dietary System.',
    vegNonVeg: 'Non-Vegetarian', vegVeg: 'Vegetarian', vegEgg: 'Eggetarian',
    vegMixed: 'Mixed (Both Veg & Non-Veg)',
    labelCuisine: 'Preferred Cuisine Style · पसंदीदा शैली',
    cuisineNote: 'Mix mode (default) rotates a different cuisine each day — more variety, less boredom.',
    cuisineMixMode: '🌐 Mix Mode (Recommended) — All Tier A cuisines rotate',
    cuisineGroupIndian: '🇮🇳 Indian — Regional', cuisineGroupIntl: '🌍 International — Tier A (Best Fit)',
    cuisineGroupPrinciple: '🌿 Principle-Based',
    labelAllergies: 'Allergies or Foods to Avoid', allergiesPlaceholder: 'e.g., Peanuts, Shellfish, Gluten',
    dietImpliedNote: '✱ Some items added based on your diet type. You can edit.',
    labelPreferences: 'Other Preferences & Dislikes',
    preferencesPlaceholder: 'e.g., I dislike mushrooms, I prefer chicken over fish...',
    labelMacro: 'Macro Distribution', labelStartDate: 'Plan Start Date',
    endDateNote: (date) => `Plan will be for 7 days, ending on: ${date}`,
    btnGenerating: 'Generating Plan...', btnGenerate: 'Generate 7-Day Plan',
  },
  hi: {
    corePrinciplesTitle: 'Core Dietary Principles',
    corePrinciplesSubtitle: 'सभी generated plans इन non-negotiable rules को strictly follow करते हैं — आपके health और safety के लिए:',
    noRiceWheat: 'Rice, Wheat, या Refined Flour नहीं', noSugar: 'Sugar, Honey, या Sweeteners नहीं',
    noRefinedOils: 'Refined Oils या Alcohol नहीं', mandatoryExercise: 'Daily Exercise अनिवार्य',
    sleepWindow: 'Sleep Window: रात 9:30 – सुबह 5:30', stressManagement: 'Stress Management',
    sectionPersonal: 'Personal Details', sectionLifestyle: 'Lifestyle & Goals',
    sectionDietaryPrefs: 'Dietary Preferences', sectionTargets: 'Targets & Plan Dates',
    metricBtn: 'Metric', imperialBtn: 'Imperial',
    profileNote: 'Core profile data onboarding के दौरान set होती है। बदलाव के लिए Profile Settings देखें (header में profile icon पर click करें)।',
    labelAge: 'Age', labelGender: 'Gender', labelWeight: 'Weight', labelHeight: 'Height',
    genderMale: 'Male', genderFemale: 'Female', genderOther: 'Other',
    equivalentFtIn: (ft, inch) => `बराबर है: ${ft} feet ${inch} inches`,
    equivalentCm: (cm) => `बराबर है: ${cm} cm`,
    labelActivity: 'Activity Level',
    actSedentary: 'Sedentary (बहुत कम या कोई exercise नहीं)',
    actLight: 'Lightly active (हल्की exercise/sports हफ़्ते में 1-3 दिन)',
    actModerate: 'Moderately active (moderate exercise/sports हफ़्ते में 3-5 दिन)',
    actActive: 'Very active (hard exercise/sports हफ़्ते में 6-7 दिन)',
    actVeryActive: 'Extra active (बहुत कठिन exercise/sports और physical job)',
    labelGoal: 'Primary Goal', goalLoseWeight: 'Weight कम करें',
    goalMaintain: 'Weight बनाए रखें', goalGainMuscle: 'Muscle बढ़ाएं',
    bmiNote: (bmi, goal) => `आपका BMI ${bmi} है। इसके आधार पर हम '${goal}' goal recommend करते हैं।`,
    labelReligion: 'Religion / Culture · धर्म / संस्कृति',
    religionNone: 'कोई प्रतिबंध नहीं · No restriction', religionHindu: 'Hindu (beef नहीं) · हिन्दू',
    religionMuslim: 'Muslim (pork नहीं, halal) · मुस्लिम', religionSikh: 'Sikh (jhatka) · सिख',
    religionJain: 'Jain (root veg नहीं, eggs नहीं) · जैन', religionChristian: 'Christian · ईसाई',
    religionBuddhist: 'Buddhist · बौद्ध',
    religionNote: 'Diet generation के दौरान forbidden ingredients filter करने के लिए उपयोग किया जाता है।',
    labelMorningProtein: 'Morning Protein Window · सुबह का Protein',
    mpProbiotic: 'Probiotic Milk (Default) · Probiotic Milk',
    mpZeroCarb: 'Zero-Carb Morning (Diabetic / Low-Carb) · Zero-Carb सुबह',
    mpNote: 'Diabetic patients को Zero-Carb Morning choose करना चाहिए।',
    labelDietarySystem: 'Dietary System', labelVegMode: 'Vegetarian/Non-Vegetarian',
    vegModeNote: 'यह आपके selected Dietary System से controlled है।',
    vegNonVeg: 'Non-Vegetarian', vegVeg: 'Vegetarian', vegEgg: 'Eggetarian',
    vegMixed: 'Mixed (Veg और Non-Veg दोनों)',
    labelCuisine: 'Preferred Cuisine Style · पसंदीदा शैली',
    cuisineNote: 'Mix mode (default) रोज़ अलग cuisine rotate करता है — variety बढ़ती है, boredom कम होती है।',
    cuisineMixMode: '🌐 Mix Mode (Recommended) — सब Tier A cuisines rotate',
    cuisineGroupIndian: '🇮🇳 Indian — Regional', cuisineGroupIntl: '🌍 International — Tier A (Best Fit)',
    cuisineGroupPrinciple: '🌿 Principle-Based',
    labelAllergies: 'Allergies या Avoid करने वाले Foods', allergiesPlaceholder: 'जैसे: Peanuts, Shellfish, Gluten',
    dietImpliedNote: '✱ कुछ items आपके diet type के आधार पर add किए गए हैं। आप edit कर सकते हैं।',
    labelPreferences: 'अन्य Preferences और Dislikes',
    preferencesPlaceholder: 'जैसे: मुझे mushrooms पसंद नहीं, fish से ज़्यादा chicken prefer करता हूं...',
    labelMacro: 'Macro Distribution', labelStartDate: 'Plan Start Date',
    endDateNote: (date) => `Plan 7 दिनों का होगा, ending on: ${date}`,
    btnGenerating: 'Plan Generate हो रहा है...', btnGenerate: '7-Day Plan Generate करें',
  },
  te: {
    corePrinciplesTitle: 'Core Dietary Principles',
    corePrinciplesSubtitle: 'అన్ని generated plans ఈ non-negotiable rules ను strictly follow చేస్తాయి — మీ health మరియు safety కోసం:',
    noRiceWheat: 'Rice, Wheat, లేదా Refined Flour వద్దు', noSugar: 'Sugar, Honey, లేదా Sweeteners వద్దు',
    noRefinedOils: 'Refined Oils లేదా Alcohol వద్దు', mandatoryExercise: 'Daily Exercise తప్పనిసరి',
    sleepWindow: 'Sleep Window: రాత్రి 9:30 – ఉదయం 5:30', stressManagement: 'Stress Management',
    sectionPersonal: 'Personal Details', sectionLifestyle: 'Lifestyle & Goals',
    sectionDietaryPrefs: 'Dietary Preferences', sectionTargets: 'Targets & Plan Dates',
    metricBtn: 'Metric', imperialBtn: 'Imperial',
    profileNote: 'Core profile data onboarding సమయంలో set అవుతుంది. మార్పులు చేయడానికి Profile Settings చూడండి (header లో profile icon click చేయండి).',
    labelAge: 'Age', labelGender: 'Gender', labelWeight: 'Weight', labelHeight: 'Height',
    genderMale: 'Male', genderFemale: 'Female', genderOther: 'Other',
    equivalentFtIn: (ft, inch) => `సమానం: ${ft} feet ${inch} inches`,
    equivalentCm: (cm) => `సమానం: ${cm} cm`,
    labelActivity: 'Activity Level',
    actSedentary: 'Sedentary (చాలా తక్కువ లేదా exercise లేదు)',
    actLight: 'Lightly active (తేలికపాటి exercise/sports వారానికి 1-3 రోజులు)',
    actModerate: 'Moderately active (moderate exercise/sports వారానికి 3-5 రోజులు)',
    actActive: 'Very active (hard exercise/sports వారానికి 6-7 రోజులు)',
    actVeryActive: 'Extra active (చాలా కష్టమైన exercise/sports & physical job)',
    labelGoal: 'Primary Goal', goalLoseWeight: 'Weight తగ్గించుకోండి',
    goalMaintain: 'Weight నిలుపుకోండి', goalGainMuscle: 'Muscle పెంచుకోండి',
    bmiNote: (bmi, goal) => `మీ BMI ${bmi}. దీని ఆధారంగా మేము '${goal}' goal recommend చేస్తున్నాము.`,
    labelReligion: 'Religion / Culture · మతం / సంస్కృతి',
    religionNone: 'పరిమితి లేదు · No restriction', religionHindu: 'Hindu (beef వద్దు) · హిందూ',
    religionMuslim: 'Muslim (pork వద్దు, halal) · ముస్లిం', religionSikh: 'Sikh (jhatka) · సిఖ్',
    religionJain: 'Jain (root veg వద్దు, eggs వద్దు) · జైన', religionChristian: 'Christian · క్రిస్తియన్',
    religionBuddhist: 'Buddhist · బౌద్ధ',
    religionNote: 'Diet generation సమయంలో forbidden ingredients filter చేయడానికి ఉపయోగిస్తారు.',
    labelMorningProtein: 'Morning Protein Window · ఉదయం Protein',
    mpProbiotic: 'Probiotic Milk (Default) · Probiotic Milk',
    mpZeroCarb: 'Zero-Carb Morning (Diabetic / Low-Carb) · Zero-Carb ఉదయం',
    mpNote: 'Diabetic patients Zero-Carb Morning ఎంచుకోవాలి.',
    labelDietarySystem: 'Dietary System', labelVegMode: 'Vegetarian/Non-Vegetarian',
    vegModeNote: 'ఇది మీరు select చేసిన Dietary System ద్వారా నియంత్రించబడుతుంది.',
    vegNonVeg: 'Non-Vegetarian', vegVeg: 'Vegetarian', vegEgg: 'Eggetarian',
    vegMixed: 'Mixed (Veg & Non-Veg రెండూ)',
    labelCuisine: 'Preferred Cuisine Style · ఇష్టమైన వంట శైలి',
    cuisineNote: 'Mix mode (default) రోజూ వేరే cuisine rotate చేస్తుంది — variety పెరుగుతుంది, boredom తగ్గుతుంది.',
    cuisineMixMode: '🌐 Mix Mode (Recommended) — అన్ని Tier A cuisines rotate',
    cuisineGroupIndian: '🇮🇳 Indian — Regional', cuisineGroupIntl: '🌍 International — Tier A (Best Fit)',
    cuisineGroupPrinciple: '🌿 Principle-Based',
    labelAllergies: 'Allergies లేదా Avoid చేయాల్సిన Foods', allergiesPlaceholder: 'ఉదా: Peanuts, Shellfish, Gluten',
    dietImpliedNote: '✱ కొన్ని items మీ diet type ఆధారంగా add అయ్యాయి. మీరు edit చేయవచ్చు.',
    labelPreferences: 'ఇతర Preferences & Dislikes',
    preferencesPlaceholder: 'ఉదా: నాకు mushrooms ఇష్టం లేదు, fish కంటే chicken prefer చేస్తాను...',
    labelMacro: 'Macro Distribution', labelStartDate: 'Plan Start Date',
    endDateNote: (date) => `Plan 7 రోజులు, ending on: ${date}`,
    btnGenerating: 'Plan Generate అవుతోంది...', btnGenerate: '7-Day Plan Generate చేయండి',
  },
  kn: {
    corePrinciplesTitle: 'Core Dietary Principles',
    corePrinciplesSubtitle: 'ಎಲ್ಲಾ generated plans ಈ non-negotiable rules ಅನ್ನು strictly follow ಮಾಡುತ್ತವೆ — ನಿಮ್ಮ health ಮತ್ತು safety ಗಾಗಿ:',
    noRiceWheat: 'Rice, Wheat, ಅಥವಾ Refined Flour ಬೇಡ', noSugar: 'Sugar, Honey, ಅಥವಾ Sweeteners ಬೇಡ',
    noRefinedOils: 'Refined Oils ಅಥವಾ Alcohol ಬೇಡ', mandatoryExercise: 'Daily Exercise ಕಡ್ಡಾಯ',
    sleepWindow: 'Sleep Window: ರಾತ್ರಿ 9:30 – ಬೆಳಿಗ್ಗೆ 5:30', stressManagement: 'Stress Management',
    sectionPersonal: 'Personal Details', sectionLifestyle: 'Lifestyle & Goals',
    sectionDietaryPrefs: 'Dietary Preferences', sectionTargets: 'Targets & Plan Dates',
    metricBtn: 'Metric', imperialBtn: 'Imperial',
    profileNote: 'Core profile data onboarding ಸಮಯದಲ್ಲಿ set ಆಗುತ್ತದೆ. ಬದಲಾವಣೆಗಳಿಗೆ Profile Settings ನೋಡಿ (header ನಲ್ಲಿ profile icon click ಮಾಡಿ).',
    labelAge: 'Age', labelGender: 'Gender', labelWeight: 'Weight', labelHeight: 'Height',
    genderMale: 'Male', genderFemale: 'Female', genderOther: 'Other',
    equivalentFtIn: (ft, inch) => `ಸಮಾನ: ${ft} feet ${inch} inches`,
    equivalentCm: (cm) => `ಸಮಾನ: ${cm} cm`,
    labelActivity: 'Activity Level',
    actSedentary: 'Sedentary (ಬಹಳ ಕಡಿಮೆ ಅಥವಾ exercise ಇಲ್ಲ)',
    actLight: 'Lightly active (ಹಗುರ exercise/sports ವಾರಕ್ಕೆ 1-3 ದಿನ)',
    actModerate: 'Moderately active (moderate exercise/sports ವಾರಕ್ಕೆ 3-5 ದಿನ)',
    actActive: 'Very active (hard exercise/sports ವಾರಕ್ಕೆ 6-7 ದಿನ)',
    actVeryActive: 'Extra active (ತೀವ್ರ exercise/sports & physical job)',
    labelGoal: 'Primary Goal', goalLoseWeight: 'Weight ಕಡಿಮೆ ಮಾಡಿ',
    goalMaintain: 'Weight ನಿಲ್ಲಿಸಿ', goalGainMuscle: 'Muscle ಹೆಚ್ಚಿಸಿ',
    bmiNote: (bmi, goal) => `ನಿಮ್ಮ BMI ${bmi}. ಇದರ ಆಧಾರದ ಮೇಲೆ ನಾವು '${goal}' goal recommend ಮಾಡುತ್ತೇವೆ.`,
    labelReligion: 'Religion / Culture · ಧರ್ಮ / ಸಂಸ್ಕೃತಿ',
    religionNone: 'ಯಾವುದೇ ನಿರ್ಬಂಧ ಇಲ್ಲ · No restriction', religionHindu: 'Hindu (beef ಬೇಡ) · ಹಿಂದೂ',
    religionMuslim: 'Muslim (pork ಬೇಡ, halal) · ಮುಸ್ಲಿಂ', religionSikh: 'Sikh (jhatka) · ಸಿಖ್',
    religionJain: 'Jain (root veg ಬೇಡ, eggs ಬೇಡ) · ಜೈನ', religionChristian: 'Christian · ಕ್ರಿಸ್ತಿಯನ್',
    religionBuddhist: 'Buddhist · ಬೌದ್ಧ',
    religionNote: 'Diet generation ಸಮಯದಲ್ಲಿ forbidden ingredients filter ಮಾಡಲು ಬಳಸಲಾಗುತ್ತದೆ.',
    labelMorningProtein: 'Morning Protein Window · ಬೆಳಿಗ್ಗೆ Protein',
    mpProbiotic: 'Probiotic Milk (Default) · Probiotic Milk',
    mpZeroCarb: 'Zero-Carb Morning (Diabetic / Low-Carb) · Zero-Carb ಬೆಳಿಗ್ಗೆ',
    mpNote: 'Diabetic patients Zero-Carb Morning choose ಮಾಡಬೇಕು.',
    labelDietarySystem: 'Dietary System', labelVegMode: 'Vegetarian/Non-Vegetarian',
    vegModeNote: 'ಇದು ನಿಮ್ಮ selected Dietary System ನಿಂದ control ಆಗುತ್ತದೆ.',
    vegNonVeg: 'Non-Vegetarian', vegVeg: 'Vegetarian', vegEgg: 'Eggetarian',
    vegMixed: 'Mixed (Veg & Non-Veg ಎರಡೂ)',
    labelCuisine: 'Preferred Cuisine Style · ಇಷ್ಟದ ಅಡುಗೆ ಶೈಲಿ',
    cuisineNote: 'Mix mode (default) ಪ್ರತಿದಿನ ಬೇರೆ cuisine rotate ಮಾಡುತ್ತದೆ — variety ಹೆಚ್ಚಾಗುತ್ತದೆ, boredom ಕಡಿಮೆಯಾಗುತ್ತದೆ.',
    cuisineMixMode: '🌐 Mix Mode (Recommended) — ಎಲ್ಲಾ Tier A cuisines rotate',
    cuisineGroupIndian: '🇮🇳 Indian — Regional', cuisineGroupIntl: '🌍 International — Tier A (Best Fit)',
    cuisineGroupPrinciple: '🌿 Principle-Based',
    labelAllergies: 'Allergies ಅಥವಾ Avoid ಮಾಡಬೇಕಾದ Foods', allergiesPlaceholder: 'ಉದಾ: Peanuts, Shellfish, Gluten',
    dietImpliedNote: '✱ ಕೆಲವು items ನಿಮ್ಮ diet type ಆಧಾರದಲ್ಲಿ add ಆಗಿವೆ. ನೀವು edit ಮಾಡಬಹುದು.',
    labelPreferences: 'ಇತರ Preferences & Dislikes',
    preferencesPlaceholder: 'ಉದಾ: ನನಗೆ mushrooms ಇಷ್ಟ ಇಲ್ಲ, fish ಗಿಂತ chicken prefer ಮಾಡುತ್ತೇನೆ...',
    labelMacro: 'Macro Distribution', labelStartDate: 'Plan Start Date',
    endDateNote: (date) => `Plan 7 ದಿನಗಳು, ending on: ${date}`,
    btnGenerating: 'Plan Generate ಆಗುತ್ತಿದೆ...', btnGenerate: '7-Day Plan Generate ಮಾಡಿ',
  },
};
function getUIF_T(): UIF_Strings {
  try {
    const lang = typeof window !== 'undefined' ? localStorage.getItem('zoro_language') : null;
    return UIF_T[(lang as UIF_Lang) in UIF_T ? (lang as UIF_Lang) : 'en'] ?? UIF_T.en;
  } catch { return UIF_T.en; }
}

type UnitSystem = 'metric' | 'imperial';

interface UserInputFormProps {
  onSubmit: (isThinkingMode: boolean, isAutopilot: boolean) => void;
  isLoading: boolean;
}

const KG_TO_LBS = 2.20462;
const LBS_TO_KG = 0.453592;
const CM_TO_IN = 0.393701;
const IN_TO_CM = 2.54;


const DIET_IMPLIED_ALLERGIES: Record<UserData['dietType'], string[]> = {
    // Sir's directive (2026-05-22): Heal From The Root protocol defaults —
    // no refined sugar, no processed flour (maida), no industrial seed oils,
    // limited grains (millet preferred over wheat/rice).
    heal_from_root: ['Refined sugar', 'Maida (refined flour)', 'Processed foods', 'Industrial seed oils', 'Artificial sweeteners'],
    jain: ['Meat', 'Poultry', 'Fish', 'Shellfish', 'Eggs', 'Onion', 'Garlic', 'Potato', 'Root vegetables (carrot, radish, beetroot)'],
    pescatarian: ['Meat', 'Poultry'],
    non_vegetarian: [],
    standard: [],
    ketogenic: ['Grains', 'Starchy vegetables', 'High-sugar fruits', 'Sugar'],
    vegetarian: ['Meat', 'Poultry', 'Fish', 'Shellfish'],
    eggetarian: ['Meat', 'Poultry', 'Fish', 'Shellfish'], // R100: veg + eggs (eggs allowed)
    vegan: ['Meat', 'Poultry', 'Fish', 'Shellfish', 'Dairy', 'Eggs', 'Honey'],
    low_carb: ['Rice', 'Wheat', 'Maida', 'High-carbohydrate grains'],
    clean_eating: ['MSG', 'Artificial sweeteners', 'Artificial colors', 'GMO', 'Refined sugars', 'Processed foods'],
    paleo: ['All grains', 'All legumes', 'Dairy', 'Refined sugars', 'Processed foods', 'Potatoes']
};


const VoiceInputButton: React.FC<{
  field: keyof UserData | 'height_ft' | 'height_in';
  onClick: (field: keyof UserData | 'height_ft' | 'height_in') => void;
  isRecording: boolean;
  disabled: boolean;
}> = ({ field, onClick, isRecording, disabled }) => (
  <button
    type="button"
    onClick={() => onClick(field)}
    disabled={disabled}
    aria-label={isRecording ? `Stop recording for ${field}` : `Start voice input for ${field}`}
    className={`absolute top-1/2 right-2 -translate-y-1/2 p-2 rounded-full transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-[#2D5A3D] disabled:opacity-50 disabled:cursor-not-allowed ${
      isRecording
        ? 'bg-red-500 text-white animate-pulse'
        : 'bg-[#EDE7D9] text-[#2D5A3D] hover:bg-[#EDE7D9]'
    }`}
  >
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
      <path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm5 8a1 1 0 10-2 0v1.586l-.293-.293a1 1 0 10-1.414 1.414l2 2a1 1 0 001.414 0l2-2a1 1 0 00-1.414-1.414L12 13.586V12z" clipRule="evenodd" />
      <path d="M10 18a5 5 0 005-5h-2a3 3 0 11-6 0H5a5 5 0 005 5z" />
    </svg>
  </button>
);

const Section: React.FC<{
  title: string;
  isOpen: boolean;
  onToggle: () => void;
  children: React.ReactNode;
  id: string;
  headerContent?: React.ReactNode;
}> = ({ title, isOpen, onToggle, children, id, headerContent }) => {
  return (
    <div className="soft-ui-card">
      <div className="flex items-center justify-between p-4">
        <button
          type="button"
          className="flex items-center gap-4 bg-transparent hover:bg-white/10 dark:hover:bg-slate-800/20 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[#2D5A3D] rounded-lg"
          onClick={onToggle}
          aria-expanded={isOpen}
          aria-controls={`${id}-content`}
        >
            <h3 className="font-semibold text-lg text-[#1A3D28] dark:text-slate-100">{title}</h3>
            <svg xmlns="http://www.w3.org/2000/svg" className={`h-6 w-6 text-[#2D5A3D] dark:text-slate-300 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
        </button>
        {headerContent && (
          <div className="flex items-center" onClick={(e) => e.stopPropagation()}>
            {headerContent}
          </div>
        )}
      </div>
      <div
        id={`${id}-content`}
        className={`transition-all duration-500 ease-in-out grid ${isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
      >
        <div className="overflow-hidden">
            <div className="p-4 md:p-6 pt-0">
              <div className={`${isOpen ? 'border-t border-[#EDE7D9] dark:border-slate-600/50' : ''} pt-6`}>
                {children}
              </div>
            </div>
        </div>
      </div>
    </div>
  );
};

function usePrevious<T>(value: T): T | undefined {
  const ref = useRef<T | undefined>(undefined);
  useEffect(() => {
    ref.current = value;
  }, [value]);
  return ref.current;
}


export const UserInputForm: React.FC<UserInputFormProps> = ({ onSubmit, isLoading }) => {
  const { userData, setUserData: onDataChange, unitSystem, setUnitSystem: onUnitSystemChange } = useAppContext();

  // Deep-audit fix A1 (2026-05-24): removed dead `isAutopilot` state.
  // App.tsx:handleGeneratePlan ignores both isThinkingMode + isAutopilot params
  // (Bundle G removed AI generation path; only local generator is used).
  // No JSX referenced this toggle either — pure dead code.
  const [recordingField, setRecordingField] = useState<keyof UserData | 'height_ft' | 'height_in' | null>(null);
  const [heightFt, setHeightFt] = useState('');
  const [heightIn, setHeightIn] = useState('');
  const [openSections, setOpenSections] = useState({
      personal: true,
      lifestyle: true,
      targets: false,
      prefs: false,
  });
  const [isMacroModalOpen, setIsMacroModalOpen] = useState(false);

  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const prevDietType = usePrevious(userData.dietType);

  const isSpeechRecognitionSupported = typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);
  
  const imperialHeight = useMemo(() => {
    const heightCm = parseFloat(userData.height);
    if (isNaN(heightCm)) return { ft: '', in: '' };
    const totalInches = heightCm / 2.54;
    const ft = Math.floor(totalInches / 12);
    const inches = Math.round(totalInches % 12);
    return { ft: String(ft), in: String(inches) };
  }, [userData.height]);
  
  const endDate = useMemo(() => {
    if (!userData.startDate) return '';
    try {
        const startDateObj = new Date(userData.startDate);
        // Add 6 days to get a 7-day plan (inclusive of start date)
        // Add time zone offset to avoid off-by-one day errors
        startDateObj.setMinutes(startDateObj.getMinutes() + startDateObj.getTimezoneOffset());
        startDateObj.setDate(startDateObj.getDate() + 6);
        return startDateObj.toISOString().split('T')[0];
    } catch (e) {
        console.error("Error calculating end date:", e);
        return ''; // Invalid date format
    }
  }, [userData.startDate]);

  const recommendations = useMemo(() => {
    const weight = parseFloat(userData.weight);
    const height = parseFloat(userData.height);

    if (isNaN(weight) || isNaN(height) || height === 0) {
        return { recommendedGoal: null, bmi: null };
    }

    const currentWeightKg = unitSystem === 'imperial' ? weight * LBS_TO_KG : weight;
    const heightMeters = height / 100;
    const bmi = currentWeightKg / (heightMeters * heightMeters);

    let recommendedGoal: UserData['goal'] | null = null;
    if (bmi < 18.5) {
        recommendedGoal = 'gain_muscle';
    } else if (bmi >= 18.5 && bmi < 25) {
        recommendedGoal = 'maintain_weight';
    } else {
        recommendedGoal = 'lose_weight';
    }
    
    return { recommendedGoal, bmi: bmi.toFixed(1) };
  }, [userData.weight, userData.height, unitSystem]);

  useEffect(() => {
    if (unitSystem === 'imperial') {
      const { ft, in: inches } = imperialHeight;
      setHeightFt(ft);
      setHeightIn(inches);
    }
  }, [unitSystem, imperialHeight]);

  // R100 (2026-05-30): REMOVED the auto-"keto-lock" effect.
  // It previously force-set dietType='ketogenic' and disabled the picker for any
  // diabetic / >10kg-overweight patient, showing "a Ketogenic diet is required".
  // That violated Rule 4 (fad-diet product framing), overrode a patient's stated
  // veg/non-veg choice (Rule 7), and — because the dashboard previews mapped
  // 'ketogenic' → non_veg — silently showed vegetarians chicken/fish/egg meals.
  // Carb intensity is decided by the Heal From The Root protocol + lab data, not a
  // forced label. The patient now keeps the protein pattern they choose.
  
  useEffect(() => {
    if (userData.dietType === prevDietType) return;

    const oldImplied = prevDietType ? DIET_IMPLIED_ALLERGIES[prevDietType] : [];
    const newImplied = DIET_IMPLIED_ALLERGIES[userData.dietType];

    const currentAllergies = userData.allergies.split(',').map(s => s.trim()).filter(Boolean);
    
    // Filter out old implied allergies, but keep user-added ones
    const userAllergies = currentAllergies.filter(allergy => 
        !oldImplied.some(implied => allergy.toLowerCase() === implied.toLowerCase())
    );

    // Combine user-added allergies with new implied ones
    const combined = new Set([...userAllergies, ...newImplied]);
    
    const newAllergiesString = Array.from(combined).join(', ');
    
    if (newAllergiesString !== userData.allergies) {
        onDataChange(prev => ({ ...prev, allergies: newAllergiesString }));
    }
  }, [userData.dietType, prevDietType, userData.allergies, onDataChange]);

  const toggleSection = (section: keyof typeof openSections) => {
    setOpenSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  // Patch R25 (2026-05-25) — Round 15 D1.3 fix: removed `as any` cast.
  // Type assertion narrowed to UserData field union — name is constrained by
  // the form's input names which all correspond to UserData keys.
  // Patch R50 (2026-05-26) — Round 27 S2-C2 XSS defense in depth:
  // text/textarea fields that get persisted to localStorage must be
  // sanitized to strip <script> / javascript: / on* event handlers.
  // Numeric/select fields are not user-text — skip sanitization.
  const TEXT_FIELDS_TO_SANITIZE = new Set([
    'name', 'allergies', 'preferences', 'otherConditions',
    'medications', 'email', 'phone',
  ]);
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    const sanitized = TEXT_FIELDS_TO_SANITIZE.has(name)
      ? sanitizeUserInput(value, 500) // wider cap than QuickStart since these can hold lists
      : value;
    // R100 (2026-05-30): picking a dietType also derives the legacy vegetarianMode
    // so meal builders / resolvers that still read vegetarianMode stay consistent
    // (an eggetarian is never served meat). Legacy fad values return undefined →
    // leave the existing vegetarianMode untouched.
    if (name === 'dietType') {
      const vm = vegModeForDietType(value as UserData['dietType']);
      onDataChange(prevData => ({
        ...prevData,
        dietType: value as UserData['dietType'],
        ...(vm ? { vegetarianMode: vm } : {}),
      } as typeof prevData));
      return;
    }
    onDataChange(prevData => ({ ...prevData, [name]: sanitized } as typeof prevData));
  };
  
  const handleImperialHeightChange = (part: 'ft' | 'in', value: string) => {
    const newFt = part === 'ft' ? value : heightFt;
    const newIn = part === 'in' ? value : heightIn;
    setHeightFt(newFt);
    setHeightIn(newIn);

    const ftNum = parseFloat(newFt) || 0;
    const inNum = parseFloat(newIn) || 0;
    const totalInches = (ftNum * 12) + inNum;
    const cm = totalInches * IN_TO_CM;
    onDataChange(prev => ({ ...prev, height: String(cm.toFixed(0)) }));
  };
  
  const handleUnitSystemToggle = (newSystem: UnitSystem) => {
    if (newSystem === unitSystem) return;

    onDataChange(prev => {
        const currentWeight = parseFloat(prev.weight);
        let newWeight = prev.weight;

        if (newSystem === 'imperial') {
          if (!isNaN(currentWeight)) newWeight = (currentWeight * KG_TO_LBS).toFixed(1);
        } else { // Switching to Metric
          if (!isNaN(currentWeight)) newWeight = (currentWeight * LBS_TO_KG).toFixed(1);
        }
        return { ...prev, weight: newWeight };
    });
    
    // The height value in userData should ALWAYS be in cm.
    // The display values (ft, in) are derived from the cm value.
    // Only the weight needs to be converted in the state.
    onUnitSystemChange(newSystem);
  };


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Deep-audit fix A1 (2026-05-24): both params ignored by handleGeneratePlan
    // (local-only diet generator). Passing false/false explicitly so signature
    // remains stable for any future caller.
    onSubmit(false, false);
  };

  const handleToggleRecording = (fieldName: keyof UserData | 'height_ft' | 'height_in') => {
    if (recognitionRef.current && recordingField === fieldName) {
      recognitionRef.current.stop();
      return;
    }
    
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in your browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;
    
    const isNumericField = !['preferences', 'allergies', 'otherConditions', 'medications'].includes(fieldName);

    recognition.lang = 'en-US';
    recognition.continuous = !isNumericField;
    recognition.interimResults = !isNumericField;
    
    let finalTranscript = !isNumericField ? (userData[fieldName as keyof UserData] ? (userData[fieldName as keyof UserData] as string).trim() + ' ' : '') : '';

    recognition.onstart = () => {
      setRecordingField(fieldName);
    };

    recognition.onend = () => {
      setRecordingField(null);
      recognitionRef.current = null;
    };
    
    recognition.onerror = (event) => {
      console.error(`Speech recognition error on field ${fieldName}:`, event.error);
      setRecordingField(null);
    };

    recognition.onresult = (event) => {
      if (isNumericField) {
        const transcript = event.results[event.results.length - 1][0].transcript.trim();
        const numericValue = transcript.match(/\d+/g)?.join('') || '';
        if (fieldName === 'height_ft') {
            handleImperialHeightChange('ft', numericValue);
        } else if (fieldName === 'height_in') {
            handleImperialHeightChange('in', numericValue);
        } else {
             onDataChange(prev => ({ ...prev, [fieldName]: numericValue }));
        }
      } else {
        let interimTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript.trim() + '. ';
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }
        onDataChange(prev => ({ ...prev, [fieldName]: finalTranscript + interimTranscript }));
      }
    };
    
    recognition.start();
  };

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        // Corrected the method call from `recognitionRef.current.stop(0)` to `recognitionRef.current.stop()`
        // to ensure cross-browser compatibility with the SpeechRecognition API.
        recognitionRef.current.stop();
      }
    };
  }, []);
  
  // R100 (2026-05-30): any lean-list dietType already fixes the veg/egg/fish/meat
  // spectrum, so vegetarianMode is derived (vegModeForDietType) and shown read-only
  // — the two fields can never be driven into contradiction. Legacy fad values
  // (standard/keto/low_carb/clean_eating/paleo) return undefined → vegMode editable
  // so returning users on a retired dietType keep their veg/non-veg control.
  const isVegModeDisabled = vegModeForDietType(userData.dietType) !== undefined;
  // Deep-audit fix A1 (2026-05-24): removed dead `isAutopilotDisabled` — never used in JSX.

  // R100 (2026-05-30): local dietOptions removed — the picker now uses the shared
  // DIET_TYPE_OPTIONS from types.ts (single source of truth, identical to the
  // Profile/Settings editor so the two lists can never drift apart again).

  const w = getUIF_T();

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      
      <div className="soft-ui-card p-6 mb-6 bg-[#E8F2EB]/50 dark:bg-emerald-900/30 border-[#E8F2EB] dark:border-emerald-700">
          <h3 className="font-bold text-lg text-[#1A3D28] dark:text-emerald-200 flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              {w.corePrinciplesTitle}
          </h3>
          <p className="text-sm text-[#2D5A3D] dark:text-emerald-300 mt-2 mb-4">{w.corePrinciplesSubtitle}</p>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm text-[#2D5A3D] dark:text-slate-200">
              <li className="flex items-center gap-2"><span className="text-red-500 font-bold">🚫</span> {w.noRiceWheat}</li>
              <li className="flex items-center gap-2"><span className="text-red-500 font-bold">🚫</span> {w.noSugar}</li>
              <li className="flex items-center gap-2"><span className="text-red-500 font-bold">🚫</span> {w.noRefinedOils}</li>
              <li className="flex items-center gap-2"><span className="text-[#2D5A3D] font-bold">✅</span> {w.mandatoryExercise}</li>
              <li className="flex items-center gap-2"><span className="text-[#2D5A3D] font-bold">✅</span> {w.sleepWindow}</li>
              <li className="flex items-center gap-2"><span className="text-[#2D5A3D] font-bold">✅</span> {w.stressManagement}</li>
          </ul>
      </div>

      <Section
        title={w.sectionPersonal}
        isOpen={openSections.personal}
        onToggle={() => toggleSection('personal')}
        id="personal-details"
        headerContent={(
            <div className="flex items-center bg-[#EDE7D9] rounded-full p-1 text-sm border border-[#EDE7D9]">
                <button type="button" onClick={(e) => {e.stopPropagation(); handleUnitSystemToggle('metric')}} className={`px-3 py-1 rounded-full font-medium transition-all ${unitSystem === 'metric' ? 'bg-[#F7F3EC] shadow-sm text-[#2D5A3D]' : 'text-[#2D5A3D]'}`}>{w.metricBtn}</button>
                <button type="button" onClick={(e) => {e.stopPropagation(); handleUnitSystemToggle('imperial')}} className={`px-3 py-1 rounded-full font-medium transition-all ${unitSystem === 'imperial' ? 'bg-[#F7F3EC] shadow-sm text-[#2D5A3D]' : 'text-[#2D5A3D]'}`}>{w.imperialBtn}</button>
            </div>
        )}
      >
        <p className="text-sm text-[#7A9A82] -mt-2 mb-4">{w.profileNote}</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 opacity-60 pointer-events-none">
            <div>
              <label htmlFor="age" className="block text-sm font-medium text-[#2D5A3D] dark:text-slate-300">{w.labelAge}</label>
              <div className="mt-1">
                <input type="number" name="age" id="age" value={userData.age} onChange={handleChange} className="ui-input block w-full" required disabled min="0" max="120" step="1" />
              </div>
            </div>
            <div>
              <label htmlFor="gender" className="block text-sm font-medium text-[#2D5A3D] dark:text-slate-300">{w.labelGender}</label>
              <select name="gender" id="gender" value={userData.gender} onChange={handleChange} className="ui-input mt-1 block w-full" disabled>
                <option value="male">{w.genderMale}</option>
                <option value="female">{w.genderFemale}</option>
                <option value="other">{w.genderOther}</option>
              </select>
            </div>
            <div>
              <label htmlFor="weight" className="block text-sm font-medium text-[#2D5A3D] dark:text-slate-300">{w.labelWeight} ({unitSystem === 'metric' ? 'kg' : 'lbs'})</label>
              <div className="relative mt-1">
                <input type="number" name="weight" id="weight" value={userData.weight} onChange={handleChange} className="ui-input block w-full" required disabled min="20" max="300" step="0.1" />
              </div>
            </div>
            {unitSystem === 'metric' ? (
              <div>
                <label htmlFor="height" className="block text-sm font-medium text-[#2D5A3D] dark:text-slate-300">{w.labelHeight} (cm)</label>
                <div className="relative mt-1">
                  <input type="number" name="height" id="height" value={userData.height} onChange={handleChange} className="ui-input block w-full" required disabled min="50" max="250" step="0.1" />
                </div>
                {imperialHeight.ft && imperialHeight.in && <p className="text-sm text-[#7A9A82] mt-2">{w.equivalentFtIn(imperialHeight.ft, imperialHeight.in)}</p>}
              </div>
            ) : (
              <div>
                <label className="block text-sm font-medium text-[#2D5A3D] dark:text-slate-300">{w.labelHeight}</label>
                <div className="flex gap-2 mt-1">
                  <div className="relative flex-1">
                    <input type="number" name="height_ft" value={imperialHeight.ft} onChange={(e) => handleImperialHeightChange('ft', e.target.value)} className="ui-input block w-full" placeholder="ft" required disabled min="1" max="8" step="1" />
                  </div>
                  <div className="relative flex-1">
                    <input type="number" name="height_in" value={imperialHeight.in} onChange={(e) => handleImperialHeightChange('in', e.target.value)} className="ui-input block w-full" placeholder="in" required disabled min="0" max="11" step="1" />
                  </div>
                </div>
                {userData.height && parseFloat(userData.height) > 0 && <p className="text-sm text-[#7A9A82] mt-2">{w.equivalentCm(parseFloat(userData.height).toFixed(0))}</p>}
              </div>
            )}
        </div>
      </Section>

      <Section title={w.sectionLifestyle} isOpen={openSections.lifestyle} onToggle={() => toggleSection('lifestyle')} id="lifestyle-goals">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="activityLevel" className="block text-sm font-medium text-[#2D5A3D] dark:text-slate-300">{w.labelActivity}</label>
            <select name="activityLevel" id="activityLevel" value={userData.activityLevel} onChange={handleChange} className="ui-input mt-1 block w-full">
              <option value="sedentary">{w.actSedentary}</option>
              <option value="light">{w.actLight}</option>
              <option value="moderate">{w.actModerate}</option>
              <option value="active">{w.actActive}</option>
              <option value="very_active">{w.actVeryActive}</option>
            </select>
          </div>
          <div>
            <label htmlFor="goal" className="block text-sm font-medium text-[#2D5A3D] dark:text-slate-300">{w.labelGoal}</label>
            <select name="goal" id="goal" value={userData.goal} onChange={handleChange} className="ui-input mt-1 block w-full">
              <option value="lose_weight">{w.goalLoseWeight}</option>
              <option value="maintain_weight">{w.goalMaintain}</option>
              <option value="gain_muscle">{w.goalGainMuscle}</option>
            </select>
            {recommendations.bmi && (
                <p className="text-xs text-[#7A9A82] mt-2">
                    {w.bmiNote(recommendations.bmi, recommendations.recommendedGoal?.replace(/_/g, ' ') ?? '')}
                </p>
            )}
          </div>
        </div>
      </Section>
      
      <Section title={w.sectionDietaryPrefs} isOpen={openSections.prefs} onToggle={() => toggleSection('prefs')} id="dietary-prefs">
         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
                <label htmlFor="religion" className="block text-sm font-medium text-[#2D5A3D] dark:text-slate-300">{w.labelReligion}</label>
                <select
                  name="religion"
                  id="religion"
                  value={userData.religion || 'none'}
                  onChange={handleChange}
                  className="ui-input mt-1 block w-full"
                >
                  <option value="none">{w.religionNone}</option>
                  <option value="hindu">{w.religionHindu}</option>
                  <option value="muslim">{w.religionMuslim}</option>
                  <option value="sikh">{w.religionSikh}</option>
                  <option value="jain">{w.religionJain}</option>
                  <option value="christian">{w.religionChristian}</option>
                  <option value="buddhist">{w.religionBuddhist}</option>
                </select>
                <p className="text-[12px] text-[#7A9A82] mt-1">{w.religionNote}</p>
            </div>
            <div>
                <label htmlFor="morningProteinChoice" className="block text-sm font-medium text-[#2D5A3D] dark:text-slate-300">{w.labelMorningProtein}</label>
                <select
                  name="morningProteinChoice"
                  id="morningProteinChoice"
                  value={userData.morningProteinChoice || 'probiotic_milk'}
                  onChange={handleChange}
                  className="ui-input mt-1 block w-full"
                >
                  <option value="probiotic_milk">{w.mpProbiotic}</option>
                  <option value="zero_carb_morning">{w.mpZeroCarb}</option>
                </select>
                <p className="text-[12px] text-[#7A9A82] mt-1">{w.mpNote}</p>
            </div>
            <div>
                <label htmlFor="dietType" className="block text-sm font-medium text-[#2D5A3D] dark:text-slate-300">{w.labelDietarySystem}</label>
                <select name="dietType" id="dietType" value={userData.dietType} onChange={handleChange} className="ui-input mt-1 block w-full">
                    {/* R100: returning users whose stored value is a retired type still see it
                        (so the field is never blank); changing it picks from the lean list. */}
                    {!DIET_TYPE_OPTIONS.some(o => o.value === userData.dietType) && (
                      <option value={userData.dietType}>{userData.dietType} (previous selection)</option>
                    )}
                    {DIET_TYPE_OPTIONS.map(option => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                </select>
            </div>
             <div>
                <label htmlFor="vegetarianMode" className="block text-sm font-medium text-[#2D5A3D] dark:text-slate-300">{w.labelVegMode}</label>
                 <select name="vegetarianMode" id="vegetarianMode" value={isVegModeDisabled ? (vegModeForDietType(userData.dietType) ?? userData.vegetarianMode) : userData.vegetarianMode} onChange={handleChange} className="ui-input mt-1 block w-full" disabled={isVegModeDisabled}>
                  <option value="non_vegetarian">{w.vegNonVeg}</option>
                  <option value="vegetarian">{w.vegVeg}</option>
                  <option value="eggetarian">{w.vegEgg}</option>
                  <option value="mixed">{w.vegMixed}</option>
                </select>
                 {isVegModeDisabled && <p className="text-xs text-[#7A9A82] mt-1">{w.vegModeNote}</p>}
            </div>
            <div className="md:col-span-2">
                 <label htmlFor="cuisine" className="block text-sm font-medium text-[#2D5A3D] dark:text-slate-300">{w.labelCuisine}</label>
                 <p className="text-[12px] text-[#7A9A82] mt-0.5 mb-1.5">{w.cuisineNote}</p>
                <select name="cuisine" id="cuisine" value={userData.cuisine} onChange={handleChange} className="ui-input mt-1 block w-full">
                  <option value="mix">{w.cuisineMixMode}</option>
                  <optgroup label={w.cuisineGroupIndian}>
                      <option value="south_indian">South Indian — दक्षिण भारतीय (curry leaves, coconut)</option>
                      <option value="maharashtrian">Maharashtrian — महाराष्ट्रियन (goda masala, kokum)</option>
                      <option value="bengali">Bengali — बंगाली (panch phoron, mustard oil, fish)</option>
                      <option value="punjabi">Punjabi — पंजाबी (tandoor, paneer, hearty)</option>
                      <option value="gujarati">Gujarati — गुजराती (sweet-savory balance, light)</option>
                      <option value="hyderabadi">Hyderabadi — हैदराबादी (saffron, slow-cook, royal Deccan)</option>
                  </optgroup>
                  <optgroup label={w.cuisineGroupIntl}>
                      {/* Patch R57 (2026-05-27) — Round 33 BP2 fix: removed user-facing
                          "Mediterranean" option per Sir's locked single-axis rule. The word
                          "Mediterranean" as a clinical / dietary framing is FORBIDDEN drift.
                          Existing recipe data retains the cuisine tag for type safety but
                          patients no longer see it as a selectable label. Greek + Middle
                          Eastern remain as regional cuisine substitutes. */}
                      <option value="greek">Greek — ग्रीक (olive oil, fish, herbs, fresh veg)</option>
                      <option value="middle_eastern">Middle Eastern — मध्य पूर्व (kebabs, yogurt, mezze)</option>
                  </optgroup>
                  <optgroup label={w.cuisineGroupPrinciple}>
                      <option value="ayurvedic">Ayurvedic — आयुर्वेदिक (Tridoshic, organ-clock-aligned)</option>
                  </optgroup>
                  <option value="none">Any / Auto (legacy)</option>
                </select>
            </div>
             <div className="md:col-span-2">
                <label htmlFor="allergies" className="block text-sm font-medium text-[#2D5A3D] dark:text-slate-300">{w.labelAllergies}</label>
                 <div className="relative mt-1">
                    <input type="text" name="allergies" id="allergies" value={userData.allergies} onChange={handleChange} className="ui-input block w-full pr-12" placeholder={w.allergiesPlaceholder} />
                </div>
                {userData.dietType && DIET_IMPLIED_ALLERGIES[userData.dietType]?.length > 0 && (
                  <p className="text-[12px] text-[#C9963A] mt-1.5 italic">{w.dietImpliedNote}</p>
                )}
            </div>
             <div className="md:col-span-2">
                 <label htmlFor="preferences" className="block text-sm font-medium text-[#2D5A3D] dark:text-slate-300">{w.labelPreferences}</label>
                 <div className="relative mt-1">
                    <textarea name="preferences" id="preferences" value={userData.preferences} onChange={handleChange} rows={2} className="ui-input block w-full pr-12" placeholder={w.preferencesPlaceholder}></textarea>
                </div>
            </div>
        </div>
      </Section>
      
      <Section title={w.sectionTargets} isOpen={openSections.targets} onToggle={() => toggleSection('targets')} id="targets-dates">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
                <button type="button" onClick={() => setIsMacroModalOpen(true)} className="w-full text-left p-4 bg-[#EDE7D9] rounded-lg hover:bg-[#EDE7D9] border">
                    <p className="text-sm font-medium text-[#2D5A3D]">{w.labelMacro}</p>
                    <p className="font-semibold text-[#2D5A3D]">{userData.macroDistribution || 'Balanced/Default'}</p>
                </button>
            </div>
            <div>
                <label htmlFor="startDate" className="block text-sm font-medium text-[#2D5A3D]">{w.labelStartDate}</label>
                <input type="date" name="startDate" id="startDate" value={userData.startDate} onChange={handleChange} className="ui-input mt-1 w-full" />
                <p className="text-xs text-[#7A9A82] mt-1">{w.endDateNote(endDate || '...')}</p>
            </div>
        </div>
      </Section>

      <div className="pt-6 border-t border-[#EDE7D9] space-y-4">
        <div className="flex flex-col sm:flex-row items-center justify-end gap-4">
            <button type="submit" disabled={isLoading} className="ui-button-primary w-full sm:w-auto">
                {isLoading ? w.btnGenerating : w.btnGenerate}
            </button>
        </div>
      </div>

       <MacroDistributionSelector 
        isOpen={isMacroModalOpen}
        onClose={() => setIsMacroModalOpen(false)}
        onSelect={(selection) => {
            onDataChange(prev => ({...prev, macroDistribution: selection}));
            setIsMacroModalOpen(false);
        }}
        currentSelection={userData.macroDistribution || 'Balanced/Default'}
      />
    </form>
  );
};
