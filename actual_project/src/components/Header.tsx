import React from 'react';
import { Bell, Flame, User, Phone } from 'lucide-react';
import type { ActiveTab } from '../App';
import { useAppContext } from './AppContext';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useStreak } from '../hooks/useStreak';

interface HeaderProps {
  onOpenProfile: () => void;
  onNavigate: (tab: ActiveTab) => void;
  onOpenNotifications?: () => void;
}

const Header: React.FC<HeaderProps> = ({ onOpenProfile, onOpenNotifications }) => {
  const { profilePicture, userData, dailyLogs } = useAppContext();
  const { currentStreak: streak } = useStreak(dailyLogs);
  const initials = userData?.name
    ? userData.name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((s) => s[0]?.toUpperCase() ?? '')
        .join('')
    : '';

  // Patch R60 (2026-05-27) — Header touch targets 34px → 44px, hex → Tailwind
  return (
    <header
      className="sticky top-0 z-30 backdrop-blur-md border-b text-white"
      style={{ background: '#0f0f0f', borderBottomColor: 'rgba(201,150,58,0.25)' }}
    >
      <div className="container mx-auto px-3">
        <div className="flex items-center justify-between py-1.5 gap-2">
          {/* Left — NutriRoot gold profile avatar on forest header */}
          <button
            onClick={onOpenProfile}
            className="w-11 h-11 rounded-full grid place-items-center transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F0C96B]"
            aria-label="Open profile and settings"
          >
            <Avatar className="h-9 w-9 ring-2 ring-[#F0C96B]/40">
              {profilePicture ? (
                <AvatarImage src={profilePicture} alt="Profile" />
              ) : null}
              <AvatarFallback
                className="text-[#1A3D28] text-[13px] font-bold bg-[#C9963A]"
              >
                {initials || <User className="h-4 w-4" />}
              </AvatarFallback>
            </Avatar>
          </button>

          {/* Center — Brand wordmark (Tier 1 Rules 1.A/1.B/1.C/1.D/1.G) */}
          <div className="flex-1 flex items-center justify-center min-w-0">
            <div className="leading-[1.15] text-center">
              {/* Rule 1.D: ALWAYS Cormorant Garamond 700 for wordmark */}
              <div className="font-display font-bold text-[18px] tracking-tight">
                <span style={{ color: '#FFFFFF', fontFamily: 'var(--font-display)' }}>Zoro</span>
                <span style={{ color: '#C9963A', fontFamily: 'var(--font-display)' }}>NutriDiet</span>
                {/* Rule 1.G: leaf glyph after NutriDiet */}
                <span style={{ color: '#C9963A', fontSize: '13px', marginLeft: '2px' }}>🌿</span>
              </div>
              {/* Rule 1.C: tagline ALWAYS Cormorant italic gold — never DM Sans, never uppercase */}
              <div style={{
                fontFamily: 'var(--font-display)',
                fontStyle: 'italic',
                fontWeight: 600,
                fontSize: '13px',
                color: '#C9963A',
                marginTop: '1px',
                letterSpacing: '0',
              }}>
                Heal From The Root
              </div>
            </div>
          </div>

          {/* Right — Emergency 108 + Gold streak chip + cream bell with red dot */}
          <div className="flex items-center gap-1.5 shrink-0">
            {/* Emergency quick-dial — 108 ambulance. 44px touch target, red bg. */}
            <a
              href="tel:108"
              className="w-11 h-11 rounded-full grid place-items-center bg-red-600 hover:bg-red-700 active:bg-red-800 transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F0C96B]"
              aria-label="Emergency call 108 ambulance"
              title="Emergency: 108"
            >
              <Phone className="h-4 w-4 text-white" aria-hidden="true" />
            </a>

            {streak > 0 && (
              <div
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[#C9963A]"
                aria-label={`${streak} day streak`}
                title={`${streak} day streak`}
              >
                <Flame className="h-3.5 w-3.5 text-[#1A3D28]" />
                <span className="text-[12px] font-bold text-[#1A3D28]">
                  {streak}d
                </span>
              </div>
            )}

            <button
              onClick={onOpenNotifications}
              className="relative w-11 h-11 rounded-full grid place-items-center hover:bg-white/10 transition text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F0C96B]"
              aria-label="Notifications"
              type="button"
            >
              <Bell className="h-[18px] w-[18px]" />
              {/* Red unread dot — ringed with forest so it reads on the header */}
              <span className="absolute top-[8px] right-[8px] w-2 h-2 rounded-full bg-red-500 border-2 border-[#0f0f0f]" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

/**
 * R98-E (2026-05-28): React.memo wrap — Finding #5 MEDIUM perf. Parent (App.tsx) re-renders on every tab switch / modal toggle / streak tick. Without memo, this component fully reconciles each time even though props are unchanged. Memo enables shallow-prop bailout. NOTE: callers in App.tsx should ideally pass useCallback-wrapped function props (navigateTo, onChange, onOpenProfile, etc.) for memo to bail out — pure prop-identity is still a net improvement vs no memo even without that.
 */
Header.displayName = 'Header';
export default React.memo(Header);
