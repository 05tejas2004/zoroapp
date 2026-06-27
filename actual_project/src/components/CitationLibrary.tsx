import React, { useState, useMemo } from 'react';
import { ChevronLeft, BookOpen, Search, ExternalLink } from 'lucide-react';
import { Card, CardContent } from './ui/card';
import { Input } from './ui/input';
import { LESSONS } from '../data/lessons';

interface Props { navigateTo: (tab: string) => void; }

const _clLang = (typeof window !== 'undefined') ? (localStorage.getItem('zoro_language') ?? 'en') : 'en';
const isHindiUser: boolean = _clLang === 'hi';
const isTeluguUser: boolean = _clLang === 'te';
const isKannadaUser: boolean = _clLang === 'kn';

const CitationLibrary: React.FC<Props> = ({ navigateTo }) => {
  const [query, setQuery] = useState('');

  // Extract all citations from lessons
  const allCitations = useMemo(() => {
    const citations: any[] = [];
    LESSONS.forEach(lesson => {
      if (lesson.citations) {
        lesson.citations.forEach((c: any) => {
          citations.push({ ...c, lessonTitle: (lesson as any).title || (lesson as any).coreClaim || `Day ${lesson.day}`, lessonId: String(lesson.day) });
        });
      }
    });
    return citations;
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allCitations;
    return allCitations.filter((c: any) =>
      (c.authors || '').toLowerCase().includes(q) ||
      (c.title || '').toLowerCase().includes(q) ||
      (c.journal || '').toLowerCase().includes(q) ||
      (c.keyFinding || '').toLowerCase().includes(q) ||
      String(c.year).includes(q)
    );
  }, [query, allCitations]);

  return (
    <div className="space-y-5 max-w-5xl mx-auto px-2 pb-10">
      <button onClick={() => navigateTo('features_hub')} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2D5A3D] hover:text-[#1A3D28]">
        <ChevronLeft className="h-4 w-4" /> Back to All Features
      </button>

      <Card className="bg-gradient-to-br from-sepia-50 to-[#FDF3DC] border-[#EDE7D9]" style={{background: 'linear-gradient(to bottom right, #FDF3DC, #FDF3DC)'}}>
        <CardContent className="pt-6 pb-6">
          <div className="flex items-center gap-2 mb-2">
            <BookOpen className="h-4 w-4 text-[#C9963A]" />
            <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#C9963A]">Citation Library{isHindiUser ? ' · संदर्भ पुस्तकालय' : isTeluguUser ? ' · ఉల్లేఖన గ్రంథాలయం' : isKannadaUser ? ' · ಉಲ್ಲೇಖ ಗ್ರಂಥಾಲಯ' : ''}</p>
          </div>
          <h1 className="font-display text-xl sm:text-2xl sm:text-3xl font-bold text-[#C9963A]">
            Research Citations
          </h1>
          <p className="text-sm text-foreground/75 italic mt-2">
            {allCitations.length} peer-reviewed citations from "Heal From The Root" · searchable · clickable PubMed links
          </p>
        </CardContent>
      </Card>

      <div className="relative">
        <Search className="h-4 w-4 absolute left-3 top-3 text-[#7A9A82]" />
        <Input value={query} onChange={(e) => setQuery(e.target.value)}
          placeholder="Search authors · title · journal · year · finding..." className="pl-10 h-10" />
      </div>

      {query && <p className="text-xs text-[#7A9A82]">{filtered.length} matches · clear search to see all</p>}

      <div className="space-y-2">
        {filtered.map((c: any, idx: number) => (
          <Card key={`${c.lessonId}-${idx}`}>
            <CardContent className="p-3">
              <p className="text-sm font-semibold text-[#1A3D28]">{c.authors} ({c.year})</p>
              <p className="text-xs text-[#2D5A3D] italic">{c.title}</p>
              <p className="text-[12px] text-[#C9963A] font-semibold mt-1">{c.journal}</p>
              {c.keyFinding && (
                <div className="bg-[#FDF3DC] border-l-2 border-[#C9963A] p-2 mt-2 rounded-r">
                  <p className="text-[12px] text-[#C9963A]">{c.keyFinding}</p>
                </div>
              )}
              <div className="flex items-center justify-between mt-2">
                <p className="text-[12px] text-[#7A9A82]">From lesson: {c.lessonTitle}</p>
                {c.url && (
                  <a href={c.url} target="_blank" rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#2D5A3D] hover:text-[#1A3D28]">
                    <ExternalLink className="h-3 w-3" /> PubMed
                  </a>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
        {filtered.length === 0 && (
          <Card><CardContent className="p-6 text-center text-[#7A9A82]">
            <p className="text-sm">No citations match "{query}"</p>
          </CardContent></Card>
        )}
      </div>
    </div>
  );
};
export default CitationLibrary;
