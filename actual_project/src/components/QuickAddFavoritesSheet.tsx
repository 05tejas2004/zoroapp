import React, { useState, useEffect } from 'react';
import { X, Settings, ArrowRight } from 'lucide-react';
import {
  QUICK_ADD_REGISTRY, loadPinnedFavorites, type QuickAddItem,
} from '../data/quickAddRegistry';
import QuickAddModal from './QuickAddModal';

// ─────────────────────────────────────────────────────────────────────────────
// QuickAddFavoritesSheet — Bottom sheet that opens from the center Add (+) FAB.
//
// Shows the user's PINNED favorites in a 2-column grid.
// Tap any tile → opens QuickAddModal (for fields-based items) OR navigates.
// "Edit Favorites" button → opens EditFavoritesScreen for customization.
//
// Per Dr. Srinivas (2026-05-12): replaces the dead Add-FAB-routes-to-Log behavior.
// ─────────────────────────────────────────────────────────────────────────────

interface QuickAddFavoritesSheetProps {
  open: boolean;
  onClose: () => void;
  navigateTo: (tab: string) => void;
  onEditFavorites: () => void;
}

const _qafsLang = (typeof window !== 'undefined') ? (localStorage.getItem('zoro_language') ?? 'en') : 'en';
const isHindiUser: boolean = _qafsLang === 'hi';
const isTeluguUser: boolean = _qafsLang === 'te';
const isKannadaUser: boolean = _qafsLang === 'kn';

const QuickAddFavoritesSheet: React.FC<QuickAddFavoritesSheetProps> = ({
  open, onClose, navigateTo, onEditFavorites,
}) => {
  const [pinnedIds, setPinnedIds] = useState<string[]>([]);
  const [modalItem, setModalItem] = useState<QuickAddItem | null>(null);

  // Refresh pinned list when sheet opens
  useEffect(() => {
    if (open) setPinnedIds(loadPinnedFavorites());
  }, [open]);

  if (!open && !modalItem) return null;

  const pinned = pinnedIds
    .map(id => QUICK_ADD_REGISTRY.find(i => i.id === id))
    .filter((i): i is QuickAddItem => !!i)
    .sort((a, b) => a.defaultPriority - b.defaultPriority);

  const handleTap = (item: QuickAddItem) => {
    if (item.navigateTo) {
      // Navigate-based action (Meal, Symptoms, Exercise, Journal, Cravings, Lab Report, Photo)
      navigateTo(item.navigateTo);
      onClose();
    } else if (item.id === 'water') {
      // Special handling for water +1
      try {
        const today = new Date().toISOString().split('T')[0];
        const raw = localStorage.getItem('zoro:water:byDate');
        const map = raw ? JSON.parse(raw) : {};
        map[today] = (map[today] ?? 0) + 1;
        localStorage.setItem('zoro:water:byDate', JSON.stringify(map));
        // Show brief saved confirmation in-place
      } catch {}
      onClose();
    } else {
      // Open the modal with fields
      setModalItem(item);
    }
  };

  return (
    <>
      {/* Bottom sheet */}
      {open && (
        <div
          className="fixed inset-0 z-[110] flex items-end justify-center bg-black/40 backdrop-blur-sm"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="quick-add-sheet-title"
        >
          <div
            className="bg-[#F7F3EC] rounded-t-[20px] shadow-2xl w-full max-w-lg max-h-[88vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drag handle */}
            <div className="flex justify-center pt-3 pb-1">
              <div className="h-1.5 w-12 rounded-full bg-[#D5CCB8]" aria-hidden />
            </div>

            {/* Header */}
            <div className="px-5 pt-2 pb-3 border-b border-[#EDE7D9] flex items-center justify-between">
              <div>
                <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#1A3D28]">
                  Quick Add{isHindiUser ? ' · तेज़ी से जोड़ें' : isTeluguUser ? ' · త్వరగా జోడించండి' : isKannadaUser ? ' · ಬೇಗ ಸೇರಿಸಿ' : ''}
                </p>
                <h2 id="quick-add-sheet-title" className="font-display text-lg font-bold text-[#1A3D28]">
                  Your Daily Favorites
                </h2>
              </div>
              <button
                onClick={onClose}
                aria-label="Close"
                className="h-9 w-9 rounded-full bg-[#EDE7D9] flex items-center justify-center hover:bg-[#EDE7D9]"
              >
                <X className="h-5 w-5 text-[#2D5A3D]" />
              </button>
            </div>

            {/* Pinned favorites grid */}
            <div className="flex-1 overflow-y-auto px-5 py-4">
              {pinned.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-sm text-[#7A9A82] mb-3">No favorites pinned yet.</p>
                  <button
                    onClick={() => { onClose(); onEditFavorites(); }}
                    className="px-4 py-2 rounded-lg bg-[#2D5A3D] text-white text-sm font-bold hover:bg-[#1A3D28]"
                  >
                    Pick favorites →
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  {pinned.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => handleTap(item)}
                      className={`${item.tint} text-left p-3 rounded-[20px] border border-[#EDE7D9] transition-all hover:shadow-md hover:-translate-y-0.5 active:scale-[0.97]`}
                    >
                      <div className="flex items-start justify-between mb-1.5">
                        <div
                          className="h-10 w-10 rounded-[20px] flex items-center justify-center text-xl shadow-sm"
                          style={{ backgroundColor: 'rgba(255,255,255,0.85)' }}
                          aria-hidden
                        >
                          {item.emoji}
                        </div>
                        <ArrowRight className="h-3.5 w-3.5 text-[#7A9A82]" />
                      </div>
                      <p className="text-[12px] font-bold text-[#1A3D28] leading-tight">
                        {item.label.en}
                      </p>
                      {isHindiUser && item.label.hi !== item.label.en && (
                        <p className="text-[12px] text-[#7A9A82] italic line-clamp-1 font-hindi">
                          {item.label.hi}
                        </p>
                      )}
                      {isTeluguUser && (item.label as Record<string, string>).te && (item.label as Record<string, string>).te !== item.label.en && (
                        <p className="text-[12px] text-[#7A9A82] italic line-clamp-1 font-telugu">
                          {(item.label as Record<string, string>).te}
                        </p>
                      )}
                      {isKannadaUser && (item.label as Record<string, string>).kn && (item.label as Record<string, string>).kn !== item.label.en && (
                        <p className="text-[12px] text-[#7A9A82] italic line-clamp-1 font-kannada">
                          {(item.label as Record<string, string>).kn}
                        </p>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            <div
              className="border-t border-[#EDE7D9] bg-[#F7F3EC] px-4 py-3"
              style={{ paddingBottom: `calc(0.75rem + env(safe-area-inset-bottom, 0px))` }}
            >
              <button
                onClick={() => { onClose(); onEditFavorites(); }}
                className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-[20px] bg-[#F7F3EC] border-2 border-[#D5CCB8] text-[#2D5A3D] font-bold text-sm hover:bg-[#EDE7D9] active:scale-[0.98] transition-all"
              >
                <Settings className="h-4 w-4" />
                Edit Favorites{isHindiUser ? ' · पसंदीदा बदलें' : isTeluguUser ? ' · ఇష్టమైనవి మార్చండి' : isKannadaUser ? ' · ಮೆಚ್ಚಿನವು ಬದಲಾಯಿಸಿ' : ''}
              </button>
              <p className="text-[12px] text-[#7A9A82] italic text-center mt-2">
                Pin the items you log daily — supplements, BP, sugar, water, etc.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Field modal (rendered above sheet) */}
      {modalItem && (
        <QuickAddModal
          item={modalItem}
          onClose={() => setModalItem(null)}
          onSaved={() => { setModalItem(null); onClose(); }}
        />
      )}
    </>
  );
};

export default QuickAddFavoritesSheet;

