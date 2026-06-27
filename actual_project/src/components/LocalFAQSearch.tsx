import React, { useState, useMemo } from 'react';
import { Search, BookOpen, Sparkles, ChevronRight, X, Lightbulb } from 'lucide-react';
import { LESSONS, type DailyLesson } from '../data/lessons';
import LessonModal from './LessonModal';
import { useReadLessons } from '../hooks/useReadLessons';

// ─────────────────────────────────────────────────────────────────────────────
// LocalFAQSearch — Light v1 replacement for AIHealthCoach.
//
// Sir's strategy (2026-05-21): Light v1 has ZERO API/AI. The old AI Coach
// (Gemini text + Live API) is permanently deleted. Patients get real value
// via this local search across our 50 peer-reviewed lessons.
//
// How it works:
//   1. User types a question or keyword (e.g., "diabetes", "vitamin D", "sleep").
//   2. JS computes a relevance score for each lesson based on:
//      • Title match (3x weight)
//      • Theme tag match (2x weight)
//      • Common belief / scientific reality / root cause body match (1x)
//   3. Ranked results returned with snippet preview.
//   4. Tap a result → opens LessonModal with full lesson + audio.
//
// No API, no AI. Just deterministic ranked search over locally-bundled data.
// Pro v2 will layer Gemini Vector search on top of this for semantic matching.
// ─────────────────────────────────────────────────────────────────────────────

interface SearchHit {
  lesson: DailyLesson;
  score: number;
  snippet: string;
}

// Pre-built FAQ chips — common patient questions
const QUICK_FAQS: { label: string; query: string }[] = [
  { label: '🩸 How does diabetes reverse?',     query: 'diabetes insulin sugar' },
  { label: '🫀 What about fatty liver?',         query: 'fatty liver MASLD' },
  { label: '💗 PCOS root cause?',                query: 'PCOS insulin hormones' },
  { label: '🥚 Are eggs safe?',                  query: 'eggs cholesterol heart' },
  { label: '🌙 When should I sleep?',            query: 'sleep circadian rhythm' },
  { label: '☀️ Vitamin D in India?',             query: 'vitamin D India sunshine' },
  { label: '🧂 Magnesium importance?',           query: 'magnesium minerals' },
  { label: '⚖️ Why is belly fat hard to lose?', query: 'belly visceral fat cortisol' },
  { label: '🏃 Exercise + diabetes?',            query: 'exercise glucose muscle' },
  { label: '😰 Stress effects on body?',         query: 'stress cortisol thyroid' },
  { label: '🍶 Ghee or refined oil?',            query: 'ghee fat saturated oils' },
  { label: '💊 Vitamin B12 vegetarians?',        query: 'B12 vegetarian deficiency' },
];

const LocalFAQSearch: React.FC = () => {
  const [query, setQuery] = useState('');
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const { isRead, toggleRead } = useReadLessons();

  const results: SearchHit[] = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];

    // Split into words for multi-keyword matching
    const terms = q.split(/\s+/).filter(t => t.length >= 2);
    if (terms.length === 0) return [];

    const hits: SearchHit[] = [];

    for (const lesson of LESSONS) {
      let score = 0;
      const fields = [
        { text: lesson.title.toLowerCase(),               weight: 3 },
        { text: lesson.themeTag.toLowerCase(),            weight: 2 },
        { text: (lesson.keyQuote || '').toLowerCase(),    weight: 1.5 },
        { text: lesson.commonBelief.toLowerCase(),        weight: 1 },
        { text: lesson.scientificReality.toLowerCase(),   weight: 1 },
        { text: lesson.rootCauseTruth.toLowerCase(),      weight: 0.5 },
      ];

      for (const { text, weight } of fields) {
        for (const term of terms) {
          if (text.includes(term)) score += weight;
        }
      }

      if (score > 0) {
        // Build a snippet — first 140 chars of the field that matched best
        let snippet = lesson.scientificReality.substring(0, 140);
        if (lesson.commonBelief.toLowerCase().includes(terms[0])) {
          const idx = lesson.commonBelief.toLowerCase().indexOf(terms[0]);
          snippet = lesson.commonBelief.substring(Math.max(0, idx - 30), idx + 110);
        }
        hits.push({ lesson, score, snippet: snippet + '…' });
      }
    }

    // Sort by score desc, then by day asc
    return hits
      .sort((a, b) => b.score - a.score || a.lesson.day - b.lesson.day)
      .slice(0, 12);
  }, [query]);

  const handleQuickFaq = (q: string) => setQuery(q);
  const handleClear = () => setQuery('');
  const selectedLesson = selectedDay !== null ? LESSONS.find(l => l.day === selectedDay) : null;

  return (
    <div className="max-w-3xl mx-auto p-4 sm:p-6 space-y-5">
      {/* Header */}
      <div className="text-center">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8F2EB] text-[#2D5A3D] text-[12px] font-bold uppercase tracking-wider mb-3">
          <Sparkles className="w-3.5 h-3.5" />
          Search 50 Research Lessons
        </div>
        <h1 className="text-xl sm:text-2xl sm:text-3xl font-bold text-[#1A3D28] tracking-tight">
          Ask anything about your health
        </h1>
        <p className="text-sm text-[#2D5A3D] mt-1.5 max-w-xl mx-auto">
          50 peer-reviewed lessons indexed locally. Type a keyword, get instant matches with citations.
        </p>
      </div>

      {/* Search input */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7A9A82]" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="e.g. diabetes, vitamin D, fatty liver, PCOS, sleep…"
          className="w-full pl-10 pr-10 py-3 rounded-[20px] border-2 border-[#EDE7D9] focus:border-[#2D5A3D] focus:ring-2 focus:ring-[#E8F2EB] outline-none text-sm bg-[#F7F3EC]"
        />
        {query && (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Clear search"
            className="absolute right-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-[#EDE7D9] hover:bg-[#D5CCB8] flex items-center justify-center"
          >
            <X className="w-3.5 h-3.5 text-[#2D5A3D]" />
          </button>
        )}
      </div>

      {/* Quick FAQ chips — shown when no query */}
      {!query && (
        <div>
          <div className="flex items-center gap-1.5 mb-2 text-[12px] font-bold uppercase tracking-wider text-[#7A9A82]">
            <Lightbulb className="w-3.5 h-3.5" />
            Quick Questions
          </div>
          <div className="flex flex-wrap gap-2">
            {QUICK_FAQS.map(faq => (
              <button
                key={faq.query}
                onClick={() => handleQuickFaq(faq.query)}
                className="px-3 py-1.5 rounded-full bg-[#F7F3EC] border border-[#EDE7D9] text-sm text-[#2D5A3D] hover:border-[#3D7A52] hover:bg-[#FDF3DC] hover:text-[#1A3D28] transition-all active:scale-[0.98]"
              >
                {faq.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Results */}
      {query && results.length === 0 && (
        <div className="text-center py-10 bg-[#F7F3EC] rounded-[20px] border border-[#EDE7D9]">
          <p className="text-sm text-[#7A9A82]">
            No matches for <strong className="text-[#2D5A3D]">"{query}"</strong>.
          </p>
          <p className="text-xs text-[#7A9A82] mt-1">Try different keywords like "sugar", "exercise", "stress", or use a quick question below.</p>
        </div>
      )}

      {query && results.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs text-[#7A9A82] px-1">
            <strong className="text-[#2D5A3D]">{results.length}</strong> {results.length === 1 ? 'lesson matches' : 'lessons match'} <span className="italic">"{query}"</span>
          </p>
          {results.map(hit => (
            <button
              key={hit.lesson.day}
              onClick={() => setSelectedDay(hit.lesson.day)}
              className="group w-full text-left p-4 rounded-[20px] bg-[#F7F3EC] border border-[#EDE7D9] hover:border-[#C8E0CE] hover:shadow-md transition-all active:scale-[0.99]"
            >
              <div className="flex items-start gap-3">
                <div className="shrink-0 w-10 h-10 rounded-[20px] bg-[#2D5A3D] flex items-center justify-center shadow-sm">
                  <BookOpen className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[12px] font-bold uppercase tracking-wider text-[#2D5A3D] bg-[#FDF3DC] px-2 py-0.5 rounded">
                      Day {hit.lesson.day}
                    </span>
                    {isRead(hit.lesson.day) && (
                      <span className="text-[12px] font-semibold text-[#2D5A3D] bg-[#E8F2EB] px-2 py-0.5 rounded">
                        ✓ Read
                      </span>
                    )}
                    <span className="text-[12px] text-[#7A9A82] italic ml-auto">
                      relevance {hit.score.toFixed(1)}
                    </span>
                  </div>
                  <div className="font-bold text-sm text-[#1A3D28] leading-snug">
                    {hit.lesson.title}
                  </div>
                  <p className="text-[12px] text-[#2D5A3D] mt-1.5 leading-snug line-clamp-2">
                    {hit.snippet}
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-[#C8E0CE] group-hover:text-[#2D5A3D] mt-2 shrink-0 transition-colors" />
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Lesson Modal — opens when result clicked */}
      {selectedLesson && (
        <LessonModal
          lesson={selectedLesson}
          open={!!selectedDay}
          onOpenChange={(open) => !open && setSelectedDay(null)}
          isRead={isRead(selectedLesson.day)}
          onToggleRead={() => toggleRead(selectedLesson.day)}
        />
      )}

      {/* Footer hint */}
      {!query && (
        <div className="mt-6 p-4 bg-[#FDF3DC] border border-[#FDF3DC] rounded-[20px]">
          <p className="text-xs text-[#C9963A] leading-relaxed">
            <strong>🔍 Search Tips:</strong> Try multiple keywords ("sleep cortisol"),
            condition names ("PCOS"), or food terms ("ghee", "millets").
            All 50 lessons are local — no internet needed.
          </p>
        </div>
      )}

      <style>{`
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>
    </div>
  );
};

export default LocalFAQSearch;

