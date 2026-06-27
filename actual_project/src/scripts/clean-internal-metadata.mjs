#!/usr/bin/env node
/**
 * Clean Internal v1→v2 Metadata from Production Lesson HTMLs
 *
 * Removes:
 *   1. HTML comments containing "Sir's...refinements applied" / "v1 / v2" / "→" patterns
 *   2. Visible "version-banner" div blocks
 *   3. <title> tags with "v2 (...)" patterns → cleaned to "Day N · <topic>"
 *   4. Stale ".version-banner" CSS rules (cosmetic — keeps file clean)
 *
 * Keeps the actual lesson content (visible to users) untouched.
 *
 * Run: node scripts/clean-internal-metadata.mjs
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LESSONS_DIR = path.join(__dirname, '..', 'public', 'lessons');

function cleanFile(filePath, dayNum) {
  let html = fs.readFileSync(filePath, 'utf8');
  const before = html.length;

  // 1. Strip <!-- ... --> comments that contain "Sir's"/"refinements"/"→"/"v1"/"v2 micro"/"MILESTONE"/"my draft"
  html = html.replace(/<!--[\s\S]*?-->/g, (match) => {
    const lower = match.toLowerCase();
    if (
      lower.includes("sir's") ||
      lower.includes('sir confirmed') ||
      lower.includes('refinements applied') ||
      lower.includes('refinement applied') ||
      lower.includes('micro-refinement') ||
      lower.includes('milestone') ||
      lower.includes('my draft') ||
      lower.includes('verification status') ||
      match.includes('→') ||
      /\bv1\b/.test(lower) ||
      /\bv 1\b/.test(lower) ||
      /option [ab] selected/i.test(match)
    ) {
      return ''; // remove
    }
    return match; // keep
  });

  // 2. Remove visible "version-banner" div blocks (rendered to users)
  html = html.replace(
    /<!--\s*VERSION BANNER\s*-->\s*<div class="version-banner">[\s\S]*?<\/div>\s*/g,
    ''
  );
  // Also without the comment label
  html = html.replace(
    /<div class="version-banner">[\s\S]*?<\/div>\s*/g,
    ''
  );

  // 3. Clean <title> tag — strip "v2 (refined...)" / "v2 (Legally-Safe)" suffixes
  html = html.replace(
    /<title>([^<]*?)<\/title>/g,
    (_, content) => {
      const cleaned = content
        .replace(/\s*v2\s*\(\s*[^)]*\)/gi, '')
        .replace(/\s*v2\s*\b/gi, '')
        .replace(/\s*v1\s*\b/gi, '')
        .replace(/\s*\(\s*Legally-Safe\s*\)/gi, '')
        .replace(/\s*·?\s*Refined per[^·<]*/gi, '')
        .replace(/\s*·?\s*\d+\s*refinements?[^·<]*/gi, '')
        .replace(/\s+/g, ' ')
        .replace(/·\s*·/g, '·')
        .trim();
      return `<title>${cleaned}</title>`;
    }
  );

  // 4. Remove stale .version-banner CSS rules (cosmetic — these are leftover from removed banner)
  html = html.replace(/\.version-banner[^{]*\{[^}]*\}\s*/g, '');

  // 5. Collapse excess blank lines (cosmetic)
  html = html.replace(/\n\s*\n\s*\n+/g, '\n\n');

  const after = html.length;
  fs.writeFileSync(filePath, html);
  return { dayNum, before, after, saved: before - after };
}

console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('🧹 Lesson HTML Metadata Cleanup');
console.log(`📁 Target: ${LESSONS_DIR}`);
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

let totalSaved = 0;
let cleaned = 0;
for (let i = 1; i <= 50; i++) {
  const file = path.join(LESSONS_DIR, `day-${i}.html`);
  if (!fs.existsSync(file)) continue;
  const r = cleanFile(file, i);
  const sign = r.saved > 0 ? '✂️ ' : '  ';
  const pct = r.before > 0 ? ((r.saved / r.before) * 100).toFixed(1) : '0';
  console.log(`${sign} Day ${String(i).padStart(2)} · ${r.before} → ${r.after} bytes (saved ${r.saved} · ${pct}%)`);
  totalSaved += r.saved;
  if (r.saved > 0) cleaned++;
}

console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log(`📊 SUMMARY`);
console.log(`   Files cleaned: ${cleaned}`);
console.log(`   Total bytes saved: ${totalSaved}`);
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
