// يفحص المحتوى والمحرك بلا متصفح: node check.cjs
// الأخطاء توقف العمل. والتنبيهات قرارات يراجعها من كتب المحتوى.
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto'); process.chdir(__dirname);
const read = f => fs.readFileSync(f, 'utf8'), errors = [], notes = [], bad = m => errors.push(m), warn = m => notes.push(m);
const box = {window: {}}; vm.runInNewContext(read('content.js'), box); const C = box.window.CONTENT;
const len = s => [...String(s ?? '')].filter(c => !/\p{M}/u.test(c)).length, words = s => String(s ?? '').trim().split(/\s+/).filter(Boolean).length;
const LIMIT = {early: {learn: 14, ask: 30, option: 12}, upper: {learn: 28, ask: 45, option: 24}, middle: {learn: 40, ask: 60, option: 28}}[C.audience];
if (!LIMIT) bad('audience: early أو upper أو middle'); const limit = LIMIT || {learn: 40, ask: 60, option: 28};
if (!/^[a-z0-9-]{3,40}$/.test(C.id || '')) bad('id: حروف لاتينية صغيرة وأرقام وشرطات');
for (const k of ['title', 'subject', 'subtitle', 'source']) if (!C[k]) bad('ينقص ' + k);
if (len(C.title) > 22) bad('title أطول من ٢٢ حرفًا'); const S = C.stations || [];
if (S.length < 2 || S.length > 9) bad('المحطات من ٢ إلى ٩، وهي الآن ' + S.length);
const world = read('js/zones/world.js'), table = name => new Set([...new RegExp('const ' + name + ' = \\{([\\s\\S]*?)\\n\\};').exec(world)[1].matchAll(/^  (\w+): /gm)].map(m => m[1])), kinds = {biome: table('BIOMES'), build: table('BUILDS'), landmark: table('LANDMARKS')};
const pictures = new Set(fs.readdirSync('assets/img').map(f => f.replace('.svg', ''))), picture = (id, at) => { if (/^[\w-]+$/.test(id) && !pictures.has(id)) bad(at + ': لا صورة assets/img/' + id + '.svg'); };
const ready = Object.fromEntries(fs.readdirSync('js/zones').map(f => [f.replace('.js', ''), +(/Templates\.[\w-]+ = \{size: (\d+)/.exec(read('js/zones/' + f)) || [])[1]]).filter(([, size]) => size));
const seen = new Map(); let total = 0, taught = 0, explained = 0, higher = 0; const types = {}, place = {};
S.forEach((s, a) => {
  const at = `المحطة ${a + 1}`; if (!s.name || len(s.name) > 16) bad(at + ': name مطلوب وحتى ١٦ حرفًا'); if (len(s.place) > 16) bad(at + ': place حتى ١٦ حرفًا');
  if (!s.goal) bad(at + ': ينقص goal، وهو ما يستطيع المتعلم فعله بعدها'); if (len(s.trail) !== 3 || /\s/.test(s.trail || '')) bad(at + ': trail كلمة من ثلاثة أحرف من موضوع المحطة');
  const size = ready[s.zone]; if (s.zone && !size) bad(`${at}: zone «${s.zone}» غير معروفة. المتاح: ${Object.keys(ready).join('، ')}`); if (size && s.tasks?.length > size) bad(`${at}: منطقة ${s.zone} تتسع لـ${size} أنشطة، وفي المحطة ${s.tasks.length}`); if (size && S.some((o, b) => b < a && o.zone === s.zone)) warn(`${at}: منطقة ${s.zone} مستعملة من قبل`);
  if (!s.zone) for (const k in kinds) if (!kinds[k].has(s[k])) bad(`${at}: ${k} «${s[k]}» غير معروف. المتاح: ${[...kinds[k]].join('، ')}`);
  const most = size > 10 ? size : 10; if (!(s.tasks?.length >= 3 && s.tasks.length <= most)) return bad(`${at}: الأنشطة من ٣ إلى ${most}`);
  if (a && !s.zone && s.biome === S[a - 1].biome) warn(at + ': بيئة المحطة السابقة نفسها');
  s.tasks.forEach((t, b) => {
    const q = `${a + 1}-${b + 1}`; total++; types[t.type] = (types[t.type] || 0) + 1; if (t.learn) taught++; if (t.explain) explained++; if (['apply', 'analyze'].includes(t.level)) higher++;
    if (!t.ask) bad(q + ': ينقص ask'); if (len(t.ask) > limit.ask) bad(`${q}: السؤال ${len(t.ask)} حرفًا، والحد ${limit.ask}`); if (len(t.text) > 90) bad(q + ': text أطول من ٩٠ حرفًا'); if (t.page === undefined) bad(q + ': ينقص page (الصفحة أو عنوان الفقرة)');
    if (t.learn) { if (!t.learn.title || !t.learn.text) bad(q + ': learn يحتاج title وtext'); if (words(t.learn.text) > limit.learn) bad(`${q}: بطاقة الشرح ${words(t.learn.text)} كلمة، والحد ${limit.learn}`); if (t.learn.image) picture(t.learn.image, q); }
    if (t.image) picture(t.image, q); const key = [t.ask, t.text, t.image].join('|'); if (seen.has(key)) bad(`${q}: مكرر مع ${seen.get(key)}`); seen.set(key, q);
    if (t.type === 'trace') { if (!t.text || len(t.text) > 16) bad(q + ': نص التتبّع حتى ١٦ حرفًا'); return; }
    if (!t.hint) bad(q + ': ينقص hint'); const list = t.type === 'order' ? t.steps : t.options, single = !t.pictures;
    if (!Array.isArray(list)) return bad(q + ': ينقص ' + (t.type === 'order' ? 'steps' : 'options')); if (new Set(list).size !== list.length) bad(q + ': خيار مكرر');
    for (const o of list) { if (typeof o !== 'string') bad(q + ': الخيارات نصوص'); else if (single && len(o) > limit.option) bad(`${q}: «${o}» ${len(o)} حرفًا، والحد ${limit.option}`); if (t.pictures) picture(o, q); }
    if (t.type === 'order') { if (list.length < 3 || list.length > 5) bad(q + ': الترتيب من ٣ إلى ٥ خطوات'); return; }
    if (t.type !== 'pick') return bad(q + ': type هو pick أو order أو trace'); if (list.length < 2 || list.length > 4) bad(q + ': الخيارات من ٢ إلى ٤'); if (!list.includes(t.answer)) bad(q + ': الإجابة ليست بين الخيارات');
    if (t.pictures && !t.text && !t.result) bad(q + ': الصور تحتاج text أو result يُكتب على اللافتة'); for (const k of Object.keys(t.why || {})) if (!list.includes(k) || k === t.answer) bad(`${q}: why لخيار غير موجود «${k}»`);
    if (t.hint && single && len(t.answer) > 2 && t.hint.includes(t.answer)) warn(q + ': التلميح يكشف الإجابة'); const other = list.filter(o => o !== t.answer); if (single && other.every(o => len(t.answer) > len(o) * 1.6 + 2)) warn(q + ': الإجابة أطول من المشتتات بوضوح');
    if (t.fixed && list.length > 1) { const k = list.join('|'); (place[k] ??= []).push(list.indexOf(t.answer)); }
  });
});
for (const [k, v] of Object.entries(place)) if (v.length > 2 && new Set(v).size === 1) warn(`الإجابة واحدة في كل أسئلة «${k}»`);
if (total && taught / total < .2 && C.audience !== 'early') warn('بطاقات الشرح قليلة: اللعبة تختبر ولا تُعلّم'); if (total && explained / total < .5) warn('أقل من نصف الأنشطة لها explain'); if (total > 8 && Object.keys(types).length < 2) warn('كل الأنشطة من نوع واحد');
if (C.audience !== 'early' && total && higher / total < .25) warn('أنشطة التطبيق والتحليل (level: apply أو analyze) أقل من الربع');
if (C.credits?.some(c => c.href && !/^https:\/\//.test(c.href))) bad('روابط credits تبدأ بـ https://');
for (const clip of C.clips || []) if (!fs.existsSync('assets/audio/' + clip + '.mp3')) bad('لا مقطع assets/audio/' + clip + '.mp3');
// ---- المحرك: كل إجابة صحيحة وخاطئة، والحفظ بالترتيب
if (!errors.length) try {
  const {Engine, createSave} = vm.runInNewContext(['content.js', 'js/engine.js', 'js/save.js'].map(read).join('\n') + '\n;({Engine,createSave})', {window: {}}); let data = null; const save = createSave(() => ({getItem: () => data, setItem: (k, v) => data = v}));
  for (const task of Engine.tasks) { const {q} = task, a = Engine.attempt(task); if (q.trace) { if (a.submitTrace(1).status !== 'solved') bad(task.id + ': التتبّع'); } else if (q.sequence) { if (a.submit(q.answer[1]).status !== 'wrong') bad(task.id + ': ترتيب خاطئ قُبل'); if (q.answer.map(x => a.submit(x).status).at(-1) !== 'solved') bad(task.id + ': الترتيب الصحيح رُفض'); } else { for (const c of q.choices) if (c !== q.answer && Engine.attempt(task).submit(c).status !== 'wrong') bad(task.id + ': إجابة خاطئة قُبلت'); if (a.submit(q.answer).status !== 'solved') bad(task.id + ': الصحيحة رُفضت'); } if (!save.complete(task)) bad(task.id + ': الحفظ'); }
} catch (e) { bad(String(e.stack).slice(0, 300)); }
// ---- التسجيلات
if (!errors.length) { const w = {}; new Function('window', read('js/voices.js'))(w); const list = require('./texts.cjs')(), kept = new Set(list.map(t => t.text)), V = Object.entries(w.VOICES);
  for (const f of new Set([...V.map(v => v[1]), ...Object.values(w.EFFECTS)])) if (!fs.existsSync('assets/audio/' + f + '.mp3')) bad('لا تسجيل assets/audio/' + f + '.mp3');
  if (V.length) { const left = list.filter(t => !w.VOICES[t.text]).length, old = V.filter(([t]) => !kept.has(t)).length; if (left) warn(`${left} نصًا من ${list.length} بلا تسجيل، وينطقها صوت الجهاز`); if (old) warn(`${old} تسجيلًا لنصوص تغيّرت أو حُذفت: أعد scripts/sounds.py`); } }
// ---- الملفات
const offline = JSON.parse(/^const files = (.*);$/m.exec(read('sw.js'))[1]);
if (!Object.keys(offline).length) warn('لم تُجمّع اللعبة بعد: python3 bundle.py'); else for (const [f, [hash]] of Object.entries(offline)) if (!fs.existsSync(f) || crypto.createHash('sha256').update(fs.readFileSync(f)).digest('base64') !== hash) { bad(`${f} تغيّر بعد التجميع: python3 bundle.py`); break; }
for (const [, f] of read('index.html').matchAll(/<script src="([^"]+)"/g)) if (!fs.existsSync(f)) bad('لا ملف ' + f);
notes.forEach(n => console.log('تنبيه:', n)); errors.forEach(e => console.log('✗', e)); console.log(`${S.length} محطات، ${total} نشاطًا ${JSON.stringify(types)}، ${taught} بطاقة شرح. ${errors.length ? errors.length + ' أخطاء' : 'المحتوى سليم'}`); process.exit(errors.length ? 1 : 0);
