// 낱말(words.txt)과 셈(make.js)을 template.html에 넣어, 두 번 누르면 열리는 파일 하나로 만든다. node build.js
const fs = require('fs'), p = f => require('path').join(__dirname, f);
const D = Object.fromEntries(fs.readFileSync(p('words.txt'), 'utf8').split(/\r?\n/).filter(l => l.includes('|')).map(l => l.split('|')));
const days = fs.readFileSync(p('days.txt'), 'utf8').trim().split(/\r?\n/);
fs.writeFileSync(p('index.html'), fs.readFileSync(p('template.html'), 'utf8').replace('/*낱말*/', () => 'const D=' + JSON.stringify(D) + ',DAYS=' + JSON.stringify(days)).replace('/*셈*/', () => fs.readFileSync(p('make.js'), 'utf8')));
console.log(Object.keys(D).length + '낱말');
