import React, { useMemo, useState } from 'react';
import { ArrowLeft, Sparkles, Clock, Star, Beaker, ChevronRight } from 'lucide-react';
import { useAppContext } from './AppContext';
import { FOOD_COMPONENTS_LIBRARY } from '../data/foodComponentsLibrary';
import { STARTER_FOODS } from '../data/starterFoods';
import type { LibraryRecipe, ComponentType } from '../data/recipeLibrary';
import { buildPatientProfile } from '../services/patientProfileBootstrap';
import { filterRecipesForComponent } from '../services/recipeFilter';
import type { ActiveTab } from '../App';

// ─────────────────────────────────────────────────────────────────────────────
// RecipeBrowser — Component-based food recipe browser.
//
// Sir's directive (2026-05-16): 30-30-30-10 plate built from components.
// Patient picks SALAD + COOKED VEG + PROTEIN + GRAIN (non-diabetic only).
// Each component is filtered deterministically by PatientProfile.
//
// Mirror of LiquidsBrowser pattern — same UX language, foods instead.
// ─────────────────────────────────────────────────────────────────────────────

interface RecipeBrowserProps {
  navigateTo: (tab: ActiveTab) => void;
}

const _rbLang = typeof window !== 'undefined' ? localStorage.getItem('zoro_language') : null;
const rbIsHindiUser = _rbLang === 'hi';
const rbIsTeluguUser = _rbLang === 'te';
const rbIsKannadaUser = _rbLang === 'kn';

const COMPONENTS: Array<{
  id: ComponentType;
  emoji: string;
  titleEn: string;
  titleHi: string;
  titleTe: string;
  titleKn: string;
  desc: string;
  accent: string;
  tint: string;
}> = [
  { id: 'salad',      emoji: '🥗', titleEn: 'Salads',           titleHi: 'सलाद',         titleTe: 'సలాడ్లు',         titleKn: 'ಸಲಾಡ್‌ಗಳು',       desc: '30% lunch + dinner · eaten FIRST',  accent: '#3D7A52', tint: '#E8F2EB' },
  { id: 'cooked_veg', emoji: '🥦', titleEn: 'Cooked Vegetables', titleHi: 'पकाई सब्ज़ी',  titleTe: 'వండిన కూరలు',      titleKn: 'ಬೇಯಿಸಿದ ತರಕಾರಿ',   desc: '30% lunch + dinner · sautéed/steamed', accent: '#3D7A52', tint: '#E8F2EB' },
  { id: 'protein',    emoji: '🍳', titleEn: 'Proteins',          titleHi: 'प्रोटीन',      titleTe: 'ప్రొటీన్లు',        titleKn: 'ಪ್ರೋಟೀನ್‌ಗಳು',     desc: 'Centerpiece · ~100-150g lunch',     accent: '#C9963A', tint: '#FDF3DC' },
  { id: 'complete_plate', emoji: '🍽️', titleEn: 'Complete Plates', titleHi: 'पूरी थाली', titleTe: 'పూర్తి పళ్ళేలు',   titleKn: 'ಸಂಪೂರ್ಣ ತಟ್ಟೆ',   desc: "Sir's curated + book sample plates", accent: '#2D5A3D', tint: '#E8F2EB' },
];

const RecipeBrowser: React.FC<RecipeBrowserProps> = ({ navigateTo }) => {
  const { userData, healthData } = useAppContext();
  const [activeComponent, setActiveComponent] = useState<ComponentType>('salad');
  const [openRecipe, setOpenRecipe] = useState<LibraryRecipe | null>(null);

  const profile = useMemo(() => buildPatientProfile(userData, healthData, []), [userData, healthData]);

  // Combine all food libraries
  const allFoods = useMemo(() => [...FOOD_COMPONENTS_LIBRARY, ...STARTER_FOODS], []);

  const bucketed = useMemo(() => {
    const result = {} as Record<ComponentType, LibraryRecipe[]>;
    COMPONENTS.forEach((cat) => {
      result[cat.id] = filterRecipesForComponent(allFoods, profile, cat.id);
    });
    return result;
  }, [allFoods, profile]);

  const activeMeta = COMPONENTS.find((c) => c.id === activeComponent)!;
  const activeRecipes = bucketed[activeComponent] || [];
  const totalCount = COMPONENTS.reduce((sum, c) => sum + (bucketed[c.id]?.length || 0), 0);

  return (
    <div className="mx-auto max-w-4xl pb-6">
      {/* Header */}
      <div className="flex items-center gap-3 px-1 pt-2 pb-3">
        <button
          onClick={() => navigateTo('home')}
          className="h-10 w-10 grid place-items-center rounded-full bg-[#F7F3EC] border border-[#EDE7D9] hover:bg-[#F7F3EC]"
          aria-label="Back to dashboard"
        >
          <ArrowLeft className="h-5 w-5 text-[#2D5A3D]" />
        </button>
        <div className="flex-1">
          <h1 className="font-display text-xl font-bold leading-tight" style={{ color: '#1A1A1A', letterSpacing: '-0.02em' }}>
            🍽️ Recipe Library{rbIsHindiUser ? ' · व्यंजन सूची' : rbIsTeluguUser ? ' · వంటకాల జాబితా' : rbIsKannadaUser ? ' · ಪಾಕವಿಧಿ ಗ್ರಂಥಾಲಯ' : ''}
          </h1>
          <p className="text-[12px] text-[#7A7A7A] mt-0.5">
            {totalCount} recipes · 30-30-30-10 plate components · Sir-curated
          </p>
        </div>
      </div>

      {/* Profile chip */}
      <div
        className="mx-1 mb-3 px-3 py-2 rounded-lg flex items-center gap-2 text-[12px]"
        style={{ background: '#E8F2EB', border: '1px solid #D1E5D7', color: '#1A3D28' }}
      >
        <Beaker className="h-3.5 w-3.5 shrink-0" />
        <span className="flex-1 truncate">
          <b>Profile:</b> {profile.diet} · Phase {profile.phase} Day {profile.phaseDay} ·
          {profile.conditions.diabetic !== 'none' && <> Diabetic {profile.conditions.diabetic} ·</>}
          {' '}all filters auto-applied
        </span>
      </div>

      {/* Component tabs */}
      <div className="flex gap-1.5 overflow-x-auto pb-2 px-1 hide-scrollbar">
        {COMPONENTS.map((cat) => {
          const isActive = activeComponent === cat.id;
          const count = (bucketed[cat.id] || []).length;
          return (
            <button
              key={cat.id}
              onClick={() => setActiveComponent(cat.id)}
              className="shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-semibold transition-all active:scale-95"
              style={{
                background: isActive ? cat.accent : '#fff',
                color: isActive ? '#fff' : '#4A4A4A',
                border: `1px solid ${isActive ? cat.accent : '#EDE7D9'}`,
              }}
            >
              <span aria-hidden>{cat.emoji}</span>
              <span>{rbIsHindiUser ? cat.titleHi : rbIsTeluguUser ? cat.titleTe : rbIsKannadaUser ? cat.titleKn : cat.titleEn}</span>
              <span
                className="px-1.5 rounded-full text-[12px]"
                style={{
                  background: isActive ? 'rgba(255,255,255,0.25)' : '#F7F3EC',
                  color: isActive ? '#fff' : '#7A7A7A',
                }}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Active component header */}
      <div
        className="mx-1 mt-2 mb-2 px-4 py-3 rounded-[20px]"
        style={{ background: activeMeta.tint, borderLeft: `4px solid ${activeMeta.accent}` }}
      >
        <p className="text-[12px] font-bold uppercase tracking-[0.14em]" style={{ color: activeMeta.accent }}>
          {activeMeta.emoji} {activeMeta.titleEn} <span className="font-hindi font-normal normal-case tracking-normal text-[12px] text-[#2D5A3D]">· {activeMeta.titleHi}</span>
        </p>
        <p className="text-xs text-[#4A4A4A] mt-1">{activeMeta.desc}</p>
      </div>

      {/* Recipe cards */}
      {activeRecipes.length === 0 ? (          <div className="mx-1 px-4 py-8 rounded-[20px] bg-[#F7F3EC] border border-[#EDE7D9] text-center">
          <p className="text-sm text-[#4A4A4A] font-semibold">No recipes in this category for your profile yet</p>
          <p className="text-[12px] text-[#7A7A7A] mt-1">
            {activeComponent === 'protein' && profile.diet === 'vegetarian' ? 'More vegetarian proteins (paneer, microgreens) coming.' :
             activeComponent === 'complete_plate' ? "Sir's curated plate library is being assembled." :
             'Adjust your profile or check seasonal availability.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 px-1">
          {activeRecipes.map((r) => (
            <RecipeCard key={r.id} recipe={r} accent={activeMeta.accent} onTap={() => setOpenRecipe(r)} />
          ))}
        </div>
      )}

      {/* Recipe detail modal */}
      {openRecipe && (
        <RecipeDetailSheet recipe={openRecipe} accent={activeMeta.accent} onClose={() => setOpenRecipe(null)} />
      )}
    </div>
  );
};

// ─── Recipe card ─────────────────────────────────────────────────────────────

const RecipeCard: React.FC<{ recipe: LibraryRecipe; accent: string; onTap: () => void }> = ({ recipe, accent, onTap }) => {
  const totalMin = recipe.prepMinutes + recipe.cookMinutes;
  return (
    <button
      onClick={onTap}
      className="text-left bg-[#F7F3EC] rounded-[20px] border border-[#EDE7D9] p-3 hover:shadow-md transition-all active:scale-[0.99]"
      style={{ borderTop: `3px solid ${accent}` }}
    >
      <div className="flex items-start justify-between gap-2 mb-1.5">
        <div className="flex-1 min-w-0">
          <p className="font-display text-sm font-bold leading-tight text-[#1A3D28] line-clamp-2">
            {recipe.name.en}
          </p>
          <p className="text-[12px] font-hindi text-[#7A9A82] mt-0.5 line-clamp-1">{recipe.name.hi}</p>
        </div>
        {recipe.sirPick && (
          <span
            className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[12px] font-bold shrink-0"
            style={{ background: '#FDF3DC', color: '#7A5A20' }}
          >
            <Star className="h-2.5 w-2.5 fill-current" /> Sir
          </span>
        )}
      </div>
      <p className="text-[12px] text-[#2D5A3D] line-clamp-2 leading-relaxed mb-2">{recipe.description.en}</p>
      <div className="flex items-center gap-2 text-[12px] text-[#7A9A82]">
        <span className="inline-flex items-center gap-1">
          <Clock className="h-3 w-3" />
          {totalMin > 0 ? `${totalMin} min` : 'No cook'}
        </span>
        {recipe.diabetes_safe && (
          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[12px] font-bold" style={{ background: '#E8F2EB', color: '#2D5A3D' }}>
            ✓ Diabetic
          </span>
        )}
        <ChevronRight className="h-3 w-3 ml-auto text-[#7A9A82]" />
      </div>
    </button>
  );
};

// ─── Recipe detail sheet ─────────────────────────────────────────────────────

const RecipeDetailSheet: React.FC<{ recipe: LibraryRecipe; accent: string; onClose: () => void }> = ({ recipe, accent, onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40" onClick={onClose}>
      <div
        className="bg-[#F7F3EC] w-full max-w-4xl rounded-t-[20px] max-h-[85vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
        style={{ borderTop: `4px solid ${accent}` }}
      >
        <div className="sticky top-0 bg-[#F7F3EC] border-b border-[#EDE7D9] px-4 py-3 flex items-start gap-3">
          <div className="flex-1 min-w-0">
            <h2 className="font-display text-base font-bold text-[#1A3D28] leading-tight">{recipe.name.en}</h2>
            <p className="text-[12px] font-hindi text-[#7A9A82] mt-0.5">{recipe.name.hi}</p>
          </div>
          <button onClick={onClose} className="text-[#7A9A82] hover:text-[#2D5A3D] text-sm font-bold px-2">✕</button>
        </div>

        <div className="p-4 space-y-3">
          <p className="text-xs text-[#2D5A3D] leading-relaxed">{recipe.description.en}</p>
          <p className="text-[12px] font-hindi text-[#7A9A82] italic">{recipe.description.hi}</p>

          <div className="flex flex-wrap gap-1.5">
            <Chip label={`${recipe.prepMinutes + recipe.cookMinutes} min`} bg="#F7F3EC" fg="#4A4A4A" />
            <Chip label={`Servings ${recipe.servings}`} bg="#F7F3EC" fg="#4A4A4A" />
            <Chip label={`GI: ${recipe.glycemic_index}`} bg="#F7F3EC" fg="#4A4A4A" />
            {recipe.sirPick && <Chip label="⭐ Sir's Pick" bg="#FDF3DC" fg="#7A5A20" />}
            {recipe.diabetes_safe && <Chip label="Diabetic safe" bg="#E8F2EB" fg="#2D5A3D" />}
          </div>

          <section>
            <h3 className="text-[12px] font-bold uppercase tracking-[0.1em] text-[#2D5A3D] mb-1.5">Ingredients</h3>
            <ul className="space-y-1">
              {recipe.ingredients.map((ing, i) => (
                <li key={i} className="text-xs text-[#2D5A3D] flex items-start gap-2">
                  <span className="text-[#7A9A82]">•</span>
                  <span><b className="text-[#1A3D28]">{ing.id.replace(/_/g, ' ')}</b> — {ing.amount.en}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h3 className="text-[12px] font-bold uppercase tracking-[0.1em] text-[#2D5A3D] mb-1.5">Steps</h3>
            <ol className="space-y-1.5">
              {recipe.steps.en.map((s, i) => (
                <li key={i} className="text-xs text-[#2D5A3D] leading-relaxed flex gap-2">
                  <span className="font-bold text-[#7A9A82] shrink-0">{i + 1}.</span>
                  <span>{s}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="rounded-lg p-3" style={{ background: '#E8F2EB' }}>
            <h3 className="text-[12px] font-bold uppercase tracking-[0.1em] mb-1" style={{ color: '#1A3D28' }}>
              <Sparkles className="inline h-3 w-3 mr-1" />
              Why this works
            </h3>
            <p className="text-xs text-[#2D5A3D] leading-relaxed">{recipe.benefits.en}</p>
            <p className="text-[12px] font-hindi text-[#2D5A3D] mt-1 italic">{recipe.benefits.hi}</p>
            {recipe.bookEvidence && <p className="text-[12px] text-[#7A9A82] mt-2 italic">📖 {recipe.bookEvidence}</p>}
          </section>
        </div>
      </div>
    </div>
  );
};

const Chip: React.FC<{ label: string; bg: string; fg: string }> = ({ label, bg, fg }) => (
  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[12px] font-semibold" style={{ background: bg, color: fg }}>
    {label}
  </span>
);

export default RecipeBrowser;
