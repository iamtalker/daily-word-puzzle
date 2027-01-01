// 날마다 나올 퍼즐을 미리 짜서 days.txt에 이어 적는다. node days.js 730
// 지난 30일에 나온 낱말은 쓰지 않는다. 이미 적힌 날은 고치지 않는다. 그래서 words.txt는 끝에만 더하고 순서를 바꾸지 않는다.
const fs = require('fs'), p = f => require('path').join(__dirname, f), { puzzle, pack, unpack } = require('./make.js');
const W = fs.readFileSync(p('words.txt'), 'utf8').split(/\r?\n/).filter(l => l.includes('|')).map(l => l.split('|')[0]), REST = 30, FIRST = 279;
const days = fs.existsSync(p('days.txt')) ? fs.readFileSync(p('days.txt'), 'utf8').trim().split(/\r?\n/) : [];
const used = days.map(t => unpack(t, W).list.map(u => u.w));
for (let s = days.length + 1; s <= +process.argv[2]; s++) {
  const no = new Set(used.slice(-REST).flat());
  // 첫 이틀은 낱말이 279개일 때 이미 공개한 퍼즐 그대로
  // 그 뒤로는 여덟 번 짜서 낱말이 많고 겹치는 칸이 많은 것을 고른다
  const pool = W.filter(w => !no.has(w)), good = q => Math.min(q.list.length, 13) * 3 + q.list.reduce((a, u) => a + u.w.length, 0) - new Set(q.list.flatMap(u => u.cells)).size;
  const q = s <= 2 ? puzzle(s, W.slice(0, FIRST)) : [0, 1, 2, 3, 4, 5, 6, 7].map(i => puzzle(s + i * 1e5, pool)).reduce((a, b) => good(b) > good(a) ? b : a);
  days.push(pack(q, W)); used.push(q.list.map(u => u.w));
}
fs.writeFileSync(p('days.txt'), days.join('\n') + '\n'); console.log(days.length + '일');
