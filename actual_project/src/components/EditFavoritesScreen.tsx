import React, { useState, useEffect } from 'react';
import { ChevronLeft, Check, Square, GripVertical } from 'lucide-react';
import { Card, CardContent } from './ui/card';
import {
  QUICK_ADD_REGISTRY, loadPinnedFavorites, savePinnedFavorites, type QuickAddItem,
} from '../data/quickAddRegistry';

// ─────────────────────────────────────────────────────────────────────────────
// EditFavoritesScreen — Customization screen for Add FAB quick-add favorites.
//
// User can:
//   - Check / uncheck items to pin to FAB
//   - See category grouping
//   - Up to 12 items pinned at once (UI constraint)
//
// Per Dr. Srinivas (2026-05-12): "Add में उनको edit करने की option provide करके
// उनको जो पसंदीदा options रहते हैं... favorites में add करके."
// ─────────────────────────────────────────────────────────────────────────────

interface EditFavoritesScreenProps {
  navigateTo: (tab: string) => void;
}

const CATEGORY_META = {
  meal:     { en: 'Meals',      hi: 'भोजन',      emoji: '🍽️' },
  vital:    { en: 'Vitals',     hi: 'जाँच',      emoji: '🩺' },
  symptom:  { en: 'Symptoms',   hi: 'लक्षण',     emoji: '✨' },
  protocol: { en: 'Protocol',   hi: 'प्रोटोकॉल',  emoji: '🌿' },
  movement: { en: 'Movement',   hi: 'गति',       emoji: '🏃' },
  sleep:    { en: 'Sleep',      hi: 'नींद',      emoji: '😴' },
  reflect:  { en: 'Reflect',    hi: 'चिंतन',     emoji: '✍️' },
};

const isHindiUser: boolean = (typeof window !== 'undefined') && localStorage.getItem('zoro_language') === 'hi';
const _efLang = typeof window !== 'undefined' ? localStorage.getItem('zoro_language') : null;
const isTeluguUser = _efLang === 'te';
const isKannadaUser = _efLang === 'kn';

const EditFavoritesScreen: React.FC<EditFavoritesScreenProps> = ({ navigateTo }) => {
  const [pinned, setPinned] = useState<Set<string>>(() => new Set(loadPinnedFavorites()));

  useEffect(() => {
    savePinnedFavorites(Array.from(pinned));
  }, [pinned]);

  const toggle = (id: string) => {
    setPinned(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else if (next.size < 12) {
        next.add(id);
      }
      return next;
    });
  };

  // Group items by category
  const grouped: Record<string, QuickAddItem[]> = {};
  for (const item of QUICK_ADD_REGISTRY) {
    if (!grouped[item.category]) grouped[item.category] = [];
    grouped[item.category].push(item);
  }
  for (const key of Object.keys(grouped)) {
    grouped[key].sort((a, b) => a.defaultPriority - b.defaultPriority);
  }

  const pinnedCount = pinned.size;

  return (
    <div className="space-y-5 max-w-3xl mx-auto px-2">
      <button
        onClick={() => navigateTo('home')}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2D5A3D] hover:text-[#1A3D28]"
      >
        <ChevronLeft className="h-4 w-4" />
        Back to Home
      </button>

      {/* Hero */}
      <Card className="overflow-hidden relative border-[#EDE7D9] bg-gradient-to-br from-[#E8F2EB] via-[#FDF3DC] to-[#FDF3DC]">
        <div className="absolute -top-8 -right-6 w-40 h-40 rounded-full bg-gradient-to-br from-[#C8E0CE]/40 to-[#FDF3DC]/30 blur-3xl pointer-events-none" />
        <CardContent className="relative pt-6 pb-6">
          <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#1A3D28]">
            Edit Quick-Add Favorites{isHindiUser ? ' · पसंदीदा बदलें' : isTeluguUser ? ' · Quick-Add మార్చండి' : isKannadaUser ? ' · Quick-Add ಬದಲಿಸಿ' : ''}
          </p>
          <h1 className="font-display text-xl sm:text-2xl sm:text-3xl font-bold tracking-tight bg-gradient-to-r from-[#1A3D28] via-[#C9963A] to-[#1A3D28] bg-clip-text text-transparent mt-1">
            Pin Your Daily Tasks
          </h1>
          <p className="text-sm text-foreground/75 italic mt-2">
            The (+) Add button shows whatever you pin here. Check the items you do daily —
            supplements, BP, sugar, water, walk, etc.
          </p>
          {isTeluguUser && (
            <p className="text-[12px] text-foreground/60 mt-1 font-telugu">
              రోజూ చేసే పనులు — supplements, BP, sugar, walk — వాటిని pin చేయండి. అక్కడ నుండి ఒక్క tap లో entry అవుతుంది.
            </p>
          )}
          {isKannadaUser && (
            <p className="text-[12px] text-foreground/60 mt-1 font-kannada">
              ಪ್ರತಿದಿನ ಮಾಡುವ ಕೆಲಸ — supplements, BP, sugar, walk — ಅವುಗಳನ್ನು pin ಮಾಡಿ. ಅಲ್ಲಿಂದ ಒಂದು tap ನಲ್ಲಿ entry ಆಗುತ್ತದೆ.
            </p>
          )}
          {isHindiUser && (
            <p className="text-[12px] text-foreground/60 mt-1 font-hindi">
              जो काम रोज़ करते हो — supplements, BP, sugar, walk — उनको pin करो. वहाँ से एक tap में entry होगा.
            </p>
          )}
          <div className="mt-3 px-3 py-2 rounded-lg bg-white/60 border border-[#EDE7D9] inline-block">
            <p className="text-xs text-[#2D5A3D]">
              <span className="font-bold text-[#2D5A3D]">{pinnedCount}</span> of <span className="font-bold">12</span> pinned · tap a tile to toggle
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Category sections */}
      {(Object.keys(grouped) as Array<keyof typeof CATEGORY_META>).map((catKey) => {
        const items = grouped[catKey];
        if (!items || items.length === 0) return null;
        const meta = CATEGORY_META[catKey];
        return (
          <div key={catKey}>
            <div className="flex items-center gap-2 px-1 mb-2">
              <span className="text-base" aria-hidden>{meta.emoji}</span>
              <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#2D5A3D]">
                {meta.en}{isHindiUser && meta.hi !== meta.en ? <> · <span className="font-hindi">{meta.hi}</span></> : isTeluguUser && (meta as any).te ? <> · <span className="font-telugu">{(meta as any).te}</span></> : isKannadaUser && (meta as any).kn ? <> · <span className="font-kannada">{(meta as any).kn}</span></> : null}
              </p>
              <span className="ml-auto text-[12px] text-[#7A9A82]">{items.length} items</span>
            </div>
            <div className="space-y-2">
              {items.map(item => {
                const isPinned = pinned.has(item.id);
                const limitReached = !isPinned && pinnedCount >= 12;
                return (
                  <button
                    key={item.id}
                    onClick={() => toggle(item.id)}
                    disabled={limitReached}
                    className={`w-full text-left flex items-center gap-3 p-3 rounded-[20px] border transition-all ${
                      isPinned
                        ? `${item.tint} border-[#D5CCB8] shadow-sm`
                        : 'bg-[#F7F3EC] border-[#EDE7D9] hover:bg-[#F7F3EC]'
                    } ${limitReached ? 'opacity-40 cursor-not-allowed' : 'active:scale-[0.99]'}`}
                  >
                    {/* Check icon */}
                    <div className="shrink-0">
                      {isPinned ? (
                        <div
                          className="h-6 w-6 rounded-md flex items-center justify-center"
                          style={{ backgroundColor: item.accentColor }}
                        >
                          <Check className="h-4 w-4 text-white" />
                        </div>
                      ) : (
                        <Square className="h-6 w-6 text-[#C8E0CE]" />
                      )}
                    </div>

                    {/* Emoji + label */}
                    <span className="text-xl shrink-0" aria-hidden>{item.emoji}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-[#1A3D28] leading-tight">
                        {item.label.en}
                      </p>
                      {isHindiUser && item.label.hi !== item.label.en && (
                        <p className="text-[12px] text-[#7A9A82] italic font-hindi">{item.label.hi}</p>
                      )}
                      {isTeluguUser && (item.label as any).te && (item.label as any).te !== item.label.en && (
                        <p className="text-[12px] text-[#7A9A82] italic font-telugu">{(item.label as any).te}</p>
                      )}
                      {isKannadaUser && (item.label as any).kn && (item.label as any).kn !== item.label.en && (
                        <p className="text-[12px] text-[#7A9A82] italic font-kannada">{(item.label as any).kn}</p>
                      )}
                    </div>

                    {/* Drag handle (decorative — drag-reorder is future) */}
                    {isPinned && (
                      <GripVertical className="h-4 w-4 text-[#7A9A82] shrink-0" aria-hidden />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}

      {/* Footer */}
      <Card className="bg-[#F7F3EC] border-[#EDE7D9]">
        <CardContent className="pt-3 pb-3">
          <p className="text-[12px] text-[#2D5A3D] italic text-center">
            💡 Pinned changes save automatically. Tap (+) Add button to use your favorites.
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default EditFavoritesScreen;

