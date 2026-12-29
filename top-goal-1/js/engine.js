/* يحوّل content.js إلى الصيغة الداخلية. أنواع الأنشطة في content.js:
   pick  {ask, text?, image?, options, answer, hint, why?, explain?, fixed?, pictures?}
   order {ask, text?, steps (بالترتيب الصحيح), hint, explain?}
   trace {ask, text}
   ولأي نشاط: learn {title, text, image?} بطاقة شرح تسبقه، وpage مرجعه في المنهج، وsay نص يُنطق بدل ask،
   وsign ما يُكتب على لافتته في العالم بعد حله. */
const CONTENT = window.CONTENT;
// المسألة بالأرقام اللاتينية أو الرموز تُقرأ من اليسار داخل النص العربي: 10 - 4 = 6
// والجملة الإنجليزية كلها تُعزل، فتبقى النقطة وعلامة السؤال في آخرها
const latin = v => /[A-Za-z]/.test(v) && !/[\u0600-\u06FF]/.test(v);
const math = v => Array.isArray(v) ? v.map(math) : typeof v !== 'string' ? v : latin(v) ? '\u2066' + v + '\u2069' : v.replace(/[0-9A-Za-z(…√−-][0-9A-Za-z.,+−×÷*\/=<>≤≥()^%°…√ -]*[0-9A-Za-z)%°…]/g, s => /[+−×÷*\/=<>≤≥^-]/.test(s) && /[0-9A-Za-z]/.test(s) ? '\u2066' + s + '\u2069' : s);
const stations = CONTENT.stations.map(s => ({...s, tasks: s.tasks.map(raw => {
  const t = {...raw, ...Object.fromEntries(['ask', 'text', 'options', 'steps', 'answer', 'hint', 'explain', 'result', 'sign'].filter(k => raw[k] && raw.type !== 'trace' && !(raw.pictures && /options|answer/.test(k))).map(k => [k, math(raw[k])])), why: raw.why && Object.fromEntries(Object.entries(raw.why).map(([k, v]) => [math(k), math(v)]))};
  const base = {prompt: t.ask, text: t.text || '', image: t.image, hint: t.hint || 'فكّري مرة أخرى', why: t.why || {}, explain: t.explain || '', learn: t.learn && {...t.learn, title: math(t.learn.title), text: math(t.learn.text)}, page: t.page,
    audio: [].concat(t.say || [t.ask, t.text]).filter(Boolean), reply: t.reply && [].concat(t.reply)};
  if (t.type === 'trace') return {...base, trace: true, choices: [], answer: null, result: t.text, sign: t.sign || t.text};
  if (t.type === 'order') return {...base, choices: t.steps, answer: t.steps, sequence: t.steps, result: '', sign: t.sign || t.steps.join(' ← ')};
  const full = (t.text || '').replace(/ـ?…/, t.answer), blank = full !== (t.text || '');
  // تُسمع الجملة أو الكلمة الإنجليزية كاملة بعد الصواب
  if (!base.reply && !t.pictures && latin(blank ? full : t.answer)) base.reply = [blank ? full : t.answer];
  return {...base, choices: t.options, answer: t.answer, ordered: !!t.fixed, pictures: !!t.pictures, full, result: t.result || (t.pictures ? t.text : blank ? '' : t.answer), sign: t.sign || t.result || (t.pictures ? t.text : blank && full.length <= 26 ? full : t.answer)};
})}));
// منطق الأنشطة بلا DOM ولا رسم: تستخدمه الواجهتان ثلاثية وثنائية الأبعاد والاختبارات.
const Engine = (() => {
  const tasks = [];
  stations.forEach((station, stage) => station.tasks.forEach((q, index) =>
    tasks.push({id: (stage + 1) + '-' + (index + 1), stage, index, n: tasks.length, q})));
  const total = tasks.length, threshold = .65, praise = ['ok', 'great', 'right', 'excellent'];
  const firstOf = stage => stage >= stations.length ? total : tasks.findIndex(t => t.stage === stage);
  // «done» عدد الأنشطة المكتملة بالترتيب، ومنه تُستنتج المحطة والفهرس.
  function locate(done) {
    const task = tasks[done];
    return task ? {stage: task.stage, index: task.index} : {stage: stations.length, index: 0};
  }
  function countFrom(stage, index) {
    if (!(stage >= 0)) return 0;
    if (stage >= stations.length) return total;
    return firstOf(stage) + Math.max(0, Math.min(index | 0, stations[stage].tasks.length - 1));
  }
  function shuffle(list, random) {
    const copy = [...list];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }
  function attempt(task, random = Math.random) {
    const q = task.q, choices = q.ordered ? [...q.choices] : shuffle(q.choices, random);
    let part = 0, solved = false;
    function win() {
      solved = true;
      const reply = [...(q.reply || []), praise[(task.index + task.stage) % 4]];
      return {status: 'solved', part, result: q.result, audio: q.sequence ? [q.sequence.at(-1), ...reply] : reply};
    }
    return {
      task, choices,
      get part() { return part; },
      get solved() { return solved; },
      submit(answer) {
        if (solved || q.trace) return {status: 'locked', audio: []};
        if (answer !== (q.sequence ? q.answer[part] : q.answer)) { const hint = q.why[answer] || q.hint; return {status: 'wrong', hint, audio: [hint]}; }
        if (q.sequence && ++part < q.answer.length) return {status: 'part', part, audio: [q.sequence[part - 1]]};
        return win();
      },
      submitTrace(fraction) {
        if (solved || !q.trace) return {status: 'locked', audio: []};
        return fraction >= threshold ? win() : {status: 'short', audio: []};
      },
    };
  }
  // نسبة ما غطّاه القلم من نقاط نموذج الكتابة، مع وصل العينات المتباعدة.
  function coverage(points, radius = 25) {
    const hit = new Uint8Array(points.length);
    let count = 0, last = null;
    return {
      get fraction() { return points.length ? count / points.length : 0; },
      lift() { last = null; },
      mark(x, y) {
        const from = last || {x, y}, n = Math.max(1, Math.ceil(Math.hypot(x - from.x, y - from.y) / 12));
        for (let i = 1; i <= n; i++) {
          const px = from.x + (x - from.x) * i / n, py = from.y + (y - from.y) * i / n;
          points.forEach((p, k) => {
            if (!hit[k] && (px - p.x) ** 2 + (py - p.y) ** 2 < radius ** 2) { hit[k] = 1; count++; }
          });
        }
        last = {x, y};
        return this.fraction;
      },
    };
  }
  return {tasks, total, threshold, firstOf, locate, countFrom, attempt, coverage};
})();
