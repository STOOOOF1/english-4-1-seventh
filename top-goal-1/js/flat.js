// الوضع الخفيف: الأنشطة نفسها بطاقات، بالمحرك والحفظ نفسيهما، وبلا WebGL. يصلح للأجهزة الضعيفة وقارئ الشاشة.
function createLight({onFinish = () => {}, onDeep = () => {}} = {}) {
  const root = $('#light'); let replay = [], trace = null, running = false; const taught = new Set();
  root.innerHTML = '<div class="flat"><div class="flat-top"><b></b><progress></progress><button type="button" class="flat-deep">' + icon('expand') + 'الوادي المجسّم</button></div><div class="panel flat-card"></div></div>';
  const card = root.querySelector('.flat-card'); root.querySelector('.flat-deep').onclick = onDeep;
  const say = (...names) => { replay = names; sound.play(...names); }, stop = () => { running = false; trace?.destroy?.(); trace = null; };
  const head = title => '<div class="head"><button type="button" class="flat-listen" aria-label="استمعي">' + icon('volume') + '</button><h2 tabindex="-1">' + title + '</h2></div>';
  const wire = () => { card.querySelector('.flat-listen').onclick = () => { if (sound.muted) sound.mute(false); window.updateSound?.(); sound.play(...replay); }; card.querySelector('h2').focus({preventScroll: true}); root.scrollTop = 0; };
  function show() {
    trace?.destroy?.(); trace = null; const task = Engine.tasks[save.data.done]; if (!task) return onFinish();
    const s = stations[task.stage], q = task.q; root.querySelector('b').textContent = s.name + ' • ' + number(task.index + 1) + ' / ' + number(s.tasks.length); const bar = root.querySelector('progress'); bar.max = Engine.total; bar.value = save.data.done;
    if (q.learn && !taught.has(task.id)) { card.innerHTML = head(q.learn.title) + (q.learn.image ? '<div class="figure">' + image(q.learn.image) + '</div>' : '') + '<p>' + q.learn.text + '</p><button type="button" class="green" id="flat-ready">فهمت، أجرّب</button>'; $('#flat-ready').onclick = () => { taught.add(task.id); show(); }; wire(); return say(q.learn.title, q.learn.text); }
    const attempt = Engine.attempt(task); card.innerHTML = head(q.prompt) + (q.image ? '<div class="figure">' + image(q.image) + '</div>' : '') + (q.text && !q.trace ? '<p class="flat-text"' + (latin(q.text) ? ' dir="ltr"' : '') + '>' + q.text.replace('…', '<i class="blank">' + (latin(q.text) ? '?' : '؟') + '</i>') + '</p>' : '') + (q.sequence ? '<ol class="flat-order"' + (latin(q.sequence.join('')) ? ' dir="ltr"' : '') + '></ol>' : '') + '<div class="flat-options' + (q.pictures ? ' pictures' : '') + '"></div><div class="flat-note" role="status"></div>';
    const box = card.querySelector('.flat-options'), note = card.querySelector('.flat-note'); wire(); say(...q.audio);
    const won = r => { save.complete(task); say(...r.audio); sound.effect('letter'); celebrate(16); box.querySelectorAll('button').forEach(b => b.disabled = true); note.className = 'flat-note win'; note.innerHTML = '<span>أحسنتِ! <strong>' + (q.result || q.full || '') + '</strong>' + (q.explain ? '<small>' + q.explain + '</small>' : '') + '</span>'; const next = element('button', 'green', 'التالي'); next.id = 'flat-next'; next.type = 'button'; next.onclick = show; card.append(next); next.focus(); };
    if (q.trace) { const c = element('canvas'), ok = element('button', 'green', 'تمّت الكتابة'); c.width = 960; c.height = 330; ok.disabled = true; ok.id = 'flat-done'; box.before(c); box.append(ok); trace = createTrace(c, q.text, {onProgress: f => ok.disabled = f < Engine.threshold}); ok.onclick = () => { const r = attempt.submitTrace(trace.fraction); if (r.status === 'solved') { trace.locked = true; won(r); } }; return; }
    for (const choice of attempt.choices) { const b = element('button', '', q.pictures ? image(choice) : '<span>' + choice + '</span>'); b.type = 'button'; b.dataset.choice = choice; box.append(b);
      b.onclick = () => { const r = attempt.submit(choice); if (r.status === 'locked') return; if (r.status === 'wrong') { note.className = 'flat-note'; note.textContent = r.hint; sound.effect('wrong'); say(...r.audio); return; }
        b.disabled = true; b.classList.add('selected'); note.textContent = ''; if (q.sequence) card.querySelector('.flat-order').append(element('li', '', choice)); if (r.status === 'part') return say(...r.audio); won(r); }; }
  }
  return {start() { running = true; show(); }, stop, get running() { return running; }, get replay() { return replay; }};
}
