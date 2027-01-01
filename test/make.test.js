const t = require('node:test'), A = require('node:assert'), fs = require('fs'), path = require('path'), { puzzle, dayPuzzle, dayNo, pack, unpack, N } = require('../make.js');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8').trim().split(/\r?\n/), lines = read('words.txt').filter(l => l.includes('|')).map(l => l.split('|'));
const D = Object.fromEntries(lines), W = Object.keys(D), DAYS = read('days.txt');
// 판을 읽어서 나온 낱말이 목록과 같은지, 겹치는 글자가 맞는지, 한 덩어리로 이어지는지
function check(p, name) {
  const g = new Map(); for (const u of p.list) { A.ok(D[u.w], name); [...u.w].forEach((ch, i) => { const k = u.cells[i]; A.equal(g.get(k) ?? ch, ch, name); g.set(k, ch); }); }
  const seen = []; for (const down of [false, true]) for (let a = 0; a < N; a++) { let w = ''; for (let b = 0; b <= N; b++) { const ch = g.get(down ? b + ',' + a : a + ',' + b); if (ch) w += ch; else { if (w.length > 1) seen.push(w); w = ''; } } }
  A.deepEqual(seen.sort(), p.list.map(u => u.w).sort(), name); A.ok(p.W <= N && p.H <= N, name);
  const go = [[...g.keys()][0]], met = new Set(go); for (const k of go) { const [r, c] = k.split(',').map(Number); for (const [x, y] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) { const q = x + ',' + y; if (g.has(q) && !met.has(q)) { met.add(q); go.push(q); } } }
  A.equal(met.size, g.size, name);
}
const all = DAYS.map((_, i) => dayPuzzle(i + 1, W, DAYS));
t('미리 짠 날이 모두 바르다', () => { A.ok(DAYS.length >= 730); all.forEach((p, i) => check(p, `${i + 1}번 날`)); const L = all.map(p => p.list.length); A.ok(Math.min(...L) >= 10, '가장 적은 낱말 ' + Math.min(...L)); console.log('가장 적은 것', Math.min(...L), '평균', (L.reduce((a, b) => a + b) / L.length).toFixed(1)); });
t('30일 안에는 같은 낱말이 나오지 않는다', () => { const last = {}; all.forEach((p, i) => p.list.forEach(u => { if (i > 1 && u.w in last) A.ok(i - last[u.w] > 30, `${i + 1}번 날 ${u.w}`); last[u.w] = i; })); });
t('첫 이틀은 처음 공개한 퍼즐 그대로다', () => { for (const s of [1, 2]) A.deepEqual(all[s - 1], puzzle(s, W.slice(0, 279))); });
t('미리 짠 것이 없는 날과 다른 퍼즐', () => { for (let s = 1; s <= 60; s++) { check(dayPuzzle(DAYS.length + s, W, DAYS), '뒷날 ' + s); const p = dayPuzzle(-s * 7919, W, DAYS); check(p, '다른 퍼즐 ' + s); A.ok(p.list.length >= 10); A.deepEqual(p, dayPuzzle(-s * 7919, W, DAYS)); } });
t('적었다가 되살리면 같다', () => { const p = puzzle(99, W); A.deepEqual(unpack(pack(p, W), W), p); });
t('날짜 번호', () => { A.equal(dayNo(new Date(2027, 0, 1, 23, 59)), 1); A.equal(dayNo(new Date(2027, 0, 2, 0, 1)), 2); A.equal(dayNo(new Date(2028, 0, 1)), 366); });
t('낱말이 겹치지 않고 풀이말에 답이 드러나지 않는다', () => { A.equal(lines.length, W.length); A.equal(new Set(Object.values(D)).size, W.length); for (const w of W) { A.ok(w.length > 1 && w.length <= N); for (let i = 0; i + 2 <= w.length; i++) A.ok(!D[w].includes(w.slice(i, i + 2)), w); } });
t('index.html이 최신이다', () => { const h = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8'); A.ok(h.includes(JSON.stringify(D)) && h.includes(JSON.stringify(DAYS)) && h.includes(fs.readFileSync(path.join(__dirname, '../make.js'), 'utf8'))); });
