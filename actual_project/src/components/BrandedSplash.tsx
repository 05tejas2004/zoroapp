import React from 'react';
import { CLINIC_CONFIG } from '../data/clinicConfig';

// ─────────────────────────────────────────────────────────────────────────────
// BrandedSplash — Branded app loading screen with welcoming Hindi greeting.
//
// Shows during initial app load (before localStorage hydration). Sets the
// emotional tone for first-time and returning patients alike.
//
// Sir's directive (2026-05-16): No plain spinners. Every screen should
// reinforce the "Heal From The Root" brand + Hindi-friendly hospitality.
// ─────────────────────────────────────────────────────────────────────────────

interface BrandedSplashProps {
  /** Optional custom loading message (defaults to "Loading your protocol..."). */
  message?: string;
}

const BrandedSplash: React.FC<BrandedSplashProps> = ({ message }) => {
  return (
    <div className="fixed inset-0 bg-[#F7F3EC] flex items-center justify-center p-4 z-50">
      {/* Glow effects */}
      <div className="absolute -top-20 -right-20 w-96 h-96 rounded-full bg-[#E8F2EB]/60 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-20 w-96 h-96 rounded-full bg-[#FDF3DC]/50 blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full bg-[#E8F2EB]/40 blur-3xl pointer-events-none" />

      <div className="relative w-full max-w-md text-center space-y-5">
        {/* Greeting badge */}
        <div className="inline-block animate-pulse-slow">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#C9963A]">
            ✨ Namaste · नमस्ते
          </p>
        </div>

        {/* Main title with two-tone brand */}
        <h1 className="font-display text-3xl sm:text-5xl sm:text-6xl font-bold tracking-tight leading-tight">
          <span style={{ color: '#2D5A3D' }}>Zoro</span><span style={{ color: '#C9963A' }}>NutriDiet</span>
        </h1>

        {/* Book subtitle */}
        <div className="space-y-1">
          <p className="text-[#C9963A] text-xl italic font-medium">
            Heal From The Root
          </p>
          <p className="text-sm text-[#4A4A4A] italic">
            मूल से Healing शुरू करें
          </p>
        </div>

        {/* Decorative divider */}
        <div className="flex items-center justify-center gap-2 my-6">
          <div className="h-px w-12 bg-gradient-to-r from-transparent to-[#C9963A]/50" />
          <div className="w-2 h-2 rounded-full bg-[#2D5A3D] animate-pulse" />
          <div className="w-2 h-2 rounded-full bg-[#C9963A] animate-pulse" style={{ animationDelay: '0.2s' }} />
          <div className="w-2 h-2 rounded-full bg-[#3D7A52] animate-pulse" style={{ animationDelay: '0.4s' }} />
          <div className="h-px w-12 bg-gradient-to-l from-transparent to-[#C9963A]/50" />
        </div>

        {/* Loading indicator */}
        <div className="flex flex-col items-center gap-3 py-2">
          <div className="relative w-12 h-12">
            <div className="absolute inset-0 border-4 border-[#E8F2EB] rounded-full" />
            <div className="absolute inset-0 border-4 border-[#2D5A3D] border-t-transparent rounded-full animate-spin" />
          </div>
          <p className="text-xs text-[#4A4A4A] italic">
            {message || 'Loading your protocol... · आपका protocol load हो रहा है...'}
          </p>
        </div>

        {/* Doctor credentials at bottom */}
        <div className="pt-4 mt-6 border-t border-[#EDE7D9] space-y-1">
          <p className="text-sm font-semibold text-[#1A3D28]">
            {CLINIC_CONFIG.doctorName}
          </p>
          <p className="text-[12px] text-[#4A4A4A]">
            {CLINIC_CONFIG.doctorCredentials}
          </p>
          <p className="text-[12px] text-[#C9963A] italic">
            Author of "Heal From The Root"
          </p>
        </div>

        {/* Privacy reassurance */}
        <p className="text-[12px] text-[#7A7A7A] italic mt-4">
          🔒 100% private · offline-capable · your data stays here
        </p>
      </div>

      <style>{`
        @keyframes pulse-slow {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.6; }
        }
        .animate-pulse-slow {
          animation: pulse-slow 2s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};

export default BrandedSplash;

