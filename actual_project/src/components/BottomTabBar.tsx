import React from 'react';
import type { ActiveTab } from '../App';
import { readPatientLanguage, type SupportedLang } from '../utils/multilingualSafety';

interface BottomTabBarProps {
  activeTab: ActiveTab;
  onChange: (tab: ActiveTab) => void;
  onMePress?: () => void;
  onAddPress?: () => void;
}

interface TabItemProps {
  /** Phosphor icon class name e.g. "ph-house" */
  iconClass: string;
  label: string;
  active: boolean;
  onClick: () => void;
  isCenter?: boolean;
}

/* Tier 2 Section 9.5 — 4-language tab labels */
const TAB_LABELS: Record<SupportedLang, { home: string; log: string; add: string; track: string; me: string }> = {
  en: { home: 'Home',     log: 'Log',    add: 'Add',     track: 'Track',   me: 'Me'    },
  hi: { home: 'होम',      log: 'लॉग',   add: 'जोड़ें',  track: 'ट्रैक',  me: 'मैं'  },
  te: { home: 'హోం',     log: 'లాగ్',   add: 'జోడించు', track: 'ట్రాక్', me: 'నేను' },
  kn: { home: 'ಮುಖಪುಟ', log: 'ಲಾಗ್',   add: 'ಸೇರಿಸಿ',  track: 'ಟ್ರ್ಯಾಕ್', me: 'ನಾನು' },
};

/* Tier 2 Section 9.3-9.4 — Tab spec:
   - Standard tab: padding 7px 4px, gap 3px, radius 12px
   - Icon: 21px, Phosphor
   - Label: 10.5px DM Sans 700, letter-spacing 0.4px
   - Active bg: forest-pale #E8F2EB
   - Center FAB: 56px circle, gradient forest→forest-dark, 3px cream border, -20px lift */
const TabItem: React.FC<TabItemProps> = ({ iconClass, label, active, onClick, isCenter }) => {
  if (isCenter) {
    return (
      <button
        onClick={onClick}
        style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '4px', marginTop: '-20px', background: 'none', border: 'none', cursor: 'pointer', padding: '0' }}
        aria-label={label}
        className="focus-visible:outline-none"
      >
        {/* Tier 2 Section 9.4: 56px circle, gradient, 3px cream border, green shadow */}
        <div style={{
          width: '56px', height: '56px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, var(--forest) 0%, var(--forest-dark) 100%)',
          border: '3px solid var(--cream)',
          boxShadow: '0 6px 18px rgba(45,90,61,0.42)',
          display: 'grid', placeItems: 'center',
          transition: 'transform 0.2s cubic-bezier(.22,1,.36,1), box-shadow 0.2s',
        }}
          className="active:scale-95"
        >
          {/* Tier 2 Section 9.4: + 26px white */}
          <i className={`ph-bold ${iconClass}`} style={{ fontSize: '26px', color: '#FFFFFF', lineHeight: 1 }} aria-hidden="true" />
        </div>
        <span className="nav-label" style={{ fontSize: '10.5px', fontWeight: 700, color: 'var(--text-pale)', letterSpacing: '0.4px', fontFamily: 'var(--font-body)', lineHeight: 1 }}>
          {label}
        </span>
      </button>
    );
  }
  return (
    <button
      onClick={onClick}
      style={{
        flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        gap: '3px', padding: '7px 4px', borderRadius: '12px', border: 'none', cursor: 'pointer',
        background: active ? 'var(--forest-pale)' : 'transparent',
        transition: 'background 0.2s',
      }}
      aria-label={label}
      className="focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#2D5A3D] focus-visible:outline-offset-2"
    >
      <i
        className={active ? `ph-fill ${iconClass}` : `ph ${iconClass}`}
        style={{ fontSize: '21px', color: active ? 'var(--forest)' : 'var(--text-pale)', lineHeight: 1 }}
        aria-hidden="true"
      />
      <span
        className="nav-label"
        style={{
          fontSize: '10.5px', fontWeight: 700, letterSpacing: '0.4px',
          color: active ? 'var(--forest)' : 'var(--text-pale)',
          fontFamily: 'var(--font-body)', lineHeight: 1,
        }}
      >
        {label}
      </span>
    </button>
  );
};

// Maps the 5 bottom tabs to the existing ActiveTab union types.
// Hidden tabs (planner, exercise, journal, recipes, etc.) remain accessible via
// Quick Actions grid, "For You" row, and floating FAB.
const BottomTabBar: React.FC<BottomTabBarProps> = ({ activeTab, onChange, onMePress, onAddPress }) => {
  const isHome = activeTab === 'home';
  const isLog = activeTab === 'logger';
  // "Track" hub (kept in sync with TRACK_HUB_IDS in App.tsx)
  const isTrack =
    activeTab === 'monitor' ||
    activeTab === 'symptoms' ||
    activeTab === 'cravings' ||
    activeTab === 'medical_receipts' ||
    activeTab === 'doctor_report' ||
    activeTab === 'saved_plans' ||
    activeTab === 'progress';
  // "Me" hub (kept in sync with ME_HUB_IDS in App.tsx)
  const isMe =
    activeTab === 'features_hub' ||
    activeTab === 'journey' ||
    activeTab === 'lessons' ||
    activeTab === 'cleanse_education' ||
    activeTab === 'family_mode' ||
    activeTab === 'subscription' ||
    activeTab === 'challenges' ||
    activeTab === 'privacy';

  const lang = readPatientLanguage();
  const labels = TAB_LABELS[lang];

  return (
    /* Tier 1 cream frosted glass: rgba(247,243,236,0.96) + blur(14px) + 1px cream-dark top border */
    <nav
      style={{
        position: 'fixed', bottom: 0, left: '50%', transform: 'translateX(-50%)',
        width: '100%', maxWidth: '440px',
        zIndex: 100,
        background: 'rgba(247,243,236,0.96)',
        backdropFilter: 'blur(14px)',
        WebkitBackdropFilter: 'blur(14px)',
        borderTop: '1px solid var(--cream-dark)',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
      }}
      lang={lang}
      aria-label="Main navigation"
    >
      {/* Tier 2 Section 9.2: 8px top + 14px sides padding */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around', padding: '8px 14px 4px' }}>
        <TabItem
          iconClass="ph-house"
          label={labels.home}
          active={isHome}
          onClick={() => onChange('home')}
        />
        <TabItem
          iconClass="ph-notepad"
          label={labels.log}
          active={isLog}
          onClick={() => onChange('logger')}
        />
        {/* Tier 2 Section 9.4: center FAB raised -20px */}
        <TabItem
          iconClass="ph-plus"
          label={labels.add}
          active={false}
          isCenter
          onClick={() => (onAddPress ? onAddPress() : onChange('logger'))}
        />
        <TabItem
          iconClass="ph-chart-line"
          label={labels.track}
          active={isTrack}
          onClick={() => onChange('monitor')}
        />
        <TabItem
          iconClass="ph-user"
          label={labels.me}
          active={isMe}
          onClick={() => (onMePress ? onMePress() : onChange('subscription'))}
        />
      </div>
    </nav>
  );
};

/**
 * R98-E (2026-05-28): React.memo wrap — Finding #5 MEDIUM perf. Parent (App.tsx) re-renders on every tab switch / modal toggle / streak tick. Without memo, this component fully reconciles each time even though props are unchanged. Memo enables shallow-prop bailout. NOTE: callers in App.tsx should ideally pass useCallback-wrapped function props (navigateTo, onChange, onOpenProfile, etc.) for memo to bail out — pure prop-identity is still a net improvement vs no memo even without that.
 */
BottomTabBar.displayName = 'BottomTabBar';
export default React.memo(BottomTabBar);
