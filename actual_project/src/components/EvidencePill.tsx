// Patch R55 (2026-05-27) — Round 31 B1 fix: Evidence Pill.
// Every recommendation should show its evidence basis. Without this, the
// patient has no reason to trust the protocol over their neighbour's
// WhatsApp forward. Closes Trust/Evidence dimension gap (3 → ~7).
//
// Design precedent: NHS "Clinically reviewed by", Apple Health "About this
// measurement", Stripe state-based transparency. Single-letter visual
// language: 📖 (book-aligned) / 📋 (protocol) / ℹ️ (estimated).

import React from 'react';
import { BookOpen, ClipboardCheck, Info } from 'lucide-react';

export type EvidenceLevel = 'book' | 'protocol' | 'estimated';

interface EvidencePillProps {
  level: EvidenceLevel;
  /** Optional citation text (e.g., "Schwarz 2015" or "HFTR Chapter 6") */
  citation?: string;
  /** Optional PubMed URL or DOI link */
  link?: string;
  /** Compact variant for tight layouts (no citation text shown) */
  compact?: boolean;
  /** Additional Tailwind classes */
  className?: string;
}

const PRESETS: Record<EvidenceLevel, {
  label: string;
  bgClass: string;
  textClass: string;
  borderClass: string;
  Icon: typeof BookOpen;
}> = {
  book: {
    label: 'Book-aligned',
    bgClass: 'bg-[#E8F2EB]',
    textClass: 'text-[#1A3D28]',
    borderClass: 'border-[#C8E0CE]',
    Icon: BookOpen,
  },
  protocol: {
    label: 'Clinical protocol',
    bgClass: 'bg-[#FDF3DC]',
    textClass: 'text-[#C9963A]',
    borderClass: 'border-[#FDF3DC]',
    Icon: ClipboardCheck,
  },
  estimated: {
    label: 'Estimated',
    bgClass: 'bg-[#EDE7D9]',
    textClass: 'text-[#2D5A3D]',
    borderClass: 'border-[#D5CCB8]',
    Icon: Info,
  },
};

const EvidencePill: React.FC<EvidencePillProps> = ({
  level,
  citation,
  link,
  compact = false,
  className = '',
}) => {
  const preset = PRESETS[level];
  const { Icon } = preset;
  const text = citation ? (compact ? '' : ` · ${citation}`) : '';
  const title = citation
    ? `${preset.label} — ${citation}`
    : preset.label;

  const inner = (
    <span
      title={title}
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[11px] font-semibold leading-tight ${preset.bgClass} ${preset.textClass} ${preset.borderClass} ${className}`}
    >
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{preset.label}{text}</span>
    </span>
  );

  if (link) {
    return (
      <a
        href={link}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-block hover:opacity-80 transition-opacity"
        aria-label={`${title} (opens in new tab)`}
      >
        {inner}
      </a>
    );
  }

  return inner;
};

export default EvidencePill;

/**
 * Convenience: derive evidence level from a meal/recipe object.
 * Returns 'book' if bookEvidence + bookAligned, 'protocol' if just bookAligned,
 * 'estimated' otherwise.
 */
export function deriveEvidenceLevel(opts: {
  bookAligned?: boolean;
  bookEvidence?: string | null;
}): EvidenceLevel {
  if (opts.bookEvidence && opts.bookEvidence.trim().length > 0) return 'book';
  if (opts.bookAligned) return 'protocol';
  return 'estimated';
}
