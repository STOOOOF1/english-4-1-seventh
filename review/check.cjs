// فحص محتوى الأسئلة: node review/check.cjs
const fs = require('fs'), path = require('path');
global.window = {};
require('./data.js');
const bad = [], ids = new Set();
let n = 0;
for (const s of window.DATA) for (const x of s.items) {
  n++;
  const fail = m => bad.push(`${x.id}: ${m}`);
  if (ids.has(x.id)) fail('معرّف مكرر');
  ids.add(x.id);
  if (!x.ask || !x.why) fail('ينقصه نص السؤال أو التعليل');
  if (x.t === 'pick') {
    if (x.o.filter(o => o === x.a).length !== 1) fail('الإجابة ليست خيارًا واحدًا');
    if (new Set(x.o).size !== x.o.length) fail('خيار مكرر');
    if (x.o.length < 2) fail('خيارات قليلة');
  }
  if (x.t === 'order' && [...x.o].sort().join('|') !== [...x.a].sort().join('|')) fail('القطع لا تطابق الجواب');
  if (x.t === 'type' && !x.a) fail('بلا جواب');
  if (x.img && !fs.existsSync(path.join(__dirname, 'img', x.img + '.webp'))) fail('الصورة غير موجودة ' + x.img);
}
for (const s of window.DATA) { if (!fs.existsSync(path.join(__dirname, 'img', s.icon + '.webp'))) bad.push('رمز ' + s.icon); console.log(s.id.padEnd(12), s.items.length); }
console.log(bad.length ? bad.join('\n') : `سليم: ${n} سؤالًا في ${window.DATA.length} قسمًا`);
process.exit(bad.length ? 1 : 0);
