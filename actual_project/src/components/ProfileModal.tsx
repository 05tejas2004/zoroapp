import React, { useState, useRef, useEffect } from 'react';
// Tier 2 🔒 — icons via Phosphor web font (ph-*); lucide-react removed from this modal
import type { UserData, PrimaryNutrient, SecondaryNutrient, Theme, UnitSystem } from '../types';
import { DIET_TYPE_OPTIONS, vegModeForDietType } from '../types';
import ShoppingList from './ShoppingList';
// R103 (2026-06-02) — Sir's directive: replace optional user 4-digit PIN with
// the clinician clearance PIN (the same PIN Dr. Srinivas hands the patient in
// person to unlock Caring Mode / hands-off auto-protocol gating). Entering the
// correct PIN permanently unlocks all auto-protocol surfaces on this device.
import { verifyClinicianPin, setCaringModeCleared, isCaringModeCleared, clearCaringModeClearance, getCaringModeClearedAt } from '../utils/caringMode';
import { CLINIC_CONFIG } from '../data/clinicConfig';

type ProfileTab = 'personal' | 'health' | 'nutrition' | 'app' | 'privacy';

// R102+ (2026-06-02) — Sir's directive: Profile/Settings 5 tabs must show in
// all 4 languages (en/hi/te/kn). Previously only en+hi were present.
type ProfileLang = 'en' | 'hi' | 'te' | 'kn';
const TABS: { id: ProfileTab; label: Record<ProfileLang, string>; icon: string }[] = [
  { id: 'personal',  label: { en: 'Personal',  hi: 'व्यक्तिगत', te: 'వ్యక్తిగతం', kn: 'ವೈಯಕ್ತಿಕ' }, icon: 'ph-user' },
  { id: 'health',    label: { en: 'Health',    hi: 'स्वास्थ्य',  te: 'ఆరోగ్యం',    kn: 'ಆರೋಗ್ಯ' },     icon: 'ph-heartbeat' },
  { id: 'nutrition', label: { en: 'Nutrition', hi: 'पोषण',       te: 'పోషణ',       kn: 'ಪೋಷಣೆ' },    icon: 'ph-fork-knife' },
  { id: 'app',       label: { en: 'App',       hi: 'ऐप',         te: 'యాప్',       kn: 'ಆ್ಯಪ್' },     icon: 'ph-gear' },
  { id: 'privacy',   label: { en: 'Privacy',   hi: 'गोपनीयता',    te: 'గోప్యత',     kn: 'ಗೌಪ್ಯತೆ' },   icon: 'ph-shield-check' },
];

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  userData: UserData;
  onUserDataChange: (newUserData: UserData) => void;
  profilePicture: string | null;
  onProfilePictureChange: (dataUrl: string | null) => void;
  onAppReset: () => void;
  unitSystem: UnitSystem;
  onUnitSystemChange: (system: UnitSystem) => void;
  theme: Theme;
  onThemeChange: (theme: Theme) => void;
  voice: string | null;
  onVoiceChange: (voice: string) => void;
  connectedSocials: string[];
  onToggleSocial: (socialId: string) => void;
  primaryNutrient: PrimaryNutrient;
  onPrimaryNutrientChange: (nutrient: PrimaryNutrient) => void;
  secondaryNutrients: SecondaryNutrient[];
  onSecondaryNutrientsChange: (nutrients: SecondaryNutrient[]) => void;
}

const voices = {
  female: [
    { id: 'Kore', name: 'Kore' },
    { id: 'Zephyr', name: 'Zephyr' },
  ],
  male: [
    { id: 'Puck', name: 'Puck' },
    { id: 'Charon', name: 'Charon' },
    { id: 'Fenrir', name: 'Fenrir' },
  ],
};

// R-cleanup (2026-06-06): PRIMARY/SECONDARY_NUTRIENT_OPTIONS removed.
// The nutrient-selection UI was removed per Sir (2026-05-21); these arrays were
// unreferenced and held off-framework MyFitnessPal-style descriptions (Rule 4 — they
// referenced calorie/weight tracking + framed saturated fat as a cardiovascular concern).
// PrimaryNutrient/SecondaryNutrient types are kept (props/state still wired for stored values).

// Sir's directive (2026-05-22): PrivacyToggle removed — only used by 4 social
// toggles (Make profile public / Flashboard / Share recipes / Share workouts)
// which were deleted as out-of-scope for a clinical chronic-disease app.

// R102+ (2026-06-02) — Sir's directive: Profile/Settings INTERNAL field labels
// must localize per chosen language (not just tab labels). Comprehensive
// 4-lang dictionary for Personal + Health tabs.
const L: Record<ProfileLang, {
  accountInfo: string;
  fullName: string;
  fullNamePh: string;
  healingStarted: string;
  healingStartedNote: string;
  healthProfile: string;
  age: string;
  gender: string;
  male: string;
  female: string;
  other: string;
  weight: string;
  height: string;
  activityLevel: string;
  activityResting: string;
  activityLight: string;
  activityModerate: string;
  activityActive: string;
  activityVeryActive: string;
  healingGoal: string;
  goalReverseDiabetes: string;
  goalReverseFattyLiver: string;
  goalImproveHeart: string;
  goalImprovePcos: string;
  goalImproveThyroid: string;
  goalReduceInflammation: string;
  goalHealthyWeight: string;
  goalGeneralHealing: string;
  dietType: string;
  religion: string;
  religionNone: string;
  allergies: string;
  allergiesPh: string;
  conditions: string;
  conditionsPh: string;
  medications: string;
  medicationsPh: string;
  // R102+ — App tab
  appearance: string;
  theme: string;
  themeApplyNote: string;
  themeLight: string;
  themeDark: string;
  themeSystem: string;
  appSettings: string;
  language: string;
  languageNote: string;
  active: string;
  unitSystem: string;
  unitSystemNote: string;
  metric: string;
  imperial: string;
  // R102+ — Nutrition tab
  resources: string;
  viewShoppingList: string;
  shoppingListNote: string;
  // R102+ — Privacy tab
  dataStaysHere: string;
  dataStaysHereBody: string;
  dpdpaAligned: string;
  noTracking: string;
  worksOffline: string;
  shareWithFriends: string;
  appLock: string;
  copyInvite: string;
  // R102+ — bottom buttons
  saveChanges: string;
  changesSaved: string;
  yourAccount: string;
  profileSettings: string;
  // R103 — Doctor's Hands-Off Clearance Key (replaces optional App Lock PIN)
  drUnlockTitle: string;
  drUnlockNote: string;
  drUnlockPlaceholder: string;
  drUnlockButton: string;
  drUnlockedHeading: string;
  drUnlockedOn: string;
  drUnlockReLock: string;
  drUnlockSuccess: string;
  drUnlockFailed: string;
  drUnlockContact: string;
  // R103+ — Diet Type + Religion options (per Rule 12 — all 4 langs same edit)
  dietHealFromRoot: string;
  dietVegetarian: string;
  dietEggetarian: string;
  dietNonVeg: string;
  dietPescatarian: string;
  dietJain: string;
  relHindu: string;
  relMuslim: string;
  relSikh: string;
  relJain: string;
  relChristian: string;
  relBuddhist: string;
  // R104 (2026-06-08) — Privacy tab remaining hardcoded-EN fixes (Rule 12)
  shareFamilySub: string;
  shareInviteText: string;
  shareCopied: string;
  shareCopyFail: string;
  dangerZoneTitle: string;
  dangerZoneBody: string;
  dangerZoneReset: string;
}> = {
  en: {
    accountInfo: 'Account Information',
    fullName: 'Full Name',
    fullNamePh: 'Your Name',
    healingStarted: 'Healing Journey Started',
    healingStartedNote: '🌱 Drives your 90-day Heal From The Root timeline.',
    healthProfile: 'Health Profile',
    age: 'Age',
    gender: 'Gender',
    male: 'Male',
    female: 'Female',
    other: 'Other',
    weight: 'Weight',
    height: 'Height',
    activityLevel: 'Activity Level',
    activityResting: 'Mostly resting (recovery phase)',
    activityLight: 'Daily walking only',
    activityModerate: 'Walking + light exercise',
    activityActive: 'Regular exercise (4-6x / week)',
    activityVeryActive: 'Active athlete (daily training)',
    healingGoal: 'Healing Goal',
    goalReverseDiabetes: 'Reverse Type 2 Diabetes',
    goalReverseFattyLiver: 'Reverse Fatty Liver (MASLD)',
    goalImproveHeart: 'Improve Cardiovascular Health',
    goalImprovePcos: 'Improve PCOS / Hormonal Balance',
    goalImproveThyroid: 'Improve Thyroid Function',
    goalReduceInflammation: 'Reduce Chronic Inflammation',
    goalHealthyWeight: 'Achieve Healthy Weight',
    goalGeneralHealing: 'General Healing & Wellbeing',
    dietType: 'Diet Type',
    religion: 'Religion (optional)',
    religionNone: 'Prefer not to say',
    allergies: 'Allergies',
    allergiesPh: 'e.g. peanuts, shellfish',
    conditions: 'Conditions (PCOS, diabetes, etc.)',
    conditionsPh: 'e.g. PCOS, hypothyroid',
    medications: 'Medications & Supplements',
    medicationsPh: 'e.g. Metformin 500 mg',
    appearance: 'Appearance',
    theme: 'Theme',
    themeApplyNote: 'Changes apply immediately. No need to save.',
    themeLight: 'Light',
    themeDark: 'Dark',
    themeSystem: 'System',
    appSettings: 'App Settings',
    language: 'Language',
    languageNote: 'Choose your preferred language. App will reload to apply the change.',
    active: '✓ Active',
    unitSystem: 'Unit System',
    unitSystemNote: 'Used for weight, height, and body measurements throughout the app.',
    metric: 'Metric',
    imperial: 'Imperial',
    resources: 'Resources',
    viewShoppingList: 'View Online Shopping List',
    shoppingListNote: 'Get recommendations for supplements, protein powders, and herbal products with links to purchase in your country.',
    dataStaysHere: 'Your data stays on this device 🔒',
    dataStaysHereBody: 'Every meal, lab value, lesson, and journal entry lives only in your phone\'s local storage. Zoro NutriDiet has no server, no cloud sync, no third-party tracking.',
    dpdpaAligned: '✓ DPDPA-aligned',
    noTracking: '✓ No tracking',
    worksOffline: '✓ Works offline',
    shareWithFriends: 'Share With Friends',
    appLock: 'App Lock (Optional)',
    copyInvite: '🔗 Copy Invite Link',
    saveChanges: 'Save Changes',
    changesSaved: 'Changes Saved!',
    yourAccount: 'Your account',
    profileSettings: 'Profile & Settings',
    drUnlockTitle: "Doctor's Unlock Key",
    drUnlockNote: 'Enter the PIN Dr. Srinivas gave you in person to permanently unlock the auto-protocol features on this device. This is the same key used to clear Caring Mode (pregnancy / advanced condition handoff).',
    drUnlockPlaceholder: 'Enter doctor PIN',
    drUnlockButton: 'Unlock',
    drUnlockedHeading: '🔓 Unlocked by Dr. Srinivas',
    drUnlockedOn: 'Unlocked on',
    drUnlockReLock: 'Re-lock device',
    drUnlockSuccess: '✓ Unlocked! All auto-protocol features now available.',
    drUnlockFailed: 'PIN incorrect.',
    drUnlockContact: 'Please contact clinic: 9993339383',
    dietHealFromRoot: '🌱 Heal From The Root Protocol',
    dietVegetarian: 'Vegetarian (lacto)',
    dietEggetarian: 'Eggetarian (veg + eggs)',
    dietNonVeg: 'Non-vegetarian',
    dietPescatarian: 'Pescatarian (veg + fish)',
    dietJain: 'Jain (no root vegetables)',
    relHindu: 'Hindu',
    relMuslim: 'Muslim',
    relSikh: 'Sikh',
    relJain: 'Jain',
    relChristian: 'Christian',
    relBuddhist: 'Buddhist',
    shareFamilySub: 'Invite family + friends to start their healing journey. No signup needed.',
    shareInviteText: "I'm using Zoro NutriDiet — Dr. Srinivas Patel Punyala's 'Heal From The Root' app. 50 peer-reviewed lessons + diet plans, all free. Try it: ",
    shareCopied: 'Invite link copied ✓',
    shareCopyFail: 'Copy failed. Long-press to copy: ',
    dangerZoneTitle: 'Danger Zone',
    dangerZoneBody: 'Resetting your app data will permanently delete all logged meals, journal entries, settings, and profile information. This cannot be undone.',
    dangerZoneReset: 'Reset All App Data',
  },
  hi: {
    accountInfo: 'खाता जानकारी',
    fullName: 'पूरा नाम',
    fullNamePh: 'आपका नाम',
    healingStarted: 'Healing यात्रा शुरू हुई',
    healingStartedNote: '🌱 आपकी 90-दिन Heal From The Root timeline इसी से चलती है।',
    healthProfile: 'स्वास्थ्य प्रोफ़ाइल',
    age: 'उम्र',
    gender: 'लिंग',
    male: 'पुरुष',
    female: 'महिला',
    other: 'अन्य',
    weight: 'वज़न',
    height: 'ऊँचाई',
    activityLevel: 'गतिविधि स्तर',
    activityResting: 'ज़्यादातर आराम (recovery phase)',
    activityLight: 'केवल daily walking',
    activityModerate: 'Walking + हल्का व्यायाम',
    activityActive: 'नियमित व्यायाम (हफ़्ते में 4-6 बार)',
    activityVeryActive: 'सक्रिय athlete (रोज़ training)',
    healingGoal: 'Healing लक्ष्य',
    goalReverseDiabetes: 'Type 2 Diabetes reverse करना',
    goalReverseFattyLiver: 'Fatty Liver (MASLD) reverse करना',
    goalImproveHeart: 'हृदय स्वास्थ्य सुधार',
    goalImprovePcos: 'PCOS / Hormonal Balance सुधार',
    goalImproveThyroid: 'Thyroid कार्य सुधार',
    goalReduceInflammation: 'पुरानी सूजन कम करना',
    goalHealthyWeight: 'स्वस्थ वज़न पाना',
    goalGeneralHealing: 'सामान्य Healing और कल्याण',
    dietType: 'आहार प्रकार',
    religion: 'धर्म (वैकल्पिक)',
    religionNone: 'नहीं बताना चाहता / चाहती',
    allergies: 'एलर्जी',
    allergiesPh: 'जैसे peanuts, shellfish',
    conditions: 'स्थितियाँ (PCOS, diabetes, etc.)',
    conditionsPh: 'जैसे PCOS, hypothyroid',
    medications: 'दवाएँ और Supplements',
    medicationsPh: 'जैसे Metformin 500 mg',
    appearance: 'दिखावट',
    theme: 'थीम',
    themeApplyNote: 'बदलाव तुरंत लागू होते हैं। Save करने की ज़रूरत नहीं।',
    themeLight: 'Light',
    themeDark: 'Dark',
    themeSystem: 'System',
    appSettings: 'App Settings',
    language: 'भाषा',
    languageNote: 'अपनी पसंदीदा भाषा चुनें। बदलाव लागू करने के लिए app reload होगा।',
    active: '✓ Active',
    unitSystem: 'Unit System',
    unitSystemNote: 'वज़न, ऊँचाई और body measurements के लिए पूरे app में उपयोग होता है।',
    metric: 'Metric',
    imperial: 'Imperial',
    resources: 'संसाधन',
    viewShoppingList: 'Online Shopping List देखें',
    shoppingListNote: 'Supplements, protein powders, और herbal products के लिए recommendations पाएँ — आपके देश में खरीदने के links के साथ।',
    dataStaysHere: 'आपका data इसी device पर रहता है 🔒',
    dataStaysHereBody: 'हर meal, lab value, lesson, और journal entry सिर्फ़ आपके phone में रहती है — local storage के अंदर, बस। Zoro NutriDiet में कोई server नहीं, कोई cloud sync नहीं, कोई third-party tracking नहीं।',
    dpdpaAligned: '✓ DPDPA-aligned',
    noTracking: '✓ कोई tracking नहीं',
    worksOffline: '✓ Offline काम करता है',
    shareWithFriends: 'दोस्तों को share करें',
    appLock: 'App Lock (वैकल्पिक)',
    copyInvite: '🔗 Invite link copy करें',
    saveChanges: 'बदलाव Save करें',
    changesSaved: 'बदलाव Save हुए!',
    yourAccount: 'आपका खाता',
    profileSettings: 'Profile और Settings',
    drUnlockTitle: 'Doctor Unlock Key',
    drUnlockNote: 'Dr. Srinivas ने आपको आमने-सामने जो PIN दिया था, यहाँ डालें — auto-protocol features को इस device पर हमेशा के लिए unlock करने के लिए। यही key Caring Mode (pregnancy / advanced condition handoff) clear करने में भी use होती है।',
    drUnlockPlaceholder: 'Doctor PIN डालें',
    drUnlockButton: 'Unlock करें',
    drUnlockedHeading: '🔓 Dr. Srinivas द्वारा Unlocked',
    drUnlockedOn: 'Unlock किया गया',
    drUnlockReLock: 'Device फिर से lock करें',
    drUnlockSuccess: '✓ Unlocked! सारे auto-protocol features अब उपलब्ध हैं।',
    drUnlockFailed: 'PIN गलत है।',
    drUnlockContact: 'कृपया clinic से संपर्क करें: 9993339383',
    dietHealFromRoot: '🌱 Heal From The Root Protocol',
    dietVegetarian: 'शाकाहारी (दूध)',
    dietEggetarian: 'शाकाहारी + अंडे',
    dietNonVeg: 'मांसाहारी',
    dietPescatarian: 'शाकाहारी + मछली',
    dietJain: 'जैन (कंद नहीं)',
    relHindu: 'हिन्दू',
    relMuslim: 'मुस्लिम',
    relSikh: 'सिख',
    relJain: 'जैन',
    relChristian: 'ईसाई',
    relBuddhist: 'बौद्ध',
    shareFamilySub: 'परिवार + दोस्तों को healing यात्रा शुरू करने के लिए invite करें। उन्हें signup की ज़रूरत नहीं।',
    shareInviteText: "मैं Zoro NutriDiet use कर रहा हूँ — Dr. Srinivas Patel Punyala की 'Heal From The Root' app। 50 peer-reviewed lessons + diet plans बिल्कुल मुफ़्त। Try करें: ",
    shareCopied: 'Invite link copy हुआ ✓',
    shareCopyFail: 'Copy नहीं हुआ। Long-press करें: ',
    dangerZoneTitle: 'खतरनाक क्षेत्र',
    dangerZoneBody: 'App data reset करने पर सभी logged meals, journal entries, settings और profile हमेशा के लिए delete हो जाएंगे। यह वापस नहीं होगा।',
    dangerZoneReset: 'सारा App Data Reset करें',
  },
  te: {
    accountInfo: 'ఖాతా సమాచారం',
    fullName: 'పూర్తి పేరు',
    fullNamePh: 'మీ పేరు',
    healingStarted: 'Healing ప్రయాణం మొదలైంది',
    healingStartedNote: '🌱 మీ 90-రోజుల Heal From The Root timeline దీని ఆధారంగా ఉంటుంది.',
    healthProfile: 'ఆరోగ్య ప్రొఫైల్',
    age: 'వయస్సు',
    gender: 'లింగం',
    male: 'పురుషుడు',
    female: 'స్త్రీ',
    other: 'ఇతర',
    weight: 'బరువు',
    height: 'ఎత్తు',
    activityLevel: 'శారీరక శ్రమ స్థాయి',
    activityResting: 'ఎక్కువగా విశ్రాంతి (recovery phase)',
    activityLight: 'రోజువారీ walking మాత్రమే',
    activityModerate: 'Walking + తేలికపాటి వ్యాయామం',
    activityActive: 'క్రమం తప్పకుండా వ్యాయామం (వారానికి 4-6 సార్లు)',
    activityVeryActive: 'క్రియాశీల athlete (రోజువారీ training)',
    healingGoal: 'Healing లక్ష్యం',
    goalReverseDiabetes: 'Type 2 Diabetes ను reverse చేయడం',
    goalReverseFattyLiver: 'Fatty Liver (MASLD) ను reverse చేయడం',
    goalImproveHeart: 'గుండె ఆరోగ్యాన్ని మెరుగుపరచడం',
    goalImprovePcos: 'PCOS / Hormonal సమతుల్యత మెరుగుపరచడం',
    goalImproveThyroid: 'Thyroid పనితీరు మెరుగుపరచడం',
    goalReduceInflammation: 'దీర్ఘకాలిక inflammation తగ్గించడం',
    goalHealthyWeight: 'ఆరోగ్యకరమైన బరువు సాధించడం',
    goalGeneralHealing: 'సాధారణ Healing మరియు శ్రేయస్సు',
    dietType: 'ఆహార రకం',
    religion: 'మతం (ఐచ్ఛికం)',
    religionNone: 'చెప్పడానికి ఇష్టపడను',
    allergies: 'అలెర్జీలు',
    allergiesPh: 'ఉదా. peanuts, shellfish',
    conditions: 'పరిస్థితులు (PCOS, diabetes, etc.)',
    conditionsPh: 'ఉదా. PCOS, hypothyroid',
    medications: 'మందులు మరియు Supplements',
    medicationsPh: 'ఉదా. Metformin 500 mg',
    appearance: 'రూపం',
    theme: 'థీమ్',
    themeApplyNote: 'మార్పులు వెంటనే అమలవుతాయి. Save చేయాల్సిన అవసరం లేదు.',
    themeLight: 'Light',
    themeDark: 'Dark',
    themeSystem: 'System',
    appSettings: 'App Settings',
    language: 'భాష',
    languageNote: 'మీకు నచ్చిన భాషను ఎంచుకోండి. మార్పును అమలు చేయడానికి app reload అవుతుంది.',
    active: '✓ Active',
    unitSystem: 'కొలత పద్ధతి',
    unitSystemNote: 'బరువు, ఎత్తు మరియు body measurements కోసం యాప్ అంతటా ఉపయోగిస్తారు.',
    metric: 'Metric',
    imperial: 'Imperial',
    resources: 'వనరులు',
    viewShoppingList: 'Online Shopping List చూడండి',
    shoppingListNote: 'Supplements, protein powders, మరియు herbal products కోసం సిఫార్సులు పొందండి — మీ దేశంలో కొనుగోలు చేయడానికి links తో.',
    dataStaysHere: 'మీ data ఈ device లోనే ఉంటుంది 🔒',
    dataStaysHereBody: 'ప్రతి meal, lab value, lesson, మరియు journal entry కేవలం మీ phone లోనే ఉంటుంది — local storage లో, అంతే. Zoro NutriDiet లో server లేదు, cloud sync లేదు, third-party tracking లేదు.',
    dpdpaAligned: '✓ DPDPA-aligned',
    noTracking: '✓ tracking లేదు',
    worksOffline: '✓ Offline పని చేస్తుంది',
    shareWithFriends: 'స్నేహితులతో share చేయండి',
    appLock: 'App Lock (ఐచ్ఛికం)',
    copyInvite: '🔗 Invite link copy చేయండి',
    saveChanges: 'మార్పులు Save చేయండి',
    changesSaved: 'మార్పులు Save అయ్యాయి!',
    yourAccount: 'మీ ఖాతా',
    profileSettings: 'Profile మరియు Settings',
    drUnlockTitle: 'Doctor Unlock Key',
    drUnlockNote: 'Dr. Srinivas మీకు ముఖాముఖి ఇచ్చిన PIN ను ఇక్కడ నమోదు చేయండి — ఈ device లో auto-protocol features ను శాశ్వతంగా unlock చేయడానికి. ఇదే key Caring Mode (pregnancy / advanced condition handoff) clear చేయడానికి కూడా ఉపయోగపడుతుంది.',
    drUnlockPlaceholder: 'Doctor PIN నమోదు చేయండి',
    drUnlockButton: 'Unlock చేయండి',
    drUnlockedHeading: '🔓 Dr. Srinivas చేత Unlocked',
    drUnlockedOn: 'Unlock చేయబడింది',
    drUnlockReLock: 'Device ను మళ్ళీ lock చేయండి',
    drUnlockSuccess: '✓ Unlocked! అన్ని auto-protocol features ఇప్పుడు అందుబాటులో ఉన్నాయి.',
    drUnlockFailed: 'PIN తప్పు.',
    drUnlockContact: 'దయచేసి clinic ను సంప్రదించండి: 9993339383',
    dietHealFromRoot: '🌱 Heal From The Root Protocol',
    dietVegetarian: 'శాకాహారం (పాలు)',
    dietEggetarian: 'శాకాహారం + గుడ్లు',
    dietNonVeg: 'మాంసాహారం',
    dietPescatarian: 'శాకాహారం + చేప',
    dietJain: 'జైన (కంద కూరగాయలు లేకుండా)',
    relHindu: 'హిందూ',
    relMuslim: 'ముస్లిం',
    relSikh: 'సిక్ఖు',
    relJain: 'జైనుడు',
    relChristian: 'క్రైస్తవ',
    relBuddhist: 'బౌద్ధ',
    shareFamilySub: 'కుటుంబం + స్నేహితులను వారి healing ప్రయాణం మొదలుపెట్టమని invite చేయండి. Sign up అవసరం లేదు.',
    shareInviteText: "నేను Zoro NutriDiet వాడుతున్నాను — Dr. Srinivas Patel Punyala యొక్క 'Heal From The Root' app. 50 peer-reviewed lessons + diet plans అన్నీ ఉచితం. Try చేయండి: ",
    shareCopied: 'Invite link copy అయింది ✓',
    shareCopyFail: 'Copy కాలేదు. Long-press చేయండి: ',
    dangerZoneTitle: 'ప్రమాద జోన్',
    dangerZoneBody: 'App data reset చేస్తే అన్ని meals, journal entries, settings మరియు profile శాశ్వతంగా తొలగిపోతాయి. ఇది రద్దు చేయలేరు.',
    dangerZoneReset: 'App Data మొత్తం Reset చేయి',
  },
  kn: {
    accountInfo: 'ಖಾತೆ ಮಾಹಿತಿ',
    fullName: 'ಪೂರ್ಣ ಹೆಸರು',
    fullNamePh: 'ನಿಮ್ಮ ಹೆಸರು',
    healingStarted: 'Healing ಪ್ರಯಾಣ ಆರಂಭವಾಯಿತು',
    healingStartedNote: '🌱 ನಿಮ್ಮ 90-ದಿನಗಳ Heal From The Root timeline ಇದರ ಆಧಾರದ ಮೇಲೆ ನಡೆಯುತ್ತದೆ.',
    healthProfile: 'ಆರೋಗ್ಯ ಪ್ರೊಫೈಲ್',
    age: 'ವಯಸ್ಸು',
    gender: 'ಲಿಂಗ',
    male: 'ಪುರುಷ',
    female: 'ಸ್ತ್ರೀ',
    other: 'ಇತರ',
    weight: 'ತೂಕ',
    height: 'ಎತ್ತರ',
    activityLevel: 'ಚಟುವಟಿಕೆ ಮಟ್ಟ',
    activityResting: 'ಹೆಚ್ಚಾಗಿ ವಿಶ್ರಾಂತಿ (recovery phase)',
    activityLight: 'ದೈನಂದಿನ walking ಮಾತ್ರ',
    activityModerate: 'Walking + ಲಘು ವ್ಯಾಯಾಮ',
    activityActive: 'ನಿಯಮಿತ ವ್ಯಾಯಾಮ (ವಾರಕ್ಕೆ 4-6 ಬಾರಿ)',
    activityVeryActive: 'ಸಕ್ರಿಯ athlete (ದೈನಂದಿನ training)',
    healingGoal: 'Healing ಗುರಿ',
    goalReverseDiabetes: 'Type 2 Diabetes ಅನ್ನು reverse ಮಾಡುವುದು',
    goalReverseFattyLiver: 'Fatty Liver (MASLD) ಅನ್ನು reverse ಮಾಡುವುದು',
    goalImproveHeart: 'ಹೃದಯ ಆರೋಗ್ಯ ಸುಧಾರಿಸುವುದು',
    goalImprovePcos: 'PCOS / Hormonal ಸಮತೋಲನ ಸುಧಾರಿಸುವುದು',
    goalImproveThyroid: 'Thyroid ಕಾರ್ಯ ಸುಧಾರಿಸುವುದು',
    goalReduceInflammation: 'ದೀರ್ಘಕಾಲಿಕ inflammation ಕಡಿಮೆ ಮಾಡುವುದು',
    goalHealthyWeight: 'ಆರೋಗ್ಯಕರ ತೂಕ ಸಾಧಿಸುವುದು',
    goalGeneralHealing: 'ಸಾಮಾನ್ಯ Healing ಮತ್ತು ಯೋಗಕ್ಷೇಮ',
    dietType: 'ಆಹಾರ ಪ್ರಕಾರ',
    religion: 'ಧರ್ಮ (ಐಚ್ಛಿಕ)',
    religionNone: 'ಹೇಳಲು ಇಷ್ಟವಿಲ್ಲ',
    allergies: 'ಅಲರ್ಜಿಗಳು',
    allergiesPh: 'ಉದಾ. peanuts, shellfish',
    conditions: 'ಪರಿಸ್ಥಿತಿಗಳು (PCOS, diabetes, etc.)',
    conditionsPh: 'ಉದಾ. PCOS, hypothyroid',
    medications: 'ಔಷಧಗಳು ಮತ್ತು Supplements',
    medicationsPh: 'ಉದಾ. Metformin 500 mg',
    appearance: 'ರೂಪ',
    theme: 'ಥೀಮ್',
    themeApplyNote: 'ಬದಲಾವಣೆಗಳು ತಕ್ಷಣ ಅನ್ವಯವಾಗುತ್ತವೆ. Save ಮಾಡುವ ಅಗತ್ಯವಿಲ್ಲ.',
    themeLight: 'Light',
    themeDark: 'Dark',
    themeSystem: 'System',
    appSettings: 'App Settings',
    language: 'ಭಾಷೆ',
    languageNote: 'ನಿಮ್ಮ ಆದ್ಯತೆಯ ಭಾಷೆ ಆಯ್ಕೆ ಮಾಡಿ. ಬದಲಾವಣೆ ಅನ್ವಯಿಸಲು app reload ಆಗುತ್ತದೆ.',
    active: '✓ Active',
    unitSystem: 'ಅಳತೆ ಪದ್ಧತಿ',
    unitSystemNote: 'ತೂಕ, ಎತ್ತರ ಮತ್ತು body measurements ಗಾಗಿ ಇಡೀ app ನಲ್ಲಿ ಬಳಸಲಾಗುತ್ತದೆ.',
    metric: 'Metric',
    imperial: 'Imperial',
    resources: 'ಸಂಪನ್ಮೂಲಗಳು',
    viewShoppingList: 'Online Shopping List ನೋಡಿ',
    shoppingListNote: 'Supplements, protein powders, ಮತ್ತು herbal products ಗಾಗಿ ಶಿಫಾರಸುಗಳನ್ನು ಪಡೆಯಿರಿ — ನಿಮ್ಮ ದೇಶದಲ್ಲಿ ಖರೀದಿಸಲು links ಜೊತೆ.',
    dataStaysHere: 'ನಿಮ್ಮ data ಈ device ನಲ್ಲೇ ಉಳಿಯುತ್ತದೆ 🔒',
    dataStaysHereBody: 'ಪ್ರತಿ meal, lab value, lesson, ಮತ್ತು journal entry ಕೇವಲ ನಿಮ್ಮ phone ನಲ್ಲೇ ಉಳಿಯುತ್ತದೆ — local storage ನಲ್ಲಿ, ಅಷ್ಟೇ. Zoro NutriDiet ನಲ್ಲಿ ಯಾವುದೇ server ಇಲ್ಲ, cloud sync ಇಲ್ಲ, third-party tracking ಇಲ್ಲ.',
    dpdpaAligned: '✓ DPDPA-aligned',
    noTracking: '✓ tracking ಇಲ್ಲ',
    worksOffline: '✓ Offline ಕೆಲಸ ಮಾಡುತ್ತದೆ',
    shareWithFriends: 'ಸ್ನೇಹಿತರೊಂದಿಗೆ share ಮಾಡಿ',
    appLock: 'App Lock (ಐಚ್ಛಿಕ)',
    copyInvite: '🔗 Invite link copy ಮಾಡಿ',
    saveChanges: 'ಬದಲಾವಣೆಗಳನ್ನು Save ಮಾಡಿ',
    changesSaved: 'ಬದಲಾವಣೆಗಳು Save ಆಗಿವೆ!',
    yourAccount: 'ನಿಮ್ಮ ಖಾತೆ',
    profileSettings: 'Profile ಮತ್ತು Settings',
    drUnlockTitle: 'Doctor Unlock Key',
    drUnlockNote: 'Dr. Srinivas ಅವರು ನಿಮಗೆ ಮುಖಾಮುಖಿಯಾಗಿ ನೀಡಿದ PIN ಅನ್ನು ಇಲ್ಲಿ ನಮೂದಿಸಿ — ಈ device ನಲ್ಲಿ auto-protocol features ಅನ್ನು ಶಾಶ್ವತವಾಗಿ unlock ಮಾಡಲು. ಇದೇ key Caring Mode (pregnancy / advanced condition handoff) clear ಮಾಡಲು ಸಹ ಬಳಸಲಾಗುತ್ತದೆ.',
    drUnlockPlaceholder: 'Doctor PIN ನಮೂದಿಸಿ',
    drUnlockButton: 'Unlock ಮಾಡಿ',
    drUnlockedHeading: '🔓 Dr. Srinivas ಅವರಿಂದ Unlocked',
    drUnlockedOn: 'Unlock ಆಗಿದೆ',
    drUnlockReLock: 'Device ಅನ್ನು ಮತ್ತೆ lock ಮಾಡಿ',
    drUnlockSuccess: '✓ Unlocked! ಎಲ್ಲಾ auto-protocol features ಈಗ ಲಭ್ಯ.',
    drUnlockFailed: 'PIN ತಪ್ಪು.',
    drUnlockContact: 'ದಯವಿಟ್ಟು clinic ಅನ್ನು ಸಂಪರ್ಕಿಸಿ: 9993339383',
    dietHealFromRoot: '🌱 Heal From The Root Protocol',
    dietVegetarian: 'ಶಾಕಾಹಾರಿ (ಹಾಲು)',
    dietEggetarian: 'ಶಾಕಾಹಾರಿ + ಮೊಟ್ಟೆ',
    dietNonVeg: 'ಮಾಂಸಾಹಾರಿ',
    dietPescatarian: 'ಶಾಕಾಹಾರಿ + ಮೀನು',
    dietJain: 'ಜೈನ (ಗಡ್ಡೆ ತರಕಾರಿಗಳಿಲ್ಲ)',
    relHindu: 'ಹಿಂದೂ',
    relMuslim: 'ಮುಸ್ಲಿಂ',
    relSikh: 'ಸಿಖ್',
    relJain: 'ಜೈನ',
    relChristian: 'ಕ್ರಿಶ್ಚಿಯನ್',
    relBuddhist: 'ಬೌದ್ಧ',
    shareFamilySub: 'ಕುಟುಂಬ + ಸ್ನೇಹಿತರನ್ನು ಅವರ healing ಪ್ರಯಾಣ ಆರಂಭಿಸಲು invite ಮಾಡಿ. Sign up ಅಗತ್ಯವಿಲ್ಲ.',
    shareInviteText: "ನಾನು Zoro NutriDiet ಬಳಸುತ್ತಿದ್ದೇನೆ — Dr. Srinivas Patel Punyala ರ 'Heal From The Root' app. 50 peer-reviewed lessons + diet plans ಎಲ್ಲಾ ಉಚಿತ. Try ಮಾಡಿ: ",
    shareCopied: 'Invite link copy ಆಯಿತು ✓',
    shareCopyFail: 'Copy ಆಗಲಿಲ್ಲ. Long-press ಮಾಡಿ: ',
    dangerZoneTitle: 'ಅಪಾಯ ವಲಯ',
    dangerZoneBody: 'App data reset ಮಾಡಿದರೆ ಎಲ್ಲ meals, journal entries, settings ಮತ್ತು profile ಶಾಶ್ವತವಾಗಿ ಅಳಿಸಲ್ಪಡುತ್ತವೆ. ಇದನ್ನು ರದ್ದು ಮಾಡಲಾಗದು.',
    dangerZoneReset: 'App Data ಎಲ್ಲಾ Reset ಮಾಡಿ',
  },
};

// Resolve current profile language from localStorage (used inside component).
const getProfileLang = (): ProfileLang => {
  if (typeof window === 'undefined') return 'en';
  const stored = localStorage.getItem('zoro_language');
  return (stored === 'hi' || stored === 'te' || stored === 'kn') ? stored as ProfileLang : 'en';
};

// R103 — Doctor's Unlock Key section. Extracted into its own component so the
// useState hook for pinInput / pinError obeys Rules of Hooks (no IIFE patterns).
const DoctorUnlockSection: React.FC<{ T: typeof L['en'] }> = ({ T }) => {
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  const cleared = isCaringModeCleared();
  const clearedAt = getCaringModeClearedAt();

  const handleUnlock = () => {
    if (verifyClinicianPin(pinInput)) {
      setCaringModeCleared();
      setPinError(null);
      setPinInput('');
      // eslint-disable-next-line no-alert
      alert(T.drUnlockSuccess);
      window.location.reload();
    } else {
      setPinError(`${T.drUnlockFailed} ${T.drUnlockContact}`);
    }
  };

  const handleReLock = () => {
    // eslint-disable-next-line no-alert
    if (confirm(T.drUnlockReLock + '?')) {
      clearCaringModeClearance();
      window.location.reload();
    }
  };

  return (
    <section className="soft-ui-card p-6">
      <div className="flex items-center gap-2 mb-2">
        <i className="ph ph-key" style={{ fontSize: '16px', color: 'var(--forest)' }} aria-hidden="true" />
        <h3 className="font-semibold text-lg text-[#1A3D28] dark:text-slate-200">{T.drUnlockTitle}</h3>
      </div>
      <p className="text-xs text-[#7A9A82] dark:text-slate-500 mb-4">
        {T.drUnlockNote}
      </p>
      {cleared ? (
        <div className="space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#E8F2EB] text-[#1A3D28] text-xs font-bold">
            {T.drUnlockedHeading}
          </div>
          {clearedAt && (
            <p className="text-xs text-[#7A9A82]">
              {T.drUnlockedOn}: {new Date(clearedAt).toLocaleDateString()}
            </p>
          )}
          <button onClick={handleReLock} className="ui-button-secondary text-sm text-red-600 hover:text-red-700">
            {T.drUnlockReLock}
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row gap-2 items-stretch">
            <input
              type="password"
              inputMode="numeric"
              id="dr-unlock-pin"
              value={pinInput}
              onChange={(e) => { setPinInput(e.target.value); setPinError(null); }}
              onKeyDown={(e) => { if (e.key === 'Enter') handleUnlock(); }}
              placeholder={T.drUnlockPlaceholder}
              className="ui-input flex-1 px-3 py-2 text-sm border-2 border-[#E8F2EB] focus:border-[#2D5A3D] rounded-lg"
              aria-label={T.drUnlockPlaceholder}
            />
            <button
              type="button"
              onClick={handleUnlock}
              disabled={!pinInput.trim()}
              className="ui-button-primary text-sm flex items-center justify-center gap-1.5 disabled:opacity-40"
            >
              <i className="ph ph-key" style={{ fontSize: '16px' }} aria-hidden="true" />
              {T.drUnlockButton}
            </button>
          </div>
          {pinError && (
            <p className="text-xs text-red-700 font-semibold">{pinError}</p>
          )}
        </div>
      )}
    </section>
  );
};

const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen, onClose, userData, onUserDataChange, profilePicture, onProfilePictureChange, onAppReset, unitSystem, onUnitSystemChange, theme, onThemeChange, voice, onVoiceChange, connectedSocials, onToggleSocial, primaryNutrient, onPrimaryNutrientChange, secondaryNutrients, onSecondaryNutrientsChange
}) => {
  const [localUserData, setLocalUserData] = useState(userData);
  const [localProfilePicture, setLocalProfilePicture] = useState(profilePicture);
  const [localTheme, setLocalTheme] = useState(theme);
  const [localVoice, setLocalVoice] = useState(voice);
  const [localPrimaryNutrient, setLocalPrimaryNutrient] = useState(primaryNutrient);
  const [localSecondaryNutrients, setLocalSecondaryNutrients] = useState(secondaryNutrients);
  
  const [isSaving, setIsSaving] = useState(false);
  const [showSaved, setShowSaved] = useState(false);
  const [isShoppingListOpen, setIsShoppingListOpen] = useState(false);
  const [openDisplaySections, setOpenDisplaySections] = useState({ primary: false, secondary: false });
  const [activeTab, setActiveTab] = useState<ProfileTab>('personal');
  const fileInputRef = useRef<HTMLInputElement>(null);
  // R102+ — resolve current language for ALL internal field labels.
  const profileLang = getProfileLang();
  const T = L[profileLang];

  useEffect(() => {
    if (isOpen) {
      setLocalUserData(userData);
      setLocalProfilePicture(profilePicture);
      setLocalTheme(theme);
      setLocalVoice(voice);
      setLocalPrimaryNutrient(primaryNutrient);
      setLocalSecondaryNutrients(secondaryNutrients);
      setIsSaving(false);
      setShowSaved(false);
    }
  }, [isOpen, userData, profilePicture, theme, voice, primaryNutrient, secondaryNutrients]);

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    // R100 (2026-05-30): picking a dietType also derives the legacy vegetarianMode
    // so downstream meal builders / resolvers that still read vegetarianMode stay
    // consistent (e.g. an eggetarian is never served meat). Legacy fad values
    // return undefined → leave the existing vegetarianMode untouched.
    if (name === 'dietType') {
      const vm = vegModeForDietType(value as UserData['dietType']);
      setLocalUserData(prev => ({
        ...prev,
        dietType: value as UserData['dietType'],
        ...(vm ? { vegetarianMode: vm } : {}),
      }));
      return;
    }
    setLocalUserData(prev => ({ ...prev, [name]: value }));
  };
  
  // Sir's directive (2026-05-22): handleToggleChange removed — was only used by
  // the 4 social toggles which were deleted as out-of-scope for a clinical app.

  const handleSave = () => {
    if (isSaving) return;
    setIsSaving(true);
    
    onUserDataChange(localUserData);
    onProfilePictureChange(localProfilePicture);
    onThemeChange(localTheme);
    if (localVoice) onVoiceChange(localVoice);
    onPrimaryNutrientChange(localPrimaryNutrient);
    onSecondaryNutrientsChange(localSecondaryNutrients);
    
    setShowSaved(true);
    setTimeout(() => {
      onClose();
    }, 1500);
  };
  
  const handlePictureChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLocalProfilePicture(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSecondaryNutrientChange = (nutrientId: SecondaryNutrient) => {
    const newSelection = localSecondaryNutrients.includes(nutrientId)
        ? localSecondaryNutrients.filter(id => id !== nutrientId)
        : [...localSecondaryNutrients, nutrientId];
    
    if (nutrientId === 'none') {
        setLocalSecondaryNutrients(['none']);
    } else {
        setLocalSecondaryNutrients(newSelection.filter(id => id !== 'none'));
    }
  };

  return (
    <>
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        aria-modal="true"
        role="dialog"
      >
        <div
          className="dark:bg-slate-800 w-full max-w-md md:max-w-2xl lg:max-w-4xl h-[90vh] rounded-[20px] flex flex-col overflow-hidden"
          style={{ background: 'var(--cream)', boxShadow: '0 20px 60px rgba(45,90,61,0.22)' }}
          onClick={e => e.stopPropagation()}
        >
          {/* Sir's UX (2026-05-22): Premium gradient header */}
          <header className="px-5 py-4 border-b border-[#1A3D28] dark:border-slate-700 flex justify-between items-center bg-[#2D5A3D] dark:bg-slate-900 flex-shrink-0 relative overflow-hidden">
            <div className="flex items-center gap-2.5 relative">
              <div className="h-9 w-9 rounded-[20px] bg-[#C9963A] flex items-center justify-center shadow-md">
                <i className="ph-fill ph-gear" style={{ fontSize: '18px', color: 'white' }} aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-base font-bold tracking-tight text-white dark:text-slate-100">{T.profileSettings}</h2>
                <p className="text-[12px] uppercase tracking-wider font-semibold text-[#F0C96B]">{T.yourAccount}</p>
              </div>
            </div>
            <button onClick={onClose} className="h-9 w-9 rounded-full bg-white/80 backdrop-blur-sm border border-[#EDE7D9] hover:bg-[#F7F3EC] shadow-sm flex items-center justify-center transition-all hover:scale-105 relative" aria-label="Close settings">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-[#2D5A3D] dark:text-emerald-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </header>

          {/* Tab Navigation — premium gradient bar.
              R102+ (2026-06-02): resolve current language so the tab label
              renders in the patient's chosen language (en/hi/te/kn). */}
          <nav className="flex overflow-x-auto bg-[#F7F3EC] dark:bg-slate-900 border-b border-[#EDE7D9] dark:border-slate-700 flex-shrink-0 px-2" role="tablist" aria-label="Profile sections">
            {(() => {
              const stored = (typeof window !== 'undefined' && localStorage.getItem('zoro_language')) || 'en';
              const profileLang: ProfileLang = (stored === 'hi' || stored === 'te' || stored === 'kn') ? stored as ProfileLang : 'en';
              return TABS.map((t) => {
                const iconClass = t.icon;
                const active = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(t.id)}
                    className={`shrink-0 flex flex-col items-center gap-0.5 px-3 sm:px-4 py-2.5 border-b-2 transition-all ${
                      active
                        ? 'border-[#2D5A3D] text-[#2D5A3D] dark:text-emerald-400 bg-gradient-to-b from-transparent to-[#E8F2EB]/60'
                        : 'border-transparent text-[#7A7A7A] dark:text-slate-500 hover:text-[#2D5A3D] hover:bg-[#E8F2EB]/30 dark:hover:text-slate-200'
                    }`}
                  >
                    <i className={`${active ? 'ph-fill' : 'ph'} ${iconClass}`} style={{ fontSize: '18px' }} aria-hidden="true" />
                    <span className="text-[12px] sm:text-xs font-semibold">{t.label[profileLang]}</span>
                  </button>
                );
              });
            })()}
          </nav>

          <main className="flex-1 overflow-y-auto p-6 space-y-8">
            {activeTab === 'personal' && <>
            {/* Sir's UX (2026-05-22): Premium avatar with gradient ring + name chip */}
            <section className="text-center relative">
              <div className="relative w-32 h-32 mx-auto">
                {/* Gradient ring around avatar */}
                <div className="absolute inset-0 rounded-full bg-gradient-to-br from-[#3D7A52] via-[#C9963A] to-[#2D5A3D] p-[3px] shadow-lg">
                  <div className="w-full h-full rounded-full bg-[#F7F3EC] p-[2px]">
                    {/* R104+ (2026-06-02) — Light v1 cleanup: ui-avatars.com external
                        dependency removed. Initials rendered as local SVG-style div
                        when no user-uploaded photo. Zero external fetch, fully offline. */}
                    {localProfilePicture ? (
                      <img
                        src={localProfilePicture}
                        alt="Profile"
                        className="w-full h-full rounded-full object-cover"
                      />
                    ) : (
                      <div
                        role="img"
                        aria-label={`Profile initials: ${(localUserData.name || 'U').slice(0, 1).toUpperCase()}`}
                        className="w-full h-full rounded-full bg-[#E8F2EB] flex items-center justify-center select-none"
                      >
                        <span className="text-3xl sm:text-5xl font-bold text-[#2D5A3D] leading-none">
                          {(() => {
                            const n = (localUserData.name || 'U').trim();
                            if (!n) return 'U';
                            // First letter of first word + first letter of last word (max 2 chars)
                            const parts = n.split(/\s+/).filter(Boolean);
                            if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
                            return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
                          })()}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
                <input type="file" ref={fileInputRef} onChange={handlePictureChange} accept="image/*" className="hidden" />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-0 right-0 w-10 h-10 bg-[#2D5A3D] hover:bg-[#1A3D28] text-white rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-all border-2 border-[#F7F3EC]"
                  aria-label="Change profile picture"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4.5 w-4.5" viewBox="0 0 20 20" fill="currentColor"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg>
                </button>
              </div>
              {localUserData.name && (
                <div className="mt-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-[#E8F2EB] to-[#FDF3DC] border border-[#EDE7D9] shadow-sm">
                  <span className="text-xs">✨</span>
                  <span className="text-sm font-bold text-[#1A3D28]">{localUserData.name}</span>
                </div>
              )}
            </section>

            {/* Premium Account Information card */}
            <section className="relative rounded-[20px] border border-[#EDE7D9] bg-gradient-to-br from-[#F7F3EC] via-[#E8F2EB] to-[#FDF3DC] p-6 overflow-hidden" style={{ boxShadow: '0 4px 16px rgba(45,90,61,0.08)' }}>
              <div className="relative">
                <div className="flex items-center gap-2 mb-4">
                  <div className="h-8 w-8 rounded-lg bg-[#2D5A3D] flex items-center justify-center shadow-sm">
                    <i className="ph ph-user" style={{ fontSize: '16px', color: 'white' }} aria-hidden="true" />
                  </div>
                  <h3 className="font-semibold text-lg text-[#1A3D28] dark:text-slate-100">{T.accountInfo}</h3>
                </div>
                {/* Sir's directive (2026-05-22): Email + Phone removed —
                    Light v1 has no backend, no OTP, no email-based features.
                    These were dead inputs with no destination for the data.
                    Will return in Pro v2 when account-sync/cloud backup ships. */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                   <div>
                    <label htmlFor="name" className="block text-xs font-bold uppercase tracking-wider text-[#2D5A3D] dark:text-slate-300 mb-1">{T.fullName}</label>
                    <input type="text" name="name" id="name" value={localUserData.name || ''} onChange={handleChange} className="ui-input w-full bg-white/80 backdrop-blur-sm" placeholder={T.fullNamePh} />
                  </div>
                  {/* NEW: Healing Start Date — reuses existing userData.startDate
                      which already drives JourneyHero's 90-day calculation. */}
                  <div>
                    <label htmlFor="startDate" className="block text-xs font-bold uppercase tracking-wider text-[#2D5A3D] dark:text-slate-300 mb-1">{T.healingStarted}</label>
                    <input type="date" name="startDate" id="startDate" value={localUserData.startDate || ''} onChange={handleChange} className="ui-input w-full bg-white/80 backdrop-blur-sm" />
                    <p className="text-[12px] text-[#2D5A3D] mt-1 italic">{T.healingStartedNote}</p>
                  </div>
                </div>
              </div>
            </section>
            </>}

            {activeTab === 'health' && <>
            {/* Health Profile Section */}
            <section className="soft-ui-card p-6">
              <h3 className="font-semibold text-lg text-[#1A3D28] dark:text-slate-200 mb-4">{T.healthProfile}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="age" className="block text-sm font-medium text-[#2D5A3D] dark:text-slate-300">{T.age}</label>
                  <input type="number" name="age" id="age" value={localUserData.age || ''} onChange={handleChange} className="ui-input mt-1 w-full" />
                </div>
                <div>
                  <label htmlFor="gender" className="block text-sm font-medium text-[#2D5A3D] dark:text-slate-300">{T.gender}</label>
                  <select name="gender" id="gender" value={localUserData.gender} onChange={handleChange} className="ui-input mt-1 w-full">
                    <option value="male">{T.male}</option>
                    <option value="female">{T.female}</option>
                    <option value="other">{T.other}</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="weight" className="block text-sm font-medium text-[#2D5A3D] dark:text-slate-300">{T.weight} ({unitSystem === 'metric' ? 'kg' : 'lb'})</label>
                  <input type="number" name="weight" id="weight" value={localUserData.weight || ''} onChange={handleChange} className="ui-input mt-1 w-full" />
                </div>
                <div>
                  <label htmlFor="height" className="block text-sm font-medium text-[#2D5A3D] dark:text-slate-300">{T.height} ({unitSystem === 'metric' ? 'cm' : 'in'})</label>
                  <input type="number" name="height" id="height" value={localUserData.height || ''} onChange={handleChange} className="ui-input mt-1 w-full" />
                </div>
                {/* Sir's directive (2026-05-22): Activity Level relabeled with
                    healing-phase context (not gym language). Aligned to protocol. */}
                <div>
                  <label htmlFor="activityLevel" className="block text-sm font-medium text-[#2D5A3D] dark:text-slate-300">{T.activityLevel}</label>
                  <select name="activityLevel" id="activityLevel" value={localUserData.activityLevel} onChange={handleChange} className="ui-input mt-1 w-full">
                    <option value="sedentary">{T.activityResting}</option>
                    <option value="light">{T.activityLight}</option>
                    <option value="moderate">{T.activityModerate}</option>
                    <option value="active">{T.activityActive}</option>
                    <option value="very_active">{T.activityVeryActive}</option>
                  </select>
                </div>
                {/* Sir's directive (2026-05-22): Goal dropdown REPLACED with
                    Heal-From-The-Root protocol-aligned options. Generic fitness
                    language ("lose weight / gain muscle") removed. This is a
                    chronic-disease coaching app, not a gym tracker. */}
                <div>
                  <label htmlFor="goal" className="block text-sm font-medium text-[#2D5A3D] dark:text-slate-300">{T.healingGoal}</label>
                  <select name="goal" id="goal" value={localUserData.goal} onChange={handleChange} className="ui-input mt-1 w-full">
                    <option value="reverse_diabetes">{T.goalReverseDiabetes}</option>
                    <option value="reverse_fatty_liver">{T.goalReverseFattyLiver}</option>
                    <option value="improve_heart">{T.goalImproveHeart}</option>
                    <option value="improve_pcos">{T.goalImprovePcos}</option>
                    <option value="improve_thyroid">{T.goalImproveThyroid}</option>
                    <option value="reduce_inflammation">{T.goalReduceInflammation}</option>
                    <option value="healthy_weight">{T.goalHealthyWeight}</option>
                    <option value="general_healing">{T.goalGeneralHealing}</option>
                    {/* Legacy values preserved for users who set them before this update */}
                    <option value="lose_weight">Lose Weight (legacy)</option>
                    <option value="maintain_weight">Maintain Weight (legacy)</option>
                    <option value="gain_muscle">Gain Muscle (legacy)</option>
                  </select>
                </div>
                {/* R100 (2026-05-30): Diet Type is now the LEAN protein/religion
                    picker (DIET_TYPE_OPTIONS, shared with the planner form). Old
                    fad diet-type options were
                    removed — the app is one protocol; the patient only picks a
                    protein pattern. A returning user whose stored value is now a
                    retired type still typechecks; we render their value so the
                    field never appears blank, but it is not in the offered list. */}
                <div>
                  <label htmlFor="dietType" className="block text-sm font-medium text-[#2D5A3D] dark:text-slate-300">{T.dietType}</label>
                  <select name="dietType" id="dietType" value={localUserData.dietType} onChange={handleChange} className="ui-input mt-1 w-full">
                    {!DIET_TYPE_OPTIONS.some(o => o.value === localUserData.dietType) && (
                      <option value={localUserData.dietType}>{localUserData.dietType} (previous selection)</option>
                    )}
                    {DIET_TYPE_OPTIONS.map(opt => {
                      // R103+ — Rule 12: localize each diet option using T dictionary.
                      // Falls back to opt.label for any future option not yet in dict.
                      const localized = opt.value === 'heal_from_root' ? T.dietHealFromRoot
                        : opt.value === 'vegetarian' ? T.dietVegetarian
                        : opt.value === 'eggetarian' ? T.dietEggetarian
                        : opt.value === 'non_vegetarian' ? T.dietNonVeg
                        : opt.value === 'pescatarian' ? T.dietPescatarian
                        : opt.value === 'jain' ? T.dietJain
                        : opt.label;
                      return <option key={opt.value} value={opt.value}>{localized}</option>;
                    })}
                  </select>
                </div>
                <div>
                  <label htmlFor="religion" className="block text-sm font-medium text-[#2D5A3D] dark:text-slate-300">{T.religion}</label>
                  <select name="religion" id="religion" value={localUserData.religion || 'none'} onChange={handleChange} className="ui-input mt-1 w-full">
                    <option value="none">{T.religionNone}</option>
                    <option value="hindu">{T.relHindu}</option>
                    <option value="muslim">{T.relMuslim}</option>
                    <option value="sikh">{T.relSikh}</option>
                    <option value="jain">{T.relJain}</option>
                    <option value="christian">{T.relChristian}</option>
                    <option value="buddhist">{T.relBuddhist}</option>
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label htmlFor="allergies" className="block text-sm font-medium text-[#2D5A3D] dark:text-slate-300">{T.allergies}</label>
                  <input type="text" name="allergies" id="allergies" value={localUserData.allergies || ''} onChange={handleChange} className="ui-input mt-1 w-full" placeholder={T.allergiesPh} />
                </div>
                <div className="md:col-span-2">
                  <label htmlFor="otherConditions" className="block text-sm font-medium text-[#2D5A3D] dark:text-slate-300">{T.conditions}</label>
                  <input type="text" name="otherConditions" id="otherConditions" value={localUserData.otherConditions || ''} onChange={handleChange} className="ui-input mt-1 w-full" placeholder={T.conditionsPh} />
                </div>
                <div className="md:col-span-2">
                  <label htmlFor="medications" className="block text-sm font-medium text-[#2D5A3D] dark:text-slate-300">{T.medications}</label>
                  <input type="text" name="medications" id="medications" value={localUserData.medications || ''} onChange={handleChange} className="ui-input mt-1 w-full" placeholder={T.medicationsPh} />
                </div>
              </div>
            </section>
            </>}

            {activeTab === 'app' && <>
            {/* Sir's directive (2026-05-22): Theme switch was BROKEN — click only
                updated local state, theme applied only on Save. Fixed to apply
                IMMEDIATELY (industry-standard UX) by calling onThemeChange() right
                on click, which triggers the useEffect that toggles 'dark' class on
                <html> in AppContext.tsx (line 289-293). */}
            <section className="soft-ui-card p-6">
              <h3 className="font-semibold text-lg text-[#1A3D28] dark:text-slate-200 mb-4">{T.appearance}</h3>
              <div>
                <label className="block text-sm font-medium text-[#2D5A3D] dark:text-slate-300 mb-2">{T.theme}</label>
                <p className="text-xs text-[#7A9A82] mb-2">
                  {T.themeApplyNote}
                </p>
                <div className="flex items-center gap-2 bg-[#EDE7D9] dark:bg-slate-900/50 rounded-lg p-1">
                  {(['light', 'dark', 'system'] as Theme[]).map((t) => (
                    <button
                      key={t}
                      onClick={() => {
                        setLocalTheme(t);
                        onThemeChange(t); // Apply immediately — no wait for Save
                      }}
                      className={`flex-1 py-2 text-sm font-semibold rounded-md transition-colors flex items-center justify-center gap-2 ${
                        localTheme === t
                          ? 'bg-[#F7F3EC] dark:bg-slate-700 text-[#2D5A3D] dark:text-emerald-400 shadow-sm'
                          : 'text-[#2D5A3D] dark:text-slate-300 hover:bg-white/50 dark:hover:bg-slate-600/50'
                      }`}
                    >
                      {t === 'light' && '☀️'}
                      {t === 'dark' && '🌙'}
                      {t === 'system' && '💻'}
                      {t === 'light' ? T.themeLight : t === 'dark' ? T.themeDark : T.themeSystem}
                    </button>
                  ))}
                </div>
              </div>
            </section>
            </>}

            {/* Sir's directive (2026-05-22): 4 social toggles permanently removed —
                Make profile public / Appear on Flashboard / Share recipes / Share workouts.
                These don't fit a clinical chronic-disease coaching app:
                · No backend = features non-functional anyway
                · Medical privacy is paramount (DPDPA-aligned)
                · Public leaderboard contradicts "Not pressure. Not anxiety." philosophy
                · Sir's Pro v2 plan has no social features either
                Privacy tab now contains only: Share With Friends + App Lock PIN + Danger Zone (below). */}

            {activeTab === 'app' && <>
            {/* App Settings Section */}
            <section className="soft-ui-card p-6">
              <h3 className="font-semibold text-lg text-[#1A3D28] dark:text-slate-200 mb-4">{T.appSettings}</h3>
              <div className="space-y-4">
                  <div>
                      <label className="block text-sm font-medium text-[#2D5A3D] dark:text-slate-300 mb-2">{T.language}</label>
                      <p className="text-xs text-[#7A9A82] mb-2">
                        {T.languageNote}
                      </p>
                      <div className="grid grid-cols-2 gap-2 max-w-sm">
                        {([
                          { code: 'en' as const, native: 'English', latin: 'English' },
                          { code: 'hi' as const, native: 'हिन्दी', latin: 'Hindi' },
                          { code: 'kn' as const, native: 'ಕನ್ನಡ', latin: 'Kannada' },
                          { code: 'te' as const, native: 'తెలుగు', latin: 'Telugu' },
                        ]).map(opt => {
                          const currentLang = (typeof window !== 'undefined' && localStorage.getItem('zoro_language')) || 'en';
                          const isSelected = currentLang === opt.code;
                          return (
                            <button
                              key={opt.code}
                              type="button"
                              onClick={() => {
                                // Sir's directive (2026-05-21): unify language with zoro_language localStorage
                                if (typeof window !== 'undefined') {
                                  localStorage.setItem('zoro_language', opt.code);
                                  // Also keep userData.language in sync for legacy code paths
                                  const map: Record<string, string> = {
                                    en: 'english', hi: 'hindi', kn: 'kannada', te: 'telugu',
                                  };
                                  // Patch R25 (2026-05-25) — Round 15 D1.6 fix: typed synthetic event
                                  // explicitly as React.ChangeEvent shape instead of `as any`.
                                  const evt = {
                                    target: { name: 'language', value: map[opt.code] },
                                  } as React.ChangeEvent<HTMLSelectElement>;
                                  handleChange(evt);
                                  // Reload to apply new language across whole app
                                  setTimeout(() => window.location.reload(), 100);
                                }
                              }}
                              className={`p-3 rounded-[20px] border-2 text-left transition-all active:scale-[0.98] ${
                                isSelected
                                  ? 'border-[#2D5A3D] bg-[#FDF3DC] ring-2 ring-[#E8F2EB]'
                                  : 'border-[#EDE7D9] hover:border-[#C8E0CE]'
                              }`}
                            >
                              <div className="font-bold text-base text-[#1A3D28]">{opt.native}</div>
                              <div className="text-[12px] text-[#7A9A82] mt-0.5 uppercase tracking-wide">{opt.latin}</div>
                              {isSelected && (
                                <div className="text-[12px] text-[#2D5A3D] font-bold mt-1">{T.active}</div>
                              )}
                            </button>
                          );
                        })}
                      </div>
                  </div>
                  {/* Sir's directive (2026-05-22): Unit System UI ADDED — was a dead
                      prop with no toggle. Patients need to switch kg/cm ↔ lb/in. */}
                  <div>
                    <label className="block text-sm font-medium text-[#2D5A3D] dark:text-slate-300 mb-2">{T.unitSystem}</label>
                    <p className="text-xs text-[#7A9A82] mb-2">
                      {T.unitSystemNote}
                    </p>
                    <div className="grid grid-cols-2 gap-2 max-w-sm">
                      <button
                        type="button"
                        onClick={() => onUnitSystemChange('metric')}
                        className={`p-3 rounded-[20px] border-2 text-left transition-all active:scale-[0.98] ${
                          unitSystem === 'metric'
                            ? 'border-[#2D5A3D] bg-[#FDF3DC] ring-2 ring-[#E8F2EB]'
                            : 'border-[#EDE7D9] hover:border-[#C8E0CE]'
                        }`}
                      >
                        <div className="font-bold text-base text-[#1A3D28]">{T.metric}</div>
                        <div className="text-[12px] text-[#7A9A82] mt-0.5 uppercase tracking-wide">kg · cm · °C</div>
                        {unitSystem === 'metric' && (
                          <div className="text-[12px] text-[#2D5A3D] font-bold mt-1">{T.active}</div>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => onUnitSystemChange('imperial')}
                        className={`p-3 rounded-[20px] border-2 text-left transition-all active:scale-[0.98] ${
                          unitSystem === 'imperial'
                            ? 'border-[#2D5A3D] bg-[#FDF3DC] ring-2 ring-[#E8F2EB]'
                            : 'border-[#EDE7D9] hover:border-[#C8E0CE]'
                        }`}
                      >
                        <div className="font-bold text-base text-[#1A3D28]">{T.imperial}</div>
                        <div className="text-[12px] text-[#7A9A82] mt-0.5 uppercase tracking-wide">lb · in · °F</div>
                        {unitSystem === 'imperial' && (
                          <div className="text-[12px] text-[#2D5A3D] font-bold mt-1">{T.active}</div>
                        )}
                      </button>
                    </div>
                  </div>
              </div>
            </section>
            </>}

            {activeTab === 'nutrition' && <>
            {/* Sir's directive (2026-05-21):
                - "Display Settings · Primary Nutrient + Secondary Nutrients" REMOVED
                  Overly complex for Light v1 patient app. Simple profile (Personal tab) is enough.
                - "Advanced Genomics (Future)" REMOVED — explicitly requires Google Cloud
                  Life Sciences API. Light v1 = ZERO API integrations. Returns in Pro v2.
                Resources section (online shopping list link) preserved as it's local + useful. */}

            {/* Resources Section */}
            <section className="soft-ui-card p-6">
              <h3 className="font-semibold text-lg text-[#1A3D28] dark:text-slate-200 mb-4">{T.resources}</h3>
              <div className="space-y-4">
                  <button onClick={() => setIsShoppingListOpen(true)} className="ui-button-secondary w-full sm:w-auto">
                    {T.viewShoppingList}
                  </button>
                  <p className="text-xs text-[#7A9A82] dark:text-slate-500">{T.shoppingListNote}</p>
              </div>
            </section>
            </>}

            {activeTab === 'privacy' && <>
            {/* Sir's directive (2026-05-21): Connections & Security stub replaced with
                WORKING Social Share + App Lock PIN — both Light v1 friendly (no API).
                Share buttons use intent URLs (WhatsApp/Twitter/Facebook/Telegram) +
                Web Clipboard API. PIN uses Web Crypto + localStorage. */}

            {/* Sir's directive (2026-05-22): "Your data stays on this device" reassurance
                card — patients deserve to know upfront that no health data leaves their phone.
                Aligned to DPDPA principle of transparency + Sir's privacy-first philosophy. */}
            <section className="relative rounded-[20px] border border-[#EDE7D9] bg-[#E8F2EB] p-5 overflow-hidden" style={{ boxShadow: '0 4px 16px rgba(45,90,61,0.08)' }}>
              <div className="absolute -top-6 -right-4 w-32 h-32 rounded-full bg-gradient-to-br from-[#C8E0CE]/30 to-[#FDF3DC]/20 blur-2xl pointer-events-none" />
              <div className="relative flex items-start gap-3">
                <div className="h-11 w-11 rounded-[20px] bg-[#2D5A3D] flex items-center justify-center shadow-sm shrink-0">
                  <i className="ph-fill ph-shield-check" style={{ fontSize: '20px', color: 'white' }} aria-hidden="true" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-lg text-[#1A3D28] leading-tight">{T.dataStaysHere}</h3>
                  <p className="text-xs text-[#2D5A3D] mt-1 leading-snug">
                    {T.dataStaysHereBody}
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#E8F2EB] text-[#1A3D28] text-[12px] font-bold">{T.dpdpaAligned}</span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FDF3DC] text-[#1A3D28] text-[12px] font-bold">{T.noTracking}</span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FDF3DC] text-[#C9963A] text-[12px] font-bold">{T.worksOffline}</span>
                  </div>
                </div>
              </div>
            </section>

            {/* Share With Friends — WORKING in Light v1 (no API needed) */}
            <section className="soft-ui-card p-6">
              <h3 className="font-semibold text-lg text-[#1A3D28] dark:text-slate-200 mb-1">{T.shareWithFriends}</h3>
              <p className="text-xs text-[#7A9A82] dark:text-slate-500 mb-4">
                {T.shareFamilySub}
              </p>
              {(() => {
                const inviteUrl = (typeof window !== 'undefined') ? window.location.origin : 'https://zoronutridiet.app';
                const inviteText = T.shareInviteText;
                const encoded = encodeURIComponent(inviteText + inviteUrl);
                const encodedUrl = encodeURIComponent(inviteUrl);
                const encodedText = encodeURIComponent(inviteText);
                const shareLinks = [
                  { name: 'WhatsApp', emoji: '💬', color: 'bg-[#2D5A3D] hover:bg-[#1A3D28]',
                    url: `https://wa.me/?text=${encoded}` },
                  { name: 'Twitter/X', emoji: '𝕏', color: 'bg-[#1A1A1A] hover:bg-[#0F0F0F]',
                    url: `https://twitter.com/intent/tweet?text=${encoded}` },
                  { name: 'Facebook', emoji: 'f', color: 'bg-[#2D5A3D] hover:bg-[#1A3D28]',
                    url: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}` },
                  { name: 'Telegram', emoji: '✈️', color: 'bg-[#C9963A] hover:bg-[#A07830]',
                    url: `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}` },
                ];
                return (
                  <>
                    <div className="grid grid-cols-2 gap-2 mb-3">
                      {shareLinks.map(s => (
                        <a key={s.name}
                          href={s.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-white font-semibold text-sm transition-all active:scale-[0.98] ${s.color}`}
                        >
                          <span className="text-lg">{s.emoji}</span>
                          <span>{s.name}</span>
                        </a>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(inviteText + inviteUrl);
                          alert(T.shareCopied);
                        } catch {
                          alert(T.shareCopyFail + inviteUrl);
                        }
                      }}
                      className="ui-button-secondary w-full flex items-center justify-center gap-2 text-sm"
                    >
                      {T.copyInvite}
                    </button>
                  </>
                );
              })()}
            </section>

            {/* R103 (2026-06-02) — Doctor's Hands-Off Clearance Key.
                REPLACES the previous optional 4-digit user PIN with the clinician
                clearance PIN that Dr. Srinivas hands the patient in person. When
                entered correctly, this calls setCaringModeCleared() which permanently
                lifts Caring Mode + SUPERVISED_HOLD gates across the whole app
                (Today's Diet, Plate Builder, Weekly Chart, Grocery List, Saved Plans,
                TodaysAction, JourneyHero, FirstWeekGuide, TodaysMealHero — every
                plan-derived surface). One PIN, one source of truth, no patient
                self-bypass without doctor's in-person clearance. */}
            <DoctorUnlockSection T={T} />

            {/* Danger Zone */}
            <section className="p-6 bg-red-50 border-2 border-dashed border-red-200 rounded-lg">
               <h3 className="font-bold text-lg text-red-800">{T.dangerZoneTitle}</h3>
               <p className="text-sm text-red-700 mt-2">{T.dangerZoneBody}</p>
               <div className="mt-4">
                  <button onClick={onAppReset} className="px-4 py-2 bg-red-600 text-white font-semibold rounded-full hover:bg-red-700 transition-colors">
                      {T.dangerZoneReset}
                  </button>
               </div>
            </section>
            </>}
          </main>

          <footer className="p-4 bg-[#F7F3EC] dark:bg-slate-900 border-t border-[#EDE7D9] dark:border-slate-700 flex-shrink-0 flex justify-end items-center gap-4">
              <span className={`text-[#2D5A3D] font-semibold transition-opacity duration-300 ${showSaved ? 'opacity-100' : 'opacity-0'}`}>{T.changesSaved}</span>
              <button onClick={handleSave} disabled={isSaving} className="ui-button-primary">
                {isSaving ? 'Saving...' : T.saveChanges}
              </button>
          </footer>
        </div>
      </div>
      {isShoppingListOpen && (
        <ShoppingList isOpen={isShoppingListOpen} onClose={() => setIsShoppingListOpen(false)} />
      )}
    </>
  );
};

export default ProfileModal;