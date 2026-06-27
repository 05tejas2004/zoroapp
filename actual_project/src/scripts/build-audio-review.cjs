/**
 * Build the Kannada Lesson Audio Review page (Sir's directive — listen to audio).
 *
 * Scans public/lessons/audio/ for which day-N.kn.mp3 files exist, pulls each
 * lesson's Kannada title from the rendered day-N.kn.html, and writes a single
 * self-contained player page at public/_audioreview/index.html with 4-language
 * players (kn / te / hi / en) per lesson for comparison.
 *
 * Re-run after every Kannada batch:  node scripts/build-audio-review.cjs
 * Open it:  npm run dev   then visit  http://localhost:3000/_audioreview/
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const AUDIO_DIR = path.join(ROOT, 'public', 'lessons', 'audio');
const LESSON_DIR = path.join(ROOT, 'public', 'lessons');
const OUT_DIR = path.join(ROOT, 'public', '_audioreview');

// Which days have a finalized Kannada audio file
const days = [];
for (let d = 1; d <= 50; d++) {
  if (fs.existsSync(path.join(AUDIO_DIR, `day-${d}.kn.mp3`))) days.push(d);
}

function knTitle(d) {
  const f = path.join(LESSON_DIR, `day-${d}.kn.html`);
  if (!fs.existsSync(f)) return `ಪಾಠ ${d}`;
  const m = fs.readFileSync(f, 'utf8').match(/<h1 class="lesson-title">([\s\S]*?)<\/h1>/);
  return m ? m[1].replace(/<[^>]+>/g, '').trim() : `ಪಾಠ ${d}`;
}

const has = (rel) => fs.existsSync(path.join(ROOT, 'public', rel));
function playerRow(label, cls, rel) {
  if (!has(rel)) return '';
  return `<div class="pl"><span class="lang ${cls}">${label}</span><audio controls preload="none" src="/${rel}"></audio></div>`;
}

const cards = days.map((d) => `
  <div class="card">
    <div class="daytag">ಪಾಠ ${d}</div>
    <div class="title">${knTitle(d)}</div>
    <div class="players">
      ${playerRow('ಕನ್ನಡ (Sapna)', 'kn', `lessons/audio/day-${d}.kn.mp3`)}
      ${playerRow('తెలుగు (Shruti)', 'te', `lessons/audio/day-${d}.te.mp3`)}
      ${playerRow('हिंदी (Swara)', 'hi', `lessons/audio/day-${d}.hi.mp3`)}
      ${playerRow('English (Neerja)', 'en', `lessons/audio/day-${d}.mp3`)}
    </div>
  </div>`).join('');

const page = `<!DOCTYPE html>
<html lang="kn"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Kannada Lesson Audio Review</title>
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{font-family:"Noto Sans Kannada","Segoe UI",sans-serif;background:#f1f5f9;color:#0f172a;padding:20px 14px;line-height:1.6}
  .wrap{max-width:760px;margin:0 auto}
  h1{font-size:22px;font-weight:800;margin-bottom:6px}
  .sub{font-size:13px;color:#64748b;margin-bottom:20px}
  .card{background:#fff;border-radius:14px;box-shadow:0 8px 24px rgba(15,23,42,.08);padding:18px 20px;margin-bottom:16px}
  .daytag{font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#b45309}
  .title{font-size:16px;font-weight:700;margin:4px 0 14px;line-height:1.4}
  .players{display:grid;gap:10px}
  .pl{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
  .lang{font-size:12px;font-weight:600;min-width:130px;padding:3px 8px;border-radius:6px}
  .lang.kn{background:#dbeafe;color:#1e40af}
  .lang.te{background:#dcfce7;color:#166534}
  .lang.hi{background:#fef3c7;color:#92400e}
  .lang.en{background:#ede9fe;color:#6d28d9}
  audio{height:34px;flex:1;min-width:220px}
</style></head><body><div class="wrap">
<h1>🎧 Kannada Lesson Audio Review</h1>
<div class="sub">${days.length} lesson(s) with finalized Kannada audio · ಕನ್ನಡ (kn-IN-Sapna) + Telugu / Hindi / English for comparison · click ▶ to play</div>
${cards}
</div></body></html>`;

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.writeFileSync(path.join(OUT_DIR, 'index.html'), page, 'utf8');
console.log(`✅ Audio review page built: ${days.length} Kannada lesson(s) — Days ${days.join(', ')}`);
console.log(`   Open via:  npm run dev  →  http://localhost:3000/_audioreview/`);
