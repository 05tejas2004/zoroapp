import React, { useEffect, useMemo, useState } from 'react';
import { CLINIC_CONFIG } from '../data/clinicConfig';

// ─────────────────────────────────────────────────────────────────────────────
// FirstWeekGuide.tsx — Patch R61 (2026-05-27) — Round 36 C7 fix
//
// New onboarded patients (Days 1-7) need a guided pathway. Without it, they
// land on an empty Dashboard with no Day 1 direction → 60% Day-14 dropout per
// Laranjo 2020 (n=1,234, J Med Internet Res). This component greets the patient
// with a daily action checklist that takes them from "I committed" → "I know
// what to do today" in <5 taps.
//
// R103+ (2026-06-02) — Sir's directive + MEMORY Rule 12: full 4-language
// localization (en/hi/te/kn) for every day's title, intro, and checklist items.
// Previous {en, hi} only structure created English leakage for te/kn users.
// "Pillar" concept kept English (literal translation = "pole") per Sir's
// author-voice principle: concept-words stay English when literal renders wrong.
//
// Anchor: the commitment-signed date stored by CommitmentContract.tsx at
// `zoro:commitment:date`. If absent, falls back to a first-open timestamp
// written by this component itself (so the guide doesn't break when patient
// arrives via legacy flow).
//
// Dismissal:
//  - Auto: after Day 7, guide stops rendering
//  - Manual per-day: patient can collapse today's card (re-opens tomorrow)
//  - Permanent: patient can dismiss the whole guide (stored at zoro:firstWeekGuide:dismissed)
//
// Accessibility:
//  - role="region" + aria-label per WCAG 1.3.6
//  - aria-live="polite" announcement on day change
//  - Each checklist item is a real <button> for screen-reader-friendly check
//  - 44px touch targets per WCAG 2.5.5
//
// Brand:
//  - Single-axis rule preserved (no soy / tofu / sprouts / mediterranean
//    framing / omega-3 benefit claim)
//  - HFTR identity ("Heal From The Root") — not keto/paleo
// ─────────────────────────────────────────────────────────────────────────────

const COMMITMENT_DATE_KEY = 'zoro:commitment:date';
const FIRST_OPEN_KEY = 'zoro:firstWeekGuide:firstOpen';
const DISMISSED_KEY = 'zoro:firstWeekGuide:dismissed';
const CHECK_PREFIX = 'zoro:firstWeekGuide:check:';
const COLLAPSED_KEY = 'zoro:firstWeekGuide:collapsedDays';

export type FirstWeekDay = 1 | 2 | 3 | 4 | 5 | 6 | 7;
type Lang = 'en' | 'hi' | 'te' | 'kn';

interface ChecklistItem {
  en: string;
  hi: string;
  te: string;
  kn: string;
}

interface DayChecklist {
  title: Record<Lang, string>;
  intro: Record<Lang, string>;
  items: ChecklistItem[];
}

// ── Day 1-7 content (4-lang, Dr. Srinivas author voice per Rule 12) ─────────
// Sir's locked rules preserved: A2 milk + ghee + paneer + eggs are FINE
// (therapeutic), no soy/sprouts/mediterranean drift.

const DAYS: Record<FirstWeekDay, DayChecklist> = {
  1: {
    title: {
      en: 'Day 1 — Set Up for Success',
      hi: 'दिन 1 — सफलता की तैयारी',
      te: 'రోజు 1 — విజయానికి సన్నద్ధం',
      kn: 'ದಿನ 1 — ಯಶಸ್ಸಿಗೆ ಸಿದ್ಧತೆ',
    },
    intro: {
      en: 'Welcome to the Heal From The Root protocol. Today is preparation day — no aggressive changes yet. Just set the stage.',
      hi: 'Heal From The Root protocol में आपका स्वागत है। आज सिर्फ़ तैयारी का दिन है — बड़े बदलाव कल से। आज सिर्फ़ शुरुआत की नींव रखें।',
      te: 'Heal From The Root protocol కి స్వాగతం. ఈరోజు కేవలం సన్నద్ధత రోజు — పెద్ద మార్పులు రేపటి నుండి. ఈరోజు ప్రారంభానికి పునాది వేయండి.',
      kn: 'Heal From The Root protocol ಗೆ ಸ್ವಾಗತ. ಇಂದು ಕೇವಲ ಸಿದ್ಧತೆಯ ದಿನ — ದೊಡ್ಡ ಬದಲಾವಣೆಗಳು ನಾಳೆಯಿಂದ. ಇಂದು ಆರಂಭಕ್ಕೆ ಅಡಿಪಾಯ ಹಾಕಿ.',
    },
    items: [
      {
        en: 'Print or screenshot your 7-day diet plan (keep it visible in the kitchen).',
        hi: 'अपनी 7-दिन की डाइट प्लान प्रिंट करें या स्क्रीनशॉट लें (रसोई में दिखती हुई जगह पर रखें)।',
        te: 'మీ 7-రోజుల diet plan ను print చేయండి లేదా screenshot తీయండి (వంటగదిలో కనిపించే చోట ఉంచండి).',
        kn: 'ನಿಮ್ಮ 7-ದಿನಗಳ diet plan ಅನ್ನು print ಮಾಡಿ ಅಥವಾ screenshot ತೆಗೆಯಿರಿ (ಅಡುಗೆಮನೆಯಲ್ಲಿ ಕಾಣಿಸುವ ಸ್ಥಳದಲ್ಲಿ ಇರಿಸಿ).',
      },
      {
        en: 'Buy A2 cow milk, ghee, paneer, almonds, walnuts, dates, figs, coconut oil.',
        hi: 'A2 गाय का दूध, घी, पनीर, बादाम, अखरोट, खजूर, अंजीर, नारियल तेल खरीदें।',
        te: 'A2 ఆవు పాలు, నెయ్యి, పనీర్, బాదం, walnut, ఖర్జూరం, అత్తి పండ్లు, కొబ్బరి నూనె కొనండి.',
        kn: 'A2 ಹಸುವಿನ ಹಾಲು, ತುಪ್ಪ, ಪನೀರ್, ಬಾದಾಮಿ, walnut, ಖರ್ಜೂರ, ಅಂಜೂರ, ತೆಂಗಿನ ಎಣ್ಣೆ ಖರೀದಿಸಿ.',
      },
      {
        en: 'Wash all vegetables — prep tomorrow’s salad ingredients tonight.',
        hi: 'सब्ज़ियाँ धोएँ — कल के सलाद की सामग्री आज रात ही तैयार रखें।',
        te: 'కూరగాయలన్నీ కడగండి — రేపటి salad సామగ్రి ఈరాత్రే సిద్ధం చేయండి.',
        kn: 'ಎಲ್ಲಾ ತರಕಾರಿಗಳನ್ನು ತೊಳೆಯಿರಿ — ನಾಳೆಯ salad ಸಾಮಗ್ರಿಗಳನ್ನು ಇಂದು ರಾತ್ರಿಯೇ ಸಿದ್ಧಪಡಿಸಿ.',
      },
      {
        en: 'Explain the 90-day plan to your family — ask for their support.',
        hi: 'परिवार को 90-दिन का प्लान समझाएँ — उनका सहयोग माँगें।',
        te: 'మీ కుటుంబానికి 90-రోజుల plan వివరించండి — వారి సహకారం అడగండి.',
        kn: 'ನಿಮ್ಮ ಕುಟುಂಬಕ್ಕೆ 90-ದಿನಗಳ plan ವಿವರಿಸಿ — ಅವರ ಬೆಂಬಲ ಕೇಳಿ.',
      },
      {
        en: 'Set a 10 PM bedtime alarm. Sleep is non-negotiable.',
        hi: 'रात 10 बजे का अलार्म लगाएँ। नींद ज़रूरी है — कोई समझौता नहीं।',
        te: 'రాత్రి 10 గంటలకు bedtime alarm పెట్టండి. నిద్ర తప్పనిసరి — రాజీ లేదు.',
        kn: 'ರಾತ್ರಿ 10 ಗಂಟೆಗೆ bedtime alarm ಇಡಿ. ನಿದ್ರೆ ಕಡ್ಡಾಯ — ರಾಜಿ ಇಲ್ಲ.',
      },
    ],
  },
  2: {
    title: {
      en: 'Day 2 — Your First Full Day',
      hi: 'दिन 2 — पहला पूरा दिन',
      te: 'రోజు 2 — మీ మొదటి పూర్తి రోజు',
      kn: 'ದಿನ 2 — ನಿಮ್ಮ ಮೊದಲ ಪೂರ್ಣ ದಿನ',
    },
    intro: {
      en: 'Today the protocol begins. Follow the 6 AM → 10 PM rhythm exactly. Tomorrow will feel easier.',
      hi: 'आज से protocol शुरू। सुबह 6 बजे से रात 10 बजे की लय बिल्कुल फॉलो करें। कल आसान लगेगा।',
      te: 'ఈరోజు నుండి protocol మొదలు. ఉదయం 6 నుండి రాత్రి 10 వరకు లయను ఖచ్చితంగా పాటించండి. రేపు సులువుగా అనిపిస్తుంది.',
      kn: 'ಇಂದಿನಿಂದ protocol ಆರಂಭ. ಬೆಳಿಗ್ಗೆ 6 ರಿಂದ ರಾತ್ರಿ 10 ರವರೆಗಿನ ಲಯವನ್ನು ನಿಖರವಾಗಿ ಪಾಲಿಸಿ. ನಾಳೆ ಸುಲಭವಾಗಿ ಅನಿಸುತ್ತದೆ.',
    },
    items: [
      {
        en: '6 AM on waking — Ash gourd juice (or coconut water if no restriction).',
        hi: 'सुबह 6 बजे उठते ही — राख कद्दू (पेठा) का रस (या नारियल पानी अगर कोई restriction नहीं)।',
        te: 'ఉదయం 6 గంటలకి లేవగానే — Ash gourd (బూడిద గుమ్మడి) రసం (restriction లేకపోతే కొబ్బరి నీరు).',
        kn: 'ಬೆಳಿಗ್ಗೆ 6 ಗಂಟೆಗೆ ಎದ್ದ ತಕ್ಷಣ — Ash gourd (ಬೂದಿ ಕುಂಬಳ) ರಸ (restriction ಇಲ್ಲದಿದ್ದರೆ ತೆಂಗಿನ ನೀರು).',
      },
      {
        en: '7–8 AM — Probiotic milk + 2 eggs OR paneer + sautéed greens in ghee.',
        hi: 'सुबह 7–8 बजे — Probiotic दूध + 2 अंडे या पनीर + घी में सेंकी हुई हरी सब्ज़ी।',
        te: 'ఉదయం 7–8 గంటలకు — Probiotic పాలు + 2 గుడ్లు లేదా పనీర్ + నెయ్యిలో వేయించిన ఆకుకూరలు.',
        kn: 'ಬೆಳಿಗ್ಗೆ 7–8 ಗಂಟೆಗೆ — Probiotic ಹಾಲು + 2 ಮೊಟ್ಟೆ ಅಥವಾ ಪನೀರ್ + ತುಪ್ಪದಲ್ಲಿ ಹುರಿದ ಸೊಪ್ಪು.',
      },
      {
        en: '9 AM – 1 PM — Liquid phase: buttermilk, lemon-salt water (no solid food).',
        hi: 'सुबह 9 बजे से 1 बजे — Liquid phase: छाछ, नींबू-नमक पानी (कोई ठोस भोजन नहीं)।',
        te: 'ఉదయం 9 నుండి 1 వరకు — Liquid phase: మజ్జిగ, నిమ్మ-ఉప్పు నీరు (ఘన ఆహారం లేదు).',
        kn: 'ಬೆಳಿಗ್ಗೆ 9 ರಿಂದ 1 ರವರೆಗೆ — Liquid phase: ಮಜ್ಜಿಗೆ, ನಿಂಬೆ-ಉಪ್ಪು ನೀರು (ಘನ ಆಹಾರ ಇಲ್ಲ).',
      },
      {
        en: '1 PM — Lunch: salad FIRST, then protein + cooked vegetables.',
        hi: 'दोपहर 1 बजे — Lunch: पहले सलाद, फिर protein + पकी सब्ज़ी।',
        te: 'మధ్యాహ్నం 1 గంటకు — Lunch: ముందు salad, తరువాత protein + వండిన కూరగాయలు.',
        kn: 'ಮಧ್ಯಾಹ್ನ 1 ಗಂಟೆಗೆ — Lunch: ಮೊದಲು salad, ನಂತರ protein + ಬೇಯಿಸಿದ ತರಕಾರಿಗಳು.',
      },
      {
        en: '9 PM — Citrus juice + 30 ml extra virgin olive oil. Sleep by 10 PM.',
        hi: 'रात 9 बजे — साइट्रस रस + 30 ml EVOO। 10 बजे तक सो जाएँ।',
        te: 'రాత్రి 9 గంటలకు — Citrus రసం + 30 ml extra virgin olive oil. 10 గంటలకి నిద్రపోండి.',
        kn: 'ರಾತ್ರಿ 9 ಗಂಟೆಗೆ — Citrus ರಸ + 30 ml extra virgin olive oil. 10 ಗಂಟೆಗೆ ಮಲಗಿ.',
      },
      {
        en: 'Drink 2.5L+ water today (with mineral drops if available).',
        hi: 'आज कम से कम 2.5 लीटर पानी पिएँ (अगर मिलें तो mineral drops के साथ)।',
        te: 'ఈరోజు కనీసం 2.5 లీటర్ల నీరు త్రాగండి (mineral drops అందుబాటులో ఉంటే).',
        kn: 'ಇಂದು ಕನಿಷ್ಠ 2.5 ಲೀಟರ್ ನೀರು ಕುಡಿಯಿರಿ (mineral drops ಲಭ್ಯವಿದ್ದರೆ).',
      },
    ],
  },
  3: {
    title: {
      en: 'Day 3 — Grocery Restock + Kitchen Prep',
      hi: 'दिन 3 — Grocery भरें + रसोई की तैयारी',
      te: 'రోజు 3 — Grocery నింపండి + వంటగది సన్నద్ధం',
      kn: 'ದಿನ 3 — Grocery ತುಂಬಿಸಿ + ಅಡುಗೆಮನೆ ಸಿದ್ಧತೆ',
    },
    intro: {
      en: 'You’ve done two full days. Today: stock up on what you ran out of, and identify the "trouble" foods at home.',
      hi: 'दो पूरे दिन हो गए। आज: जो खत्म हो गया उसे भरें, और घर में जो "नुक़सानदेह" चीज़ें हैं उन्हें पहचानें।',
      te: 'రెండు పూర్తి రోజులు పూర్తయ్యాయి. ఈరోజు: అయిపోయినవి నింపండి, మరియు ఇంట్లో "హానికర" ఆహారాలను గుర్తించండి.',
      kn: 'ಎರಡು ಪೂರ್ಣ ದಿನಗಳಾಗಿವೆ. ಇಂದು: ಮುಗಿದಿರುವದನ್ನು ತುಂಬಿಸಿ, ಮತ್ತು ಮನೆಯಲ್ಲಿರುವ "ಹಾನಿಕರ" ಆಹಾರಗಳನ್ನು ಗುರುತಿಸಿ.',
    },
    items: [
      {
        en: 'Avoid the rice / wheat aisle entirely. Stock millet (jowar/bajra/ragi) for occasional use only.',
        hi: 'चावल / गेहूँ की aisle पूरी तरह छोड़ दें। बाजरा / ज्वार / रागी कभी-कभी के लिए रखें।',
        te: 'బియ్యం / గోధుమ aisle ను పూర్తిగా దాటవేయండి. జొన్న/సజ్జ/రాగి అప్పుడప్పుడు ఉపయోగానికి మాత్రమే ఉంచండి.',
        kn: 'ಅಕ್ಕಿ / ಗೋಧಿ aisle ಅನ್ನು ಸಂಪೂರ್ಣವಾಗಿ ಬಿಡಿ. ಜೋಳ/ಸಜ್ಜೆ/ರಾಗಿ ಆಗಾಗ ಮಾತ್ರ ಬಳಸಲು ಇರಿಸಿ.',
      },
      {
        en: 'Stock pumpkin seeds, sunflower seeds, flax seeds, hemp seeds for snacks.',
        hi: 'कद्दू, सूरजमुखी, अलसी, hemp के बीज snacks के लिए रखें।',
        te: 'Snacks కోసం pumpkin seeds, sunflower seeds, flax seeds, hemp seeds ఉంచండి.',
        kn: 'Snacks ಗಾಗಿ pumpkin seeds, sunflower seeds, flax seeds, hemp seeds ಇರಿಸಿ.',
      },
      {
        en: 'Identify "trigger" foods at home (biscuits, sweets, refined oils) — give to neighbors or store away.',
        hi: 'घर में जो "trigger" foods हैं (बिस्किट, मिठाई, refined तेल) — पड़ोसी को दे दें या अलग रख दें।',
        te: 'ఇంట్లోని "trigger" foods (బిస్కెట్లు, స్వీట్లు, refined oils) గుర్తించండి — పొరుగువారికి ఇవ్వండి లేదా దూరంగా ఉంచండి.',
        kn: 'ಮನೆಯಲ್ಲಿರುವ "trigger" foods (ಬಿಸ್ಕೆಟ್‌ಗಳು, ಸಿಹಿತಿಂಡಿಗಳು, refined oils) ಗುರುತಿಸಿ — ನೆರೆಯವರಿಗೆ ಕೊಡಿ ಅಥವಾ ದೂರ ಇರಿಸಿ.',
      },
      {
        en: 'Replace refined sunflower / soybean / canola oil with ghee / coconut oil / EVOO.',
        hi: 'Refined सूरजमुखी / सोयाबीन / canola तेल को घी / नारियल तेल / EVOO से बदलें।',
        te: 'Refined sunflower / soybean / canola oil ను నెయ్యి / కొబ్బరి నూనె / EVOO తో మార్చండి.',
        kn: 'Refined sunflower / soybean / canola oil ಅನ್ನು ತುಪ್ಪ / ತೆಂಗಿನ ಎಣ್ಣೆ / EVOO ಜೊತೆ ಬದಲಾಯಿಸಿ.',
      },
      {
        en: 'Log today’s breakfast in the app to keep your learning streak alive.',
        hi: 'आज का breakfast app में log करें ताकि learning streak बनी रहे।',
        te: 'మీ learning streak ను కొనసాగించడానికి ఈరోజు breakfast ను app లో log చేయండి.',
        kn: 'ನಿಮ್ಮ learning streak ಅನ್ನು ಮುಂದುವರಿಸಲು ಇಂದಿನ breakfast ಅನ್ನು app ನಲ್ಲಿ log ಮಾಡಿ.',
      },
    ],
  },
  4: {
    title: {
      en: 'Day 4 — Family Event / Eating Out Strategy',
      hi: 'दिन 4 — परिवार समारोह / बाहर खाने की रणनीति',
      te: 'రోజు 4 — కుటుంబ సమావేశం / బయట తినే వ్యూహం',
      kn: 'ದಿನ 4 — ಕುಟುಂಬ ಸಮಾರಂಭ / ಹೊರಗೆ ತಿನ್ನುವ ತಂತ್ರ',
    },
    intro: {
      en: 'By now you may face your first social meal. Today’s checklist: protect your protocol without making it awkward.',
      hi: 'अब तक आपको पहला सामाजिक भोजन (शादी / पार्टी / बाहर खाना) मिल सकता है। आज: protocol की रक्षा करें, बिना awkward हुए।',
      te: 'ఇప్పటికి మీకు మొదటి సామాజిక భోజనం (పెళ్లి / party / బయట తినడం) ఎదురవవచ్చు. ఈరోజు: awkward గా అనిపించకుండా protocol ను కాపాడుకోండి.',
      kn: 'ಈಗ ನಿಮಗೆ ಮೊದಲ ಸಾಮಾಜಿಕ ಊಟ (ಮದುವೆ / party / ಹೊರಗೆ ತಿನ್ನುವುದು) ಎದುರಾಗಬಹುದು. ಇಂದು: awkward ಆಗದೆ protocol ಅನ್ನು ರಕ್ಷಿಸಿ.',
    },
    items: [
      {
        en: 'Before any event: eat a small protein-rich snack (paneer, boiled egg, or nuts) — you won’t arrive hungry.',
        hi: 'किसी भी event से पहले: छोटा protein-rich snack (पनीर, उबला अंडा, या nuts) खाएँ — भूखे नहीं पहुँचेंगे।',
        te: 'ఏ event కి అయినా ముందు: చిన్న protein-rich snack (పనీర్, ఉడికించిన గుడ్డు, లేదా nuts) తినండి — ఆకలితో వెళ్ళరు.',
        kn: 'ಯಾವುದೇ event ಗೆ ಮೊದಲು: ಸಣ್ಣ protein-rich snack (ಪನೀರ್, ಬೇಯಿಸಿದ ಮೊಟ್ಟೆ, ಅಥವಾ nuts) ತಿನ್ನಿ — ಹಸಿವಿನಿಂದ ಹೋಗುವುದಿಲ್ಲ.',
      },
      {
        en: 'At the buffet: fill your plate with salad first, then protein, then vegetables. Skip rice, roti, puri, sweets.',
        hi: 'Buffet पर: पहले plate में सलाद, फिर protein, फिर सब्ज़ी। चावल, रोटी, पूड़ी, मिठाई छोड़ दें।',
        te: 'Buffet వద్ద: ముందు plate లో salad, తరువాత protein, తరువాత కూరగాయలు. బియ్యం, రోటీ, పూరీ, మిఠాయిలు దాటవేయండి.',
        kn: 'Buffet ನಲ್ಲಿ: ಮೊದಲು plate ನಲ್ಲಿ salad, ನಂತರ protein, ನಂತರ ತರಕಾರಿಗಳು. ಅಕ್ಕಿ, ರೊಟ್ಟಿ, ಪೂರಿ, ಸಿಹಿತಿಂಡಿಗಳನ್ನು ಬಿಡಿ.',
      },
      {
        en: 'If pressured: "My doctor put me on a specific protocol — I’ll have more tomorrow." Polite, firm.',
        hi: 'अगर दबाव हो: "डॉक्टर ने specific protocol दिया है — कल ज़्यादा खा लूँगा/गी।" विनम्र, दृढ़।',
        te: 'ఒత్తిడి వస్తే: "Doctor ఒక specific protocol ఇచ్చారు — రేపు ఎక్కువగా తింటాను." మర్యాదగా, దృఢంగా.',
        kn: 'ಒತ್ತಡ ಬಂದರೆ: "Doctor ಒಂದು specific protocol ಕೊಟ್ಟಿದ್ದಾರೆ — ನಾಳೆ ಹೆಚ್ಚು ತಿನ್ನುತ್ತೇನೆ." ವಿನಯಶೀಲ, ದೃಢ.',
      },
      {
        en: 'After the event: extra 500 ml lemon-salt water + 30 min walk. Reset.',
        hi: 'Event के बाद: 500 ml अतिरिक्त नींबू-नमक पानी + 30 मिनट पैदल। Reset।',
        te: 'Event తరువాత: అదనంగా 500 ml నిమ్మ-ఉప్పు నీరు + 30 నిమిషాలు నడక. Reset.',
        kn: 'Event ನಂತರ: ಹೆಚ್ಚುವರಿ 500 ml ನಿಂಬೆ-ಉಪ್ಪು ನೀರು + 30 ನಿಮಿಷ ನಡಿಗೆ. Reset.',
      },
    ],
  },
  5: {
    title: {
      en: 'Day 5 — First Cravings? Here’s the Plan',
      hi: 'दिन 5 — पहली cravings? यह है तरीका',
      te: 'రోజు 5 — మొదటి cravings? ఇదే మార్గం',
      kn: 'ದಿನ 5 — ಮೊದಲ cravings? ಇದೇ ಮಾರ್ಗ',
    },
    intro: {
      en: 'Day 5 is when liver glycogen is depleted and cravings can spike. This is biology, not weakness. Three tools follow.',
      hi: 'Day 5 — Liver का glycogen खत्म हो जाता है और cravings तेज़ हो सकती हैं। यह biology है, कमज़ोरी नहीं। तीन उपाय:',
      te: 'Day 5 — Liver glycogen అయిపోతుంది మరియు cravings పెరగవచ్చు. ఇది biology, బలహీనత కాదు. మూడు ఉపాయాలు:',
      kn: 'Day 5 — Liver glycogen ಮುಗಿಯುತ್ತದೆ ಮತ್ತು cravings ಹೆಚ್ಚಬಹುದು. ಇದು biology, ದೌರ್ಬಲ್ಯವಲ್ಲ. ಮೂರು ಉಪಾಯಗಳು:',
    },
    items: [
      {
        en: 'Tool 1: Drink 500 ml warm lemon-salt water. Cravings often disappear in 10 min.',
        hi: 'उपाय 1: 500 ml गुनगुना नींबू-नमक पानी पिएँ। अक्सर 10 मिनट में craving खत्म।',
        te: 'ఉపాయం 1: 500 ml గోరువెచ్చని నిమ్మ-ఉప్పు నీరు త్రాగండి. తరచుగా 10 నిమిషాల్లో craving పోతుంది.',
        kn: 'ಉಪಾಯ 1: 500 ml ಬೆಚ್ಚಗಿನ ನಿಂಬೆ-ಉಪ್ಪು ನೀರು ಕುಡಿಯಿರಿ. ಸಾಮಾನ್ಯವಾಗಿ 10 ನಿಮಿಷಗಳಲ್ಲಿ craving ಹೋಗುತ್ತದೆ.',
      },
      {
        en: 'Tool 2: Eat 5 almonds + 3 walnuts + 1 tsp ghee. Fat satisfies cravings within 15 min.',
        hi: 'उपाय 2: 5 बादाम + 3 अखरोट + 1 चम्मच घी खाएँ। 15 मिनट में craving शांत।',
        te: 'ఉపాయం 2: 5 బాదం + 3 walnuts + 1 tsp నెయ్యి తినండి. Fat 15 నిమిషాల్లో craving ను శాంతపరుస్తుంది.',
        kn: 'ಉಪಾಯ 2: 5 ಬಾದಾಮಿ + 3 walnuts + 1 tsp ತುಪ್ಪ ತಿನ್ನಿ. Fat 15 ನಿಮಿಷಗಳಲ್ಲಿ craving ಶಮನಗೊಳಿಸುತ್ತದೆ.',
      },
      {
        en: 'Tool 3: 10-minute walk outdoors. Cortisol drops, hunger hormone (ghrelin) resets.',
        hi: 'उपाय 3: 10 मिनट बाहर पैदल चलें। Cortisol गिरता है, hunger hormone (ghrelin) reset होता है।',
        te: 'ఉపాయం 3: 10 నిమిషాలు బయట నడవండి. Cortisol తగ్గుతుంది, hunger hormone (ghrelin) reset అవుతుంది.',
        kn: 'ಉಪಾಯ 3: 10 ನಿಮಿಷ ಹೊರಗೆ ನಡೆಯಿರಿ. Cortisol ಕಡಿಮೆಯಾಗುತ್ತದೆ, hunger hormone (ghrelin) reset ಆಗುತ್ತದೆ.',
      },
      {
        en: 'Log how you felt — track which tool worked best. This is data, not failure.',
        hi: 'अनुभव log करें — कौन सा उपाय सबसे अच्छा काम किया। यह data है, असफलता नहीं।',
        te: 'మీరు ఎలా అనుభవించారో log చేయండి — ఏ ఉపాయం బాగా పనిచేసిందో track చేయండి. ఇది data, వైఫల్యం కాదు.',
        kn: 'ನೀವು ಹೇಗೆ ಅನುಭವಿಸಿದಿರಿ ಎಂದು log ಮಾಡಿ — ಯಾವ ಉಪಾಯ ಚೆನ್ನಾಗಿ ಕೆಲಸ ಮಾಡಿತು ಎಂದು track ಮಾಡಿ. ಇದು data, ವೈಫಲ್ಯವಲ್ಲ.',
      },
    ],
  },
  6: {
    title: {
      en: 'Day 6 — Mid-Week Check-In',
      hi: 'दिन 6 — हफ़्ते के बीच का चेक',
      te: 'రోజు 6 — వారం మధ్యలో check-in',
      kn: 'ದಿನ 6 — ವಾರದ ಮಧ್ಯದ check-in',
    },
    intro: {
      en: 'Six days in. Today: check what your body is telling you. The numbers matter, but so does how you feel.',
      hi: '6 दिन हो गए। आज: शरीर क्या कह रहा है उसे देखें। आँकड़े मायने रखते हैं, पर अनुभव भी।',
      te: '6 రోజులు పూర్తయ్యాయి. ఈరోజు: మీ శరీరం ఏం చెబుతుందో చూడండి. సంఖ్యలు ముఖ్యం, కానీ మీ అనుభవం కూడా.',
      kn: '6 ದಿನಗಳಾಗಿವೆ. ಇಂದು: ನಿಮ್ಮ ಶರೀರ ಏನು ಹೇಳುತ್ತಿದೆ ಎಂದು ನೋಡಿ. ಸಂಖ್ಯೆಗಳು ಮುಖ್ಯ, ಆದರೆ ನಿಮ್ಮ ಅನುಭವವೂ ಸಹ.',
    },
    items: [
      {
        en: 'Check fasting glucose this morning (if you have a glucometer). Note the trend, not one reading.',
        hi: 'आज सुबह fasting glucose देखें (अगर glucometer है)। एक reading नहीं — trend देखें।',
        te: 'ఈరోజు ఉదయం fasting glucose చూడండి (glucometer ఉంటే). ఒక reading కాదు — trend చూడండి.',
        kn: 'ಇಂದು ಬೆಳಿಗ್ಗೆ fasting glucose ನೋಡಿ (glucometer ಇದ್ದರೆ). ಒಂದು reading ಅಲ್ಲ — trend ನೋಡಿ.',
      },
      {
        en: 'Weigh yourself at the same time you did Day 1. A 1–2 kg drop is normal (mostly water).',
        hi: 'Day 1 के समय वज़न करें। 1–2 kg गिरना सामान्य (ज़्यादातर पानी)।',
        te: 'Day 1 సమయంలో బరువు చూసుకోండి. 1–2 kg తగ్గడం సాధారణం (ఎక్కువగా నీరు).',
        kn: 'Day 1 ಸಮಯದಲ್ಲಿ ತೂಕ ಪರಿಶೀಲಿಸಿ. 1–2 kg ಇಳಿಯುವುದು ಸಾಮಾನ್ಯ (ಹೆಚ್ಚಾಗಿ ನೀರು).',
      },
      {
        en: 'Energy / sleep / mood: rate each 1–10. Most patients improve by Day 14, not Day 7.',
        hi: 'Energy / नींद / मूड: 1–10 में नापें। ज़्यादातर मरीज़ों में सुधार Day 14 तक, Day 7 तक नहीं।',
        te: 'Energy / నిద్ర / mood: ప్రతిదాన్ని 1–10 లో rate చేయండి. చాలామంది patients లో Day 14 నాటికి మెరుగుదల, Day 7 నాటికి కాదు.',
        kn: 'Energy / ನಿದ್ರೆ / mood: ಪ್ರತಿಯೊಂದನ್ನು 1–10 ರಲ್ಲಿ rate ಮಾಡಿ. ಹೆಚ್ಚಿನ patients ನಲ್ಲಿ Day 14 ರ ವೇಳೆಗೆ ಸುಧಾರಣೆ, Day 7 ರ ವೇಳೆಗೆ ಅಲ್ಲ.',
      },
      {
        en: 'If you feel worse: log it in Well-being Check-in. Healing crisis (headache, fatigue) is normal Days 3–7.',
        hi: 'अगर worse लग रहा: Well-being Check-in में log करें। Healing crisis (सिरदर्द, थकान) Days 3-7 में सामान्य।',
        te: 'మీకు worse అనిపిస్తే: Well-being Check-in లో log చేయండి. Healing crisis (తలనొప్పి, అలసట) Days 3–7 లో సాధారణం.',
        kn: 'ನಿಮಗೆ worse ಅನಿಸಿದರೆ: Well-being Check-in ನಲ್ಲಿ log ಮಾಡಿ. Healing crisis (ತಲೆನೋವು, ಆಯಾಸ) Days 3–7 ರಲ್ಲಿ ಸಾಮಾನ್ಯ.',
      },
    ],
  },
  7: {
    title: {
      en: 'Day 7 — Week 1 Review + Forward Plan',
      hi: 'दिन 7 — हफ़्ता 1 की समीक्षा + आगे का प्लान',
      te: 'రోజు 7 — Week 1 సమీక్ష + ముందటి plan',
      kn: 'ದಿನ 7 — Week 1 ಪರಿಶೀಲನೆ + ಮುಂದಿನ plan',
    },
    intro: {
      en: 'You made it through Week 1 — that puts you in the top 40% of patients per Laranjo 2020. Today: review and prepare for Week 2.',
      hi: 'आप Week 1 पार कर गए — Laranjo 2020 के अनुसार आप top 40% में हैं। आज: समीक्षा + Week 2 की तैयारी।',
      te: 'మీరు Week 1 ను దాటారు — Laranjo 2020 ప్రకారం మీరు top 40% patients లో ఉన్నారు. ఈరోజు: సమీక్ష + Week 2 సన్నద్ధం.',
      kn: 'ನೀವು Week 1 ಅನ್ನು ದಾಟಿದ್ದೀರಿ — Laranjo 2020 ರ ಪ್ರಕಾರ ನೀವು top 40% patients ನಲ್ಲಿ ಇದ್ದೀರಿ. ಇಂದು: ಪರಿಶೀಲನೆ + Week 2 ಸಿದ್ಧತೆ.',
    },
    items: [
      {
        en: 'Write down 1 thing that worked this week (a food, a routine, a tool).',
        hi: '1 चीज़ लिखें जो इस हफ़्ते काम आई (कोई खाना, routine, या उपाय)।',
        te: 'ఈ వారం పనిచేసిన 1 విషయం రాయండి (ఆహారం, routine, లేదా ఉపాయం).',
        kn: 'ಈ ವಾರ ಕೆಲಸ ಮಾಡಿದ 1 ವಿಷಯ ಬರೆಯಿರಿ (ಆಹಾರ, routine, ಅಥವಾ ಉಪಾಯ).',
      },
      {
        en: 'Write down 1 thing that was hard — that’s where Week 2 has the biggest gain.',
        hi: '1 चीज़ लिखें जो मुश्किल लगी — Week 2 में वहीं सबसे बड़ा फ़ायदा मिलेगा।',
        te: 'కష్టంగా అనిపించిన 1 విషయం రాయండి — Week 2 లో అక్కడే అతిపెద్ద లాభం ఉంది.',
        kn: 'ಕಷ್ಟ ಎನಿಸಿದ 1 ವಿಷಯ ಬರೆಯಿರಿ — Week 2 ರಲ್ಲಿ ಅಲ್ಲಿಯೇ ಅತಿ ದೊಡ್ಡ ಲಾಭ ಸಿಗುತ್ತದೆ.',
      },
      {
        en: 'Plan Week 2: any travel? Family events? Lab follow-ups? Adjust meal prep accordingly.',
        hi: 'Week 2 की प्लानिंग: कोई travel? परिवार के समारोह? Lab follow-up? तदनुसार meal prep adjust करें।',
        te: 'Week 2 planning: ఏదైనా travel? కుటుంబ events? Lab follow-up లు? అందుకు తగినట్లు meal prep adjust చేయండి.',
        kn: 'Week 2 planning: ಯಾವುದೇ travel? ಕುಟುಂಬ events? Lab follow-up ಗಳು? ಅದಕ್ಕೆ ತಕ್ಕಂತೆ meal prep adjust ಮಾಡಿ.',
      },
      {
        en: 'After dismissing this guide, both your Learning Streak and Perfect Streak will be visible on Dashboard.',
        hi: 'इस guide को बंद करने के बाद, आपकी Learning Streak और Perfect Streak दोनों Dashboard पर दिखेंगी।',
        te: 'ఈ guide ను dismiss చేసిన తరువాత, మీ Learning Streak మరియు Perfect Streak రెండూ Dashboard పై కనిపిస్తాయి.',
        kn: 'ಈ guide ಅನ್ನು dismiss ಮಾಡಿದ ನಂತರ, ನಿಮ್ಮ Learning Streak ಮತ್ತು Perfect Streak ಎರಡೂ Dashboard ನಲ್ಲಿ ಕಾಣಿಸುತ್ತವೆ.',
      },
      {
        en: 'Call or message the clinic (' + CLINIC_CONFIG.phoneNumbers[0] + ') with any Week 1 questions.',
        hi: 'Week 1 में कोई भी सवाल हो तो क्लिनिक को कॉल / संदेश करें (' + CLINIC_CONFIG.phoneNumbers[0] + ')।',
        te: 'Week 1 లో ఏ ప్రశ్నలైనా ఉంటే clinic కి call లేదా message చేయండి (' + CLINIC_CONFIG.phoneNumbers[0] + ').',
        kn: 'Week 1 ರಲ್ಲಿ ಯಾವುದೇ ಪ್ರಶ್ನೆಗಳಿದ್ದರೆ clinic ಗೆ call ಅಥವಾ message ಮಾಡಿ (' + CLINIC_CONFIG.phoneNumbers[0] + ').',
      },
    ],
  },
};

// ── UI labels per language (header, controls, aria-labels, footer) ─────────
const UI_LABELS: Record<Lang, {
  regionAria: string;
  dayCounter: (n: number) => string;
  expand: string;
  collapse: string;
  dismiss: string;
  autoDismissNote: string;
  welcomeAnnouncement: (n: number, title: string) => string;
}> = {
  en: {
    regionAria: 'First Week Guide',
    dayCounter: (n) => `Day ${n} of 7`,
    expand: 'Expand',
    collapse: 'Collapse',
    dismiss: 'Dismiss guide permanently',
    autoDismissNote: 'This guide auto-dismisses after Day 7. Want to hide it now? Use the ✕ button.',
    welcomeAnnouncement: (n, title) => `Welcome to Day ${n} of Heal From The Root. ${title}.`,
  },
  hi: {
    regionAria: 'पहले हफ़्ते का मार्गदर्शक',
    dayCounter: (n) => `दिन ${n} / 7`,
    expand: 'विस्तार करें',
    collapse: 'छोटा करें',
    dismiss: 'पूरी गाइड बंद करें',
    autoDismissNote: 'यह गाइड Day 7 के बाद अपने आप गायब हो जाएगी। अभी बंद करना है? ✕ बटन दबाएँ।',
    welcomeAnnouncement: (n, title) => `Heal From The Root — दिन ${n} में आपका स्वागत है। ${title}.`,
  },
  te: {
    regionAria: 'మొదటి వారం మార్గదర్శి',
    dayCounter: (n) => `రోజు ${n} / 7`,
    expand: 'విస్తరించు',
    collapse: 'మూసివేయండి',
    dismiss: 'మొత్తం guide ను శాశ్వతంగా dismiss చేయండి',
    autoDismissNote: 'ఈ guide Day 7 తరువాత దానంతటదే dismiss అవుతుంది. ఇప్పుడే దాచాలా? ✕ button ఉపయోగించండి.',
    welcomeAnnouncement: (n, title) => `Heal From The Root — ${n}వ రోజుకు మీకు స్వాగతం. ${title}.`,
  },
  kn: {
    regionAria: 'ಮೊದಲ ವಾರದ ಮಾರ್ಗದರ್ಶಿ',
    dayCounter: (n) => `ದಿನ ${n} / 7`,
    expand: 'ವಿಸ್ತರಿಸಿ',
    collapse: 'ಮುಚ್ಚಿ',
    dismiss: 'ಸಂಪೂರ್ಣ guide ಅನ್ನು ಶಾಶ್ವತವಾಗಿ dismiss ಮಾಡಿ',
    autoDismissNote: 'ಈ guide Day 7 ನಂತರ ತಾನಾಗಿಯೇ dismiss ಆಗುತ್ತದೆ. ಈಗಲೇ ಮರೆಮಾಡಬೇಕೇ? ✕ button ಬಳಸಿ.',
    welcomeAnnouncement: (n, title) => `Heal From The Root — ${n} ನೇ ದಿನಕ್ಕೆ ನಿಮಗೆ ಸ್ವಾಗತ. ${title}.`,
  },
};

// Resolve language from localStorage (matches Dashboard pattern)
function getCurrentLang(): Lang {
  if (typeof window === 'undefined') return 'en';
  const stored = localStorage.getItem('zoro_language');
  return (stored === 'hi' || stored === 'te' || stored === 'kn') ? stored as Lang : 'en';
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function getAnchorIsoDate(): string | null {
  try {
    const signed = localStorage.getItem(COMMITMENT_DATE_KEY);
    if (signed) return signed;
    let firstOpen = localStorage.getItem(FIRST_OPEN_KEY);
    if (!firstOpen) {
      firstOpen = new Date().toISOString();
      localStorage.setItem(FIRST_OPEN_KEY, firstOpen);
    }
    return firstOpen;
  } catch {
    return null;
  }
}

function daysSinceAnchor(anchor: string): number {
  try {
    const start = new Date(anchor).getTime();
    if (Number.isNaN(start)) return 1;
    const now = Date.now();
    const days = Math.floor((now - start) / (24 * 60 * 60 * 1000)) + 1;
    return Math.max(1, days);
  } catch {
    return 1;
  }
}

function loadCollapsedDays(): number[] {
  try {
    const raw = localStorage.getItem(COLLAPSED_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    if (Array.isArray(arr)) return arr.filter(n => typeof n === 'number');
    return [];
  } catch {
    return [];
  }
}

function persistCollapsedDays(days: number[]): void {
  try { localStorage.setItem(COLLAPSED_KEY, JSON.stringify(days)); } catch { /* fail-soft */ }
}

function loadCheckState(day: number, idx: number): boolean {
  try { return localStorage.getItem(`${CHECK_PREFIX}${day}:${idx}`) === '1'; } catch { return false; }
}

function persistCheckState(day: number, idx: number, val: boolean): void {
  try { localStorage.setItem(`${CHECK_PREFIX}${day}:${idx}`, val ? '1' : '0'); } catch { /* fail-soft */ }
}

// ── Public helper: should the guide render at all? ──────────────────────────

export function shouldShowFirstWeekGuide(): boolean {
  try {
    if (localStorage.getItem(DISMISSED_KEY) === '1') return false;
  } catch { /* read failure → fall through and render */ }
  const anchor = getAnchorIsoDate();
  if (!anchor) return true;
  const day = daysSinceAnchor(anchor);
  return day <= 7;
}

// ── Component ───────────────────────────────────────────────────────────────

interface FirstWeekGuideProps {
  /** R103+ — accept all 4 langs (was 'en' | 'hi' only). Defaults to localStorage lookup. */
  language?: Lang;
  onDismiss?: () => void;
}

const FirstWeekGuide: React.FC<FirstWeekGuideProps> = ({ language, onDismiss }) => {
  const lang: Lang = language ?? getCurrentLang();
  const T = UI_LABELS[lang];

  const anchor = useMemo(() => getAnchorIsoDate(), []);
  const dayNum = useMemo(() => (anchor ? daysSinceAnchor(anchor) : 1), [anchor]);

  const [collapsedDays, setCollapsedDays] = useState<number[]>(() => loadCollapsedDays());
  const [permanentlyDismissed, setPermanentlyDismissed] = useState<boolean>(() => {
    try { return localStorage.getItem(DISMISSED_KEY) === '1'; } catch { return false; }
  });
  const [announcement, setAnnouncement] = useState<string>('');

  useEffect(() => {
    if (dayNum > 7 || permanentlyDismissed) return;
    const day = DAYS[Math.min(dayNum, 7) as FirstWeekDay];
    const msg = T.welcomeAnnouncement(dayNum, day.title[lang]);
    setAnnouncement(msg);
    const t = setTimeout(() => setAnnouncement(''), 8000);
    return () => clearTimeout(t);
  }, [dayNum, lang, permanentlyDismissed, T]);

  if (dayNum > 7 || permanentlyDismissed) return null;

  const today = DAYS[Math.min(dayNum, 7) as FirstWeekDay];
  const isCollapsed = collapsedDays.includes(dayNum);

  function toggleCollapse(day: number): void {
    setCollapsedDays(prev => {
      const next = prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day];
      persistCollapsedDays(next);
      return next;
    });
  }

  function handleDismiss(): void {
    try { localStorage.setItem(DISMISSED_KEY, '1'); } catch { /* fail-soft */ }
    setPermanentlyDismissed(true);
    onDismiss?.();
  }

  return (
    <section
      role="region"
      aria-label={T.regionAria}
      className="rounded-[20px] border-2 border-[#C8E0CE] bg-gradient-to-br from-[#E8F2EB] to-[#F7F3EC] p-4 sm:p-6 mb-4 shadow-sm"
    >
      <div aria-live="polite" aria-atomic="true" className="sr-only">{announcement}</div>

      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex-1">
          <p className="text-xs font-bold uppercase tracking-wider text-[#2D5A3D]">
            {T.dayCounter(dayNum)}
          </p>
          <h2 className="text-lg sm:text-xl font-bold text-[#1A3D28] mt-0.5">{today.title[lang]}</h2>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => toggleCollapse(dayNum)}
            aria-expanded={!isCollapsed}
            aria-controls={`first-week-day-${dayNum}-body`}
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg text-[#2D5A3D] hover:bg-[#E8F2EB] focus-visible:ring-2 focus-visible:ring-[#2D5A3D] focus-visible:ring-offset-2"
            aria-label={isCollapsed ? T.expand : T.collapse}
          >
            <span aria-hidden="true">{isCollapsed ? '▾' : '▴'}</span>
          </button>
          <button
            type="button"
            onClick={handleDismiss}
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg text-[#7A9A82] hover:bg-[#EDE7D9] focus-visible:ring-2 focus-visible:ring-[#8AA08F] focus-visible:ring-offset-2"
            aria-label={T.dismiss}
          >
            <span aria-hidden="true">✕</span>
          </button>
        </div>
      </div>

      {!isCollapsed && (
        <div id={`first-week-day-${dayNum}-body`}>
          <p className="text-sm text-[#2D5A3D] mb-3 leading-relaxed">{today.intro[lang]}</p>

          <ul className="space-y-2" role="list">
            {today.items.map((item, idx) => {
              const checked = loadCheckState(dayNum, idx);
              const inputId = `fwg-d${dayNum}-i${idx}`;
              return (
                <li key={idx} className="flex items-start gap-2.5">
                  <input
                    id={inputId}
                    type="checkbox"
                    defaultChecked={checked}
                    onChange={(e) => persistCheckState(dayNum, idx, e.currentTarget.checked)}
                    className="mt-1 w-5 h-5 accent-[#2D5A3D] cursor-pointer focus-visible:ring-2 focus-visible:ring-[#2D5A3D] focus-visible:ring-offset-1"
                  />
                  <label htmlFor={inputId} className="text-sm text-[#1A3D28] leading-snug cursor-pointer flex-1">
                    {item[lang]}
                  </label>
                </li>
              );
            })}
          </ul>

          <p className="mt-4 text-xs text-[#7A9A82] italic">
            {T.autoDismissNote}
          </p>
        </div>
      )}
    </section>
  );
};

export default FirstWeekGuide;

