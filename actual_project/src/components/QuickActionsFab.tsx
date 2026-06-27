import React, { useState, useEffect, useRef } from 'react';
import { Plus, X, Droplets, Pill, Flame, Activity, Heart, LucideIcon } from 'lucide-react';
import type { ActiveTab } from '../App';

interface QuickActionsFabProps {
  navigateToTab: (tab: ActiveTab) => void;
  /**
   * Hide the FAB entirely. Sir's 2026-06-11 fix: when Diet-Mitra chat is open,
   * this FAB visually overlaps with the MicButton in the chat input row at
   * narrow mobile viewports. Hiding it during chat (same pattern as ChatFab)
   * lets the patient see the voice-input mic clearly.
   */
  hidden?: boolean;
}

interface ActionItem {
  id: string;
  icon: LucideIcon;
  label: string;
  cls: string;
  tab: ActiveTab;
}

const ACTIONS: ActionItem[] = [
  { id: 'water', icon: Droplets, label: 'Water', cls: 'bg-[#FDF3DC] text-[#C9963A]', tab: 'journal' },
  { id: 'supplement', icon: Pill, label: 'Supplement', cls: 'bg-[#E8F2EB] text-[#2D5A3D]', tab: 'reminders' },
  { id: 'calories', icon: Flame, label: 'Calories', cls: 'bg-[#FDF3DC] text-[#C9963A]', tab: 'logger' },
  { id: 'sugar', icon: Activity, label: 'Sugar', cls: 'bg-[#FDF3DC] text-[#2D5A3D]', tab: 'monitor' },
  { id: 'favourites', icon: Heart, label: 'Favourites', cls: 'bg-red-100 text-red-600', tab: 'recipes' },
];

const QuickActionsFab: React.FC<QuickActionsFabProps> = ({ navigateToTab, hidden }) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close on outside click — hook MUST run unconditionally per React rules.
  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [open]);

  // The hidden short-circuit must come AFTER all hooks have been declared,
  // otherwise React skips the useEffect conditionally and the component crashes.
  if (hidden) return null;

  const handleAction = (tab: ActiveTab) => {
    setOpen(false);
    navigateToTab(tab);
  };

  // Patch R35 (2026-05-25) — Lifted FAB above bottom tab bar (80→92px)
  // to match ChatFab and clear visual overlap with center +Add button.
  // Label chips bumped 11→12px for legibility.
  return (
    <div ref={containerRef} className="fixed left-4 z-40" style={{ bottom: 92 }}>
      {open && (
        <div className="absolute bottom-16 left-0 flex flex-col-reverse gap-2.5">
          {ACTIONS.map((action, i) => {
            const ActionIcon = action.icon;
            return (
              <div
                key={action.id}
                className="flex items-center gap-2 animate-slide-up"
                style={{ animationDelay: `${i * 40}ms` }}
              >
                <button
                  onClick={() => handleAction(action.tab)}
                  className={`w-11 h-11 rounded-full grid place-items-center shadow-md ${action.cls} active:scale-95 transition`}
                  aria-label={action.label}
                >
                  <ActionIcon className="h-[18px] w-[18px]" />
                </button>
                <span className="text-xs font-semibold bg-card px-2 py-1 rounded-md shadow-sm">
                  {action.label}
                </span>
              </div>
            );
          })}
        </div>
      )}
      <button
        onClick={() => setOpen(o => !o)}
        className="w-12 h-12 rounded-full bg-primary text-primary-foreground grid place-items-center shadow-lg active:scale-95 transition"
        aria-label={open ? 'Close quick actions' : 'Open quick actions'}
        aria-expanded={open}
      >
        {open ? <X className="h-[22px] w-[22px]" /> : <Plus className="h-[22px] w-[22px]" />}
      </button>
    </div>
  );
};

export default QuickActionsFab;
