import React, { useState, useMemo } from 'react';
import { ChevronLeft, Pill, ShieldCheck, ShoppingCart, Sparkles, FlaskConical, Salad } from 'lucide-react';
import { Card, CardContent } from './ui/card';
import { useAppContext } from './AppContext';
import { buildPatientProfile } from '../services/patientProfileBootstrap';
import { buildPrescription } from '../services/supplementPrescriptionEngine';
import type { SupplementPick, Prescription } from '../services/supplementPrescriptionEngine';
import type { Supplement } from '../data/supplementsLibrary';

// ─────────────────────────────────────────────────────────────────────────────
// SupplementAdvisor — Deterministic prescription engine UI.
//
// Sir's protocol (LOCKED 2026-05-16):
//   • Tier 1 — 5 mandatory supplements (D3+K2, Mg, Zn, B12, Mineral Drops)
//   • Tier 2 — condition/lab-based add-ons (CoQ10+Se, Iron, Berberine, PCOS,
//             Collagen, Ashwagandha, etc.)
//   • Food-first for Probiotics + Vit C + Omega-3 (basic)
//
// Engine: services/supplementPrescriptionEngine.ts
// Library: data/supplementsLibrary.ts
// Canonical: TestRun/02_core_rules/SUPPLEMENTS_MANDATORY_TIER1.md
// ─────────────────────────────────────────────────────────────────────────────

interface Props {
  navigateTo: (tab: string) => void;
}

const _saLang = (typeof window !== 'undefined') ? (localStorage.getItem('zoro_language') ?? 'en') : 'en';
const isHindiUser: boolean = _saLang === 'hi';
const isTeluguUser: boolean = _saLang === 'te';
const isKannadaUser: boolean = _saLang === 'kn';

// R113 (PERFECTION-AUDIT P0.1/P0.4) — 4-language helper for SAFETY-CRITICAL strings
// (renal warning + medication-continuity footer). Full THEME-1 4-lang conversion of
// this whole component is tracked separately; this covers the patient-safety lines now.
type SAdvLang = 'en' | 'hi' | 'te' | 'kn';
const SADV_LANG: SAdvLang = (() => {
  const l = (typeof window !== 'undefined') ? localStorage.getItem('zoro_language') : null;
  return (l === 'hi' || l === 'te' || l === 'kn') ? l : 'en';
})();
const tSAdv = (s: Record<SAdvLang, string>): string => s[SADV_LANG] || s.en;

const SupplementCard: React.FC<{
  pick: SupplementPick;
  tier: 1 | 2;
  onSwap?: (alternativeId: string) => void;
  highlightedAlternativeId?: string;
}> = ({ pick, tier, onSwap, highlightedAlternativeId }) => {
  const s: Supplement = pick.supplement;
  const link = s.links.IN;
  const tierColor = tier === 1
    ? 'border-[#C8E0CE] bg-[#E8F2EB]/40'
    : 'border-[#C9963A] bg-[#FDF3DC]/40';
  const tierBadge = tier === 1
    ? 'bg-[#2D5A3D] text-white'
    : 'bg-[#C9963A] text-white';

  return (
    <Card className={`${tierColor} overflow-hidden`}>
      <CardContent className="p-4 space-y-3">
        {/* Header */}
        <div className="flex items-start gap-3">
          <div className="text-2xl sm:text-3xl shrink-0">{s.emoji}</div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span className={`text-[12px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${tierBadge}`}>
                Tier {tier}
              </span>
              {s.rating && (
                <span className="text-[12px] font-semibold text-[#C9963A] bg-[#FDF3DC] px-1.5 py-0.5 rounded">
                  ⭐ {s.rating} ({s.reviewCount?.toLocaleString() ?? '—'})
                </span>
              )}
              {s.monthlyBuyers && (
                <span className="text-[12px] font-medium text-[#2D5A3D]">
                  {s.monthlyBuyers} bought/mo
                </span>
              )}
            </div>
            <h3 className="font-bold text-[#1A3D28] text-sm leading-tight">{s.name}</h3>
            <p className="text-xs font-semibold text-[#2D5A3D] mt-0.5">{s.brand}</p>
            {s.hindiSubtitle && (
              <p className="text-[12px] italic text-[#2D5A3D] mt-0.5">{s.hindiSubtitle}</p>
            )}
          </div>
          {s.priceINR && (
            <div className="text-right shrink-0">
              <div className="text-base font-bold text-[#1A3D28]">₹{s.priceINR}</div>
              <div className="text-[12px] text-[#7A9A82]">/month</div>
            </div>
          )}
        </div>

        {/* Why */}
        <div className="bg-white/70 border border-[#EDE7D9] rounded-md p-2.5">
          <p className="text-[12px] font-bold uppercase tracking-wider text-[#7A9A82] mb-1">
            Why for this patient
          </p>
          <p className="text-xs text-[#2D5A3D] leading-snug">{pick.reason}</p>
        </div>

        {/* Dose + Timing (with override support for patient-specific dose rules) */}
        <div className="grid grid-cols-2 gap-2">
          <div className={`border rounded-md p-2 ${pick.doseOverride ? 'bg-[#FDF3DC] border-[#C9963A]' : 'bg-white/70 border-[#EDE7D9]'}`}>
            <div className={`text-[12px] font-bold uppercase tracking-wider ${pick.doseOverride ? 'text-[#C9963A]' : 'text-[#7A9A82]'}`}>
              Dose {pick.doseOverride && '· Patient-specific'}
            </div>
            <div className={`text-xs font-semibold mt-0.5 ${pick.doseOverride ? 'text-[#C9963A]' : 'text-[#1A3D28]'}`}>
              {pick.doseOverride ?? s.dose}
            </div>
          </div>
          <div className={`border rounded-md p-2 ${pick.timingOverride ? 'bg-[#FDF3DC] border-[#C9963A]' : 'bg-white/70 border-[#EDE7D9]'}`}>
            <div className={`text-[12px] font-bold uppercase tracking-wider ${pick.timingOverride ? 'text-[#C9963A]' : 'text-[#7A9A82]'}`}>
              Timing {pick.timingOverride && '· Patient-specific'}
            </div>
            <div className={`text-xs font-semibold mt-0.5 ${pick.timingOverride ? 'text-[#C9963A]' : 'text-[#1A3D28]'}`}>
              {pick.timingOverride ?? s.timing}
            </div>
          </div>
        </div>

        {/* Combo ingredients */}
        {s.comboIngredients && s.comboIngredients.length > 0 && (
          <div className="bg-[#FDF3DC] border border-[#FDF3DC] rounded-md p-2">
            <p className="text-[12px] font-bold uppercase tracking-wider text-[#2D5A3D] mb-1">
              Combo (this product contains)
            </p>
            <div className="flex flex-wrap gap-1">
              {s.comboIngredients.map((ing, idx) => (
                <span
                  key={idx}
                  className="inline-block text-[12px] font-medium text-[#2D5A3D] bg-white/70 border border-[#FDF3DC] px-1.5 py-0.5 rounded"
                >
                  {ing}
                </span>
              ))}
            </div>
          </div>
        )}

        {/*
          INTENTIONALLY HIDDEN from patient view (Sir 2026-05-16):
          `s.sirNote` contains internal/personal notes ("Sir has purchased",
          "cheaper than Solgar", etc.). These are for Coach Dashboard only.
          DO NOT render here.
        */}

        {/* Alternatives */}
        {pick.alternatives && pick.alternatives.length > 0 && onSwap && (
          <div className="bg-[#F7F3EC] border border-[#EDE7D9] rounded-md p-2">
            <p className="text-[12px] font-bold uppercase tracking-wider text-[#7A9A82] mb-1">
              Alternative options
            </p>
            <div className="flex flex-wrap gap-1.5">
              {pick.alternatives.map((alt) => (
                <button
                  key={alt.id}
                  onClick={() => onSwap(alt.id)}
                  className={`text-[12px] font-medium border rounded-md px-2 py-1 transition-colors ${
                    highlightedAlternativeId === alt.id
                      ? 'bg-[#2D5A3D] text-white border-[#2D5A3D]'
                      : 'bg-[#F7F3EC] text-[#2D5A3D] border-[#D5CCB8] hover:bg-[#EDE7D9]'
                  }`}
                >
                  {alt.name.length > 40 ? alt.name.slice(0, 40) + '…' : alt.name}
                  {alt.priceINR && ` · ₹${alt.priceINR}`}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Buy button */}
        <a
          href={link}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 w-full px-3 py-2 text-sm font-semibold rounded-lg transition-colors bg-[#C9963A] hover:bg-[#A07830] text-white"
        >
          <ShoppingCart className="h-4 w-4" />
          Buy on Amazon{isHindiUser ? ' · खरीदें' : isTeluguUser ? ' · కొనండి' : isKannadaUser ? ' · ಖರೀದಿಸಿ' : ''}
        </a>
      </CardContent>
    </Card>
  );
};

const SupplementAdvisor: React.FC<Props> = ({ navigateTo }) => {
  const { userData, healthData } = useAppContext();
  const [swappedIds, setSwappedIds] = useState<Record<string, string>>({});

  const prescription: Prescription = useMemo(() => {
    const profile = buildPatientProfile(userData, healthData);
    return buildPrescription(profile);
  }, [userData, healthData]);

  // Apply alternative swaps (keep current pick id in state)
  const handleSwap = (originalId: string, alternativeId: string) => {
    setSwappedIds((prev) => ({
      ...prev,
      [originalId]: prev[originalId] === alternativeId ? '' : alternativeId,
    }));
  };

  return (
    <div className="space-y-5 max-w-5xl mx-auto px-2 pb-10">
      <button
        onClick={() => navigateTo('features_hub')}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2D5A3D] hover:text-[#1A3D28]"
      >
        <ChevronLeft className="h-4 w-4" />
        Back to All Features
      </button>

      {/* Hero — Personalized Prescription */}
      <Card className="overflow-hidden relative border-[#EDE7D9] bg-gradient-to-br from-[#E8F2EB] via-[#FDF3DC] to-[#FDF3DC]">
        <div className="absolute -top-10 -right-8 w-48 h-48 rounded-full bg-gradient-to-br from-[#C8E0CE]/40 to-[#C8E0CE]/30 blur-3xl pointer-events-none" />
        <CardContent className="relative pt-6 pb-6">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="h-4 w-4 text-[#2D5A3D]" />
            <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#1A3D28]">
              Personalized Supplement Prescription{isHindiUser ? ' · पूरक प्रिस्क्रिप्शन' : isTeluguUser ? ' · పూరక ప్రిస్క్రిప్షన్' : isKannadaUser ? ' · ಪೂರಕ ಪ್ರಿಸ್ಕ್ರಿಪ್ಷನ್' : ''}
            </p>
          </div>
          <h1 className="font-display text-xl sm:text-2xl sm:text-3xl font-bold tracking-tight bg-gradient-to-r from-[#1A3D28] via-[#2D5A3D] to-[#C9963A] bg-clip-text text-transparent">
            Your Daily Supplements
          </h1>
          <p className="text-sm text-foreground/75 italic mt-2">
            {prescription.patientSummary}
          </p>
          <div className="grid grid-cols-3 gap-3 mt-4">
            <div className="bg-white/80 backdrop-blur border border-[#E8F2EB] rounded-lg p-3 text-center">
              <div className="text-[12px] font-bold uppercase tracking-wider text-[#2D5A3D]">Tier 1</div>
              <div className="text-xl font-bold text-[#1A3D28] mt-1">{prescription.tier1Picks.length}</div>
              <div className="text-[12px] text-[#2D5A3D]">mandatory</div>
            </div>
            <div className="bg-white/80 backdrop-blur border border-[#EDE7D9] rounded-lg p-3 text-center">
              <div className="text-[12px] font-bold uppercase tracking-wider text-[#C9963A]">Tier 2</div>
              <div className="text-xl font-bold text-[#C9963A] mt-1">{prescription.tier2Picks.length}</div>
              <div className="text-[12px] text-[#2D5A3D]">condition-based</div>
            </div>
            <div className="bg-white/80 backdrop-blur border border-[#EDE7D9] rounded-lg p-3 text-center">
              <div className="text-[12px] font-bold uppercase tracking-wider text-[#2D5A3D]">Monthly</div>
              <div className="text-xl font-bold text-[#1A3D28] mt-1">₹{prescription.totalMonthlyCostINR.toLocaleString()}</div>
              <div className="text-[12px] text-[#2D5A3D]">total cost</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* R113 P0.1 — Renal safety warning (Mg + trace-mineral drops withheld for CKD/low-eGFR) */}
      {prescription.safetyNotes.length > 0 && (
        <Card className="bg-red-100 border-red-300">
          <CardContent className="pt-4 pb-4">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="h-5 w-5 text-red-700 mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-bold text-red-900 mb-1">
                  {tSAdv({
                    en: 'Kidney-safety note',
                    hi: 'किडनी-सुरक्षा सूचना',
                    te: 'మూత్రపిండ-భద్రతా సూచన',
                    kn: 'ಮೂತ್ರಪಿಂಡ-ಸುರಕ್ಷತಾ ಸೂಚನೆ',
                  })}
                </p>
                <p className="text-[13px] text-red-800 leading-snug">
                  {tSAdv({
                    en: 'Your kidney function appears reduced. Magnesium and trace-mineral drops have NOT been auto-prescribed — weak kidneys can build up magnesium and potassium to dangerous levels. Please consult your nephrologist or doctor before taking ANY magnesium or mineral supplement.',
                    hi: 'आपकी किडनी की कार्यक्षमता कम दिख रही है। Magnesium और mineral drops अपने-आप नहीं सुझाए गए — कमज़ोर किडनी में magnesium और potassium ख़तरनाक स्तर तक जमा हो सकते हैं। कोई भी magnesium या mineral supplement लेने से पहले अपने nephrologist/डॉक्टर से सलाह ज़रूर लें।',
                    te: 'మీ మూత్రపిండాల పనితీరు తగ్గినట్లు కనిపిస్తోంది. Magnesium మరియు mineral drops స్వయంచాలకంగా సూచించలేదు — బలహీన మూత్రపిండాల్లో magnesium, potassium ప్రమాదకర స్థాయికి పేరుకుపోవచ్చు. ఏదైనా magnesium లేదా mineral supplement తీసుకునే ముందు మీ nephrologist/వైద్యుడిని తప్పక సంప్రదించండి.',
                    kn: 'ನಿಮ್ಮ ಮೂತ್ರಪಿಂಡದ ಕಾರ್ಯಕ್ಷಮತೆ ಕಡಿಮೆಯಾಗಿರುವಂತೆ ಕಾಣುತ್ತಿದೆ. Magnesium ಮತ್ತು mineral drops ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಸೂಚಿಸಿಲ್ಲ — ದುರ್ಬಲ ಮೂತ್ರಪಿಂಡದಲ್ಲಿ magnesium ಮತ್ತು potassium ಅಪಾಯಕಾರಿ ಮಟ್ಟಕ್ಕೆ ಸಂಗ್ರಹವಾಗಬಹುದು. ಯಾವುದೇ magnesium ಅಥವಾ mineral supplement ತೆಗೆದುಕೊಳ್ಳುವ ಮೊದಲು ನಿಮ್ಮ nephrologist/ವೈದ್ಯರನ್ನು ಸಂಪರ್ಕಿಸಿ.',
                  })}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tier 1 — Mandatory */}
      {prescription.tier1Picks.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Pill className="h-4 w-4 text-[#2D5A3D]" />
            <h2 className="text-base font-bold text-[#1A3D28]">
              Tier 1 · Daily Foundation
              <span className="text-xs font-normal text-[#7A9A82] ml-1.5">(mandatory baseline)</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {prescription.tier1Picks.map((pick, idx) => (
              <SupplementCard
                key={`t1-${idx}`}
                pick={pick}
                tier={1}
                onSwap={(altId) => handleSwap(pick.supplement.id, altId)}
                highlightedAlternativeId={swappedIds[pick.supplement.id]}
              />
            ))}
          </div>
        </div>
      )}

      {/* Tier 2 — Condition-specific */}
      {prescription.tier2Picks.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Pill className="h-4 w-4 text-[#C9963A]" />
            <h2 className="text-base font-bold text-[#1A3D28]">
              Tier 2 · Condition-Specific
              <span className="text-xs font-normal text-[#7A9A82] ml-1.5">(based on your labs + conditions)</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {prescription.tier2Picks.map((pick, idx) => (
              <SupplementCard
                key={`t2-${idx}`}
                pick={pick}
                tier={2}
                onSwap={(altId) => handleSwap(pick.supplement.id, altId)}
                highlightedAlternativeId={swappedIds[pick.supplement.id]}
              />
            ))}
          </div>
        </div>
      )}

      {/* Food-first reminders */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Salad className="h-4 w-4 text-[#2D5A3D]" />
          <h2 className="text-base font-bold text-[#1A3D28]">
            Food-First · No Tablet Needed
            <span className="text-xs font-normal text-[#7A9A82] ml-1.5">(diet covers)</span>
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {prescription.foodFirstReminders.map((item) => (
            <Card key={item.nutrient} className="bg-[#E8F2EB] border-[#C8E0CE]">
              <CardContent className="p-3">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xl sm:text-2xl">{item.emoji}</span>
                  <h4 className="font-bold text-[#1A3D28] text-sm">{item.nutrient}</h4>
                </div>
                <div className="space-y-1 mb-2">
                  <p className="text-[12px] font-bold uppercase tracking-wider text-[#2D5A3D]">Sources in your diet:</p>
                  <ul className="space-y-0.5">
                    {item.sources.map((src, i) => (
                      <li key={i} className="text-[12px] text-[#2D5A3D] flex items-start gap-1">
                        <span className="text-[#3D7A52]">•</span>
                        <span>{src}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="border-t border-[#C8E0CE] pt-1.5 mt-1.5">
                  <p className="text-[12px] font-bold uppercase tracking-wider text-[#C9963A]">Supplement only if:</p>
                  <p className="text-[12px] text-[#2D5A3D] italic">{item.escalationTriggers.join(' · ')}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Recommended follow-up labs */}
      {prescription.followUpLabs.length > 0 && (
        <Card className="bg-[#FDF3DC] border-[#FDF3DC]">
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-2 mb-3">
              <FlaskConical className="h-4 w-4 text-[#2D5A3D]" />
              <h3 className="text-sm font-bold text-[#1A3D28]">
                Recommended Follow-up Labs
                <span className="text-xs font-normal text-[#2D5A3D] ml-1">(refine prescription)</span>
              </h3>
            </div>
            <ul className="space-y-1.5">
              {prescription.followUpLabs.map((lab, idx) => (
                <li key={idx} className="text-xs text-[#1A3D28] flex items-start gap-2">
                  <span className="text-[#C9963A] font-bold">✓</span>
                  <span>{lab}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Safety footer (R113 P0.4 — 4-language; medication-continuity is safety-critical, must reach te/kn) */}
      <Card className="bg-red-50 border-red-200">
        <CardContent className="pt-3 pb-3">
          <div className="flex items-start gap-2">
            <ShieldCheck className="h-4 w-4 text-red-600 mt-0.5 shrink-0" />
            <p className="text-[13px] text-red-800 leading-snug">
              <strong>{tSAdv({ en: "Doctor's note:", hi: 'डॉक्टर की सलाह:', te: 'వైద్యుని సూచన:', kn: 'ವೈದ್ಯರ ಸೂಚನೆ:' })}</strong>{' '}
              {tSAdv({
                en: "This prescription is generated from your profile + labs using Dr. Srinivas's protocol rules. Always consult your doctor before starting new supplements. Do NOT stop your prescribed medication.",
                hi: 'यह prescription आपकी profile + labs से Dr. Srinivas के protocol rules द्वारा बनी है। कोई भी नया supplement शुरू करने से पहले अपने डॉक्टर से सलाह ज़रूर लें। अपनी चल रही दवाइयाँ बंद न करें।',
                te: 'ఈ prescription మీ profile + labs ఆధారంగా Dr. Srinivas protocol rules ద్వారా రూపొందించబడింది. కొత్త supplements ప్రారంభించే ముందు మీ వైద్యుడిని సంప్రదించండి. మీరు వాడుతున్న మందులను ఆపవద్దు.',
                kn: 'ಈ prescription ನಿಮ್ಮ profile + labs ಆಧಾರದ ಮೇಲೆ Dr. Srinivas protocol rules ಮೂಲಕ ರಚಿಸಲಾಗಿದೆ. ಹೊಸ supplements ಪ್ರಾರಂಭಿಸುವ ಮೊದಲು ನಿಮ್ಮ ವೈದ್ಯರನ್ನು ಸಂಪರ್ಕಿಸಿ. ನೀವು ತೆಗೆದುಕೊಳ್ಳುತ್ತಿರುವ ಔಷಧಿಗಳನ್ನು ನಿಲ್ಲಿಸಬೇಡಿ.',
              })}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Generated timestamp */}
      <p className="text-[12px] text-center text-[#7A9A82] italic">
        Prescription generated {new Date(prescription.generatedAt).toLocaleString('en-IN', {
          dateStyle: 'medium',
          timeStyle: 'short',
        })} · Engine: deterministic v1.8 · Dr. Srinivas Patel Punyala
      </p>
    </div>
  );
};

export default SupplementAdvisor;


