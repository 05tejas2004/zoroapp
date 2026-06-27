import React, { useMemo, useState } from 'react';
import { BookOpen, Search, Check, Filter, Lightbulb, HelpCircle, ChevronDown } from 'lucide-react';
import { LESSONS, type DailyLesson } from '../data/lessons';
import { HEALTH_TOPICS, type HealthTopic } from '../data/healthTopics';
import { COMMON_QUESTIONS, QUESTION_CATEGORIES, type CommonQuestion, type QuestionCategory } from '../data/commonQuestions';
import { useReadLessons } from '../hooks/useReadLessons';
import { useProgressiveRender } from '../hooks/useProgressiveRender';
import { getStoredLanguage } from '../data/landingTranslations';
import { getKnDisplay } from '../data/lessons-kannada-display';
import LessonModal from './LessonModal';
import TopicModal from './TopicModal';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';

// Sir's directive (2026-06-02): "Selected language में आना चाहिए mini windows में भी"
// Lesson list cards must show title/myth/themeTag in the user's selected language.
// Picks from lesson.te/hi/kn when available; falls back to English source-of-truth.
type CardLang = 'en' | 'te' | 'hi' | 'kn';
function pickCardLang(): CardLang {
  const s = getStoredLanguage();
  return s === 'te' || s === 'hi' || s === 'kn' ? s : 'en';
}
function localisedCardFields(lesson: DailyLesson, lang: CardLang): {
  themeTag: string;
  title: string;
  commonBelief: string;
} {
  if (lang === 'te' && lesson.te) {
    return { themeTag: lesson.themeTag, title: lesson.te.title || lesson.title, commonBelief: lesson.te.commonBelief || lesson.commonBelief };
  }
  if (lang === 'hi' && lesson.hi) {
    return { themeTag: lesson.themeTag, title: lesson.hi.title || lesson.title, commonBelief: lesson.hi.commonBelief || lesson.commonBelief };
  }
  if (lang === 'kn' && lesson.kn) {
    const kn = getKnDisplay(lesson.day);
    return {
      themeTag: kn?.themeTag || lesson.themeTag,
      title: lesson.kn.title || lesson.title,
      commonBelief: lesson.kn.commonBelief || lesson.commonBelief,
    };
  }
  return { themeTag: lesson.themeTag, title: lesson.title, commonBelief: lesson.commonBelief };
}

type TabMode = 'lessons' | 'topics' | 'questions';

const LessonsArchive: React.FC = () => {
  const { isRead, toggleRead, count } = useReadLessons();
  const [tab, setTab] = useState<TabMode>('lessons');
  const [search, setSearch] = useState('');
  const [activeTheme, setActiveTheme] = useState<string>('all');
  const [selectedLesson, setSelectedLesson] = useState<DailyLesson | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<HealthTopic | null>(null);
  // Live app language for card localisation (Sir 2026-06-02)
  const cardLang = pickCardLang();
  const labels = {
    en: { day: 'Day', myth: 'Myth' },
    te: { day: 'రోజు', myth: 'అపోహ' },
    hi: { day: 'दिन', myth: 'मिथक' },
    kn: { day: 'ಪಾಠ', myth: 'ತಪ್ಪು ನಂಬಿಕೆ' },
  }[cardLang];

  // Compute unique theme tags from real (non-pending) lessons
  const themes = useMemo(() => {
    const set = new Set<string>();
    LESSONS.forEach(l => {
      if (!l.themeTag.toLowerCase().includes('pending')) set.add(l.themeTag);
    });
    return Array.from(set);
  }, []);

  // Filter lessons by search + theme (search in BOTH English source + selected language)
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return LESSONS.filter(l => {
      // Theme filter
      if (activeTheme !== 'all' && l.themeTag !== activeTheme) return false;
      // Search filter
      if (q.length === 0) return true;
      const loc = localisedCardFields(l, cardLang);
      return (
        l.title.toLowerCase().includes(q) ||
        l.themeTag.toLowerCase().includes(q) ||
        l.commonBelief.toLowerCase().includes(q) ||
        l.scientificReality.toLowerCase().includes(q) ||
        loc.title.toLowerCase().includes(q) ||
        loc.themeTag.toLowerCase().includes(q) ||
        loc.commonBelief.toLowerCase().includes(q)
      );
    });
  }, [search, activeTheme, cardLang]);

  const totalReal = useMemo(
    () => LESSONS.filter(l => !l.themeTag.toLowerCase().includes('pending')).length,
    []
  );
  const progressPct = Math.round((count / Math.max(totalReal, 1)) * 100);
  // R98-F (2026-05-28): IntersectionObserver progressive render — Finding #6 MEDIUM perf. Initial paint 12 items, scroll past last loads 12 more.
  const { visible: visibleLessons, hasMore: hasMoreLessons, sentinelRef: lessonsSentinelRef } = useProgressiveRender<DailyLesson>(filtered, { batchSize: 12, initialBatch: 12 });

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      {/* Header */}
      <div className="space-y-1.5">
        <div className="flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-primary" />
          <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight">
            Learn & Heal
          </h1>
        </div>
        <p className="text-sm text-muted-foreground">
          50 daily lessons + deep-dive health topics from Dr. Srinivas Patel Punyala's "Heal From The Root".
        </p>
      </div>

      {/* Tab Toggle — 3 tabs: Lessons, Topics, Q&A */}
      <div className="grid grid-cols-3 bg-[#EDE7D9] rounded-lg p-1 gap-1">
        <button
          onClick={() => setTab('lessons')}
          className={`flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 py-2 px-2 rounded-md text-xs sm:text-sm font-semibold transition-all ${
            tab === 'lessons'
              ? 'bg-[#F7F3EC] text-[#1A3D28] shadow-sm'
              : 'text-[#7A7A7A] hover:text-[#4A4A4A]'
          }`}
        >
          <BookOpen className="h-4 w-4" />
          <span>Lessons ({LESSONS.length})</span>
        </button>
        <button
          onClick={() => setTab('topics')}
          className={`flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 py-2 px-2 rounded-md text-xs sm:text-sm font-semibold transition-all ${
            tab === 'topics'
              ? 'bg-[#F7F3EC] text-[#1A3D28] shadow-sm'
              : 'text-[#7A7A7A] hover:text-[#4A4A4A]'
          }`}
        >
          <Lightbulb className="h-4 w-4" />
          <span>Topics ({HEALTH_TOPICS.length})</span>
        </button>
        <button
          onClick={() => setTab('questions')}
          className={`flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 py-2 px-2 rounded-md text-xs sm:text-sm font-semibold transition-all ${
            tab === 'questions'
              ? 'bg-[#F7F3EC] text-[#1A3D28] shadow-sm'
              : 'text-[#7A7A7A] hover:text-[#4A4A4A]'
          }`}
        >
          <HelpCircle className="h-4 w-4" />
          <span>Q&A ({COMMON_QUESTIONS.length})</span>
        </button>
      </div>

      {tab === 'topics' && <TopicsView onSelect={setSelectedTopic} />}
      {tab === 'questions' && <QuestionsView onOpenLesson={setSelectedLesson} />}

      {tab === 'lessons' && (
      <>
      {/* Progress card with sepia tint (book-paper feel) */}
      <Card className="tint-sepia deco-leaves">
        <CardContent className="p-4 sm:p-5">
          <div className="flex items-center justify-between text-sm">
            <span className="font-semibold">Reading Progress</span>
            <span className="font-mono text-muted-foreground">
              {count} of {totalReal} read
            </span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/60">
            <div
              className="h-full rounded-full bg-primary transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <p className="mt-2 text-[12px] text-muted-foreground italic">
            {count === 0
              ? 'Start with Day 1 — it lays the foundation.'
              : count === totalReal
              ? 'You have completed all available lessons. Heal at the root.'
              : 'Keep going. Small, steady steps — your body is listening.'}
          </p>
        </CardContent>
      </Card>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          type="text"
          placeholder="Search lessons by topic, myth, or keyword..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {/* Theme filter chips */}
      <div className="flex items-start gap-1.5 overflow-x-auto hide-scrollbar -mx-1 px-1 pb-1">
        <div className="flex items-center gap-1 mr-1 shrink-0">
          <Filter className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="text-[12px] font-medium text-muted-foreground uppercase tracking-wider">
            Theme
          </span>
        </div>
        <button
          onClick={() => setActiveTheme('all')}
          className={`flex-shrink-0 px-3 py-1 rounded-full text-[12px] font-medium transition-colors ${
            activeTheme === 'all'
              ? 'bg-primary text-primary-foreground'
              : 'bg-muted text-muted-foreground hover:bg-accent'
          }`}
        >
          All ({LESSONS.length})
        </button>
        {themes.map(theme => {
          const themeCount = LESSONS.filter(l => l.themeTag === theme).length;
          return (
            <button
              key={theme}
              onClick={() => setActiveTheme(theme)}
              className={`flex-shrink-0 px-3 py-1 rounded-full text-[12px] font-medium transition-colors whitespace-nowrap ${
                activeTheme === theme
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-accent'
              }`}
            >
              {theme} ({themeCount})
            </button>
          );
        })}
      </div>

      {/* Lesson grid */}
      {filtered.length === 0 ? (
        <Card className="tint-mint">
          <CardContent className="py-10 text-center">
            <Search className="h-8 w-8 text-muted-foreground/50 mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">
              No lessons found. Try a different search or filter.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {visibleLessons.map(lesson => {
            const read = isRead(lesson.day);
            const isPending = lesson.themeTag.toLowerCase().includes('pending');
            // Rotate tint per lesson for visual variety
            const tintClasses = ['tint-sepia', 'tint-amber', 'tint-mint', 'tint-lavender', 'tint-sky', 'tint-coral'];
            const tint = isPending ? '' : tintClasses[(lesson.day - 1) % tintClasses.length];
            // Localised display fields per Sir's directive (mini-windows in selected language)
            const loc = localisedCardFields(lesson, cardLang);
            return (
              <button
                key={lesson.day}
                onClick={() => !isPending && setSelectedLesson(lesson)}
                disabled={isPending}
                className={`text-left rounded-lg border p-4 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  isPending
                    ? 'opacity-50 cursor-not-allowed bg-card'
                    : `${tint} hover:border-primary hover:shadow-md hover:scale-[1.01]`
                } ${read ? 'ring-2 ring-[#2D5A3D]/30' : ''}`}
              >
                {/* Top row: day badge + theme + read check */}
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-start gap-2 min-w-0 flex-1">
                    <span className="text-[12px] font-bold uppercase tracking-wider text-muted-foreground shrink-0 mt-0.5">
                      {labels.day} {lesson.day}
                    </span>
                    <Badge variant="outline" className="text-[12px] py-0.5 px-2 bg-white/60 whitespace-normal leading-tight text-left">
                      {loc.themeTag}
                    </Badge>
                  </div>
                  {read && (
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#2D5A3D] text-white shadow-sm">
                      <Check className="h-3 w-3" strokeWidth={3} />
                    </span>
                  )}
                </div>

                {/* Title (localised) */}
                <h3 className="font-display text-[15px] font-semibold leading-tight mb-1.5 line-clamp-2">
                  {loc.title}
                </h3>

                {/* Common belief preview (localised) */}
                <p className="text-[12px] text-muted-foreground line-clamp-2 leading-snug">
                  <span className="font-semibold text-[#C9963A]">{labels.myth}: </span>
                  {loc.commonBelief}
                </p>
              </button>
            );
          })}
        </div>
      )}

      {hasMoreLessons && <div ref={lessonsSentinelRef} aria-hidden="true" className="h-1 col-span-full" data-testid="lessons-load-sentinel" />}
      </>
      )}

      {/* Modal for selected lesson */}
      {selectedLesson && (
        <LessonModal
          lesson={selectedLesson}
          open={selectedLesson !== null}
          onOpenChange={open => {
            if (!open) setSelectedLesson(null);
          }}
          isRead={isRead(selectedLesson.day)}
          onToggleRead={() => toggleRead(selectedLesson.day)}
          onChangeDay={(newDay) => {
            const next = LESSONS.find(l => l.day === newDay);
            if (next) setSelectedLesson(next);
          }}
          minDay={LESSONS.length > 0 ? LESSONS[0].day : 1}
          maxDay={LESSONS.length > 0 ? LESSONS[LESSONS.length - 1].day : 24}
        />
      )}

      {/* Modal for selected topic */}
      {selectedTopic && (
        <TopicModal topic={selectedTopic} onClose={() => setSelectedTopic(null)} />
      )}
    </div>
  );
};

// ─── Topics View ───────────────────────────────────────────────────────────
const TopicsView: React.FC<{ onSelect: (t: HealthTopic) => void }> = ({ onSelect }) => {
  return (
    <div className="space-y-3">
      <Card className="tint-emerald deco-leaves">
        <CardContent className="p-4 sm:p-5">
          <div className="flex items-center gap-2 mb-1">
            <Lightbulb className="h-4 w-4 text-[#2D5A3D]" />
            <span className="text-[12px] font-bold uppercase tracking-[0.12em] text-[#2D5A3D]">
              Deep-Dive Topics
            </span>
          </div>
          <p className="text-sm text-[#2D5A3D]">
            8 essential health topics — Fats, Carbs, Sleep, Cholesterol, Stress, Gut, Fasting, Pillars.
          </p>
          <p className="text-xs text-[#2D5A3D] italic mt-1">
            8 ज़रूरी विषय — पूरे विस्तार से, हिंदी और English दोनों में।
          </p>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {HEALTH_TOPICS.map((topic) => (
          <button
            key={topic.id}
            onClick={() => onSelect(topic)}
            className={`text-left rounded-lg border p-4 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${topic.tint} hover:border-primary hover:shadow-md hover:scale-[1.01]`}
          >
            <div className="flex items-start justify-between gap-2 mb-2">
              <Badge variant="outline" className="text-[12px] py-0 px-2 bg-white/60">
                {topic.content.length} sections
              </Badge>
            </div>
            <h3 className="font-display text-[15px] font-semibold leading-tight mb-1">
              {topic.title.en}
            </h3>
            {/* R104+ — show current-lang title under English when non-en */}
            {(() => {
              const lang = (typeof window !== 'undefined' ? localStorage.getItem('zoro_language') : 'en') as 'en' | 'hi' | 'te' | 'kn';
              const safeLang: 'en' | 'hi' | 'te' | 'kn' = (lang === 'hi' || lang === 'te' || lang === 'kn') ? lang : 'en';
              return safeLang !== 'en' && topic.title[safeLang] !== topic.title.en ? (
                <p className="text-[12px] text-[#2D5A3D] italic mb-1.5">{topic.title[safeLang]}</p>
              ) : null;
            })()}
            <p className="text-[12px] text-muted-foreground line-clamp-2 leading-snug">
              {(() => {
                const lang = (typeof window !== 'undefined' ? localStorage.getItem('zoro_language') : 'en') as 'en' | 'hi' | 'te' | 'kn';
                const safeLang: 'en' | 'hi' | 'te' | 'kn' = (lang === 'hi' || lang === 'te' || lang === 'kn') ? lang : 'en';
                return topic.description[safeLang];
              })()}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
};

// ─── Q&A (Common Questions) View ──────────────────────────────────────────
const QuestionsView: React.FC<{ onOpenLesson: (l: DailyLesson) => void }> = ({ onOpenLesson }) => {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<'all' | QuestionCategory>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = useMemo<CommonQuestion[]>(() => {
    const q = search.trim().toLowerCase();
    return COMMON_QUESTIONS.filter(item => {
      if (activeCategory !== 'all' && item.category !== activeCategory) return false;
      if (q.length === 0) return true;
      return (
        item.q.en.toLowerCase().includes(q) ||
        item.q.hi.includes(search) ||
        item.a.en.toLowerCase().includes(q)
      );
    });
  }, [search, activeCategory]);

  return (
    <div className="space-y-3">
      {/* Intro card */}
      <Card className="tint-lavender deco-leaves">
        <CardContent className="p-4 sm:p-5">
          <div className="flex items-center gap-2 mb-1">
            <HelpCircle className="h-4 w-4 text-[#2D5A3D]" />
            <span className="text-[12px] font-bold uppercase tracking-[0.12em] text-[#2D5A3D]">
              Common Questions · सवाल-जवाब
            </span>
          </div>
          <p className="text-sm text-[#2D5A3D]">
            Most-asked patient questions, answered straight from the book — no generic AHA/WHO advice.
          </p>
          <p className="text-xs text-[#2D5A3D] italic mt-1">
            मरीज़ों के आम सवाल, सीधे किताब से जवाब — कोई generic सलाह नहीं.
          </p>
        </CardContent>
      </Card>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#7A9A82] pointer-events-none" />
        <Input
          type="text"
          placeholder="Search questions · सवाल खोजें..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {/* Category chips */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1 hide-scrollbar">
        <button
          onClick={() => setActiveCategory('all')}
          className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
            activeCategory === 'all' ? 'bg-[#2D5A3D] text-white' : 'bg-[#EDE7D9] text-[#7A7A7A] hover:bg-[#F7F3EC]'
          }`}
        >
          All ({COMMON_QUESTIONS.length})
        </button>
        {QUESTION_CATEGORIES.map(cat => {
          const count = COMMON_QUESTIONS.filter(q => q.category === cat.id).length;
          if (count === 0) return null;
          const active = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1 ${
                active ? 'bg-[#2D5A3D] text-white' : 'bg-[#EDE7D9] text-[#7A7A7A] hover:bg-[#F7F3EC]'
              }`}
            >
              <span aria-hidden>{cat.emoji}</span>
              {cat.en}
              <span className={`text-[12px] ${active ? 'text-[#F0C96B]' : 'text-[#A8A8A8]'}`}>({count})</span>
            </button>
          );
        })}
      </div>

      {/* Q&A list (accordion-style) */}
      {filtered.length === 0 ? (
        <div className="text-center py-8 bg-[#F7F3EC] rounded-[20px] border border-[#EDE7D9]">
          <HelpCircle className="h-8 w-8 text-[#A8A8A8] mx-auto mb-2" />
          <p className="text-sm font-semibold text-[#4A4A4A]">No questions match</p>
          <p className="text-xs text-[#7A7A7A] italic mt-1">Try a different search or category</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map(item => {
            const expanded = expandedId === item.id;
            const linkedLesson = item.linkedLessonDay
              ? LESSONS.find(l => l.day === item.linkedLessonDay)
              : undefined;
            return (
              <Card key={item.id} className="bg-[#F7F3EC] border-[#EDE7D9]">
                <CardContent className="p-0">
                  <button
                    onClick={() => setExpandedId(expanded ? null : item.id)}
                    className="w-full text-left p-3.5 flex items-start gap-3 hover:bg-[#F7F3EC] transition-colors"
                    aria-expanded={expanded}
                  >
                    <span className="shrink-0 mt-0.5 h-6 w-6 rounded-full bg-[#E8F2EB] text-[#2D5A3D] flex items-center justify-center text-xs font-bold">
                      Q
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-[#1A3D28] leading-tight">{item.q.en}</p>
                      <p className="text-[12px] text-[#7A7A7A] italic mt-0.5">{item.q.hi}</p>
                    </div>
                    <ChevronDown
                      className={`h-4 w-4 text-[#7A7A7A] shrink-0 transition-transform ${expanded ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {expanded && (
                    <div className="px-4 pb-4 pt-1 border-t border-[#EDE7D9] bg-[#F7F3EC]/50">
                      <div className="flex items-start gap-3 pt-3">
                        <span className="shrink-0 mt-0.5 h-6 w-6 rounded-full bg-[#E8F2EB] text-[#2D5A3D] flex items-center justify-center text-xs font-bold">
                          A
                        </span>
                        <div className="flex-1 min-w-0">
                          <p className="text-[13px] text-[#4A4A4A] leading-relaxed">{item.a.en}</p>
                          <p className="text-[12px] text-[#7A7A7A] italic mt-2 leading-relaxed">{item.a.hi}</p>
                          {linkedLesson && (
                            <button
                              onClick={() => onOpenLesson(linkedLesson)}
                              className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2D5A3D] text-white text-[12px] font-bold hover:bg-[#1A3D28] active:scale-[0.98] transition-all"
                            >
                              <BookOpen className="h-3 w-3" />
                              Day {linkedLesson.day} Lesson — Deep dive
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default LessonsArchive;

