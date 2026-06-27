import React, { useState } from 'react';
import { Sparkles, Droplet, AlertTriangle, Calendar, BookOpen, ShieldCheck, Info, ArrowRight, CalendarDays } from 'lucide-react';
import { Card, CardContent } from './ui/card';

interface CleanseEducationProps {
  navigateTo?: (tab: string) => void;
}

// ─────────────────────────────────────────────────────────────────────────────
// Liver & Kidney Cleanse — EDUCATIONAL ONLY
// Per book Chapter 12: cleanses are "Supervised Processes — Direct Guidance Only"
// This screen explains WHAT they are, WHY supervision is mandatory, and WHEN
// they occur in the 90-day protocol. It does NOT provide self-administration
// instructions — those must come from Dr. Srinivas in clinic.
// ─────────────────────────────────────────────────────────────────────────────

interface CleanseEvent {
  day: number;
  type: 'liver' | 'kidney';
  order: 1 | 2 | 3;
  phase: { en: string; hi: string };
  why: { en: string; hi: string };
}

const CLEANSE_SCHEDULE: CleanseEvent[] = [
  {
    day: 25,
    type: 'liver',
    order: 1,
    phase: { en: 'End of Phase 1 (Clean)', hi: 'चरण 1 (सफाई) के अंत में' },
    why: {
      en: 'After 24 days of clean eating, the gut has healed enough and toxins have mobilized. Time for the first supervised liver cleanse to release bile-stored toxins.',
      hi: '24 दिन साफ़ भोजन के बाद आँत ठीक हो चुकी और toxins निकलने को तैयार। पहली supervised liver cleanse का समय।',
    },
  },
  {
    day: 32,
    type: 'kidney',
    order: 1,
    phase: { en: 'Start of Phase 2 (Heal)', hi: 'चरण 2 (Healing) की शुरुआत' },
    why: {
      en: 'A week after the first liver cleanse, the kidneys are ready for their own deep cleanse. This clears mineral deposits and supports filtration improvement.',
      hi: 'पहली liver cleanse के एक हफ़्ते बाद, गुर्दे अपनी गहरी सफाई के लिए तैयार। खनिज जमा हटाते हैं, filtration सुधारते हैं।',
    },
  },
  {
    day: 50,
    type: 'liver',
    order: 2,
    phase: { en: 'Mid Phase 2 (Heal)', hi: 'चरण 2 (Healing) के बीच' },
    why: {
      en: 'Second liver cleanse — only if first showed proper response. Deeper layer of bile-stored toxins released. Liver enzymes start to normalize.',
      hi: 'दूसरी liver cleanse — पहली का असर सही हो तो ही। Bile में जमे toxins की गहरी परत निकलती। Liver enzymes सामान्य होने लगते।',
    },
  },
  {
    day: 60,
    type: 'kidney',
    order: 2,
    phase: { en: 'Late Phase 2 (Heal)', hi: 'चरण 2 (Healing) के अंत में' },
    why: {
      en: 'Second kidney cleanse. Creatinine and urea levels begin to shift visibly. Edema (water retention) reduces significantly.',
      hi: 'दूसरी kidney cleanse। Creatinine और urea दिखने लगते। सूजन (water retention) काफ़ी कम।',
    },
  },
  {
    day: 75,
    type: 'liver',
    order: 3,
    phase: { en: 'Phase 2 → Phase 3 transition', hi: 'चरण 2 से चरण 3 में बदलाव' },
    why: {
      en: 'Third and final liver cleanse of the cycle. By this point, fatty liver typically reverses on imaging (Tendler 2007, Dig Dis Sci). Patient transitions into maintenance.',
      hi: 'इस cycle की तीसरी और अंतिम liver cleanse। आमतौर पर imaging पर fatty liver reverse हो जाता है। मरीज़ maintenance phase में जाता।',
    },
  },
];

const WHY_SUPERVISION: { title: { en: string; hi: string }; reasons: { en: string; hi: string }[] }[] = [
  {
    title: { en: 'Individual Safety Assessment', hi: 'व्यक्तिगत सुरक्षा जाँच' },
    reasons: [
      { en: 'Kidney function must be assessed BEFORE any liver cleanse — toxins released from liver pass through kidneys.', hi: 'किसी भी liver cleanse से पहले kidney function जाँचना ज़रूरी — liver से निकले toxins kidney से जाते हैं।' },
      { en: 'Lipid panels, ALT/AST, creatinine, vitamin D, electrolytes — all checked before clearance.', hi: 'Lipid panels, ALT/AST, creatinine, vitamin D, electrolytes — सब clearance से पहले देखे जाते।' },
      { en: 'Existing medications must be cross-checked — many interact with cleanse compounds.', hi: 'मौजूदा दवाएँ देखी जातीं — कई cleanse compounds से interact करती हैं।' },
    ],
  },
  {
    title: { en: 'Dosing Varies by Person', hi: 'Dosing व्यक्ति के अनुसार' },
    reasons: [
      { en: 'Body weight, age, baseline lab values, and previous response all change the exact cleanse protocol.', hi: 'वज़न, उम्र, baseline lab values, और पिछली प्रतिक्रिया — सब cleanse protocol बदलती हैं।' },
      { en: 'Wrong dose → hypoglycemia (in diabetics), electrolyte crash, dehydration, gallstone migration.', hi: 'गलत dose → diabetic में hypoglycemia, electrolytes गिरना, dehydration, gallstones हिलना।' },
    ],
  },
  {
    title: { en: 'Response Monitoring', hi: 'प्रतिक्रिया की निगरानी' },
    reasons: [
      { en: 'Each cleanse releases toxins back into the bloodstream temporarily. Symptoms (nausea, headache, fatigue) tracked by physician.', hi: 'हर cleanse में toxins कुछ समय खून में आते। लक्षण (मतली, सिरदर्द, थकान) डॉक्टर देखते।' },
      { en: 'If symptoms exceed expected range, intervention is needed — IV fluids, electrolytes, or pausing the cleanse.', hi: 'अगर लक्षण अधिक हों तो intervention ज़रूरी — IV fluids, electrolytes, या cleanse रोकना।' },
      { en: 'Results from first cleanse determine whether subsequent cleanses proceed.', hi: 'पहली cleanse के परिणाम से तय होता बाकी cleanse होंगी या नहीं।' },
    ],
  },
  {
    title: { en: 'Appropriate Responder Filter', hi: 'सही responder filter' },
    reasons: [
      { en: 'Not every patient is a candidate for every cleanse. Pregnant/lactating, children, severe heart disease, advanced kidney disease — these patients are excluded.', hi: 'हर मरीज़ हर cleanse के योग्य नहीं। गर्भवती/स्तनपान, बच्चे, गंभीर दिल/किडनी की बीमारी — ये excluded हैं।' },
      { en: 'Self-administration in non-responders can cause serious complications including hospitalization.', hi: 'गलत मरीज़ खुद से करे तो गंभीर जटिलताएँ — hospitalization तक हो सकती।' },
    ],
  },
];

const SAFE_DAILY_DETOX = [
  {
    emoji: '🌅',
    title: { en: 'Ash Gourd Juice (morning)', hi: 'राख कद्दू का रस (सुबह)' },
    detail: { en: 'Activates liver + kidney every morning. Gentle, daily, no supervision needed.', hi: 'रोज़ सुबह liver + kidney सक्रिय। हल्का, रोज़, बिना निगरानी।' },
  },
  {
    emoji: '🍵',
    title: { en: 'Green Kashay (evening)', hi: 'Green Kashay (शाम)' },
    detail: { en: 'Therapeutic phytonutrients. Tulsi + mint + curry leaves + spices.', hi: 'Therapeutic phytonutrients। तुलसी + पुदीना + करी पत्ता + मसाले।' },
  },
  {
    emoji: '💧',
    title: { en: 'Mineral Drops in RO water', hi: 'RO पानी में Mineral Drops' },
    detail: { en: '5–10 drops per glass throughout the day. Restores trace minerals.', hi: 'दिनभर हर गिलास में 5–10 drops। खनिज वापस।' },
  },
  {
    emoji: '🥒',
    title: { en: 'Cucumber + lemon + celery juice', hi: 'खीरा + नींबू + celery रस' },
    detail: { en: 'Daily kidney flush — safe, vegetable-based. The book\'s preferred daily detox.', hi: 'रोज़ kidney flush — सुरक्षित, सब्ज़ी से। Book का प्राथमिक रोज़ का detox।' },
  },
  {
    emoji: '😴',
    title: { en: 'Sleep before 10 PM', hi: '10 बजे से पहले सोना' },
    detail: { en: 'The single most powerful detox — liver\'s deep repair begins at 10 PM.', hi: 'सबसे प्रभावी detox — liver की गहरी मरम्मत 10 बजे शुरू।' },
  },
];

const isHindiUser: boolean = (typeof window !== 'undefined') && localStorage.getItem('zoro_language') === 'hi';
const _ceLang = typeof window !== 'undefined' ? localStorage.getItem('zoro_language') : null;
const isTeluguUser = _ceLang === 'te';
const isKannadaUser = _ceLang === 'kn';

const CleanseEducation: React.FC<CleanseEducationProps> = ({ navigateTo }) => {
  const [view, setView] = useState<'schedule' | 'why' | 'daily'>('daily');

  return (
    <div className="space-y-5 max-w-3xl mx-auto px-2">
      {/* Header */}
      <Card className="tint-emerald border-[#EDE7D9] overflow-hidden relative">
        <div className="absolute -top-8 -right-6 w-40 h-40 rounded-full bg-gradient-to-br from-[#C8E0CE]/40 to-[#FDF3DC]/30 blur-3xl pointer-events-none" />
        <CardContent className="relative pt-6 pb-6">
          <div className="flex items-center gap-2 mb-2">
            <Droplet className="h-4 w-4 text-[#2D5A3D]" />
            <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#1A3D28]">
              Liver & Kidney Cleanses
            </p>
          </div>
          <h1 className="font-display text-xl sm:text-2xl sm:text-3xl font-bold tracking-tight bg-gradient-to-r from-[#1A3D28] via-[#C9963A] to-[#1A3D28] bg-clip-text text-transparent">
            Supervised Processes
          </h1>
          <p className="text-sm text-foreground/75 italic mt-2">
            Educational reference only. Cleanses in the protocol require direct physician supervision.
          </p>
          {isHindiUser && (
            <p className="text-xs text-foreground/60 mt-1 font-hindi">
              शैक्षिक संदर्भ। Cleanse डॉक्टर की निगरानी में ही।
            </p>
          )}
          {isTeluguUser && (
            <p className="text-xs text-foreground/60 mt-1 font-telugu">
              విద్యా సమాచారం మాత్రమే. Cleanse డాక్టర్ పర్యవేక్షణలో మాత్రమే.
            </p>
          )}
          {isKannadaUser && (
            <p className="text-xs text-foreground/60 mt-1 font-kannada">
              ಶೈಕ್ಷಣಿಕ ಮಾಹಿತಿ ಮಾತ್ರ. Cleanse ವೈದ್ಯರ ಮೇಲ್ವಿಚಾರಣೆಯಲ್ಲಿ ಮಾತ್ರ.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Top warning */}
      <Card className="bg-red-50 border-2 border-red-300">
        <CardContent className="pt-4 pb-4 flex items-start gap-2">
          <AlertTriangle className="h-5 w-5 text-red-700 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-bold text-red-900">⚠ DO NOT Self-Administer Cleanses</p>
            <p className="text-xs text-[#1A3D28] mt-1">
              Per the book (Chapter 12): liver and kidney cleanses are "<strong>Supervised Processes — Direct Guidance Only</strong>".
              Self-administration can cause hypoglycemia, electrolyte crash, dehydration, gallstone migration, and hospitalization.
              All cleanses must be coordinated with Dr. Srinivas or a qualified physician familiar with the protocol.
            </p>
            {isHindiUser && (
              <p className="text-xs text-[#2D5A3D] italic mt-1 font-hindi">
                खुद से cleanse न करें। डॉ. श्रीनिवास या qualified डॉक्टर की निगरानी ज़रूरी।
              </p>
            )}
            {isTeluguUser && (
              <p className="text-xs text-[#2D5A3D] italic mt-1 font-telugu">
                స్వయంగా cleanse చేయవద్దు. డాక్టర్ పర్యవేక్షణ తప్పనిసరి.
              </p>
            )}
            {isKannadaUser && (
              <p className="text-xs text-[#2D5A3D] italic mt-1 font-kannada">
                ಸ್ವಯಂ cleanse ಮಾಡಬೇಡಿ. ವೈದ್ಯರ ಮೇಲ್ವಿಚಾರಣೆ ಕಡ್ಡಾಯ.
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Tab toggle */}
      <div className="grid grid-cols-3 bg-[#EDE7D9] rounded-lg p-1 gap-1">
        <button
          onClick={() => setView('daily')}
          className={`py-2 px-2 rounded-md text-xs font-bold transition-all ${
            view === 'daily' ? 'bg-[#F7F3EC] text-[#1A3D28] shadow-sm' : 'text-[#2D5A3D]'
          }`}
        >
          🌿 Daily Safe Detox
        </button>
        <button
          onClick={() => setView('schedule')}
          className={`py-2 px-2 rounded-md text-xs font-bold transition-all ${
            view === 'schedule' ? 'bg-[#F7F3EC] text-[#1A3D28] shadow-sm' : 'text-[#2D5A3D]'
          }`}
        >
          📅 Cleanse Schedule
        </button>
        <button
          onClick={() => setView('why')}
          className={`py-2 px-2 rounded-md text-xs font-bold transition-all ${
            view === 'why' ? 'bg-[#F7F3EC] text-[#1A3D28] shadow-sm' : 'text-[#2D5A3D]'
          }`}
        >
          🛡 Why Supervised
        </button>
      </div>

      {/* Content */}
      {view === 'daily' && (
        <div className="space-y-2">
          <Card className="tint-emerald">
            <CardContent className="pt-3 pb-3">
              <div className="flex items-center gap-2 mb-1">
                <Sparkles className="h-4 w-4 text-[#2D5A3D]" />
                <p className="text-xs font-bold text-[#1A3D28]">Safe Daily Detox (no supervision needed)</p>
              </div>
              <p className="text-[12px] text-[#2D5A3D]">
                These daily practices give 80% of cleanse benefits, safely. Most patients reverse their condition with these alone — the supervised cleanses are an accelerator, not a requirement.
              </p>
            </CardContent>
          </Card>
          {SAFE_DAILY_DETOX.map((item, i) => (
            <Card key={i}>
              <CardContent className="pt-3 pb-3 flex items-start gap-3">
                <span className="text-xl sm:text-2xl shrink-0">{item.emoji}</span>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#1A3D28]">{item.title.en}</p>
                  {isHindiUser && item.title.hi !== item.title.en && (
                    <p className="text-[12px] text-[#7A9A82] italic font-hindi">{item.title.hi}</p>
                  )}
                  <p className="text-xs text-[#2D5A3D] mt-1">{item.detail.en}</p>
                  {isHindiUser && item.detail.hi !== item.detail.en && (
                    <p className="text-[12px] text-[#7A9A82] italic font-hindi">{item.detail.hi}</p>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {view === 'schedule' && (
        <div className="space-y-2">
          <Card>
            <CardContent className="pt-3 pb-3">
              <div className="flex items-center gap-2 mb-1">
                <Calendar className="h-4 w-4 text-[#2D5A3D]" />
                <p className="text-xs font-bold text-[#1A3D28]">Standard 90-Day Cleanse Schedule</p>
              </div>
              <p className="text-[12px] text-[#2D5A3D]">
                The supervised cleanses fall on specific days within the 90-day protocol. Exact timing depends on individual response — your physician may shift these.
              </p>
              {navigateTo && (
                <button
                  onClick={() => navigateTo('journey')}
                  className="mt-2 inline-flex items-center gap-1.5 text-[12px] font-bold text-[#2D5A3D] hover:text-[#1A3D28]"
                >
                  <CalendarDays className="h-3 w-3" />
                  View on 90-Day Journey calendar
                  <ArrowRight className="h-3 w-3" />
                </button>
              )}
            </CardContent>
          </Card>
          {CLEANSE_SCHEDULE.map((event) => (
            <Card key={event.day} className={event.type === 'liver' ? 'tint-amber' : 'tint-sky'}>
              <CardContent className="pt-3 pb-3">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <div className="flex items-center gap-2">
                    <span className={`text-base font-bold ${event.type === 'liver' ? 'text-[#C9963A]' : 'text-[#2D5A3D]'}`}>
                      {event.type === 'liver' ? '🟠' : '🔵'} {event.order === 1 ? '1st' : event.order === 2 ? '2nd' : '3rd'} {event.type.charAt(0).toUpperCase() + event.type.slice(1)} Cleanse
                    </span>
                  </div>
                  <span className="text-xs font-bold text-[#2D5A3D] bg-[#F7F3EC] px-2 py-1 rounded-full">
                    Day {event.day}
                  </span>
                </div>
                <p className="text-[12px] text-[#2D5A3D] italic">{event.phase.en}{isHindiUser && event.phase.hi !== event.phase.en ? <> · <span className="font-hindi">{event.phase.hi}</span></> : null}</p>
                <p className="text-xs text-[#2D5A3D] mt-2">{event.why.en}</p>
                {isHindiUser && event.why.hi !== event.why.en && (
                  <p className="text-[12px] text-[#7A9A82] italic mt-0.5 font-hindi">{event.why.hi}</p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {view === 'why' && (
        <div className="space-y-2">
          {WHY_SUPERVISION.map((section, i) => (
            <Card key={i}>
              <CardContent className="pt-3 pb-3">
                <div className="flex items-center gap-2 mb-2">
                  <ShieldCheck className="h-4 w-4 text-[#2D5A3D]" />
                  <p className="text-sm font-bold text-[#1A3D28]">{section.title.en}</p>
                  {isHindiUser && section.title.hi !== section.title.en && (
                    <span className="text-[12px] text-[#7A9A82] italic font-hindi">· {section.title.hi}</span>
                  )}
                </div>
                <ul className="space-y-1.5">
                  {section.reasons.map((r, j) => (
                    <li key={j} className="text-xs text-[#2D5A3D] flex items-start gap-1.5">
                      <span className="text-[#2D5A3D] mt-0.5 shrink-0">•</span>
                      <div>
                        <p>{r.en}</p>
                        {isHindiUser && r.hi !== r.en && (
                          <p className="text-[12px] text-[#7A9A82] italic mt-0.5 font-hindi">{r.hi}</p>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* How to schedule */}
      <Card className="bg-[#FDF3DC] border-[#C9963A]">
        <CardContent className="pt-3 pb-3">
          <div className="flex items-center gap-2 mb-1">
            <Info className="h-4 w-4 text-[#C9963A]" />
            <p className="text-sm font-bold text-[#C9963A]">How to Schedule a Cleanse</p>
          </div>
          <ol className="space-y-1 mt-2 ml-2">
            <li className="text-xs text-[#2D5A3D]">
              <span className="font-bold">1.</span> Complete at least Day 20 of clean eating (no cheats).
            </li>
            <li className="text-xs text-[#2D5A3D]">
              <span className="font-bold">2.</span> Get fresh labs: lipid panel, ALT/AST, creatinine, urea, electrolytes, fasting glucose.
            </li>
            <li className="text-xs text-[#2D5A3D]">
              <span className="font-bold">3.</span> Bring labs + Doctor Report PDF to Dr. Srinivas or your treating physician.
            </li>
            <li className="text-xs text-[#2D5A3D]">
              <span className="font-bold">4.</span> Physician determines if you're a candidate and schedules the cleanse.
            </li>
          </ol>
          {isHindiUser && (
            <p className="text-[12px] text-[#7A9A82] italic mt-2 font-hindi">
              Step 1–3 के बाद ही Step 4 — डॉक्टर तय करेंगे आप उपयुक्त candidate हैं या नहीं।
            </p>
          )}
        </CardContent>
      </Card>

      {/* Reference to book */}
      <Card className="bg-[#F7F3EC]">
        <CardContent className="pt-3 pb-3 flex items-start gap-2">
          <BookOpen className="h-4 w-4 text-[#2D5A3D] shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-bold text-[#2D5A3D]">Source</p>
            <p className="text-[12px] text-[#2D5A3D]">
              Dr. Srinivas Patel Punyala — "Heal From The Root", Chapter 12. The book describes the daily protocol in detail.
              The cleanse processes themselves are described as Supervised Processes — clinic-only.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CleanseEducation;

