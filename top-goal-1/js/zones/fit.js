/* المناطق الجاهزة: كل ملف منها يسجّل Templates.<اسم> = {size, make(name, data, station)}.
   size عدد المواضع التي بُني لها المشهد، والمحطة تأخذ منه بعدد أنشطتها أو أقل، فتتوزع أنشطتها على المواضع كلها ويكتمل المشهد مع آخرها.
   data[موضع] وجه النشاط الذي في الموضع: look صورة السؤال، mark علامة الجواب، words نص اللافتة، short الجواب القصير، empty موضع بلا نشاط.
   وتعيد build(z): restore(n)، outcome(i, live, detail) أثر الإجابة في العالم، وpresent إن كان لها أسلوب خاص تسمح به fits(i, q, choices)،
   وpanel(i) موضع اللافتات حين لا يناسب النشاط أسلوبها، وfill(from, to, live) وtidy() وnext(i, to) عند الحاجة. */
const Templates = {};
const lengthOf = text => [...String(text ?? '')].filter(c => !/[\p{M}\p{Cf}]/u.test(c)).length, longest = list => Math.max(0, ...list.map(lengthOf));
const plain = q => !q.trace && !q.sequence;                    // اختيار من متعدد
const css = v => '#' + v.toString(16).padStart(6, '0');
// سطر فيه فراغ مكان «…». يعيد موضع الفراغ أفقيًا.
function gapLine(c, text, W, H, {size = H * .62, y = .67, max = .88} = {}) {
  const ltr = /^\u2066[^\u2069]*\u2069$/.test(text), [a, b] = text.replace(/[\u2066\u2069]/g, '').split('…'); c.font = size + 'px Naskh'; let wa = c.measureText(a).width, wb = c.measureText(b).width, wg = size * 1.05; const k = Math.min(1, W * max / (wa + wb + wg)); size *= k; wa *= k; wb *= k; wg *= k;
  const half = (wa + wb + wg) / 2, dir = ltr ? 1 : -1, from = W / 2 - dir * half, gap = from + dir * (wa + wg / 2); c.font = size + 'px Naskh'; c.direction = ltr ? 'ltr' : 'rtl'; c.textAlign = ltr ? 'left' : 'right'; c.fillStyle = '#2b1a10'; c.fillText(a, from, H * y); c.fillText(b, from + dir * (wa + wg), H * y);
  c.strokeStyle = '#e2912a'; c.fillStyle = '#ffffff'; c.lineWidth = H * .035; c.setLineDash([H * .08, H * .055]); c.beginPath(); c.roundRect(gap - wg * .43, H * .2, wg * .86, H * .62, H * .1); c.fill(); c.stroke(); return gap;
}
// أوائل حروف كلمات المحطة: تُنحت أو تُرسم زينةً في المشهد
function initials(station, count) {
  const english = latin(CONTENT.glyphs || ''), words = [station.name, station.place, ...station.tasks.flatMap(q => q.sequence || [q.answer, q.sign])].join(' ').replace(/[\u2066\u2069]/g, '').split(/\s+/).filter(w => !english || latin(w)).map(w => english ? w.toUpperCase() : w).map(w => w.replace(/\p{M}/gu, '').replace(/^ال(?=..)/, '')), found = [];
  for (const w of words) { const c = [...w][0]; if (c && /\p{L}/u.test(c) && !found.includes(c)) found.push(c); }
  while (found.length < count) found.push(found[found.length % Math.max(1, found.length - 1)] || '★'); return found.slice(0, count);
}

/* لافتات تناسب أي نشاط: صور، أو كلمات، أو جمل، أو ترتيب، أو تتبّع.
   forward وup موضعها أمام البقعة، وlevel ارتفاع الأرض إن لم تكن أرضًا، وoutcome(i, live) ما يحدث بعد الصواب، وtarget حيث تطير الشرارة، وsettle يُكمل المشهد إن غادر اللاعب قبل أن يكتمل. */
function signs(z, i, q, choices, {forward = 5.2, up = 2.35, level, also = [], target, outcome, settle, tidy} = {}) {
  const yaw = z.spots[i].yaw, size = q.pictures ? 1.7 : 1.35, most = longest(choices), style = q.pictures ? 'wood' : most > 9 ? 'card' : most > 5 ? 'wood long' : most > 2 ? 'wood wide' : 'wood';
  const wide = {card: 2.4, 'wood long': 1.9, 'wood wide': 1.35}[style] || 1, {w, h} = z.stage.rig, upright = w < h, short = !upright && h < 480,
    cols = upright && (choices.length > 3 || choices.length > 2 && wide > 1.5) ? 2 : !upright && choices.length * ({card: 170, 'wood long': 130}[style] || 0) > w - 40 ? Math.ceil(choices.length / 2) : choices.length, rows = Math.ceil(choices.length / cols), gap = size * wide * (wide > 1 && short ? 1.65 : 1) + .5, high = size * (short ? 1.55 : 1) + .45;
  const base = level ?? Math.max(1.1, ...choices.map((_, k) => z.ground.height(...(o => [o.x, o.z])(z.at(i, ((cols - 1) / 2 - k % cols) * gap, forward)))));
  const slots = q.trace ? [] : choices.map((_, k) => { const row = Math.floor(k / cols), inRow = Math.min(cols, choices.length - row * cols), side = ((inRow - 1) / 2 - k % cols) * gap, at = z.at(i, side, forward), stand = z.at(i, Math.abs(side) < .1 ? 1.9 : side * .6, Math.min(2.4, forward - 1.6)); return {x: at.x, y: base + up + (rows - 1 - row) * high, z: at.z, stand: {x: stand.x, z: stand.z}}; });
  const stands = slots.map((o, k) => { const g = z.group(o.x, o.y, o.z, yaw + Math.PI); g.add(Kit.build(m => { m.box(size * wide * .96, size * .92, .12, 0x9a5b30, {z: -.14, r: .05}); if (k >= (rows - 1) * cols) m.cyl(.1, .13, 2.6, 0x7a4a28, {y: -1.3 - size * .3, z: -.16, seg: 8}); })); z.pop(g, .35 + k * .08); return g; });
  const spot = z.at(i, 0, -.2), view = {slots, size, style, yaw, pitch: upright ? .16 : .2, stand: spot, also}; let closed = false, solved = false, done = false;
  if (q.trace) { const c = z.at(i, 0, forward - .6), w = 3.1, h = w * 330 / 960, y = (level ?? Math.max(z.ground.height(c.x, c.z), 1.1)) + up - .75; view.board = {corners: [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([a, v]) => ({x: c.x - Math.cos(yaw) * a * w, y: y + v * h, z: c.z + Math.sin(yaw) * a * w}))}; }
  const live = () => z.alive && !closed;
  return {
    ...view,
    miss(j) { const g = stands[j]; if (!g) return; const {x, y, z: zz} = slots[j]; z.tween(.45, k => { const o = Math.sin(k * 18) * .12 * (1 - k); g.position.set(x - Math.cos(yaw) * o, y, zz + Math.sin(yaw) * o); }, 'linear'); },
    part(j) { const o = slots[j]; if (stands[j]) stands[j].visible = false; z.fx.puff('spark', o.x, o.y, o.z, {n: 10}); },
    async solve(j) {
      solved = true;
      // شرارة الإجابة تطير إلى المشهد فيتغير
      const from = slots[j] || {x: spot.x, y: spot.y + 2, z: spot.z}, to = target || (q => ({x: q.x, y: base + 1, z: q.z}))(z.at(i, 0, forward + 2)), orb = z.add(Kit.build(m => m.star(.42, 0xffcf2e, {depth: .16}), {shine: true}), from.x, from.y, from.z); z.effect('flap'); stands.forEach(g => g.visible = false);
      setTimeout(() => live() && document.querySelectorAll('#options .option').forEach(o => o.classList.add('gone')), 500);
      if (q.trace) setTimeout(() => { if (!live()) return; const eye = z.at(i, 2.5, -8.5), c = z.at(i, 0, forward + 1); z.shot([eye.x, base + 5.4, eye.z], [c.x, base + 1.4, c.z], {k: 2.6}); }, 350); // بعد إطار لوح الكتابة
      
      await z.tween(.8, k => { orb.position.set(from.x + (to.x - from.x) * k, from.y + (to.y - from.y) * k + Math.sin(k * Math.PI) * 1.6, from.z + (to.z - from.z) * k); orb.rotation.y = k * 9; }, 'inOut'); Kit.dispose(orb); if (live()) { await outcome(i, live); done = live(); }
    },
    close() { closed = true; stands.forEach(g => Kit.dispose(g)); tidy?.(); if (solved && !done) settle?.(); },
  };
}

// منطقة من قالب جاهز لمحطة من المحتوى
function fitZone(index) {
  const s = stations[index], {size, make} = Templates[s.zone], n = s.tasks.length, at = k => k >= n ? size : Math.floor(k * size / n), glyphs = [...(CONTENT.glyphs || '')].filter(c => /\p{Extended_Pictographic}|\p{L}|\p{N}/u.test(c)); if (!glyphs.length) glyphs.push('⭐');
  const data = Array.from({length: size}, (_, i) => ({empty: true, text: '', words: '', short: '', look: null, mark: {text: glyphs[i % glyphs.length]}}));
  s.tasks.forEach((q, k) => { const answer = q.trace ? q.text : typeof q.answer === 'string' && !q.pictures ? q.answer : '', id = q.pictures ? q.answer : q.image; data[at(k)] = {text: q.text, blank: q.text.includes('…'), trace: q.trace, sequence: q.sequence, words: lengthOf(q.sign) <= 26 ? q.sign : lengthOf(answer) <= 26 ? answer : '', short: lengthOf(answer) <= 12 ? answer : '', look: q.image ? {id: q.image} : null, mark: id ? {id} : answer && lengthOf(answer) <= (latin(answer) ? 8 : 4) ? {text: answer} : {text: glyphs[k % glyphs.length]}}; });
  const title = s.place || s.name, spec = make(title, data, s);
  return {...spec, title, spots: s.tasks.map((_, k) => spec.spots[at(k)]), build(z) {
    // يرى القالب مواضعه كلها، ويرى المحرّك مواضع الأنشطة وحدها
    const spot = i => typeof i === 'number' ? spec.spots[i] : i, over = {spots: spec.spots, at: (i, ...a) => z.at(spot(i), ...a), row: (i, ...a) => z.row(spot(i), ...a)};
    const inner = new Proxy(z, {get: (o, k) => k in over ? over[k] : o[k]}), zone = spec.build(inner);
    return {...zone,
      restore: k => zone.restore(at(k)),
      present(k, q, choices) {
        const i = at(k), to = at(k + 1), view = zone.fits?.(i, q, choices) ? zone.present(i, q, choices) : signs(inner, i, q, choices, {...zone.panel?.(i), outcome: zone.outcome, tidy: zone.tidy}); let closed = false, solved = false, settled = false; const live = () => z.alive && !closed;
        return {...view,
          async solve(j) { solved = true; await view.solve(j); if (!live()) return; if (to > i + 1) { await (zone.fill?.(i + 1, to, live)); if (!live()) return; zone.restore(to); z.effect('grow', {gain: .5}); } settled = true; },
          next: k + 1 < n && zone.next ? zone.next(i, to) : null,
          close() { closed = true; view.close?.(); if (solved && !settled) zone.restore(to); },
        };
      },
    };
  }};
}
