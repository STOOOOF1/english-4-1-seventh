/* جزر الجسور: جزيرة في الوسط حولها ست جزر منفصلة. كل إجابة تمدّ جسرًا إلى جزيرة وتُعمَّر، وعلى بوابة الجسر الكلمة التي وصلت بينهما.
   اللافتات من signs في fit.js، فتقبل المنطقة كل أنواع الأنشطة. */
Templates.bridges = {size: 6, make(name, data, station) {
  const N = 6, STEP = Math.PI * 2 / N, RING = 8.6, FAR = 27, MID = 18.5, DECK = 1.72, on = (a, r) => ({x: Math.sin(a) * r, z: Math.cos(a) * r}), TINT = [0xff6b57, 0xffb52e, 0x3fa7ff, 0x6fcf5a, 0xb07cff, 0x2ec4b6], KINDS = ['village', 'mills', 'garden', 'springs', 'books', 'lamps'];
  return {
    surface: 'grass', ambient: BIOMES.coast.ambient, theme: BIOMES.coast.theme,
    start: {x: 0, z: 2.6, yaw: 0},
    spots: data.map((_, i) => ({...on(i * STEP, RING), yaw: i * STEP})), // الوجه نحو البحر والجزيرة البعيدة
    ground: {
      seed: 29, level: 1.6, colors: BIOMES.coast.colors, base: (x, z) => { const d = Math.min(Math.hypot(x, z) - 14.2, ...data.map((_, i) => { const q = on(i * STEP, FAR); return Math.hypot(x - q.x, z - q.z) - 4.6; })), k = Math.max(0, Math.min(1, d / 3)); return 1.6 - 5 * k * k * (3 - 2 * k); },
      paths: [{points: Array.from({length: 37}, (_, i) => { const q = on(i * Math.PI / 18, RING); return [q.x, q.z]; }), width: 3.2}, ...data.map((_, i) => ({points: [0, 13.6].map(r => { const q = on(i * STEP, r); return [q.x, q.z]; }), width: 2.4}))],
      flats: [{x: 0, z: 0, r: 3.4}, ...data.map((_, i) => ({...on(i * STEP, FAR), r: 2.6, soft: 2}))],
    },
    build(z) {
      const {ground, statics: b, T} = z, y0 = 1.6;
      // ---- الوسط: نصب صغير، ولوحة الاسم، وأشجار بين الطرق
      b.cyl(1.5, 1.8, .4, 0xe6c48e, {y: y0 + .15, z: -1.4, seg: 22}).cyl(.5, .8, 1.1, 0xfff3dc, {y: y0 + .85, z: -1.4, seg: 14}); ground.solid({x: 0, z: -1.4, r: 1.7, y1: y0 + .35, surface: 'stone'}); ground.solid({x: 0, z: -1.4, r: .8, y1: y0 + 3, sight: false});
      const star = z.group(0, y0 + 2.1, -1.4); star.add(Kit.build(m => m.star(.8, 0xffcf2e, {depth: .3})));
      const sa = STEP * 2.5, sign = on(sa, 12.4); z.add(Kit.label(name, 3.6, .9, {font: 'Baloo', y: .66}), sign.x, y0 + 1.5, sign.z, sa + Math.PI); b.push({x: sign.x, y: y0, z: sign.z, ry: sa + Math.PI}); for (const q of [-1, 1]) b.cyl(.08, .1, 1.5, 0x8a5a34, {x: q * 1.3, y: .7, z: -.08, seg: 7}); b.pop();
      const avoid = [{...sign, r: 2.6}, {...on(STEP * .5, 13), r: 2.6}, {x: 0, z: 0, r: 4}];
      for (let i = 0; i < N; i++) for (const [d, r] of [[.36, 12.6], [.64, 12.2]]) { const q = on((i + d) * STEP, r); if (avoid.some(a => Math.hypot(a.x - q.x, a.z - q.z) < a.r)) continue; b.push({x: q.x, y: y0 - .05, z: q.z, ry: i, s: 1.1}); PLANTS.palm(b, z.random); b.pop(); ground.solid({...q, r: .3, y1: y0 + 3, sight: false}); }
      z.scatter(['flower-purple-a', 'flower-red-c', 'flower-yellow-c'], 40, {from: 3, to: 14, s: [2.6, 3.6], clear: .3, sway: .2, avoid}); z.scatter(['bush-1-c', 'rock-3-e'], 12, {from: 10.5, to: 14, s: [1, 1.5], clear: .5, avoid});

      // ---- الجزر والجسور
      const isles = data.map((d, i) => {
        const a = i * STEP, q = on(a, FAR), mid = on(a, MID), tint = TINT[i], word = d.short || d.words;
        b.cyl(2.7, 2.8, .1, 0xb98a5a, {x: q.x, y: y0 + .03, z: q.z, seg: 22, shadow: false}); for (let k = 0; k < 7; k++) { const p = on(a + k * .9 + .5, 3.7); b.model(k % 2 ? 'bush-1-c' : 'rock-3-e', {x: q.x + p.x, y: y0 - .05, z: q.z + p.z, s: 1.1 + k % 3 * .2, ry: k}); }
        // أوتاد الجسر على الشاطئين: وعدٌ بما سيُبنى
        b.push({x: mid.x, y: 0, z: mid.z, ry: a}); for (const s of [-1, 1]) for (const e of [-1, 1]) b.cyl(.17, .22, 2.6, 0x7a4a28, {x: s * 1.5, y: 1.5, z: e * 4.7, seg: 8}).sphere(.26, tint, {x: s * 1.5, y: 2.9, z: e * 4.7, seg: 10}); b.pop();
        const g = z.group(mid.x, 0, mid.z, a), planks = Array.from({length: 7}, (_, k) => { const p = z.group(); p.add(Kit.build(m => { for (const s of [-.33, .33]) m.box(2.7, .16, .6, s < 0 ? 0xc98a4b : 0xd99a58, {y: -.08, z: s, r: .04}); for (const s of [-1, 1]) m.cyl(.07, .07, .9, 0x7a4a28, {x: s * 1.38, y: .4, seg: 7}).box(.1, .1, 1.42, tint, {x: s * 1.38, y: .86, r: .03}); })); p.position.set(0, DECK, (k - 3) * 1.4); g.add(p); return p; });
        for (const s of [-1, 1]) { const beam = Kit.build(m => m.box(.2, .22, 9.8, 0x8a5a34, {x: s, y: DECK - .26, r: .04})); planks[3].add(beam); beam.position.y = -DECK; }
        const gate = z.group(mid.x, DECK, mid.z, a + Math.PI); gate.add(Kit.build(m => { for (const s of [-1, 1]) m.cyl(.15, .19, 3.5, 0xfff3dc, {x: s * 1.7, y: 1.6, seg: 10}).sphere(.26, 0xffd24a, {x: s * 1.7, y: 3.5, seg: 10}); m.box(3.9, .26, .4, tint, {y: 3.25, r: .06}); }));
        if (word) for (const s of [0, 1]) { const w = lengthOf(word) > 9 ? 3.8 : 2.6, l = Kit.label(word, w, .95, {font: 'Baloo', y: .68}); l.position.set(0, 3.95, s ? -.09 : .09); l.rotation.y = s * Math.PI; gate.add(l); }
        const kind = BUILDS[KINDS[i]], home = z.group(q.x, y0 + .06, q.z, a + Math.PI); home.add(Kit.build(m => kind.draw(m, i, z.random))); const tick = kind.parts?.(z, home, i);
        const deck = ground.solid({...mid, hw: 1.4, hd: 4.95, ry: a, y0: DECK - .5, y1: DECK, walk: true, on: false, surface: 'wood', sight: false}), wall = ground.solid({...q, r: 2, y1: y0 + 3.4, sight: false, on: false});
        return {a, q, mid, planks, gate, home, tick, deck, wall};
      });
      let done = false, spin = 0; z.update((dt, t) => { spin += dt * (done ? 1.6 : .5); star.rotation.y = spin; star.position.y = y0 + 2.1 + Math.sin(t * 1.4) * .08; for (const o of isles) if (o.home.visible) o.tick?.(dt, t); });

      // ---- سرّ القفز فوق الماء، وحروف المسار
      let last; [16.6, 19.3, 22, 24.7].forEach((r, k) => { const q = on(STEP * .5, r), y = 2.5 + k * 1.15; z.platform(q.x, y, q.z, 2.3, 2.3, {ry: STEP * .5, color: TINT[k]}); b.cyl(.16, .22, y + 3, 0x9a5b30, {x: q.x, y: y / 2 - 1.8, z: q.z, seg: 8}); last = {...q, y: y + 1.1}; });
      z.quill = last; z.letters = [on(STEP * 1.5, 11), {...on(STEP * 3.5, 10.8), up: 1.4}, on(STEP * 5.5, 11)];

      const restore = n => { done = n >= N; isles.forEach((o, i) => { const v = i < n; o.planks.forEach((p, k) => { p.visible = v; p.position.y = DECK; p.rotation.x = 0; }); o.gate.visible = o.home.visible = v; o.gate.scale.setScalar(1); o.home.scale.setScalar(1); o.deck.on = o.wall.on = v; }); star.scale.setScalar(.7 + n * .09); ground.refresh(); };
      const extend = async (i, live, quick = 1) => {
        const o = isles[i];
        for (let k = 0; k < o.planks.length; k++) { const p = o.planks[k]; p.visible = true; z.tween(.42 * quick, u => { p.position.y = DECK + (1 - u) * 2.6; p.rotation.x = (1 - u) * .7; }, 'bounce'); if (quick === 1) z.effect('plank', {gain: .55}); await z.wait(.15 * quick); if (!live()) return; }
        await z.wait(.3 * quick); if (!live()) return; z.pop(o.gate, .5 * quick); z.fx.puff('spark', o.mid.x, DECK + 3.4, o.mid.z, {n: 18, spread: 1.6});
        z.effect('grow', {gain: .6}); z.fx.puff('dust', o.q.x, y0 + .5, o.q.z, {n: 14, spread: 2}); await z.pop(o.home, .7 * quick);
      };
      return {
        restore,
        panel: i => ({forward: 4.5, up: 2.2, level: y0, target: {...isles[i].mid, y: DECK + 1}}),
        async outcome(i, live) {
          const eye = on(i * STEP - .5, 3.4), look = on(i * STEP, 22), tall = z.stage.rig.w < z.stage.rig.h; z.shot([eye.x, y0 + 8.6, eye.z], [look.x, y0 + (tall ? 1.6 : 3.3), look.z], {k: 2.4});
          await extend(i, live); if (live()) restore(i + 1);
        },
        async fill(from, to, live) { for (let i = from; i < to && live(); i++) await extend(i, live, .5); },
        async finish() {
          done = true; const eye = on(.5, 33); z.shot([eye.x, 24, eye.z], [0, 1, 0], {k: 1.2}); z.effect('whistle', {gain: .3});
          for (let i = 0; i < N && z.alive; i++) { await z.wait(.62); if (!z.alive) return; const q = isles[i].q; z.fx.burst(q.x, y0 + 7, q.z, 26); z.effect(i % 2 ? 'pop2' : 'pop3'); }
          await z.wait(.5); if (z.alive) { z.fx.burst(0, y0 + 8, -1.4, 50); z.effect('burst'); }
        },
        exit: {x: 0, z: 3},
      };
    },
  };
}};
