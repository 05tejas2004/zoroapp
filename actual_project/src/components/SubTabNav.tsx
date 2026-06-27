import React from 'react';
import { LucideIcon } from 'lucide-react';
import type { ActiveTab } from '../App';

export interface SubTabItem {
  id: ActiveTab;
  label: string;
  icon?: LucideIcon;
}

interface SubTabNavProps {
  tabs: SubTabItem[];
  activeTab: ActiveTab;
  onChange: (tab: ActiveTab) => void;
  hubLabel?: string;
}

// Compact horizontal pill nav — shown at the top of "hub" tabs (Track, Me)
// to navigate between sibling sub-screens without leaving the hub.
const SubTabNav: React.FC<SubTabNavProps> = ({ tabs, activeTab, onChange, hubLabel }) => {
  return (
    <div className="sticky top-[65px] sm:top-[73px] z-20 bg-background/85 backdrop-blur-md border-b border-border">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-2">
        {hubLabel && (
          <p className="text-[12px] font-semibold uppercase tracking-[0.1em] text-muted-foreground mb-1.5">
            {hubLabel}
          </p>
        )}
        <div className="flex items-center gap-1.5 overflow-x-auto hide-scrollbar -mx-1 px-1">
          {tabs.map(tab => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onChange(tab.id)}
                className={`flex-shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[13px] font-medium transition-colors ${
                  active
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'bg-muted text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                }`}
                aria-current={active ? 'page' : undefined}
              >
                {Icon && <Icon className="h-3.5 w-3.5" />}
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default SubTabNav;
