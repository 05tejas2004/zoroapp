/**
 * NutriRoot CSS Rollout — English Lesson Files
 * Replaces the old embedded <style> block in all public/lessons/day-N.html
 * with the exact NutriRoot Design System v1.0 tokens.
 *
 * Idempotent — safe to re-run.
 *
 * USAGE:
 *   npx tsx scripts/update-english-lesson-css.ts
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.join(__dirname, '..');

const OUTPUT_DIR = path.join(PROJECT_ROOT, 'public', 'lessons');

const NUTRIROOT_CSS = `  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'DM Sans', 'Noto Sans Devanagari', Helvetica, Arial, sans-serif; background: #F7F3EC; color: #4A4A4A; line-height: 1.65; padding: 24px 16px; -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; }
  .container { max-width: 720px; margin: 0 auto; background: #FFFFFF; border-radius: 20px; box-shadow: 0 4px 20px rgba(45,90,61,.12); overflow: hidden; }
  .header { padding: 26px 28px 18px 28px; border-bottom: 1px solid #EDE7D9; }
  .day-tag { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #A8A8A8; margin-bottom: 8px; }
  .day-tag::before { content: '📖  '; }
  .lesson-title { font-family: 'Cormorant Garamond', Georgia, serif; font-size: 26px; font-weight: 700; letter-spacing: -0.02em; line-height: 1.22; margin-bottom: 8px; color: #1A1A1A; }
  .lesson-meta { font-size: 13px; font-style: italic; color: #7A7A7A; }
  .stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; padding: 18px 28px; }
  .stat { background: linear-gradient(135deg, #FDF3DC, #F0C96B); border: 1px solid #F0C96B; border-radius: 12px; padding: 14px 10px; text-align: center; }
  .stat-value { font-size: 22px; font-weight: 800; color: #C9963A; line-height: 1.1; margin-bottom: 4px; }
  .stat-label { font-size: 11px; color: #7A5A20; line-height: 1.4; font-weight: 500; }
  .question { font-style: italic; font-size: 15px; color: #4A4A4A; border-left: 4px solid #2D5A3D; background: #E8F2EB; margin: 4px 28px 16px 28px; padding: 14px 18px; border-radius: 0 12px 12px 0; }
  .body { padding: 8px 28px 28px 28px; }
  .section { margin-bottom: 22px; }
  .section-label { display: inline-block; padding: 4px 12px; border-radius: 999px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 12px; }
  .section h2 { font-family: 'Cormorant Garamond', Georgia, serif; font-size: 20px; font-weight: 600; color: #1A1A1A; margin-bottom: 8px; letter-spacing: -0.01em; }
  .section p { font-size: 15px; line-height: 1.7; color: #4A4A4A; margin-bottom: 10px; }
  .section p:last-child { margin-bottom: 0; }
  .section p strong { color: #1A1A1A; }
  .section ul { margin-left: 22px; margin-bottom: 10px; }
  .section li { font-size: 15px; line-height: 1.7; color: #4A4A4A; margin-bottom: 6px; }
  .label-study { background: #E8F2EB; color: #2D5A3D; }
  .label-mechanism { background: #FDF3DC; color: #C9963A; }
  .label-life { background: #E8F2EB; color: #2D5A3D; }
  .label-evidence { background: #FDF3DC; color: #C9963A; }
  .evidence-card { background: #F7F3EC; border: 1.5px solid #EDE7D9; border-radius: 12px; padding: 16px 18px; margin-top: 8px; }
  .evidence-title { font-size: 14px; font-weight: 700; color: #1A1A1A; margin-bottom: 4px; }
  .evidence-meta { font-size: 12px; color: #7A7A7A; margin-bottom: 10px; }
  .evidence-link { display: inline-block; padding: 8px 14px; background: #2D5A3D; color: white; border-radius: 999px; font-size: 13px; font-weight: 700; text-decoration: none; }
  .evidence-link:hover { background: #1A3D28; }
  .footer { padding: 18px 28px; border-top: 1px solid #EDE7D9; text-align: center; }
  .footer-attr { font-size: 11.5px; font-style: italic; color: #7A7A7A; }
  @media (max-width: 600px) { .lesson-title { font-size: 20px; } .stats { grid-template-columns: 1fr; } }`;

/** Regex to match the old CSS block between <style> and </style> */
const STYLE_REGEX = /<style>[\s\S]*?<\/style>/;

function updateFile(day: number): boolean {
  const filePath = path.join(OUTPUT_DIR, `day-${day}.html`);
  if (!fs.existsSync(filePath)) {
    console.error(`❌ File not found: day-${day}.html`);
    return false;
  }

  let content = fs.readFileSync(filePath, 'utf8');

  // Only update English files (lang="en")
  if (!content.includes('<html lang="en">')) {
    console.log(`  ⏭️  Skipping day-${day}.html (not English)`);
    return false;
  }

  if (!STYLE_REGEX.test(content)) {
    console.error(`❌ day-${day}.html: no <style> block found`);
    return false;
  }

  content = content.replace(STYLE_REGEX, `<style>\n${NUTRIROOT_CSS}\n</style>`);

  fs.writeFileSync(filePath, content, 'utf8');
  return true;
}

function main() {
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('🌿 NutriRoot Design System — English Lesson CSS Rollout');
  console.log(`📁 Output:   ${OUTPUT_DIR}`);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\\n');

  let ok = 0;
  let fail = 0;
  let skipped = 0;
  for (let day = 1; day <= 50; day++) {
    try {
      if (updateFile(day)) ok++;
      else skipped++;
    } catch (err: any) {
      console.error(`❌ Day ${day} failed: ${err.message}`);
      fail++;
    }
  }

  console.log(`\\n✅ Done. Updated ${ok}/50 days${fail ? ` · ${fail} failed` : ''}${skipped ? ` · ${skipped} skipped` : ''}.`);
}

main();
