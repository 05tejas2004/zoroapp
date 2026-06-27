import React from 'react';
import { FileText, Stethoscope, Camera, Bookmark, ArrowRight, ChevronLeft } from 'lucide-react';
import { Card, CardContent } from './ui/card';

// ─────────────────────────────────────────────────────────────────────────────
// ReportsAndRecords — Consolidated Me-Hub screen for ALL personal records.
//
// Per Dr. Srinivas (2026-05-12): "Reports, doctor's PDF, personal data should
// be in ONE place." Combines 4 features into a single hub.
// ─────────────────────────────────────────────────────────────────────────────

interface Item {
  emoji: string;
  icon: React.ComponentType<{ className?: string }>;
  name: { en: string; hi: string };
  description: { en: string; hi: string };
  tab: string;
  tint: string;
  accentColor: string;
}

const ITEMS: Item[] = [
  {
    emoji: '📋',
    icon: FileText,
    name: { en: 'Lab Reports & Protocol', hi: 'Lab Reports + Protocol' },
    description: { en: 'Upload lab values → generate 30-day reversal protocol', hi: 'Lab values upload → 30-दिन protocol' },
    tab: 'medical_receipts',
    tint: 'tint-amber',
    accentColor: '#C9963A',
  },
  {
    emoji: '👨‍⚕️',
    icon: Stethoscope,
    name: { en: 'Doctor Report PDF', hi: 'Doctor Report PDF' },
    description: { en: 'Shareable progress report for your physician', hi: 'डॉक्टर के लिए share करने योग्य report' },
    tab: 'doctor_report',
    tint: 'tint-sky',
    accentColor: '#2D5A3D',
  },
  {
    emoji: '📷',
    icon: Camera,
    name: { en: 'Progress Photos', hi: 'Progress Photos' },
    description: { en: 'Weekly photos · side-by-side comparison', hi: 'हफ़्तावार photos · साथ-साथ compare' },
    tab: 'progress',
    tint: 'tint-mint',
    accentColor: '#3D7A52',
  },
  {
    emoji: '🗂️',
    icon: Bookmark,
    name: { en: 'Saved Diet Plans', hi: 'Saved Diet Plans' },
    description: { en: 'Your archive of saved 7-day plans', hi: 'Save किए हुए diet plans का archive' },
    tab: 'saved_plans',
    tint: 'tint-emerald',
    accentColor: '#2D5A3D',
  },
];

interface ReportsAndRecordsProps {
  navigateTo: (tab: string) => void;
}

const _rarLang = (typeof window !== 'undefined') ? (localStorage.getItem('zoro_language') ?? 'en') : 'en';
const isHindiUser: boolean = _rarLang === 'hi';
const isTeluguUser: boolean = _rarLang === 'te';
const isKannadaUser: boolean = _rarLang === 'kn';

const ReportsAndRecords: React.FC<ReportsAndRecordsProps> = ({ navigateTo }) => {
  return (
    <div className="space-y-5 max-w-3xl mx-auto px-2">
      <button
        onClick={() => navigateTo('features_hub')}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2D5A3D] hover:text-[#1A3D28]"
      >
        <ChevronLeft className="h-4 w-4" />
        Back to All Features
      </button>

      {/* Hero */}
      <Card className="overflow-hidden relative border-[#EDE7D9] bg-gradient-to-br from-[#FDF3DC] via-[#F7F3EC] to-[#E8F2EB]">
        <div className="absolute -top-8 -right-6 w-40 h-40 rounded-full bg-gradient-to-br from-[#C9963A]/40 to-[#3D7A52]/30 blur-3xl pointer-events-none" />
        <CardContent className="relative pt-6 pb-6">
          <div className="flex items-center gap-2 mb-2">
            <FileText className="h-4 w-4 text-[#C9963A]" />
            <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#7A5A20]">
              Reports & Records{isHindiUser ? ' · व्यक्तिगत data' : isTeluguUser ? ' · వ్యక్తిగత data' : isKannadaUser ? ' · ವ್ಯಕ್ತಿಗತ data' : ''}
            </p>
          </div>
          <h1 className="font-display text-xl sm:text-2xl sm:text-3xl font-bold tracking-tight bg-gradient-to-r from-[#C9963A] via-[#3D7A52] to-[#2D5A3D] bg-clip-text text-transparent">
            Your Personal Health Vault
          </h1>            <p className="text-sm text-[#4A4A4A] italic mt-2">
              All your lab reports, doctor PDFs, progress photos, and saved diet plans — one place.
          </p>
          {isHindiUser && (
            <p className="text-xs text-[#7A7A7A] mt-1 font-hindi">
              सारे lab reports, doctor PDFs, progress photos और saved plans एक जगह.
            </p>
          )}
          {isTeluguUser && (
            <p className="text-xs text-[#7A7A7A] mt-1 font-telugu">
              అన్ని lab reports, doctor PDFs, progress photos మరియు saved plans ఒకే చోట.
            </p>
          )}
          {isKannadaUser && (
            <p className="text-xs text-[#7A7A7A] mt-1 font-kannada">
              ಎಲ್ಲಾ lab reports, doctor PDFs, progress photos ಮತ್ತು saved plans ಒಂದೇ ಕಡೆ.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Items list */}
      <div className="space-y-2.5">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.tab}
              onClick={() => navigateTo(item.tab)}
              className={`group w-full text-left ${item.tint} rounded-[20px] border border-[#EDE7D9] p-4 transition-all hover:shadow-lg hover:-translate-y-0.5 hover:border-[#D1CBBF] active:scale-[0.99]`}
            >
              <div className="flex items-start gap-3">
                <div
                  className="shrink-0 h-12 w-12 rounded-[20px] flex items-center justify-center text-xl sm:text-2xl shadow-sm"
                  style={{ backgroundColor: 'rgba(255,255,255,0.85)' }}
                  aria-hidden
                >
                  {item.emoji}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-0.5">
                    <p className="font-display text-base font-bold text-[#4A4A4A] leading-tight">
                      {item.name.en}
                    </p>
                    <ArrowRight className="h-4 w-4 text-[#7A7A7A] group-hover:text-[#4A4A4A] transition-colors shrink-0" />
                  </div>
                  {isHindiUser && item.name.hi !== item.name.en && (
                    <p className="text-[12px] text-[#7A7A7A] italic mb-1 font-hindi">{item.name.hi}</p>
                  )}
                  {isTeluguUser && (item.name as Record<string, string>).te && (item.name as Record<string, string>).te !== item.name.en && (
                    <p className="text-[12px] text-[#7A7A7A] italic mb-1 font-telugu">{(item.name as Record<string, string>).te}</p>
                  )}
                  {isKannadaUser && (item.name as Record<string, string>).kn && (item.name as Record<string, string>).kn !== item.name.en && (
                    <p className="text-[12px] text-[#7A7A7A] italic mb-1 font-kannada">{(item.name as Record<string, string>).kn}</p>
                  )}
                  <p className="text-[12px] text-[#4A4A4A] leading-snug">{item.description.en}</p>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Footer note */}
      <Card className="bg-[#F7F3EC] border-[#EDE7D9]">
        <CardContent className="pt-3 pb-3">
          <p className="text-[12px] text-[#4A4A4A] italic text-center">
            🔒 Stored locally on your device · Never sent to any server
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default ReportsAndRecords;

