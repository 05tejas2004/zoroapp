// READ-ONLY parity heatmap: hi vs te vs en/kn per lesson day.
// Signals: bullet (•) counts per lang block, hi/te char-length ratio, practicalActions item counts.
// Flags days where hi bullets != en bullets, or hi/te length ratio < 0.85, or hi actions != te actions.
import fs from 'fs';
const PATH = 'C:/Users/Drsri/Desktop/zoro-app/data/lessons.ts';
const f = fs.readFileSync(PATH, 'utf8');
const lines = f.split('\n');

const dayIdx = [];
lines.forEach((l, i) => {
  const m = l.match(/^\s*day:\s*(\d+)\s*,/);
  if (m) dayIdx.push({ day: +m[1], line: i });
});

function bull(s) { return (s.match(/•/g) || []).length; }
function actionsCount(block) {
  // count string items inside practicalActions: [ ... ]
  const i = block.indexOf('practicalActions');
  if (i < 0) return -1;
  const open = block.indexOf('[', i);
  if (open < 0) return -1;
  // find matching close bracket (no nested arrays expected)
  let depth = 0, end = -1;
  for (let j = open; j < block.length; j++) {
    if (block[j] === '[') depth++;
    else if (block[j] === ']') { depth--; if (depth === 0) { end = j; break; } }
  }
  if (end < 0) return -1;
  const arr = block.slice(open, end);
  // count top-level string element starts: a quote (' or ") right after [ , or newline+spaces
  const items = arr.match(/(^|\n)\s*['"]/g) || [];
  return items.length;
}
function subBlock(t, key, nextKeys) {
  const start = t.indexOf('\n    ' + key + ': {');
  if (start < 0) return null;
  let end = t.length;
  for (const nk of nextKeys) {
    const e = t.indexOf('\n    ' + nk + ': {', start + 5);
    if (e >= 0) { end = e; break; }
  }
  return t.slice(start, end);
}

const rows = [];
for (let k = 0; k < dayIdx.length; k++) {
  const s = dayIdx[k].line;
  const e = (k + 1 < dayIdx.length) ? dayIdx[k + 1].line : lines.length;
  const t = lines.slice(s, e).join('\n');
  const teI = t.indexOf('\n    te: {');
  const en = teI >= 0 ? t.slice(0, teI) : t;
  const te = subBlock(t, 'te', ['hi', 'kn']);
  const hi = subBlock(t, 'hi', ['kn']);
  const kn = subBlock(t, 'kn', []);
  rows.push({
    day: dayIdx[k].day,
    enB: bull(en), teB: te ? bull(te) : -9, hiB: hi ? bull(hi) : -9, knB: kn ? bull(kn) : -9,
    teL: te ? te.length : -9, hiL: hi ? hi.length : -9,
    ratio: (hi && te) ? (hi.length / te.length) : 0,
    enA: actionsCount(en), teA: te ? actionsCount(te) : -9, hiA: hi ? actionsCount(hi) : -9,
  });
}

let flagged = 0;
console.log('day | bullets en/te/hi/kn | actions en/te/hi | hi/te len | FLAG');
for (const r of rows) {
  const bulletDrop = (r.hiB !== r.enB) || (r.hiB !== r.teB);
  const ratioDrop = r.ratio < 0.85;
  const actionDrop = (r.hiA !== r.teA) || (r.hiA !== r.enA);
  const flags = [];
  if (bulletDrop) flags.push('BULLETS');
  if (ratioDrop) flags.push('LEN' + r.ratio.toFixed(2));
  if (actionDrop) flags.push('ACTIONS');
  const flag = flags.length ? ('  <<' + flags.join(',')) : '';
  if (flag) flagged++;
  console.log(
    `D${String(r.day).padStart(2)} | ${r.enB}/${r.teB}/${r.hiB}/${r.knB} | ${r.enA}/${r.teA}/${r.hiA} | ${r.ratio.toFixed(2)}${flag}`
  );
}
console.log(`\nFLAGGED ${flagged}/${rows.length} days need hi inspection.`);
