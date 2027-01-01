const t = require('node:test'), A = require('node:assert'), fs = require('fs'), path = require('path'), { puzzle, dayNo, N } = require('../make.js');
const D = Object.fromEntries(fs.readFileSync(path.join(__dirname, '../words.txt'), 'utf8').split(/\r?\n/).filter(l => l.includes('|')).map(l => l.split('|'))), W = Object.keys(D);
t('한 해 치 퍼즐 365개가 모두 바르다', () => { let least = 99, cnt = 0; for (let s = 1; s <= 365; s++) { const p = puzzle(s, W), g = new Map();
  for (const u of p.list) { A.ok(D[u.w]); [...u.w].forEach((ch, i) => { const k = u.cells[i]; A.equal(g.get(k) ?? ch, ch); g.set(k, ch); }); }
  const seen = []; for (const down of [false, true]) for (let a = 0; a < N; a++) { let w = ''; for (let b = 0; b <= N; b++) { const ch = g.get(down ? b + ',' + a : a + ',' + b); if (ch) w += ch; else { if (w.length > 1) seen.push(w); w = ''; } } }
  A.deepEqual(seen.sort(), p.list.map(u => u.w).sort(), `씨앗 ${s}`); A.ok(p.W <= N && p.H <= N); least = Math.min(least, p.list.length); cnt += p.list.length; }
  A.ok(least >= 10, '가장 적은 낱말 ' + least); console.log('가장 적은 것', least, '평균', (cnt / 365).toFixed(1)); });
t('같은 씨앗은 같은 퍼즐', () => A.deepEqual(puzzle(7, W), puzzle(7, W)));
t('날짜 번호', () => { A.equal(dayNo(new Date(2027, 0, 1, 23, 59)), 1); A.equal(dayNo(new Date(2027, 0, 2, 0, 1)), 2); A.equal(dayNo(new Date(2028, 0, 1)), 366); });
t('풀이말에 답이 드러나지 않는다', () => { for (const w of W) for (let n = 2; n <= w.length; n++) for (let i = 0; i + n <= w.length; i++) A.ok(!D[w].includes(w.slice(i, i + n)), w); });
