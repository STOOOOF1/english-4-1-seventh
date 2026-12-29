// كل نص تنطقه اللعبة ومكانه، بترتيب ظهوره وبلا تكرار: node texts.cjs يطبعها JSON
const fs = require('fs'), vm = require('vm'), read = f => fs.readFileSync(require('path').join(__dirname, f), 'utf8');
module.exports = () => {
  const box = {window: {}}, {Engine, stations, CONTENT} = vm.runInNewContext(read('content.js') + '\n' + read('js/engine.js') + '\n;({Engine, stations, CONTENT})', box), C = CONTENT;
  const phrases = vm.runInNewContext('(' + /const phrases = (\{.*\});/.exec(read('js/sound.js'))[1] + ')', {CONTENT: C}), clips = new Set(C.clips || []), found = new Map();
  const add = (id, kind, text) => { text = String(phrases[text] ?? text ?? '').replace(/[\u2066\u2069]/g, ''); if (text.trim() && !clips.has(text) && !found.has(text)) found.set(text, {id, kind, text}); };
  for (const k of Object.keys(phrases)) add(k, 'ui', phrases[k]);
  for (const {id, q} of Engine.tasks) {
    if (q.learn) { add(id + '-learn-title', 'learn', q.learn.title); add(id + '-learn', 'learn', q.learn.text); }
    q.audio.forEach((t, k) => add(id + '-ask' + (k ? k + 1 : ''), 'ask', t)); (q.reply || []).forEach((t, k) => add(id + '-reply' + (k + 1), 'ask', t));
    (q.sequence || []).forEach((t, k) => add(id + '-step' + (k + 1), 'step', t));
    if (!q.trace) { Object.values(q.why).forEach((t, k) => add(id + '-why' + (k + 1), 'hint', t)); add(id + '-hint', 'hint', q.hint); }
  }
  return [...found.values()];
};
if (require.main === module) console.log(JSON.stringify(module.exports()));
