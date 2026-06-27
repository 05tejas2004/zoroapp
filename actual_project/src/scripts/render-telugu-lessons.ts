/**
 * Telugu Lesson HTML Renderer (R102 — Sir's author-voice rules)
 *
 * Reads ALL lessons from data/lessons.ts and their te:{} blocks,
 * uses public/lessons/day-4.te.html as the structural template,
 * and renders public/lessons/day-N.te.html for each day 1 through 50.
 *
 * Per-day metadata (authors, journal, year, PMID) is pulled from the
 * corresponding English public/lessons/day-N.html evidence-card so that
 * each day's lesson-meta line is correct (not Day 4's leaking through).
 *
 * Telugu fields (te.themeTag / te.keyQuote / te.stats / te.h2Study /
 * te.h2Mechanism / te.h2Life) are preferred where present; otherwise
 * sensible Telugu defaults are used.
 *
 * Idempotent — safe to re-run after any te:{} edit.
 *
 * USAGE:
 *   npm run render:te
 *   npx tsx scripts/render-telugu-lessons.ts
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { LESSONS } from '../data/lessons';
import { getTeDisplay } from '../data/lessons-telugu-display';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.join(__dirname, '..');

const TEMPLATE_PATH = path.join(PROJECT_ROOT, 'public', 'lessons', 'day-4.te.html');
const OUTPUT_DIR = path.join(PROJECT_ROOT, 'public', 'lessons');

/** Escape HTML special chars for safe insertion into the template */
function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/** Convert markdown-light bold (**text**) and italic (*text*) to <strong>/<em> */
function lightMarkdown(s: string): string {
  return s
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(?<!\*)\*([^*]+)\*(?!\*)/g, '<em>$1</em>');
}

/** Convert lesson paragraph text into HTML — preserves \n\n as paragraph breaks and \n• as list items */
function paragraphToHtml(text: string): string {
  if (!text) return '';
  // Split on blank lines to form paragraphs
  const blocks = text.split(/\n\s*\n/).map(b => b.trim()).filter(Boolean);
  return blocks
    .map(block => {
      // Bullet list block: lines starting with "•" or "-"
      const lines = block.split('\n').map(l => l.trim()).filter(Boolean);
      const bulletLines = lines.filter(l => /^[•\-]\s/.test(l));
      if (bulletLines.length > 0 && bulletLines.length === lines.length) {
        const items = lines.map(l => `<li>${lightMarkdown(l.replace(/^[•\-]\s+/, ''))}</li>`).join('\n');
        return `<ul>\n${items}\n</ul>`;
      }
      // Mixed: leading paragraph + bullet list
      if (bulletLines.length > 0) {
        const firstBulletIdx = lines.findIndex(l => /^[•\-]\s/.test(l));
        const lead = lines.slice(0, firstBulletIdx).join(' ');
        const bullets = lines.slice(firstBulletIdx).map(l => `<li>${lightMarkdown(l.replace(/^[•\-]\s+/, ''))}</li>`).join('\n');
        return `<p>${lightMarkdown(lead)}</p>\n<ul>\n${bullets}\n</ul>`;
      }
      // Plain paragraph
      return `<p>${lightMarkdown(block)}</p>`;
    })
    .join('\n      ');
}

/** Extract evidence-card metadata from a day's English HTML */
function extractEvidenceCard(html: string): { authors: string; title: string; journal: string; year: string; pmid: string; url: string } | null {
  const titleMatch = html.match(/<div class="evidence-title">([\s\S]*?)<\/div>/);
  const metaMatch = html.match(/<div class="evidence-meta">([\s\S]*?)<\/div>/);
  const urlMatch = html.match(/href="(https:\/\/pubmed\.ncbi\.nlm\.nih\.gov\/[0-9]+\/?)"/);
  if (!titleMatch || !metaMatch) return null;

  const title = titleMatch[1].replace(/<[^>]+>/g, '').trim();
  const meta = metaMatch[1];

  // Meta format: "Authors · <em>Journal</em> · Year [· PMID XXXXX]"
  const authorsMatch = meta.match(/^([\s\S]*?)\s*·/);
  const journalMatch = meta.match(/<em>([\s\S]*?)<\/em>/);
  const yearMatch = meta.match(/·\s*(\d{4})(?:\s*·|\s*$)/);
  const pmidMatch = meta.match(/PMID\s*(\d+)/);
  const urlFromHref = urlMatch ? urlMatch[1] : '';
  const pmidFromUrl = urlFromHref.match(/(\d+)/)?.[1] || '';

  return {
    title,
    authors: authorsMatch ? authorsMatch[1].replace(/<[^>]+>/g, '').trim() : '',
    journal: journalMatch ? journalMatch[1].replace(/<[^>]+>/g, '').trim() : '',
    year: yearMatch ? yearMatch[1].trim() : '',
    pmid: pmidMatch ? pmidMatch[1] : pmidFromUrl,
    url: urlFromHref,
  };
}

/** Extract the English h1 lesson-title from the day's English HTML — used as evidence-card title fallback */
function extractEnglishLessonTitle(html: string): string {
  const m = html.match(/<h1 class="lesson-title">([\s\S]*?)<\/h1>/);
  return m ? m[1].replace(/<[^>]+>/g, '').trim() : '';
}

function renderDay(day: number): boolean {
  const lesson = LESSONS.find(l => l.day === day);
  if (!lesson) {
    console.error(`❌ Day ${day} not found in LESSONS`);
    return false;
  }

  // Read English day-N.html for evidence-card metadata
  const englishHtmlPath = path.join(OUTPUT_DIR, `day-${day}.html`);
  let evidenceCard: ReturnType<typeof extractEvidenceCard> = null;
  let englishLessonTitle = '';
  if (fs.existsSync(englishHtmlPath)) {
    const englishHtml = fs.readFileSync(englishHtmlPath, 'utf8');
    evidenceCard = extractEvidenceCard(englishHtml);
    englishLessonTitle = extractEnglishLessonTitle(englishHtml);
  }

  // Read the template
  let template = fs.readFileSync(TEMPLATE_PATH, 'utf8');

  const te = lesson.te;
  const teTitle = te?.title || lesson.title;
  const teDisplay = getTeDisplay(day);

  // Day tag: prefer side-car themeTag, then te.themeTag, then English fallback
  const themeTagSource = teDisplay?.themeTag || te?.themeTag || lesson.themeTag;
  const dayTagText = `పాఠం ${day} · ${themeTagSource}`;

  // Stats — prefer side-car teDisplay.stats, then te.stats, then English fallback
  const statsSource: { value: string; label: string }[] =
    (teDisplay?.stats && teDisplay.stats.length === 3)
      ? teDisplay.stats
      : (te?.stats && te.stats.length === 3)
        ? te.stats
        : (lesson.stats && lesson.stats.length > 0)
          ? lesson.stats
          : [
              { value: '─', label: 'వివరాలు' },
              { value: '─', label: 'వివరాలు' },
              { value: '─', label: 'వివరాలు' },
            ];
  const statsHtml = statsSource
    .map(s => `    <div class="stat"><div class="stat-value">${escapeHtml(s.value)}</div><div class="stat-label">${escapeHtml(s.label)}</div></div>`)
    .join('\n');

  // Blockquote question — side-car teDisplay.keyQuote, then te.keyQuote, then English fallback
  const questionText = teDisplay?.keyQuote
    ? lightMarkdown(teDisplay.keyQuote)
    : te?.keyQuote
      ? lightMarkdown(te.keyQuote)
      : lesson.keyQuote
        ? lightMarkdown(lesson.keyQuote)
        : `మనం నమ్ముతున్న దానికి శాస్త్రం నిజంగా ఏం చెబుతోంది? ఈ పాఠంలో ఆ ప్రశ్నకు సమాధానం వెతుకుతాం.`;

  // Section content (existing pattern — already pulls te.* with English fallback)
  const commonBeliefPara = te?.commonBelief || lesson.commonBelief;
  const scientificRealityPara = te?.scientificReality || lesson.scientificReality;
  const rootCausePara = te?.rootCauseTruth || lesson.rootCauseTruth;
  const actionItems = te?.practicalActions || lesson.practicalActions;

  // Section h2 headings — side-car teDisplay > te.h2* > generic Telugu defaults
  const h2Study = teDisplay?.h2Study || te?.h2Study || `ఈ అధ్యయనం బృందం ఏం చేసింది`;
  const h2Mechanism = teDisplay?.h2Mechanism || te?.h2Mechanism || `ఇది ఎలా జరుగుతుంది — శాస్త్రీయ వివరణ`;
  const h2Life = teDisplay?.h2Life || te?.h2Life || `నేటి కుటుంబ వంటగది కోసం`;

  // Build section HTML
  const sectionStudyHtml = `
    <div class="section">
      <span class="section-label label-study">🔬 ఈ అధ్యయనం</span>
      <h2>${escapeHtml(h2Study)}</h2>
      ${paragraphToHtml(commonBeliefPara)}
    </div>`;

  const sectionMechanismHtml = `
    <div class="section">
      <span class="section-label label-mechanism">⚙️ యంత్రాంగం — ఇది ఎలా జరుగుతుంది</span>
      <h2>${escapeHtml(h2Mechanism)}</h2>
      ${paragraphToHtml(scientificRealityPara)}
    </div>`;

  const actionItemsHtml = actionItems
    .map((a: string) => `        <li>${lightMarkdown(a)}</li>`)
    .join('\n');

  const sectionLifeHtml = `
    <div class="section">
      <span class="section-label label-life">🌍 నిజ జీవితంలో దీని అర్థం</span>
      <h2>${escapeHtml(h2Life)}</h2>
      ${paragraphToHtml(rootCausePara)}
      <ul>
${actionItemsHtml}
      </ul>
    </div>`;

  // Evidence card — use evidenceCard from per-day English HTML so each day's
  // authors/journal/year/PMID is its own, not Day 4's leaking through.
  // Evidence-card TITLE in Telugu uses the day's own lesson title (Telugu),
  // but the original English study title is kept as the metadata caption.
  const englishStudyTitle = evidenceCard?.title || englishLessonTitle || lesson.title;
  const evidenceCardAuthors = evidenceCard?.authors || lesson.citations?.[0]?.authors || '';
  const evidenceCardJournal = evidenceCard?.journal || lesson.citations?.[0]?.journal || '';
  const evidenceCardYear = evidenceCard?.year || String(lesson.citations?.[0]?.year || '');
  const evidenceCardPmid = evidenceCard?.pmid || '';
  const evidenceCardUrl = evidenceCard?.url || lesson.citations?.[0]?.url || '';

  const evidenceMetaParts = [
    evidenceCardAuthors,
    evidenceCardJournal ? `<em>${escapeHtml(evidenceCardJournal)}</em>` : '',
    evidenceCardYear,
    evidenceCardPmid ? `PMID ${evidenceCardPmid}` : '',
  ].filter(Boolean);

  const evidenceHtml = `
    <div class="evidence-card">
      <div class="evidence-title">${escapeHtml(englishStudyTitle)}</div>
      <div class="evidence-meta">${evidenceMetaParts.join(' · ')}</div>
      ${evidenceCardUrl ? `<a class="evidence-link" href="${evidenceCardUrl}" target="_blank" rel="noopener">PubMed లో తెరవండి →</a>` : ''}
    </div>`;

  const sectionEvidenceHtml = `
    <div class="section">
      <span class="section-label label-evidence">📖 ఆధారం</span>
      <h2>ఈ పరిశోధనా పత్రాన్ని చదవండి</h2>
      ${evidenceHtml}
    </div>`;

  // Construct the body HTML
  const bodyHtml = `  <div class="body">
${sectionStudyHtml}
${sectionMechanismHtml}
${sectionLifeHtml}
${sectionEvidenceHtml}
  </div>`;

  // Lesson-meta line — each day's correct authors/journal/year
  const metaLine = evidenceMetaParts.slice(0, 3).join(' · ');

  // ── Template replacements ──────────────────────────────────────────
  // Fixed regexes: use [\s\S]*? so the match crosses <em> and other tags.

  // <title>
  template = template.replace(
    /<title>[\s\S]*?<\/title>/,
    `<title>పాఠం ${day} · ${escapeHtml(themeTagSource)} · Heal From The Root</title>`
  );

  // <html lang="te"> already set in template — no change needed.

  // day-tag
  template = template.replace(
    /<div class="day-tag">[\s\S]*?<\/div>/,
    `<div class="day-tag">${escapeHtml(dayTagText)}</div>`
  );

  // lesson-title
  template = template.replace(
    /<h1 class="lesson-title">[\s\S]*?<\/h1>/,
    `<h1 class="lesson-title">${escapeHtml(teTitle)}</h1>`
  );

  // lesson-meta (FIX: previous [^<]+ would never match because of <em>)
  template = template.replace(
    /<p class="lesson-meta">[\s\S]*?<\/p>/,
    `<p class="lesson-meta">${metaLine}</p>`
  );

  // stats grid
  template = template.replace(
    /(<div class="stats">)[\s\S]*?(<\/div>\s*<blockquote)/,
    `$1\n${statsHtml}\n  $2`
  );

  // question blockquote
  template = template.replace(
    /(<blockquote class="question">)[\s\S]*?(<\/blockquote>)/,
    `$1\n    ${questionText}\n  $2`
  );

  // body content
  template = template.replace(
    /(<blockquote class="question">[\s\S]*?<\/blockquote>)([\s\S]*?)(<div class="footer">)/,
    `$1\n\n${bodyHtml}\n\n  $3`
  );

  // Write output
  const outputPath = path.join(OUTPUT_DIR, `day-${day}.te.html`);
  fs.writeFileSync(outputPath, template, 'utf8');
  return true;
}

function main() {
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('📜 Telugu Lesson HTML Renderer (R102)');
  console.log(`📁 Template: ${TEMPLATE_PATH}`);
  console.log(`📁 Output:   ${OUTPUT_DIR}`);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  if (!fs.existsSync(TEMPLATE_PATH)) {
    console.error(`❌ Template not found at ${TEMPLATE_PATH}`);
    process.exit(1);
  }

  let ok = 0;
  let fail = 0;
  for (let day = 1; day <= 50; day++) {
    try {
      if (renderDay(day)) ok++;
      else fail++;
    } catch (err: any) {
      console.error(`❌ Day ${day} failed: ${err.message}`);
      fail++;
    }
  }

  console.log(`\n✅ Done. Rendered ${ok}/50 days${fail ? ` · ${fail} failed` : ''}.`);
}

main();
