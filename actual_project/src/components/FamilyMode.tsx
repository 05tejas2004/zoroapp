import React, { useState } from 'react';
import { Sparkles, Users, Utensils, AlertTriangle, Info } from 'lucide-react';
import { Card, CardContent } from './ui/card';
import { useAppContext } from './AppContext';

// ─────────────────────────────────────────────────────────────────────────────
// Family Mode — Adapts the patient's strict protocol for non-patient family
// members eating from the same kitchen. The CORE meal is shared; family gets
// additional book-aligned options (millet rotis, small dal, citrus fruit)
// that are appropriate for non-patient adults.
// ─────────────────────────────────────────────────────────────────────────────

interface FamilyMember {
  id: string;
  name: string;
  type: 'patient' | 'adult' | 'teen' | 'child' | 'elderly';
  hasCondition?: boolean;
}

interface MealAdaptation {
  meal: { en: string; hi: string };
  shared: { en: string; hi: string };
  patientOnly: { en: string; hi: string };
  familyExtras: { en: string[]; hi: string[] };
  whyDifferent: { en: string; hi: string };
}

const MEAL_ADAPTATIONS: MealAdaptation[] = [
  {
    meal: { en: 'Morning Protein Window', hi: 'सुबह का Protein' },
    shared: {
      en: 'Probiotic Milk (book recipe) OR Zero-Carb Morning (steamed veg + protein)',
      hi: 'Probiotic Milk या Zero-Carb सुबह',
    },
    patientOnly: {
      en: 'NO grain-based breakfast. No bread, no cereal, no pohaa, no upma, no porridge.',
      hi: 'अनाज वाला नाश्ता नहीं। ब्रेड, cereal, पोहा, उपमा, दलिया कुछ नहीं।',
    },
    familyExtras: {
      en: [
        '1 small ragi/jowar roti (non-diabetic adults)',
        '1 ripe orange or 1 small apple (vitamin C, low fructose)',
        '5–6 soaked almonds',
      ],
      hi: [
        '1 छोटी रागी/ज्वार रोटी (non-diabetic वयस्क)',
        '1 पका संतरा या 1 छोटा सेब',
        '5–6 भीगे बादाम',
      ],
    },
    whyDifferent: {
      en: 'The patient is reversing insulin resistance — must keep morning carbs near zero. Healthy family adults can tolerate small approved-grain portions.',
      hi: 'मरीज़ insulin resistance ठीक कर रहा — सुबह carbs शून्य रखने हैं। स्वस्थ family carbs सहन कर सकता।',
    },
  },
  {
    meal: { en: 'Lunch', hi: 'दोपहर का भोजन' },
    shared: {
      en: 'Large salad first → cooked greens + 70% vegetables → protein (eggs/fish/chicken/paneer) → ghee/butter',
      hi: 'बड़ा salad पहले → हरी पत्तियाँ + 70% सब्ज़ी → protein → घी/मक्खन',
    },
    patientOnly: {
      en: 'NO grains in Phase 1–2 (first 20 days). NO dal. Strict portion control on root vegetables.',
      hi: 'Phase 1–2 (पहले 20 दिन): कोई अनाज नहीं। कोई दाल नहीं। कंद-मूल कम।',
    },
    familyExtras: {
      en: [
        '1 small ragi/jowar/bajra roti',
        '1 small bowl of moong/masoor dal (~150g cooked)',
        '1 cup curd / buttermilk',
        '1 small portion (50g) sweet potato or yam if active/growing',
      ],
      hi: [
        '1 छोटी रागी/ज्वार/बाजरा रोटी',
        '1 छोटा कटोरा मूंग/मसूर दाल (~150g पका)',
        '1 कप दही / छाछ',
        '1 छोटा हिस्सा (50g) शकरकंद/यम (active/बढ़ते बच्चे)',
      ],
    },
    whyDifferent: {
      en: 'Family without metabolic dysfunction can metabolize approved-grain portions. Patient\'s protocol restricts these until insulin sensitivity returns (Day 21+).',
      hi: 'जिनको metabolic problem नहीं है वे approved-grain पचा सकते हैं। मरीज़ का protocol यह Day 21 तक रोकता है।',
    },
  },
  {
    meal: { en: 'Snacks / Between Meals', hi: 'Snacks / भोजन के बीच' },
    shared: {
      en: 'Liquid phase — buttermilk, lemon water, coconut water, mineral drops, Green Kashay',
      hi: 'Liquid phase — छाछ, नींबू पानी, नारियल पानी, mineral drops, Green Kashay',
    },
    patientOnly: {
      en: 'STRICT liquids only between meals. No snacking.',
      hi: 'सख़्त — भोजन के बीच सिर्फ़ liquids। कोई snacking नहीं।',
    },
    familyExtras: {
      en: [
        '1 small handful of nuts (almonds, walnuts, pumpkin seeds)',
        '1 piece of fruit (orange, apple, papaya) — once daily',
        'Roasted makhana with ghee',
      ],
      hi: [
        '1 छोटी मुट्ठी nuts (बादाम, अखरोट, कद्दू बीज)',
        '1 फल (संतरा, सेब, पपीता) — दिन में एक बार',
        'घी में भुना मखाना',
      ],
    },
    whyDifferent: {
      en: 'Patient needs the 6-hour liquid window for gut healing and insulin reset. Family without those issues can have light healthy snacks.',
      hi: 'मरीज़ को 6 घंटे का liquid window gut healing के लिए ज़रूरी। Family हल्के snacks ले सकता।',
    },
  },
  {
    meal: { en: 'Dinner', hi: 'रात का भोजन' },
    shared: {
      en: 'Before 8 PM — steamed/sautéed vegetables + protein + small salad. Liver repair starts at 10 PM.',
      hi: '8 बजे से पहले — उबली सब्ज़ी + protein + छोटा salad। Liver की मरम्मत 10 बजे शुरू।',
    },
    patientOnly: {
      en: 'ZERO carbs at dinner — no grains, no millets, no dal, no root vegetables, no fruit.',
      hi: 'रात्रि भोजन में शून्य carbs — अनाज, बाजरा, दाल, कंद-मूल, फल नहीं।',
    },
    familyExtras: {
      en: [
        '1 small ragi/jowar roti (light, before 8 PM)',
        '1 small bowl dal (light)',
        '1 small citrus fruit after meal (orange, mosambi) — vitamin C',
        '1 cup warm milk with cardamom (children/elderly only)',
      ],
      hi: [
        '1 छोटी रागी/ज्वार रोटी (हल्की, 8 बजे से पहले)',
        '1 छोटा कटोरा दाल (हल्की)',
        '1 छोटा खट्टा फल (संतरा/मोसम्बी)',
        '1 कप गर्म दूध + इलायची (बच्चे/बुज़ुर्ग)',
      ],
    },
    whyDifferent: {
      en: 'Patient\'s liver is actively reversing fat accumulation — needs zero overnight glucose load. Family can have a light grain portion before 8 PM.',
      hi: 'मरीज़ का liver वसा कम कर रहा — रात में glucose load शून्य चाहिए। Family 8 बजे से पहले हल्की रोटी ले सकता।',
    },
  },
];

const FAMILY_RULES = [
  {
    en: 'Same kitchen, two adherence levels. Cook shared base, plate differently.',
    hi: 'एक रसोई, दो adherence levels। साझा base पकाएँ, plate अलग करें।',
  },
  {
    en: 'No refined grains (rice/wheat/maida) or sugar for ANYONE in the family — these are universally harmful.',
    hi: 'Refined अनाज (चावल/गेहूं/मैदा) और चीनी पूरे परिवार के लिए मना — ये सबके लिए हानिकारक हैं।',
  },
  {
    en: 'No refined seed oils for ANYONE — cook in ghee/butter/coconut/A2 ghee only.',
    hi: 'Refined seed oil पूरे परिवार के लिए मना — सिर्फ़ घी/मक्खन/नारियल तेल/A2 घी में पकाएँ।',
  },
  {
    en: 'Children under 18: NO fasting, NO cleanses. Focus on nutrient density.',
    hi: '18 साल से कम बच्चे: उपवास नहीं, cleanse नहीं। पोषण ज़रूरी।',
  },
  {
    en: 'Pregnant/lactating family members: NO fasting beyond 12 hours. Probiotic Milk encouraged.',
    hi: 'गर्भवती/स्तनपान: 12 घंटे से ज़्यादा उपवास नहीं। Probiotic Milk अच्छी।',
  },
  {
    en: 'Family WITH diabetes/MASLD/hypertension should follow the patient protocol, not the family extras.',
    hi: 'Diabetes/MASLD/BP वाले family members भी मरीज़ protocol follow करें, extras नहीं।',
  },
];

const isHindiUser: boolean = (typeof window !== 'undefined') && localStorage.getItem('zoro_language') === 'hi';
const _fmLang = typeof window !== 'undefined' ? localStorage.getItem('zoro_language') : null;
const isTeluguUser = _fmLang === 'te';
const isKannadaUser = _fmLang === 'kn';

const FamilyMode: React.FC = () => {
  const { userData } = useAppContext();
  const [activeMember, setActiveMember] = useState<'patient' | 'family'>('patient');

  return (
    <div className="space-y-5 max-w-3xl mx-auto px-2">
      {/* Header */}
      <Card className="tint-emerald border-[#EDE7D9] overflow-hidden relative">
        <div className="absolute -top-8 -right-6 w-40 h-40 rounded-full bg-gradient-to-br from-[#C8E0CE]/40 to-[#FDF3DC]/30 blur-3xl pointer-events-none" />
        <CardContent className="relative pt-6 pb-6">
          <div className="flex items-center gap-2 mb-2">
            <Users className="h-4 w-4 text-[#2D5A3D]" />
            <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#1A3D28]">
              Family Mode
            </p>
          </div>
          <h1 className="font-display text-xl sm:text-2xl sm:text-3xl font-bold tracking-tight bg-gradient-to-r from-[#1A3D28] via-[#C9963A] to-[#1A3D28] bg-clip-text text-transparent">
            One Kitchen. Two Plates.
          </h1>
          <p className="text-sm text-foreground/75 italic mt-2">
            Your strict protocol + family-friendly additions for non-patient adults. Shared meals stay possible.
          </p>
          {isHindiUser && (
            <p className="text-xs text-foreground/60 mt-1 font-hindi">
              आपका सख़्त protocol + non-patient वयस्कों के लिए extras। साथ में भोजन हो सकता है।
            </p>
          )}
          {isTeluguUser && (
            <p className="text-xs text-foreground/60 mt-1 font-telugu">
              మీ protocol + non-patient పెద్దవారికి extras. కలిసి భోజనం సాధ్యమే.
            </p>
          )}
          {isKannadaUser && (
            <p className="text-xs text-foreground/60 mt-1 font-kannada">
              ನಿಮ್ಮ protocol + non-patient ವಯಸ್ಕರಿಗೆ extras. ಒಟ್ಟಿಗೆ ಊಟ ಸಾಧ್ಯ.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Toggle: patient vs family view */}
      <div className="grid grid-cols-2 bg-[#EDE7D9] rounded-lg p-1 gap-1">
        <button
          onClick={() => setActiveMember('patient')}
          className={`flex items-center justify-center gap-2 py-2 px-3 rounded-md text-sm font-semibold transition-all ${
            activeMember === 'patient' ? 'bg-[#F7F3EC] text-[#1A3D28] shadow-sm' : 'text-[#2D5A3D]'
          }`}
        >
          🪷 {userData.name || 'Patient'}'s Plate
        </button>
        <button
          onClick={() => setActiveMember('family')}
          className={`flex items-center justify-center gap-2 py-2 px-3 rounded-md text-sm font-semibold transition-all ${
            activeMember === 'family' ? 'bg-[#F7F3EC] text-[#1A3D28] shadow-sm' : 'text-[#2D5A3D]'
          }`}
        >
          👨‍👩‍👦 Family Plate
        </button>
      </div>

      {/* Meal-by-meal adaptations */}
      <div className="space-y-3">
        {MEAL_ADAPTATIONS.map((adap, idx) => (
          <Card key={idx} className="bg-[#F7F3EC]">
            <CardContent className="pt-4 pb-4 space-y-3">
              <div className="flex items-center gap-2">
                <Utensils className="h-4 w-4 text-[#2D5A3D]" />
                <h3 className="text-sm font-bold text-[#1A3D28]">{adap.meal.en}</h3>
                {isHindiUser && adap.meal.hi !== adap.meal.en && (
                  <span className="text-xs text-[#7A9A82] font-hindi">· {adap.meal.hi}</span>
                )}
              </div>

              {/* Shared base */}
              <div className="tint-emerald rounded-lg p-3 border border-[#E8F2EB]">
                <p className="text-[12px] font-bold uppercase tracking-wider text-[#1A3D28] mb-1">
                  Shared Base{isHindiUser ? ' · दोनों के लिए' : isTeluguUser ? ' · ఇద్దరికీ' : isKannadaUser ? ' · ಇಬ್ಬರಿಗೂ' : ''}
                </p>
                <p className="text-xs text-[#1A3D28]">{adap.shared.en}</p>
                {isHindiUser && adap.shared.hi !== adap.shared.en && (
                  <p className="text-xs text-[#2D5A3D] italic mt-0.5 font-hindi">{adap.shared.hi}</p>
                )}
              </div>

              {/* View-specific section */}
              {activeMember === 'patient' ? (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                  <p className="text-[12px] font-bold uppercase tracking-wider text-red-800 mb-1">
                    🪷 Patient's Plate — Strict Protocol
                  </p>
                  <p className="text-xs text-[#1A3D28]">{adap.patientOnly.en}</p>
                  {isHindiUser && adap.patientOnly.hi !== adap.patientOnly.en && (
                    <p className="text-xs text-[#2D5A3D] italic mt-0.5 font-hindi">{adap.patientOnly.hi}</p>
                  )}
                </div>
              ) : (
                <div className="bg-[#FDF3DC] border border-[#FDF3DC] rounded-lg p-3">
                  <p className="text-[12px] font-bold uppercase tracking-wider text-[#C9963A] mb-2">
                    👨‍👩‍👦 Family Extras (non-patient adults)
                  </p>
                  <ul className="space-y-1">
                    {adap.familyExtras.en.map((extra, i) => (
                      <li key={i} className="text-xs text-[#1A3D28] flex items-start gap-1.5">
                        <span className="text-[#C9963A] mt-0.5">+</span>
                        <div>
                          <span>{extra}</span>
                          {isHindiUser && adap.familyExtras.hi[i] && adap.familyExtras.hi[i] !== extra && (
                            <span className="block text-[12px] text-[#7A9A82] italic font-hindi">{adap.familyExtras.hi[i]}</span>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Why */}
              <div className="bg-[#F7F3EC] border border-[#EDE7D9] rounded p-2.5 flex items-start gap-1.5">
                <Info className="h-3.5 w-3.5 text-[#7A9A82] shrink-0 mt-0.5" />
                <div>
                  <p className="text-[12px] text-[#2D5A3D]">{adap.whyDifferent.en}</p>
                  {isHindiUser && adap.whyDifferent.hi !== adap.whyDifferent.en && (
                    <p className="text-[12px] text-[#7A9A82] italic mt-0.5 font-hindi">{adap.whyDifferent.hi}</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Family rules */}
      <Card className="tint-sky">
        <CardContent className="pt-4 pb-4">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="h-4 w-4 text-[#2D5A3D]" />
            <h2 className="text-sm font-bold text-[#1A3D28]">Family Rules{isHindiUser ? ' · पारिवारिक नियम' : isTeluguUser ? ' · కుటుంబ నియమాలు' : isKannadaUser ? ' · ಕುಟುಂಬ ನಿಯಮಗಳು' : ''}</h2>
          </div>
          <ul className="space-y-2">
            {FAMILY_RULES.map((rule, i) => (
              <li key={i} className="text-xs text-[#2D5A3D] flex items-start gap-1.5">
                <span className="font-bold text-[#2D5A3D] shrink-0">{i + 1}.</span>
                <div>
                  <p>{rule.en}</p>
                  {isHindiUser && rule.hi !== rule.en && (
                    <p className="text-[12px] text-[#7A9A82] italic mt-0.5 font-hindi">{rule.hi}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Warning */}
      <Card className="bg-[#FDF3DC] border-[#FDF3DC]">
        <CardContent className="pt-3 pb-3 flex items-start gap-2">
          <AlertTriangle className="h-4 w-4 text-[#C9963A] shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-bold text-[#C9963A]">Important — Read Before Sharing</p>
            <p className="text-xs text-[#2D5A3D] mt-1">
              These family adaptations are for healthy non-patient adults only. Any family member with diabetes, fatty liver,
              high BP, high cholesterol, or insulin resistance should follow the patient protocol (no family extras).
              Children, pregnant women, and elderly with health conditions need physician-supervised modifications.
            </p>
            {isHindiUser && (
              <p className="text-xs text-[#2D5A3D] italic mt-1 font-hindi">
                ये adaptations सिर्फ़ स्वस्थ non-patient वयस्कों के लिए। Diabetes, fatty liver, BP, cholesterol, insulin resistance
                वाले members मरीज़ protocol follow करें। बच्चे, गर्भवती, बुज़ुर्ग — डॉक्टर से सलाह।
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default FamilyMode;

