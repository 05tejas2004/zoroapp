/**
 * Build the Telugu Lesson Review page (Sir's directive 2026-06-02 — review reference).
 *
 * Sir's directive: "अभी तेलुगू आपका पूरा reference check करेंगे. उसके according बाकी
 * के language में भी corrections करेंगे. तेलुगू version का preview दे दो."
 *
 * Scans public/lessons/ for day-N.te.html (Telugu finalised) files and writes a single
 * navigation page at public/_telugureview/index.html with day buttons + one big iframe
 * that loads the selected lesson + 4-language audio comparison per lesson.
 *
 * Re-run when Telugu lessons updated:  node scripts/build-telugu-review.cjs
 * Open it:  npm run dev   then visit  http://localhost:3000/_telugureview/
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const LESSON_DIR = path.join(ROOT, 'public', 'lessons');
const AUDIO_DIR = path.join(ROOT, 'public', 'lessons', 'audio');
const OUT_DIR = path.join(ROOT, 'public', '_telugureview');

// Which days have a Telugu HTML file
const days = [];
for (let d = 1; d <= 50; d++) {
  if (fs.existsSync(path.join(LESSON_DIR, `day-${d}.te.html`))) days.push(d);
}

function teTitle(d) {
  const f = path.join(LESSON_DIR, `day-${d}.te.html`);
  if (!fs.existsSync(f)) return `రోజు ${d}`;
  const m = fs.readFileSync(f, 'utf8').match(/<h1 class="lesson-title">([\s\S]*?)<\/h1>/);
  return m ? m[1].replace(/<[^>]+>/g, '').trim() : `రోజు ${d}`;
}

const titles = days.map((d) => ({ d, t: teTitle(d) }));

const buttons = titles
  .map(({ d, t }) => `<button class="daybtn" data-day="${d}" title="రోజు ${d} · ${t.replace(/"/g, '&quot;')}">${d}</button>`)
  .join('');

const titleList = titles.map(({ d, t }) => `[${JSON.stringify(String(d))},${JSON.stringify(t)}]`).join(',');

const audioExists = (rel) => fs.existsSync(path.join(ROOT, 'public', rel));
function audioListFor(d) {
  const items = [
    { label: 'తెలుగు (Shruti)', cls: 'te', rel: `lessons/audio/day-${d}.te.mp3` },
    { label: 'English (Neerja)', cls: 'en', rel: `lessons/audio/day-${d}.mp3` },
    { label: 'हिंदी (Swara)', cls: 'hi', rel: `lessons/audio/day-${d}.hi.mp3` },
    { label: 'ಕನ್ನಡ (Sapna)', cls: 'kn', rel: `lessons/audio/day-${d}.kn.mp3` },
  ].filter(a => audioExists(a.rel));
  return JSON.stringify(items);
}
const audioMap = '{' + days.map(d => `"${d}":${audioListFor(d)}`).join(',') + '}';

const page = `<!DOCTYPE html>
<html lang="te"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>తెలుగు పాఠాల Review — All 50</title>
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  html,body{height:100%}
  body{font-family:"Noto Sans Telugu","Segoe UI",system-ui,-apple-system,sans-serif;background:#0f172a;color:#f1f5f9;display:flex;flex-direction:column;overflow:hidden}
  header{padding:14px 20px;background:#1e293b;border-bottom:1px solid #334155;flex-shrink:0}
  .topline{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:10px;flex-wrap:wrap}
  h1{font-size:18px;font-weight:700;color:#fbbf24}
  .meta{font-size:12px;color:#94a3b8}
  .nav{display:flex;gap:8px;align-items:center}
  .nav button{background:#334155;color:#f1f5f9;border:0;padding:6px 14px;border-radius:8px;cursor:pointer;font-size:13px;font-weight:600}
  .nav button:hover{background:#475569}
  .nav .cur{padding:6px 12px;background:#0f172a;border-radius:8px;color:#fbbf24;font-weight:700;font-size:13px;min-width:90px;text-align:center}
  .nowtitle{font-size:14px;color:#e2e8f0;margin-top:4px;font-weight:500;line-height:1.4}
  .daybar{display:flex;gap:4px;flex-wrap:wrap;padding:10px 20px;background:#0f172a;border-bottom:1px solid #334155;max-height:120px;overflow-y:auto;flex-shrink:0}
  .daybtn{width:36px;height:36px;border:1px solid #334155;background:#1e293b;color:#cbd5e1;border-radius:6px;font-weight:600;font-size:13px;cursor:pointer;transition:all .15s}
  .daybtn:hover{background:#334155;border-color:#fbbf24;color:#fbbf24}
  .daybtn.active{background:#fbbf24;color:#0f172a;border-color:#fbbf24;font-weight:800}
  main{flex:1;background:#f8fafc;overflow:hidden;display:flex;flex-direction:column}
  .audio-bar{background:#1e293b;padding:10px 20px;border-bottom:1px solid #334155;display:flex;gap:14px;flex-wrap:wrap;align-items:center;flex-shrink:0}
  .audio-bar .audio-label{font-size:11px;color:#94a3b8;font-weight:700;text-transform:uppercase;letter-spacing:.05em}
  .audio-bar .pl{display:flex;align-items:center;gap:6px}
  .audio-bar .lang{font-size:11px;font-weight:600;padding:3px 7px;border-radius:5px;white-space:nowrap}
  .audio-bar .lang.te{background:#dcfce7;color:#166534}
  .audio-bar .lang.en{background:#ede9fe;color:#6d28d9}
  .audio-bar .lang.hi{background:#fef3c7;color:#92400e}
  .audio-bar .lang.kn{background:#dbeafe;color:#1e40af}
  .audio-bar audio{height:28px;max-width:200px}
  iframe{width:100%;flex:1;border:0;background:#fff}
</style></head><body>
<header>
  <div class="topline">
    <div>
      <h1>📖 తెలుగు పాఠాల Review · ${days.length}/50</h1>
      <div class="meta">Telugu finalised HTML · Sir's reference language · Click day or use ◀ Prev / Next ▶ / arrow keys</div>
    </div>
    <div class="nav">
      <button id="prev">◀ Prev</button>
      <div class="cur" id="cur">రోజు —</div>
      <button id="next">Next ▶</button>
    </div>
  </div>
  <div class="nowtitle" id="nowtitle">Pick a day…</div>
</header>
<div class="daybar">${buttons}</div>
<main>
  <div class="audio-bar" id="audiobar"><span class="audio-label">🎧 Audio:</span></div>
  <iframe id="frame" src="about:blank" title="Telugu lesson"></iframe>
</main>
<script>
  const titles = new Map([${titleList}].map(([d,t])=>[String(d),t]));
  const audioMap = ${audioMap};
  const days = [${days.join(',')}];
  let idx = 0;
  const frame = document.getElementById('frame');
  const cur = document.getElementById('cur');
  const nowtitle = document.getElementById('nowtitle');
  const audiobar = document.getElementById('audiobar');
  function load(i){
    if (i < 0 || i >= days.length) return;
    idx = i;
    const d = days[i];
    frame.src = '/lessons/day-' + d + '.te.html';
    cur.textContent = 'రోజు ' + d;
    nowtitle.textContent = titles.get(String(d)) || ('Day ' + d);
    // Rebuild audio bar for this day
    const audios = audioMap[String(d)] || [];
    audiobar.innerHTML = '<span class="audio-label">🎧 Audio:</span>' + audios.map(a =>
      '<div class="pl"><span class="lang ' + a.cls + '">' + a.label + '</span><audio controls preload="none" src="/' + a.rel + '"></audio></div>'
    ).join('');
    document.querySelectorAll('.daybtn').forEach((b)=>{
      b.classList.toggle('active', Number(b.dataset.day) === d);
    });
    const active = document.querySelector('.daybtn.active');
    if (active) active.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  document.querySelectorAll('.daybtn').forEach((b)=>{
    b.addEventListener('click', ()=> load(days.indexOf(Number(b.dataset.day))));
  });
  document.getElementById('prev').addEventListener('click', ()=> load(Math.max(0, idx - 1)));
  document.getElementById('next').addEventListener('click', ()=> load(Math.min(days.length - 1, idx + 1)));
  document.addEventListener('keydown', (e)=>{
    if (e.key === 'ArrowLeft') load(Math.max(0, idx - 1));
    if (e.key === 'ArrowRight') load(Math.min(days.length - 1, idx + 1));
  });
  if (days.length) load(0);
</script>
</body></html>`;

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.writeFileSync(path.join(OUT_DIR, 'index.html'), page, 'utf8');
console.log(`✅ Telugu review page built: ${days.length}/50 lessons — Days ${days.join(', ')}`);
console.log(`   Open via:  npm run dev  →  http://localhost:3000/_telugureview/`);
