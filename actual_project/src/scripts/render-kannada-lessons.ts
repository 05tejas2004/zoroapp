/**
 * Kannada Lesson HTML Renderer (R104 — Sir's directive)
 *
 * Mirror of scripts/render-telugu-lessons.ts. Reads ALL lessons from
 * data/lessons.ts and their kn:{} blocks, uses public/lessons/day-4.kn.html as
 * the structural template, and renders public/lessons/day-N.kn.html for days 1-50.
 *
 * Per-day metadata (authors, journal, year, PMID) is pulled from the English
 * public/lessons/day-N.html evidence-card so each day's lesson-meta is correct.
 *
 * Kannada fields (kn.themeTag / kn.keyQuote / kn.stats / kn.h2* via the side-car
 * data/lessons-kannada-display.ts) are preferred; otherwise sensible Kannada
 * defaults are used. Idempotent — safe to re-run after any kn:{} edit.
 *
 * USAGE:
 *   npm run render:kn
 *   npx tsx scripts/render-kannada-lessons.ts
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { LESSONS } from '../data/lessons';
import { getKnDisplay } from '../data/lessons-kannada-display';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.join(__dirname, '..');

const TEMPLATE_PATH = path.join(PROJECT_ROOT, 'public', 'lessons', 'day-4.kn.html');
const OUTPUT_DIR = path.join(PROJECT_ROOT, 'public', 'lessons');

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function lightMarkdown(s: string): string {
  return s
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(?<!\*)\*([^*]+)\*(?!\*)/g, '<em>$1</em>');
}

function paragraphToHtml(text: string): string {
  if (!text) return '';
  const blocks = text.split(/\n\s*\n/).map(b => b.trim()).filter(Boolean);
  return blocks
    .map(block => {
      const lines = block.split('\n').map(l => l.trim()).filter(Boolean);
      const bulletLines = lines.filter(l => /^[•\-]\s/.test(l));
      if (bulletLines.length > 0 && bulletLines.length === lines.length) {
        const items = lines.map(l => `<li>${lightMarkdown(l.replace(/^[•\-]\s+/, ''))}</li>`).join('\n');
        return `<ul>\n${items}\n</ul>`;
      }
      if (bulletLines.length > 0) {
        const firstBulletIdx = lines.findIndex(l => /^[•\-]\s/.test(l));
        const lead = lines.slice(0, firstBulletIdx).join(' ');
        const bullets = lines.slice(firstBulletIdx).map(l => `<li>${lightMarkdown(l.replace(/^[•\-]\s+/, ''))}</li>`).join('\n');
        return `<p>${lightMarkdown(lead)}</p>\n<ul>\n${bullets}\n</ul>`;
      }
      return `<p>${lightMarkdown(block)}</p>`;
    })
    .join('\n      ');
}

function extractEvidenceCard(html: string): { authors: string; title: string; journal: string; year: string; pmid: string; url: string } | null {
  const titleMatch = html.match(/<div class="evidence-title">([\s\S]*?)<\/div>/);
  const metaMatch = html.match(/<div class="evidence-meta">([\s\S]*?)<\/div>/);
  const urlMatch = html.match(/href="(https:\/\/pubmed\.ncbi\.nlm\.nih\.gov\/[0-9]+\/?)"/);
  if (!titleMatch || !metaMatch) return null;
  const title = titleMatch[1].replace(/<[^>]+>/g, '').trim();
  const meta = metaMatch[1];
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

function extractEnglishLessonTitle(html: string): string {
  const m = html.match(/<h1 class="lesson-title">([\s\S]*?)<\/h1>/);
  return m ? m[1].replace(/<[^>]+>/g, '').trim() : '';
}

function renderDay(day: number): boolean {
  const lesson = LESSONS.find(l => l.day === day);
  if (!lesson) { console.error(`❌ Day ${day} not found`); return false; }

  const englishHtmlPath = path.join(OUTPUT_DIR, `day-${day}.html`);
  let evidenceCard: ReturnType<typeof extractEvidenceCard> = null;
  let englishLessonTitle = '';
  if (fs.existsSync(englishHtmlPath)) {
    const englishHtml = fs.readFileSync(englishHtmlPath, 'utf8');
    evidenceCard = extractEvidenceCard(englishHtml);
    englishLessonTitle = extractEnglishLessonTitle(englishHtml);
  }

  let template = fs.readFileSync(TEMPLATE_PATH, 'utf8');
  const kn = lesson.kn;
  const knTitle = kn?.title || lesson.title;
  const knDisplay = getKnDisplay(day);

  const themeTagSource = knDisplay?.themeTag || kn?.themeTag || lesson.themeTag;
  const dayTagText = `ಪಾಠ ${day} · ${themeTagSource}`;

  const statsSource: { value: string; label: string }[] =
    (knDisplay?.stats && knDisplay.stats.length === 3) ? knDisplay.stats
    : (kn?.stats && kn.stats.length === 3) ? kn.stats
    : (lesson.stats && lesson.stats.length > 0) ? lesson.stats
    : [
        { value: '─', label: 'ವಿವರ' },
        { value: '─', label: 'ವಿವರ' },
        { value: '─', label: 'ವಿವರ' },
      ];
  const statsHtml = statsSource
    .map(s => `    <div class="stat"><div class="stat-value">${escapeHtml(s.value)}</div><div class="stat-label">${escapeHtml(s.label)}</div></div>`)
    .join('\n');

  const questionText = knDisplay?.keyQuote ? lightMarkdown(knDisplay.keyQuote)
    : kn?.keyQuote ? lightMarkdown(kn.keyQuote)
    : lesson.keyQuote ? lightMarkdown(lesson.keyQuote)
    : `ನಾವು ನಂಬುತ್ತಿರುವುದಕ್ಕೆ ವಿಜ್ಞಾನ ನಿಜವಾಗಿ ಏನು ಹೇಳುತ್ತದೆ? ಈ ಪಾಠದಲ್ಲಿ ಆ ಪ್ರಶ್ನೆಗೆ ಉತ್ತರ ಹುಡುಕೋಣ.`;

  const commonBeliefPara = kn?.commonBelief || lesson.commonBelief;
  const scientificRealityPara = kn?.scientificReality || lesson.scientificReality;
  const rootCausePara = kn?.rootCauseTruth || lesson.rootCauseTruth;
  const actionItems = kn?.practicalActions || lesson.practicalActions;

  const h2Study = knDisplay?.h2Study || kn?.h2Study || `ಈ ಅಧ್ಯಯನ ತಂಡ ಏನು ಮಾಡಿತು`;
  const h2Mechanism = knDisplay?.h2Mechanism || kn?.h2Mechanism || `ಇದು ಹೇಗೆ ನಡೆಯುತ್ತದೆ — ವೈಜ್ಞಾನಿಕ ವಿವರಣೆ`;
  const h2Life = knDisplay?.h2Life || kn?.h2Life || `ಇಂದಿನ ಕುಟುಂಬದ ಅಡುಗೆಮನೆಗೆ`;

  const sectionStudyHtml = `
    <div class="section">
      <span class="section-label label-study">🔬 ಈ ಅಧ್ಯಯನ</span>
      <h2>${escapeHtml(h2Study)}</h2>
      ${paragraphToHtml(commonBeliefPara)}
    </div>`;

  const sectionMechanismHtml = `
    <div class="section">
      <span class="section-label label-mechanism">⚙️ ಕಾರ್ಯವಿಧಾನ — ಇದು ಹೇಗೆ ನಡೆಯುತ್ತದೆ</span>
      <h2>${escapeHtml(h2Mechanism)}</h2>
      ${paragraphToHtml(scientificRealityPara)}
    </div>`;

  const actionItemsHtml = actionItems
    .map((a: string) => `        <li>${lightMarkdown(a)}</li>`)
    .join('\n');

  const sectionLifeHtml = `
    <div class="section">
      <span class="section-label label-life">🌍 ನಿಜ ಜೀವನದಲ್ಲಿ ಇದರ ಅರ್ಥ</span>
      <h2>${escapeHtml(h2Life)}</h2>
      ${paragraphToHtml(rootCausePara)}
      <ul>
${actionItemsHtml}
      </ul>
    </div>`;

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
      ${evidenceCardUrl ? `<a class="evidence-link" href="${evidenceCardUrl}" target="_blank" rel="noopener">PubMed ನಲ್ಲಿ ತೆರೆಯಿರಿ →</a>` : ''}
    </div>`;

  const sectionEvidenceHtml = `
    <div class="section">
      <span class="section-label label-evidence">📖 ಆಧಾರ</span>
      <h2>ಈ ಸಂಶೋಧನಾ ಪ್ರಬಂಧವನ್ನು ಓದಿ</h2>
      ${evidenceHtml}
    </div>`;

  const bodyHtml = `  <div class="body">
${sectionStudyHtml}
${sectionMechanismHtml}
${sectionLifeHtml}
${sectionEvidenceHtml}
  </div>`;

  const metaLine = evidenceMetaParts.slice(0, 3).join(' · ');

  template = template.replace(
    /<title>[\s\S]*?<\/title>/,
    `<title>ಪಾಠ ${day} · ${escapeHtml(themeTagSource)} · Heal From The Root</title>`
  );
  template = template.replace(
    /<div class="day-tag">[\s\S]*?<\/div>/,
    `<div class="day-tag">${escapeHtml(dayTagText)}</div>`
  );
  template = template.replace(
    /<h1 class="lesson-title">[\s\S]*?<\/h1>/,
    `<h1 class="lesson-title">${escapeHtml(knTitle)}</h1>`
  );
  template = template.replace(
    /<p class="lesson-meta">[\s\S]*?<\/p>/,
    `<p class="lesson-meta">${metaLine}</p>`
  );
  template = template.replace(
    /(<div class="stats">)[\s\S]*?(<\/div>\s*<blockquote)/,
    `$1\n${statsHtml}\n  $2`
  );
  template = template.replace(
    /(<blockquote class="question">)[\s\S]*?(<\/blockquote>)/,
    `$1\n    ${questionText}\n  $2`
  );
  template = template.replace(
    /(<blockquote class="question">[\s\S]*?<\/blockquote>)([\s\S]*?)(<div class="footer">)/,
    `$1\n\n${bodyHtml}\n\n  $3`
  );

  const outputPath = path.join(OUTPUT_DIR, `day-${day}.kn.html`);
  fs.writeFileSync(outputPath, template, 'utf8');
  return true;
}

function main() {
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('📜 Kannada Lesson HTML Renderer (R104)');
  console.log(`📁 Template: ${TEMPLATE_PATH}`);
  console.log(`📁 Output:   ${OUTPUT_DIR}`);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  if (!fs.existsSync(TEMPLATE_PATH)) {
    console.error(`❌ Template not found at ${TEMPLATE_PATH}`);
    process.exit(1);
  }

  let ok = 0, fail = 0;
  for (let day = 1; day <= 50; day++) {
    try { if (renderDay(day)) ok++; else fail++; }
    catch (err: any) { console.error(`❌ Day ${day} failed: ${err.message}`); fail++; }
  }
  console.log(`\n✅ Done. Rendered ${ok}/50 days${fail ? ` · ${fail} failed` : ''}.`);
}

main();
