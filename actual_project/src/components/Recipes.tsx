import React, { useState, useMemo, useEffect } from 'react';
import { ALL_RECIPE_CATEGORIES, Recipe, RecipeCategory, DietTag } from '../data/recipes';
import { Sparkles, Leaf, X, Clock, Users, BookOpen, Filter, Heart, Award, ChefHat } from 'lucide-react';
import { useProgressiveRender } from '../hooks/useProgressiveRender';
import { Card, CardContent } from './ui/card';

const JUICE_BOOKMARK_KEY = 'zoro:juices:favorites';

function loadJuiceBookmarks(): string[] {
  try {
    const raw = localStorage.getItem(JUICE_BOOKMARK_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

function toggleJuiceBookmark(id: string): boolean {
  const current = loadJuiceBookmarks();
  const isSaved = current.includes(id);
  const next = isSaved ? current.filter(x => x !== id) : [...current, id];
  try { localStorage.setItem(JUICE_BOOKMARK_KEY, JSON.stringify(next)); } catch {}
  return !isSaved;
}

const _recLang = (typeof window !== 'undefined') ? (localStorage.getItem('zoro_language') ?? 'en') : 'en';
const isHindiUser: boolean = _recLang === 'hi';
const isTeluguUser: boolean = _recLang === 'te';
const isKannadaUser: boolean = _recLang === 'kn';

export const Recipes: React.FC = () => {
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [expandedCategory, setExpandedCategory] = useState<string | null>('book_signatures');
  const [dietFilter, setDietFilter] = useState<DietTag>('all');
  const [search, setSearch] = useState('');

  const filteredCategories = useMemo<RecipeCategory[]>(() => {
    return ALL_RECIPE_CATEGORIES.map((cat) => ({
      ...cat,
      recipes: cat.recipes.filter((r) => {
        if (dietFilter !== 'all' && !r.suitableFor.includes(dietFilter)) return false;
        if (search) {
          const q = search.toLowerCase();
          return (
            r.name.en.toLowerCase().includes(q) ||
            r.name.hi.includes(search) ||
            (r.bestFor || []).some((b) => b.toLowerCase().includes(q))
          );
        }
        return true;
      }),
    })).filter((cat) => cat.recipes.length > 0);
  }, [dietFilter, search]);

  const totalCount = useMemo(() => filteredCategories.reduce((acc, c) => acc + c.recipes.length, 0), [filteredCategories]);
  // R98-F (2026-05-28): IntersectionObserver progressive render — Finding #6 MEDIUM perf. Initial paint 12 items, scroll past last loads 12 more.
  const expandedRecipes = expandedCategory ? ALL_RECIPE_CATEGORIES.find(c => c.id === expandedCategory)?.recipes || [] : [];
  const { visible: visibleRecipes, hasMore: hasMoreRecipes, sentinelRef: recipesSentinelRef } = useProgressiveRender(expandedRecipes, { batchSize: 12, initialBatch: 12 });

  return (
    <div className="space-y-6 max-w-5xl mx-auto px-2">
      {/* Healing-window banner */}
      <Card className="tint-emerald border-[#EDE7D9] overflow-hidden relative">
        <div className="absolute -top-8 -right-6 w-40 h-40 rounded-full bg-gradient-to-br from-[#C8E0CE]/40 to-[#FDF3DC]/30 blur-3xl pointer-events-none" />
        <CardContent className="relative pt-6 pb-6">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="h-4 w-4 text-[#2D5A3D]" />
            <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#1A3D28]">
              Heal From The Root · Recipes
            </p>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl sm:text-4xl font-bold tracking-tight bg-gradient-to-r from-[#1A3D28] via-[#C9963A] to-[#1A3D28] bg-clip-text text-transparent">
            Healing Recipes Library
          </h1>
          <p className="text-sm text-foreground/75 italic mt-2">
            Book signature drinks, therapeutic juices, and clean recipes — every one curated to root-cause healing.
          </p>
          {isHindiUser && (
            <p className="text-xs text-foreground/60 mt-1 font-hindi">
              पुस्तक की मूल drinks, चिकित्सीय रस, और शुद्ध recipes — root-cause healing के लिए।
            </p>
          )}
          {isTeluguUser && (
            <p className="text-xs text-foreground/60 mt-1 font-telugu">
              పుస్తకం యొక్క ప్రత్యేక drinks, చికిత్సా రసాలు, మరియు పరిశుద్ధ recipes — మూల-కారణ healing కోసం.
            </p>
          )}
          {isKannadaUser && (
            <p className="text-xs text-foreground/60 mt-1 font-kannada">
              ಪುಸ್ತಕದ ವಿಶೇಷ drinks, ಚಿಕಿತ್ಸಾ ರಸಗಳು, ಮತ್ತು ಶುದ್ಧ recipes — ಮೂಲ-ಕಾರಣ healing ಗಾಗಿ.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Filter Bar */}
      <Card className="bg-white/80 backdrop-blur-sm border-[#EDE7D9]">
        <CardContent className="pt-4 pb-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#2D5A3D]">
            <Filter className="h-3.5 w-3.5" />
            <span>Filter{isHindiUser ? ' / फ़िल्टर' : isTeluguUser ? ' / వడపోత' : isKannadaUser ? ' / ಫಿಲ್ಟರ್' : ''}</span>
            <span className="ml-auto text-[#2D5A3D] bg-[#E8F2EB] px-2 py-0.5 rounded-full text-[12px] font-bold">
              {totalCount} recipes
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={isHindiUser ? "Search by name, condition / नाम या स्थिति से खोजें" : isTeluguUser ? "Search by name or condition / పేరు లేదా పరిస్థితి ద్వారా వెతకండి" : isKannadaUser ? "Search by name or condition / ಹೆಸರು ಅಥವಾ ಸ್ಥಿತಿಯಿಂದ ಹುಡುಕಿ" : "Search by name or condition"}
              className="ui-input w-full text-sm"
            />
            <select
              value={dietFilter}
              onChange={(e) => setDietFilter(e.target.value as DietTag)}
              className="ui-input w-full text-sm"
            >
              <option value="all">{isHindiUser ? 'All Diet Types / सभी' : isTeluguUser ? 'All Diet Types / అన్ని రకాలు' : isKannadaUser ? 'All Diet Types / ಎಲ್ಲಾ ವಿಧಗಳು' : 'All Diet Types'}</option>
              <option value="pure_veg">{isHindiUser ? 'Pure Vegetarian / शुद्ध शाकाहारी' : isTeluguUser ? 'Pure Vegetarian / శుద్ధ శాఖాహారి' : isKannadaUser ? 'Pure Vegetarian / ಶುದ್ಧ ಶಾಕಾಹಾರಿ' : 'Pure Vegetarian'}</option>
              <option value="lacto_veg">{isHindiUser ? 'Lacto-Vegetarian / लैक्टो-शाकाहारी' : isTeluguUser ? 'Lacto-Vegetarian / లాక్టో-శాఖాహారి' : isKannadaUser ? 'Lacto-Vegetarian / ಲ್ಯಾಕ್ಟೋ-ಶಾಕಾಹಾರಿ' : 'Lacto-Vegetarian'}</option>
              <option value="ovo_veg">{isHindiUser ? 'Ovo-Vegetarian / अंडा-शाकाहारी' : isTeluguUser ? 'Ovo-Vegetarian / గుడ్డు-శాఖాహారి' : isKannadaUser ? 'Ovo-Vegetarian / ಮೊಟ್ಟೆ-ಶಾಕಾಹಾರಿ' : 'Ovo-Vegetarian'}</option>
              <option value="eggetarian">{isHindiUser ? 'Eggetarian / एगेटेरियन' : isTeluguUser ? 'Eggetarian / ఎగ్గిటేరియన్' : isKannadaUser ? 'Eggetarian / ಎಗ್ಗಿಟೇರಿಯನ್' : 'Eggetarian'}</option>
              <option value="pescatarian">{isHindiUser ? 'Pescatarian / मछली-सहित' : isTeluguUser ? 'Pescatarian / చేప-సహిత' : isKannadaUser ? 'Pescatarian / ಮೀನು-ಸಹಿತ' : 'Pescatarian'}</option>
              <option value="non_veg">{isHindiUser ? 'Non-Vegetarian / मांसाहारी' : isTeluguUser ? 'Non-Vegetarian / మాంసాహారి' : isKannadaUser ? 'Non-Vegetarian / ಮಾಂಸಾಹಾರಿ' : 'Non-Vegetarian'}</option>
              <option value="vegan">{isHindiUser ? 'Vegan / पूर्ण शाकाहारी' : isTeluguUser ? 'Vegan / పూర్ణ శాఖాహారి' : isKannadaUser ? 'Vegan / ಪೂರ್ಣ ಶಾಕಾಹಾರಿ' : 'Vegan'}</option>
              <option value="jain">{isHindiUser ? 'Jain / जैन' : isTeluguUser ? 'Jain / జైన్' : isKannadaUser ? 'Jain / ಜೈನ್' : 'Jain'}</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Healthify-style horizontal category chips (presentation upgrade) */}
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 hide-scrollbar">
        <button
          onClick={() => setExpandedCategory(null)}
          className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-bold border-2 transition-all ${
            expandedCategory === null
              ? 'bg-[#2D5A3D] text-white border-[#2D5A3D]'
              : 'bg-[#F7F3EC] text-[#2D5A3D] border-[#EDE7D9] hover:border-[#D5CCB8]'
          }`}
        >
          All ({totalCount})
        </button>
        {filteredCategories.map((cat) => (
          <button
            key={`chip-${cat.id}`}
            onClick={() => {
              setExpandedCategory(cat.id);
              setTimeout(() => {
                document.getElementById(`cat-${cat.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }, 50);
            }}
            className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-bold border-2 transition-all whitespace-nowrap ${
              expandedCategory === cat.id
                ? 'bg-[#2D5A3D] text-white border-[#2D5A3D]'
                : 'bg-[#F7F3EC] text-[#2D5A3D] border-[#EDE7D9] hover:border-[#D5CCB8]'
            }`}
          >
            {cat.title.en} ({cat.recipes.length})
          </button>
        ))}
      </div>

      {/* Categories */}
      <div className="space-y-3">
        {filteredCategories.map((cat) => (            <CategoryCard
            key={cat.id}
            category={cat}
            isExpanded={expandedCategory === cat.id}
            onToggle={() => setExpandedCategory(expandedCategory === cat.id ? null : cat.id)}
            onSelectRecipe={setSelectedRecipe}
            expandedCategory={expandedCategory}
            visibleRecipes={visibleRecipes}
            hasMoreRecipes={hasMoreRecipes}
            recipesSentinelRef={recipesSentinelRef}
          />
        ))}
      </div>

      {/* Recipe Detail Modal */}
      {selectedRecipe && (
        <RecipeModal recipe={selectedRecipe} onClose={() => setSelectedRecipe(null)} />
      )}
    </div>
  );
};

// ───────────────────────────────────────────────────────────────────────────
const CategoryCard: React.FC<{
  category: RecipeCategory;
  isExpanded: boolean;
  onToggle: () => void;
  onSelectRecipe: (r: Recipe) => void;
  expandedCategory: string | null;
  visibleRecipes: Recipe[];
  hasMoreRecipes: boolean;
  recipesSentinelRef: React.RefObject<HTMLDivElement | null>;
}> = ({ category, isExpanded, onToggle, onSelectRecipe, expandedCategory, visibleRecipes, hasMoreRecipes, recipesSentinelRef }) => {
  return (
    <Card id={`cat-${category.id}`} className={`${category.tint} border-[#EDE7D9] overflow-hidden transition-all`}>
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-4 text-left hover:bg-white/30 transition-colors"
      >
        <div className="flex-1">
          <h3 className="font-display text-lg font-bold text-[#1A3D28]">
            {category.title.en}
          </h3>
          <p className="text-xs text-[#2D5A3D]">{category.title.hi}</p>
          <p className="text-xs text-[#7A9A82] italic mt-1">{category.description.en}</p>
        </div>
        <div className="flex items-center gap-3 ml-3">
          <span className="text-xs font-bold text-[#2D5A3D] bg-white/60 px-2 py-1 rounded-full">
            {category.recipes.length}
          </span>
          <svg
            className={`h-5 w-5 text-[#7A9A82] transition-transform ${isExpanded ? 'rotate-180' : ''}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </button>

      {isExpanded && (
        <CardContent className="pt-0 pb-4 space-y-2">
          {category.disclaimer && (
            <p className="text-[12px] text-[#C9963A] bg-[#FDF3DC]/60 border border-[#EDE7D9] rounded-lg p-2 mb-2">
              ⚠ {category.disclaimer.en}
              <span className="block mt-1">{category.disclaimer.hi}</span>
            </p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {(isExpanded && category.id === expandedCategory ? visibleRecipes : category.recipes).map((recipe) => (
              <button
                key={recipe.id}
                onClick={() => onSelectRecipe(recipe)}
                className="text-left p-3 bg-white/70 hover:bg-[#F7F3EC] border border-[#EDE7D9] rounded-lg transition-all hover:shadow-sm hover:scale-[1.01]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-[#1A3D28] truncate">
                      {recipe.name.en}
                    </p>
                    <p className="text-xs text-[#7A9A82] truncate">{recipe.name.hi}</p>
                    {recipe.bestFor && recipe.bestFor.length > 0 && (
                      <p className="text-[12px] text-[#2D5A3D] mt-1 truncate">
                        For: {recipe.bestFor.slice(0, 2).join(', ')}
                      </p>
                    )}
                  </div>
                  <span className="text-[12px] font-bold text-[#2D5A3D] bg-[#EDE7D9] px-1.5 py-0.5 rounded shrink-0">
                    {recipe.calories} kcal
                  </span>
                </div>
              </button>
            ))}
          </div>
          {isExpanded && category.id === expandedCategory && hasMoreRecipes && <div ref={recipesSentinelRef} aria-hidden="true" className="h-1" data-testid="recipes-load-sentinel" />}
        </CardContent>
      )}
    </Card>
  );
};

// ───────────────────────────────────────────────────────────────────────────
const RecipeModal: React.FC<{ recipe: Recipe; onClose: () => void }> = ({ recipe, onClose }) => {
  const [bookmarked, setBookmarked] = useState<boolean>(() => loadJuiceBookmarks().includes(recipe.id));

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  const handleBookmark = () => setBookmarked(toggleJuiceBookmark(recipe.id));

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="juice-modal-title"
    >
      <div
        className="bg-[#F7F3EC] rounded-t-[20px] sm:rounded-[20px] shadow-2xl w-full sm:max-w-2xl max-h-[92vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag handle (mobile) */}
        <div className="flex justify-center pt-3 pb-1 sm:hidden">
          <div className="h-1.5 w-12 rounded-full bg-[#D5CCB8]" aria-hidden />
        </div>

        {/* Hero — bigger, with bookmark + sparkle */}
        <div className="relative p-6 pb-5 bg-gradient-to-br from-[#E8F2EB] via-[#FDF3DC] to-[#FDF3DC] border-b border-[#EDE7D9]">
          <div className="absolute -top-8 -right-6 w-40 h-40 rounded-full bg-[#E8F2EB]/30 blur-3xl pointer-events-none" aria-hidden />
          <div className="absolute -bottom-10 -left-8 w-28 h-28 rounded-full bg-[#C9963A]/20 blur-2xl pointer-events-none" aria-hidden />

          {/* Top row: close + bookmark */}
          <div className="relative flex items-center justify-between mb-4">
            <button
              onClick={onClose}
              aria-label="Close"
              className="h-9 w-9 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center hover:bg-[#F7F3EC] transition-colors"
            >
              <X className="h-4 w-4 text-[#2D5A3D]" />
            </button>
            <button
              onClick={handleBookmark}
              aria-label={bookmarked ? 'Remove from favorites' : 'Save to favorites'}
              className="h-9 w-9 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center hover:bg-[#F7F3EC] transition-colors"
            >
              <Heart className={`h-4 w-4 ${bookmarked ? 'fill-red-500 text-red-600' : 'text-[#2D5A3D]'}`} />
            </button>
          </div>

          <div className="relative flex items-center gap-2 mb-2">
            <Leaf className="h-3.5 w-3.5 text-[#2D5A3D]" />
            <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#1A3D28]">
              {recipe.category}
            </p>
          </div>
          <h2 id="juice-modal-title" className="relative font-display text-xl sm:text-2xl sm:text-3xl font-bold text-[#1A3D28] leading-tight">
            {recipe.name.en}
          </h2>
          <p className="relative text-sm text-[#2D5A3D] italic mt-1">{recipe.name.hi}</p>
          <div className="relative flex flex-wrap items-center gap-2 mt-4 text-xs">
            <span className="flex items-center gap-1 font-semibold bg-white/70 backdrop-blur-sm px-2 py-1 rounded-full text-[#2D5A3D]">
              <Clock className="h-3 w-3" /> {recipe.prepTime}
            </span>
            <span className="flex items-center gap-1 font-semibold bg-white/70 backdrop-blur-sm px-2 py-1 rounded-full text-[#2D5A3D]">
              <Users className="h-3 w-3" /> {recipe.serves} serving{recipe.serves > 1 ? 's' : ''}
            </span>
            <span className="font-bold bg-[#E8F2EB]/90 backdrop-blur-sm text-[#1A3D28] px-2 py-1 rounded-full">
              {recipe.calories} kcal
            </span>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Tag pills — bestFor + suitableFor (presentation upgrade) */}
          {((recipe.bestFor && recipe.bestFor.length > 0) || recipe.suitableFor.length > 0) && (
            <div className="flex flex-wrap gap-1.5">
              {recipe.bestFor?.slice(0, 4).map((tag, i) => (
                <span key={`bf-${i}`} className="inline-flex items-center gap-1 text-[12px] font-bold px-2 py-1 rounded-full bg-[#FDF3DC] text-[#2D5A3D] border border-[#FDF3DC]">
                  <ChefHat className="h-2.5 w-2.5" aria-hidden /> {tag}
                </span>
              ))}
              {recipe.suitableFor.filter(t => t !== 'all').slice(0, 3).map((tag, i) => (
                <span key={`sf-${i}`} className="inline-flex items-center gap-1 text-[12px] font-bold px-2 py-1 rounded-full bg-[#E8F2EB] text-[#1A3D28] border border-[#E8F2EB]">
                  {tag.replace('_', ' ')}
                </span>
              ))}
            </div>
          )}

          {/* Benefits */}
          <section className="tint-emerald rounded-[20px] p-4 border border-[#EDE7D9]">
            <div className="flex items-center gap-2 mb-2">
              <Award className="h-4 w-4 text-[#2D5A3D]" />
              <h3 className="text-sm font-bold text-[#1A3D28]">Why This Heals{isHindiUser ? ' · क्यों फायदा करता है' : isTeluguUser ? ' · ఎందుకు నయం చేస్తుంది' : isKannadaUser ? ' · ಏಕೆ ಗುಣಮಾಡುತ್ತದೆ' : ''}</h3>
            </div>
            <p className="text-sm text-[#2D5A3D]">{recipe.benefits.en}</p>
            {isHindiUser && recipe.benefits.hi !== recipe.benefits.en && (
              <p className="text-sm text-[#2D5A3D] italic mt-1 font-hindi">{recipe.benefits.hi}</p>
            )}
            {isTeluguUser && (recipe.benefits as Record<string, string>).te && (recipe.benefits as Record<string, string>).te !== recipe.benefits.en && (
              <p className="text-sm text-[#2D5A3D] italic mt-1 font-telugu">{(recipe.benefits as Record<string, string>).te}</p>
            )}
            {isKannadaUser && (recipe.benefits as Record<string, string>).kn && (recipe.benefits as Record<string, string>).kn !== recipe.benefits.en && (
              <p className="text-sm text-[#2D5A3D] italic mt-1 font-kannada">{(recipe.benefits as Record<string, string>).kn}</p>
            )}
          </section>

          {/* Ingredients */}
          <section>
            <h3 className="text-sm font-bold text-[#1A3D28] mb-2 flex items-center gap-2">
              <span className="w-1.5 h-4 bg-[#C9963A] rounded-full" />
              Ingredients{isHindiUser ? ' / सामग्री' : isTeluguUser ? ' / పదార్థాలు' : isKannadaUser ? ' / ಪದಾರ್ಥಗಳು' : ''}
            </h3>
            <ul className="space-y-1.5 pl-1">
              {recipe.ingredients.map((ing, i) => (
                <li key={i} className="text-sm text-[#2D5A3D] flex items-start gap-2">
                  <span className="text-[#C9963A] mt-1">•</span>
                  <div>
                    <span>{ing.en}</span>
                    {isHindiUser && ing.hi !== ing.en && (
                      <span className="block text-xs text-[#7A9A82] font-hindi">{ing.hi}</span>
                    )}
                    {isTeluguUser && (ing as Record<string, string>).te && (ing as Record<string, string>).te !== ing.en && (
                      <span className="block text-xs text-[#7A9A82] font-telugu">{(ing as Record<string, string>).te}</span>
                    )}
                    {isKannadaUser && (ing as Record<string, string>).kn && (ing as Record<string, string>).kn !== ing.en && (
                      <span className="block text-xs text-[#7A9A82] font-kannada">{(ing as Record<string, string>).kn}</span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {/* Method — numbered badges (RecipeDetailModal style) */}
          <section>
            <h3 className="text-sm font-bold text-[#1A3D28] mb-3 flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-[#2D5A3D]" />
              Method{isHindiUser ? ' · विधि' : isTeluguUser ? ' · విధానం' : isKannadaUser ? ' · ವಿಧಾನ' : ''}
            </h3>
            <ol className="space-y-3">
              {recipe.method.en.map((step, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="shrink-0 h-6 w-6 rounded-full bg-[#FDF3DC] text-[#2D5A3D] font-bold text-[12px] flex items-center justify-center">
                    {i + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] text-[#2D5A3D] leading-relaxed">{step}</p>
                    {isHindiUser && recipe.method.hi[i] && recipe.method.hi[i] !== step && (
                      <p className="text-[12px] text-[#7A9A82] italic mt-0.5 font-hindi">{recipe.method.hi[i]}</p>
                    )}
                    {isTeluguUser && (recipe.method as Record<string, string[]>).te && (recipe.method as Record<string, string[]>).te[i] && (recipe.method as Record<string, string[]>).te[i] !== step && (
                      <p className="text-[12px] text-[#7A9A82] italic mt-0.5 font-telugu">{(recipe.method as Record<string, string[]>).te[i]}</p>
                    )}
                    {isKannadaUser && (recipe.method as Record<string, string[]>).kn && (recipe.method as Record<string, string[]>).kn[i] && (recipe.method as Record<string, string[]>).kn[i] !== step && (
                      <p className="text-[12px] text-[#7A9A82] italic mt-0.5 font-kannada">{(recipe.method as Record<string, string[]>).kn[i]}</p>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {/* Best For */}
          {recipe.bestFor && recipe.bestFor.length > 0 && (
            <section className="tint-sky rounded-[20px] p-3 border border-[#EDE7D9]">
              <p className="text-xs font-bold text-[#1A3D28] mb-1">Best For{isHindiUser ? ' / किनके लिए' : isTeluguUser ? ' / ఎవరికి మేలు' : isKannadaUser ? ' / ಯಾರಿಗೆ ಒಳ್ಳೆಯದು' : ''}</p>
              <p className="text-sm text-[#2D5A3D]">{recipe.bestFor.join(', ')}</p>
            </section>
          )}

          {/* Warnings */}
          {recipe.warnings && (
            <section className="tint-amber rounded-[20px] p-3 border border-[#EDE7D9]">
              <p className="text-xs font-bold text-[#C9963A] mb-1">⚠ Important{isHindiUser ? ' / ध्यान दें' : isTeluguUser ? ' / గమనించండి' : isKannadaUser ? ' / ಗಮನಿಸಿ' : ''}</p>
              <p className="text-sm text-[#2D5A3D]">{recipe.warnings.en}</p>
              {isHindiUser && recipe.warnings.hi !== recipe.warnings.en && (
                <p className="text-sm text-[#2D5A3D] italic mt-1 font-hindi">{recipe.warnings.hi}</p>
              )}
              {isTeluguUser && (recipe.warnings as Record<string, string>).te && (recipe.warnings as Record<string, string>).te !== recipe.warnings.en && (
                <p className="text-sm text-[#2D5A3D] italic mt-1 font-telugu">{(recipe.warnings as Record<string, string>).te}</p>
              )}
              {isKannadaUser && (recipe.warnings as Record<string, string>).kn && (recipe.warnings as Record<string, string>).kn !== recipe.warnings.en && (
                <p className="text-sm text-[#2D5A3D] italic mt-1 font-kannada">{(recipe.warnings as Record<string, string>).kn}</p>
              )}
            </section>
          )}

          {/* Source */}
          {recipe.sourceNote && (
            <section className="flex items-center gap-2 text-xs text-[#7A9A82] pt-2 border-t border-[#EDE7D9]">
              <BookOpen className="h-3 w-3" />
              <span>{recipe.sourceNote}</span>
            </section>
          )}
        </div>

        {/* Sticky footer — bookmark CTA at equal prominence (RecipeDetailModal pattern) */}
        <div
          className="border-t border-[#EDE7D9] bg-[#F7F3EC] px-4 py-3 shrink-0"
          style={{ paddingBottom: `calc(0.75rem + env(safe-area-inset-bottom, 0px))` }}
        >
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={handleBookmark}
              className={`flex items-center justify-center gap-1.5 px-3 py-3 rounded-[20px] border-2 font-bold text-sm transition-all active:scale-[0.98] ${
                bookmarked
                  ? 'border-red-400 bg-red-50 text-red-700'
                  : 'border-[#D5CCB8] text-[#2D5A3D] hover:bg-[#F7F3EC]'
              }`}
            >
              <Heart className={`h-4 w-4 ${bookmarked ? 'fill-red-500' : ''}`} />
              {bookmarked ? 'Saved' : 'Save'}{isHindiUser ? ' / सहेजें' : isTeluguUser ? ' / సేవ్ చేయండి' : isKannadaUser ? ' / ಉಳಿಸಿ' : ''}
            </button>
            <button onClick={onClose} className="flex items-center justify-center gap-1.5 px-3 py-3 rounded-[20px] bg-[#2D5A3D] hover:bg-[#1A3D28] text-white font-bold text-sm active:scale-[0.98] transition-all">
              Got it{isHindiUser ? ' / समझ गए' : isTeluguUser ? ' / అర్థమైంది' : isKannadaUser ? ' / ಅರ್ಥವಾಯಿತು' : ''}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Recipes;

