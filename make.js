// 씨앗 하나로 퍼즐 하나를 짠다. 같은 씨앗이면 누구에게나 같은 퍼즐이 나온다.
const N = 8;
function rng(a) { return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function fits(g, w, r, c, down) {
  const dr = +down, dc = +!down, n = w.length, at = (a, b) => g.get(a * 99 + b); let x = 0, before;
  if (r < 0 || c < 0 || r + dr * (n - 1) >= N || c + dc * (n - 1) >= N || at(r - dr, c - dc) || at(r + dr * n, c + dc * n)) return 0;
  for (let i = 0; i < n; i++) {
    const a = r + dr * i, b = c + dc * i, q = at(a, b);
    if (q && before) return 0; before = q;             // 같은 줄의 낱말을 늘리지 않는다
    if (q) { if (q !== w[i]) return 0; x++; } else if (at(a + dc, b + dr) || at(a - dc, b - dr)) return 0;
  }
  return x < n ? x : 0;
}
function one(words, rnd) {
  const g = new Map(), used = [], put = (w, r, c, down) => { [...w].forEach((ch, i) => g.set((r + down * i) * 99 + c + !down * i, ch)); used.push({ w, r, c, down }); };
  const long = words.filter(w => w.length > 2), w0 = long[Math.floor(rnd() * long.length)]; put(w0, 2 + Math.floor(rnd() * 3), Math.floor(rnd() * (N - w0.length + 1)), false);
  while (used.length < 14) {
    let best, top = 0;
    for (const [k, ch] of g) { const r = Math.floor(k / 99), c = k % 99;
      for (const w of words) { if (!w.includes(ch) || used.some(u => u.w === w)) continue;
        for (let i = 0; i < w.length; i++) if (w[i] === ch) for (const down of [false, true]) { const R = down ? r - i : r, C = down ? c : c - i, x = fits(g, w, R, C, down); if (x) { const s = x * 3 + rnd() * 2.5 + w.length * .3; if (s > top) { top = s; best = [w, R, C, down]; } } } } }
    if (!best) break; put(...best);
  }
  return { used, score: used.length * 2 - g.size * .5 + used.reduce((a, u) => a + u.w.length, 0) * .5 };
}
function puzzle(seed, words) {
  const rnd = rng(seed); let b; for (let i = 0; i < 12; i++) { const t = one(words, rnd); if (!b || t.score > b.score) b = t; }
  return layout(b.used);
}
// 놓인 낱말들({ w, r, c, down })을 왼쪽 위로 붙이고 번호를 매긴다
function layout(used) {
  const r0 = Math.min(...used.map(u => u.r)), c0 = Math.min(...used.map(u => u.c)), U = used.map(u => ({ w: u.w, r: u.r - r0, c: u.c - c0, down: u.down }));
  const H = Math.max(...U.map(u => u.r + (u.down ? u.w.length : 1))), W = Math.max(...U.map(u => u.c + (u.down ? 1 : u.w.length)));
  const S = [...new Set(U.map(u => u.r * 99 + u.c))].sort((a, b) => a - b); U.forEach(u => { u.n = S.indexOf(u.r * 99 + u.c) + 1; u.cells = [...u.w].map((_, i) => (u.r + u.down * i) + ',' + (u.c + !u.down * i)); });
  return { W, H, list: U.sort((a, b) => a.down - b.down || a.n - b.n) };
}
// 미리 짜 둔 하루 치(days.txt의 한 줄). 낱말마다 네 글자: 낱말 번호 둘, 세로면 8을 더한 줄, 칸
const pack = (p, W) => p.list.map(u => W.indexOf(u.w).toString(36).padStart(2, '0') + (u.r + 8 * u.down).toString(36) + u.c).join('');
const unpack = (t, W) => layout(t.match(/..../g).map(x => { const r = parseInt(x[2], 36); return { w: W[parseInt(x.slice(0, 2), 36)], r: r % 8, c: +x[3], down: r > 7 }; }));
// 씨앗으로 낱말의 넷 가운데 셋쯤을 고른다. 미리 짜 둔 것이 없는 퍼즐에 쓴다
const some = (seed, W) => { const rnd = rng(seed ^ 0x5bd1e995); return W.filter(() => rnd() < .75); };
// s번 날의 퍼즐. 미리 짜 둔 날이 아니거나 s가 음수(다른 퍼즐)면 그 자리에서 짠다
const dayPuzzle = (s, W, DAYS) => s > 0 && DAYS[s - 1] ? unpack(DAYS[s - 1], W) : puzzle(s, some(s, W));
// 날짜로 만드는 씨앗. 2027-01-01이 1번
const dayNo = d => Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2027, 0, 1)) / 864e5) + 1;
if (typeof module !== 'undefined') module.exports = { puzzle, dayNo, N, pack, unpack, dayPuzzle };
