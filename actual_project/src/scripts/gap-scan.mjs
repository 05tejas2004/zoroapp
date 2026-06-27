// READ-ONLY per-field hi-vs-te diagnostic for gap days 4-17.
// Per field, prints hi/te char ratio + danda(।) count + paragraph(\n\n) count.
// Field ratio < 0.80 OR danda/para mismatch = likely real hi drop (not just Telugu verbosity).
import fs from 'fs';
const f = fs.readFileSync('C:/Users/Drsri/Desktop/zoro-app/data/lessons.ts', 'utf8');
const lines = f.split('\n');
const dayIdx = [];
lines.forEach((l, i) => { const m = l.match(/^\s*day:\s*(\d+)\s*,/); if (m) dayIdx.push({ day: +m[1], line: i }); });

function sub(t, key, nextKeys) {
  const s = t.indexOf('\n    ' + key + ': {'); if (s < 0) return null;
  let e = t.length;
  for (const nk of nextKeys) { const x = t.indexOf('\n    ' + nk + ': {', s + 5); if (x >= 0) { e = x; break; } }
  return t.slice(s, e);
}
// extract a single field value text from a lang block (commonBelief/scientificReality/rootCauseTruth)
function field(block, name) {
  if (!block) return '';
  const i = block.indexOf(name + ':');
  if (i < 0) return '';
  // value starts at first quote after name:, ends at the matching delimiter — approximate by reading to next "\n      <field>:" or end
  const after = block.slice(i + name.length + 1);
  // grab until the next top-level field key (commonBelief|scientificReality|rootCauseTruth|practicalActions|title) or block end
  const stop = after.search(/\n\s{6}(commonBelief|scientificReality|rootCauseTruth|practicalActions|title)\s*:/);
  return stop >= 0 ? after.slice(0, stop) : after;
}
const danda = s => (s.match(/।/g) || []).length;
const para = s => (s.match(/\\n\\n/g) || []).length; // literal \n\n in source string
const FIELDS = ['commonBelief', 'scientificReality', 'rootCauseTruth'];

for (let k = 0; k < dayIdx.length; k++) {
  const d = dayIdx[k].day;
  if (d < 4 || d > 17) continue;
  const s = dayIdx[k].line, e = (k + 1 < dayIdx.length) ? dayIdx[k + 1].line : lines.length;
  const t = lines.slice(s, e).join('\n');
  const te = sub(t, 'te', ['hi', 'kn']);
  const hi = sub(t, 'hi', ['kn']);
  const parts = [];
  for (const fn of FIELDS) {
    const tv = field(te, fn), hv = field(hi, fn);
    const r = tv.length ? (hv.length / tv.length) : 0;
    const flag = (r < 0.80 || danda(hv) < danda(tv) - 1 || para(hv) !== para(tv)) ? '!' : ' ';
    parts.push(`${fn.slice(0, 4)}=${r.toFixed(2)}${flag}d${danda(hv)}/${danda(tv)}p${para(hv)}/${para(tv)}`);
  }
  console.log(`D${String(d).padStart(2)} | ${parts.join('  ')}`);
}
console.log('\n(field ratio + ! flag where hi/te<0.80 or danda short or paragraph-count mismatch. d=danda hi/te, p=para hi/te)');
