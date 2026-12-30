'use strict';
{
const S = window.DATA, all = S.flatMap(s => s.items), byId = Object.fromEntries(all.map(x => [x.id, x])), sec = Object.fromEntries(S.map(s => [s.id, s]));
const $ = id => document.getElementById(id), home = $('home'), play = $('play');
const ar = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const ico = n => `<svg aria-hidden="true"><use href="#${n}"/></svg>`;
const count = (n, one, two, few, many) => n === 1 ? one : n === 2 ? two : `${ar(n)} ${n % 100 >= 3 && n % 100 <= 10 ? few : many}`;
const questions = n => count(n, 'سؤال واحد', 'سؤالان', 'أسئلة', 'سؤالًا');
const shuffle = list => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ---------- الحفظ على الجهاز ----------
const KEY = 'top-goal-1-review';
let store = {done: {}, exam: null};
try { store = {...store, ...JSON.parse(localStorage.getItem(KEY))}; } catch {}
if (store.exam && !store.exam.ids?.every(id => byId[id])) store.exam = null;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch {} };

// ---------- الأسئلة والتصحيح ----------
// ترتيب الخيارات يُحفظ مع السؤال كي لا يتغيّر عند العودة إليه
const mix = x => {
  if (!x.o) return null;
  if (x.fixed) return x.o;
  let o = shuffle(x.o);
  if (x.t === 'order') while (o.join('|') === x.a.join('|')) o = shuffle(x.o);
  return o;
};
const norm = t => String(t || '').trim().toLowerCase().replace(/[’`´]/g, "'").replace(/\s+/g, ' ');
const joined = (x, o, v) => v.map(i => o[i]).join('|');
const answered = (x, v) => x.t === 'order' ? v?.length === x.a.length : !!norm(v);
const right = (x, o, v) => answered(x, v) && (x.t === 'pick' ? v === x.a : x.t === 'type' ? [x.a, ...(x.ok || [])].includes(norm(v)) || norm(v) === norm(x.a) : joined(x, o, v) === x.a.join('|'));
const shown = (x, list) => x.t === 'order' ? list.join(x.sep ?? ' ') : list;
const answerText = x => shown(x, x.a);

const rich = t => esc(t).replace(/\[\[(.+?)\]\]/g, '<mark>$1</mark>').replace(/\{(.+?)\}/g, '<u>$1</u>').replace(/___/g, '<span class="gap" role="img" aria-label="فراغ"></span>');
const lineOf = x => x.q ? `<p class="line ${x.rtl ? '' : 'en'}" ${x.rtl ? '' : 'lang="en"'}>${rich(x.q)}</p>` : '';
const spoken = x => x.say || (x.t === 'pick' && x.q ? (x.q.includes('___') ? x.q.replace('___', x.a) : x.a) : answerText(x)).replace(/[[\]{}]/g, '');

const voice = 'speechSynthesis' in window;
function speak(t) { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'en-US'; u.rate = .8; speechSynthesis.speak(u); }

// جسم السؤال، مشترك بين التدريب والاختبار. reveal لا يكون إلا في التدريب بعد الإجابة
function body(x, o, v, reveal) {
  const good = reveal && right(x, o, v), cls = reveal ? (good ? ' ok' : ' no') : '';
  let h = `<h2 class="ask" id="ask" tabindex="-1">${esc(x.ask)}</h2>`;
  if (x.img) h += `<div class="pic1"><img src="img/${x.img}.webp" alt="صورة السؤال"></div>`;
  h += lineOf(x);
  if (x.t === 'pick') h += `<div class="opts ${x.orl || x.fixed ? '' : 'en'}" role="group" aria-labelledby="ask">` + o.map((t, i) => {
    const c = reveal ? (t === x.a ? 'ok' : t === v ? 'no' : '') : '';
    return `<button type="button" class="opt ${c}" data-pick="${i}" aria-pressed="${t === v}" ${reveal ? 'disabled' : ''}><i>${c ? ico(c === 'ok' ? 'check' : 'cross') : ''}</i><span dir="auto">${esc(t)}</span></button>`;
  }).join('') + '</div>';
  if (x.t === 'type') h += `<input class="write${cls}" id="write" lang="en" aria-labelledby="ask" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="30" placeholder="…" value="${esc(v || '')}" ${reveal ? 'disabled' : ''}>`;
  if (x.t === 'order') {
    const at = v || [];
    h += `<div class="slots${cls} ${x.labels ? 'labelled' : ''}" aria-label="إجابتك">` + x.a.map((_, i) => `<div class="slot">${i < at.length ? `<button type="button" class="tile" data-back="${i}" aria-label="أزيلي ${esc(o[at[i]])}" ${reveal ? 'disabled' : ''}>${esc(o[at[i]])}</button>` : '<span class="hole"></span>'}${x.labels ? `<span>${x.labels[i]}</span>` : ''}</div>`).join('') + '</div>';
    if (!reveal) h += '<div class="pool">' + o.map((t, i) => at.includes(i) ? '' : `<button type="button" class="tile" data-add="${i}">${esc(t)}</button>`).join('') + '</div>';
  }
  return h;
}
// يربط التفاعل. set تستقبل القيمة الجديدة، وredraw تطلب إعادة الرسم
function wire(box, x, o, get, set) {
  box.onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.pick) set(o[b.dataset.pick], true, `[data-pick="${b.dataset.pick}"]`);
    if (b.dataset.add) set([...(get() || []), +b.dataset.add], true, '.pool .tile,.act .btn:not(:disabled)');
    if (b.dataset.back) set(get().filter((_, i) => i !== +b.dataset.back), true, '.pool .tile');
  };
  const w = box.querySelector('#write');
  if (w) w.oninput = () => set(w.value, false);
}
const show = html => { home.hidden = true; play.hidden = false; play.innerHTML = html; };
const focusAsk = () => { scrollTo({top: 0, behavior: 'instant'}); $('ask')?.focus({preventScroll: true}); };

// ---------- التدريب ----------
let run = null;
function startPractice(title, en, items) { run = {title, en, list: items, i: 0, good: 0, wrong: []}; nextPractice(); }
function nextPractice() {
  const x = run.list[run.i];
  if (!x) return endPractice();
  run.o = mix(x); run.v = null; run.reveal = false; run.hint = false;
  drawPractice(); focusAsk();
}
function drawPractice(focus) {
  const {list, i, o, v, reveal, hint} = run, x = list[i], n = list.length, good = reveal && right(x, o, v);
  show(`<div class="in quiz">
    <div class="top"><div><h1>${esc(run.title)}</h1>${run.en ? `<span class="en">${esc(run.en)}</span>` : ''}</div><a class="btn light" href="#practice">كل الأقسام</a></div>
    <div class="prog"><div class="bar"><i style="width:${(i + (reveal ? 1 : 0)) / n * 100}%"></i></div><span>${ar(i + 1)} من ${ar(n)}</span></div>
    <div class="q ${hint || reveal ? 'hinted' : ''}" id="q">${body(x, o, v, reveal)}
      ${hint && !reveal ? `<div class="tip" role="status">${esc(x.hint)}</div>` : ''}
      ${reveal ? `<div class="fb ${good ? '' : 'no'}" role="status"><b>${ico(good ? 'check' : 'cross')}${good ? 'إجابة صحيحة' : 'إجابة غير صحيحة'}</b>${good ? '' : `<span>الصواب: <strong dir="auto">${esc(answerText(x))}</strong></span>`}<span>${esc(x.why)}</span></div>` : ''}
      <div class="act">
        ${reveal ? (voice ? `<button type="button" class="btn light" id="say">${ico('sound')}استمعي</button>` : '') : x.hint ? `<button type="button" class="btn light" id="tip" ${hint ? 'disabled' : ''}>${ico('bulb')}تلميح</button>` : ''}
        ${reveal ? `<button type="button" class="btn end" id="go">${i + 1 < n ? 'السؤال التالي' : 'عرض النتيجة'}${ico('arrow')}</button>` : x.t !== 'pick' ? `<button type="button" class="btn end" id="ok" ${answered(x, v) ? '' : 'disabled'}>تحقّقي</button>` : ''}
      </div></div></div>`);
  const check = () => {
    if (run.reveal || !answered(x, run.v)) return;
    run.reveal = true;
    const g = right(x, o, run.v);
    g ? run.good++ : run.wrong.push(x);
    store.done[x.id] = g ? 1 : 0; save();
    drawPractice('#go');
  };
  if (!reveal) wire($('q'), x, o, () => run.v, (val, draw, f) => {
    run.v = val;
    if (x.t === 'pick') return check();
    if (draw) drawPractice(f); else $('ok').disabled = !answered(x, val);
  });
  $('ok')?.addEventListener('click', check);
  $('write')?.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); check(); } });
  $('tip')?.addEventListener('click', () => { run.hint = true; drawPractice('#write,.opt,.pool .tile'); });
  $('say')?.addEventListener('click', () => speak(spoken(x)));
  $('go')?.addEventListener('click', () => { run.i++; nextPractice(); });
  if (focus) play.querySelector(focus)?.focus({preventScroll: focus !== '#go'});
}
function endPractice() {
  const n = run.list.length, wrong = run.wrong;
  show(`<div class="in quiz"><div class="res"><div class="score">${ico(wrong.length ? 'butterfly' : 'crown')}<strong>${ar(run.good)}</strong><p>إجابة صحيحة من ${ar(n)}</p></div>
    <div><h1 id="ask" tabindex="-1" class="ask">${wrong.length ? 'أحسنتِ، أنهيتِ القسم' : 'ممتازة! كل إجاباتك صحيحة'}</h1><p>${esc(run.title)}</p>
    <div class="act">${wrong.length ? '<button type="button" class="btn" id="redo">تدرّبي على أخطائك</button>' : ''}<button type="button" class="btn light" id="again">أعيدي القسم</button><a class="btn light" href="#practice">كل الأقسام</a></div></div></div></div>`);
  const {title, en, list} = run;
  $('redo')?.addEventListener('click', () => startPractice(title, en, wrong));
  $('again').onclick = () => startPractice(title, en, list);
  focusAsk();
}

// ---------- الاختبار ----------
// توزيع متوازن: سؤال من كل قسم بالتناوب حتى يكتمل العدد
function draw(ids, n) {
  const bags = shuffle(ids).map(id => shuffle(sec[id].items)), out = [];
  while (out.length < n && bags.some(b => b.length)) for (const b of bags) if (b.length && out.length < n) out.push(b.pop());
  const rank = Object.fromEntries(S.map((s, i) => [s.id, i]));
  return out.sort((a, b) => rank[a.s] - rank[b.s]);
}
function startExam(items, name) {
  store.exam = {ids: items.map(x => x.id), opts: Object.fromEntries(items.map(x => [x.id, mix(x)])), ans: {}, i: 0, name, done: false};
  save();
  location.hash === '#exam-run' ? route() : location.hash = 'exam-run';
}
function drawExam(focus) {
  const E = store.exam, n = E.ids.length, x = byId[E.ids[E.i]], o = E.opts[x.id];
  const isDone = id => answered(byId[id], E.ans[id]);
  const strip = play.querySelector('.strip')?.scrollLeft;
  show(`<div class="in quiz">
    <div class="top"><h1>الاختبار</h1><a class="btn light" href="#exam">إكمال لاحقًا</a></div>
    <div class="prog"><div class="bar"><i></i></div><span id="left"></span></div>
    <div class="strip" role="group" aria-label="أسئلة الاختبار">${E.ids.map((id, i) => `<button type="button" data-i="${i}" ${i === E.i ? 'aria-current="true"' : ''}>${ar(i + 1)}</button>`).join('')}</div>
    <div class="q" id="q">${body(x, o, E.ans[x.id], false)}
      <div class="act"><button type="button" class="btn light flip" id="prev" ${E.i ? '' : 'disabled'}>${ico('arrow')}السابق</button><button type="button" class="btn end" id="next">التالي${ico('arrow')}</button></div></div>
    <div class="act"><button type="button" class="btn big end" id="finish"></button></div></div>`);
  const stat = () => {
    const left = E.ids.filter(id => !isDone(id)).length;
    play.querySelector('.prog i').style.width = (n - left) / n * 100 + '%';
    $('left').textContent = `أجبتِ عن ${ar(n - left)} من ${ar(n)}`;
    play.querySelectorAll('.strip button').forEach((b, i) => { const d = isDone(E.ids[i]); b.className = d ? 'did' : ''; b.setAttribute('aria-label', `السؤال ${ar(i + 1)}، ${d ? 'أُجيب عنه' : 'لم يُجب عنه'}`); });
    $('finish').disabled = left > 0;
    $('finish').textContent = left ? `بقي ${questions(left)} لتظهر الدرجة` : 'سلّمي الاختبار وأظهري الدرجة';
  };
  stat();
  const go = i => { E.i = i; save(); drawExam(); focusAsk(); };
  const forward = () => { for (let k = 1; k <= n; k++) { const j = (E.i + k) % n; if (E.i + 1 < n ? k === 1 : !isDone(E.ids[j])) return go(j); } $('finish').focus(); };
  wire($('q'), x, o, () => E.ans[x.id], (val, redraw, f) => { E.ans[x.id] = val; save(); redraw ? drawExam(f) : stat(); });
  $('prev').onclick = () => go(E.i - 1);
  $('next').onclick = forward;
  $('write')?.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); forward(); } });
  $('finish').onclick = () => { E.done = true; for (const id of E.ids) store.done[id] = right(byId[id], E.opts[id], E.ans[id]) ? 1 : 0; save(); location.hash = 'result'; };
  const bar = play.querySelector('.strip'), cur = bar.querySelector('[aria-current]');
  bar.onclick = e => { const b = e.target.closest('button'); if (b) go(+b.dataset.i); };
  if (strip != null) bar.scrollLeft = strip;
  const r = cur.getBoundingClientRect(), R = bar.getBoundingClientRect();
  if (r.left < R.left + 8 || r.right > R.right - 8) bar.scrollLeft += r.left + r.width / 2 - R.left - R.width / 2;
  if (focus) play.querySelector(focus)?.focus({preventScroll: true});
}
let only = true;
function drawResult() {
  const E = store.exam, items = E.ids.map(id => byId[id]), ok = x => right(x, E.opts[x.id], E.ans[x.id]);
  const n = items.length, good = items.filter(ok).length, pct = Math.round(good / n * 100), wrong = items.filter(x => !ok(x));
  const [word, badge] = pct >= 90 ? ['ممتازة', 'crown'] : pct >= 75 ? ['جيدة جدًا', 'butterfly'] : pct >= 60 ? ['جيدة', 'rose'] : ['راجعي أخطاءك ثم أعيدي المحاولة', 'flower'];
  const parts = S.map(s => [s, items.filter(x => x.s === s.id)]).filter(p => p[1].length);
  show(`<div class="in"><div class="res"><div class="score">${ico(badge)}<strong>${ar(good)}<small> / ${ar(n)}</small></strong><p>${ar(pct)}٪</p><p>${word}</p></div>
    <div><h1 class="ask" id="ask" tabindex="-1">${E.name ? `نتيجة ${esc(E.name)}` : 'نتيجة الاختبار'}</h1><br><ul class="parts">${parts.map(([s, l]) => { const g = l.filter(ok).length; return `<li><span>${s.name}</span><b>${ar(g)} من ${ar(l.length)}</b><div class="bar"><i style="width:${g / l.length * 100}%"></i></div></li>`; }).join('')}</ul></div></div>
    <div class="act">${wrong.length ? '<button type="button" class="btn" id="redo">تدرّبي على أخطائك</button>' : ''}<a class="btn ${wrong.length ? 'light' : ''}" href="#exam">اختبار جديد</a>${self === top ? '<button type="button" class="btn light" id="print">طباعة النتيجة</button>' : ''}</div>
    <div class="head"><h2>مراجعة الإجابات</h2>${wrong.length && wrong.length < n ? `<div class="seg"><button type="button" data-only="1">الأخطاء ${ar(wrong.length)}</button><button type="button" data-only="">الكل ${ar(n)}</button></div>` : ''}</div>
    <div class="rev hinted" id="rev"></div></div>`);
  const list = () => {
    play.querySelectorAll('.seg button').forEach(b => b.setAttribute('aria-pressed', !!b.dataset.only === only));
    $('rev').innerHTML = (only && wrong.length ? wrong : items).map(x => {
      const g = ok(x), v = E.ans[x.id], was = x.t === 'order' ? v.map(i => E.opts[x.id][i]).join(x.sep ?? ' ') : v;
      return `<article class="${g ? '' : 'bad'}"><span class="mk" role="img" aria-label="${g ? 'صحيحة' : 'خاطئة'}">${ico(g ? 'check' : 'cross')}</span><div class="body"><h3>${ar(E.ids.indexOf(x.id) + 1)}. ${esc(x.ask)}</h3>${lineOf(x)}${g ? '' : `<p class="was">إجابتك: <bdi>${esc(was)}</bdi></p>`}<p class="yes">الصواب: <bdi>${esc(answerText(x))}</bdi></p><p>${esc(x.why)}</p></div>${x.img ? `<img src="img/${x.img}.webp" alt="صورة السؤال" loading="lazy">` : ''}</article>`;
    }).join('');
  };
  list();
  play.querySelectorAll('.seg button').forEach(b => b.onclick = () => { only = !!b.dataset.only; list(); });
  $('redo')?.addEventListener('click', () => { pending = wrong; location.hash = 'mistakes'; });
  $('print')?.addEventListener('click', () => { only = false; list(); print(); });
  focusAsk();
}

// ---------- الصفحة الرئيسية ----------
const card = s => {
  const d = s.items.filter(x => store.done[x.id]).length, n = s.items.length;
  return `<a class="card" href="#practice-${s.id}"><span class="pic"><img src="img/${s.icon}.webp" alt=""></span><span class="txt"><b>${s.name}</b><small class="en" lang="en">${s.en}</small><small>${d ? `أتقنتِ ${ar(d)} من ${ar(n)}` : questions(n)}</small><span class="bar"><i style="width:${d / n * 100}%"></i></span></span></a>`;
};
const paper = S.filter(s => !s.words), words = S.filter(s => s.words);
function drawHome() {
  $('groups').innerHTML = `<h3 class="g">أسئلة ورقة المراجعة</h3><div class="cards">${paper.map(card).join('')}</div><h3 class="g">قاموس بأهم الكلمات</h3><div class="cards four">${words.map(card).join('')}</div>`;
  const E = store.exam;
  $('resume').innerHTML = !E ? '' : E.done ? '<b>نتيجة آخر اختبار محفوظة</b><a class="btn light" href="#result">عرض النتيجة</a>'
    : `<b>لديكِ اختبار لم يكتمل: أجبتِ عن ${ar(E.ids.filter(id => answered(byId[id], E.ans[id])).length)} من ${ar(E.ids.length)}</b><a class="btn light" href="#exam-run">تابعي الاختبار</a>`;
}
const chip = (type, name, value, text, on) => `<label><input type="${type}" name="${name}" value="${value}" ${on ? 'checked' : ''}><span>${ico('heart')}${text}</span></label>`;
$('setup').innerHTML = `
  <fieldset><legend>أقسام الاختبار</legend><div class="chips">${S.map(s => chip('checkbox', 'sec', s.id, s.name, true)).join('')}</div>
  <div class="row"><button type="button" class="text" data-set="all">تحديد الكل</button><button type="button" class="text" data-set="paper">الورقة فقط</button><button type="button" class="text" data-set="words">الكلمات فقط</button><button type="button" class="text" data-set="none">إلغاء التحديد</button></div></fieldset>
  <div class="side"><fieldset><legend>عدد الأسئلة</legend><div class="chips">${[20, 40, 60].map((n, i) => chip('radio', 'n', n, ar(n), !i)).join('')}${chip('radio', 'n', 9999, 'كل الأسئلة')}</div></fieldset>
  <label class="field" for="who">اسمك (اختياري)<input id="who" maxlength="40" autocomplete="off"></label>
  <button class="btn big" id="begin"></button></div>`;
const picked = () => [...document.querySelectorAll('[name=sec]:checked')].map(i => i.value);
const total = () => Math.min(+document.querySelector('[name=n]:checked').value, picked().reduce((t, id) => t + sec[id].items.length, 0));
const label = () => { const n = total(); $('begin').disabled = !n; $('begin').textContent = n ? `ابدئي الاختبار: ${questions(n)}` : 'اختاري قسمًا واحدًا على الأقل'; };
$('setup').onchange = label;
$('setup').onclick = e => {
  const m = e.target.dataset?.set;
  if (!m) return;
  document.querySelectorAll('[name=sec]').forEach(i => { i.checked = m === 'all' || m === 'paper' && !sec[i.value].words || m === 'words' && !!sec[i.value].words; });
  label();
};
$('setup').onsubmit = e => { e.preventDefault(); if (total()) startExam(draw(picked(), total()), $('who').value.trim()); };
label();

// ---------- التنقّل ----------
let pending = null;
function route() {
  if (voice) speechSynthesis.cancel();
  const h = location.hash.slice(1), s = h.startsWith('practice-') && sec[h.slice(9)], E = store.exam;
  if (s) return startPractice(s.name, s.en, s.items);
  if (h === 'mistakes' && pending) return startPractice('أخطاء الاختبار', '', pending);
  if (h === 'exam-run' && E && !E.done) { drawExam(); return focusAsk(); }
  if (h === 'result' && E?.done) { only = true; return drawResult(); }
  play.hidden = true; play.innerHTML = ''; home.hidden = false; drawHome();
  const at = (h === 'practice' || h === 'exam') && $(h);
  at ? at.scrollIntoView({behavior: 'instant'}) : scrollTo({top: 0, behavior: 'instant'});
}
addEventListener('hashchange', route);
route();
}
