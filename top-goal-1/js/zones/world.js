/* منطقة عامة لكل محطة في content.js: حلقة من البقع، ووراء كل بقعة أرض خالية تُعمَّر بالإجابة الصحيحة
   وتُنصب عليها لافتة بما تعلّمه الطفل، ومَعلَم في الجزيرة يرتفع طابقًا مع كل نشاط.
   station.biome: البيئة، station.build: ما يُعمَّر، station.landmark: المَعلَم. لإضافة نوع: أضف مدخلًا في الجدول. */
const tone = (list, i) => list[i % list.length], BRIGHT = [0x3f7fd6, 0xf06a4d, 0x4bb35a, 0xf5b62f, 0x9a6be0, 0x2fb2c0, 0xe8609a, 0xb8693a];
// أشجار بسيطة بألوان كل بيئة
const PLANTS = {
  round: colors => (b, r) => { b.cyl(.12, .17, 1.3, 0x7a4a28, {y: .6, seg: 7}); const c = colors[Math.floor(r() * colors.length)]; b.sphere(.8, c, {y: 1.75, seg: 9, sway: .3, shade: .25}).sphere(.55, c, {x: .5, y: 1.45, z: .2, seg: 8, shade: .3}).sphere(.5, c, {x: -.45, y: 1.5, z: -.25, seg: 8, shade: .3}); },
  pine: (b, r) => { b.cyl(.1, .15, .7, 0x6b4630, {y: .3, seg: 7}); for (let i = 0; i < 3; i++) { b.cone(.85 - i * .2, .95, 0x3f7f6a, {y: .95 + i * .55, seg: 9}); b.cone(.66 - i * .17, .5, 0xffffff, {y: 1.24 + i * .55, seg: 9}); } },
  palm: (b, r) => { for (let i = 0; i < 5; i++) b.cyl(.12, .16, .62, i % 2 ? 0xa87242 : 0x966337, {x: i * i * .035, y: .3 + i * .56, rz: -.07 * i, seg: 7}); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; b.push({x: .56, y: 2.95, ry: a}).sphere(.3, 0x4fae45, {x: .75, y: -.05, sx: 2.9, sy: .16, sz: .8, rz: -.35, seg: 7, sway: .3}).pop(); } b.sphere(.12, 0x9a5b24, {x: .66, y: 2.75, z: .12}).sphere(.12, 0x9a5b24, {x: .5, y: 2.74, z: -.14}); },
  cactus: (b, r) => { b.cyl(.24, .28, 1.7, 0x5da24d, {y: .8, seg: 9}).sphere(.24, 0x5da24d, {y: 1.65, seg: 9}); for (const s of [-1, 1]) b.cyl(.13, .13, .5, 0x6bb458, {x: s * .42, y: .8 + s * .18, rz: Math.PI / 2, seg: 7}).cyl(.13, .13, .6, 0x6bb458, {x: s * .62, y: 1.1 + s * .18, seg: 7}).sphere(.13, 0x6bb458, {x: s * .62, y: 1.4 + s * .18}); b.sphere(.1, 0xff6f91, {y: 1.9}); },
};
const BIOMES = {
  meadow: {theme: {sky: ['#3f9fe6', '#8fd0f3', '#e9f4e4'], sea: ['#6be0d6', '#2f9fd0']}, colors: {}, trees: ['tree-1-a', 'tree-7-a', 'tree-1-b', 'tree-5-a'], ambient: [['bird', 2, .33], ['leaves', 2, .2]]},
  blossom: {theme: {sky: ['#5aa6ee', '#f3c9dc', '#fff0e6'], fog: ['#ffe9ea', 62, 245], sea: ['#86e6d6', '#3fa5d2'], glow: '#ffc9d8', mountainTint: '#ffe2ea', cloudTint: '#fff0f4'}, colors: {grass: '#9ccc5a', grass2: '#c4e27a', path: '#fbe6cf', edge: '#d99a86'}, plant: PLANTS.round([0xff9fc0, 0xffb8d0, 0xf77fa8]), ambient: [['bird', 2, .33], ['leaves', 2, .25]]},
  autumn: {theme: {sky: ['#5b95dc', '#f3cfa4', '#ffe8c4'], fog: ['#ffe4c0', 62, 245], sea: ['#7ed3c4', '#2f86ac'], sun: ['#ffdca4', 2.4], sunWay: [-.5, .7, .6], glow: '#ffbf70', mountainTint: '#ffdcc0', cloudTint: '#ffeedb'}, colors: {grass: '#c9b04a', grass2: '#e0c860', path: '#f0d6a0', edge: '#b8793f'}, plant: PLANTS.round([0xf0862c, 0xe25c33, 0xf6b22e]), ambient: [['leaves', 2, .35], ['wind', 0, .18]]},
  snow: {theme: {sky: ['#4b8fd8', '#b9dcf5', '#f4f8ff'], fog: ['#eaf3fd', 58, 230], sea: ['#a8e6f2', '#4d95cf'], hemi: ['#ffffff', '#c9dcf2', 1.7], sun: ['#fff6e6', 2.1], mountainTint: '#eef6ff'}, colors: {grass: '#eaf3fb', grass2: '#ffffff', path: '#d5c4a8', edge: '#a9bdd6', sand: '#dfeaf5', cliff: '#c9d8ea', ink: '#5a7396'}, plant: PLANTS.pine, flowers: false, ambient: [['wind', 0, .3]]},
  desert: {theme: {sky: ['#3f95de', '#bfe0ee', '#ffeac0'], fog: ['#ffeccb', 65, 250], sea: ['#6fe3d2', '#2a9bc4'], sun: ['#ffedc0', 2.5], hemi: ['#fffaf0', '#eccd94', 1.75], mountainTint: '#ffdcae'}, colors: {grass: '#ecc987', grass2: '#f6dca4', path: '#fff0cf', edge: '#cf9a55', cliff: '#eec896', ink: '#a5622f'}, plant: (b, r) => (r() < .55 ? PLANTS.palm : PLANTS.cactus)(b, r), flowers: false, ambient: [['wind', 0, .24], ['bird', 2, .14]]},
  coast: {theme: {sky: ['#2b93e6', '#86d6f6', '#fff2d2'], fog: ['#dff2ee', 70, 260], sea: ['#74ecdc', '#1d9fd2'], mountains: false}, colors: {grass: '#a6cf58', grass2: '#c9e07a', path: '#fbe7b9', edge: '#d8ab68'}, plant: PLANTS.palm, ambient: [['gull', 2, .28], ['wave', 0, .24]]},
  night: {theme: {sky: ['#1f2766', '#5a4fb0', '#f0a9c8'], fog: ['#9a86cf', 55, 225], hemi: ['#d9d6ff', '#7f74b8', 1.75], sun: ['#cfd6ff', 1.5], sunWay: [-.45, .8, .5], sea: ['#6fc8ea', '#3a3f9c'], glow: '#ffb3e0', stars: 1, mountains: false, cloudTint: '#b7a5ea'}, colors: {grass: '#5f8f7a', grass2: '#7fae8c', path: '#d9c8ea', edge: '#7e68ad', cliff: '#b7a6d8', ink: '#463a7a'}, plant: PLANTS.round([0x4f8f9a, 0x6a6fc0, 0x7f5fb4]), ambient: [['wind', 0, .16]]},
};
/* كل مُعمَّر: draw(b, i, r) يرسم مجسّمًا واقفًا على y=0 ووجهه نحو اللاعب (+z)، ضمن نصف قطر 2.4 وارتفاع 4.5.
   parts(z, group, i) اختياري لأجزاء متحركة، ويعيد دالة تحديث (dt, t). sound مؤثر الظهور. */
const BUILDS = {
  garden: {sound: 'grow', draw(b, i, r) { PLANTS.round([[0x6cc04a, 0x8fd35a], [0xff9fc0, 0xffb8d0], [0xf6b22e, 0xf0862c]][i % 3])(b.push({s: 1.55}), r); b.pop(); for (let k = 0; k < 16; k++) { const a = k * 2.4, d = .9 + (k % 4) * .4; b.model(['flower-red-c', 'flower-yellow-c', 'flower-purple-a'][k % 3], {x: Math.sin(a) * d, z: Math.cos(a) * d, s: 3.4, shadow: false}); } }},
  village: {sound: 'hammer1', draw(b, i) {
    const wall = tone([0xfff0d2, 0xffe0c4, 0xe9f3e2, 0xe6eefb], i), roof = tone(BRIGHT, i); b.box(3.3, .3, 2.8, 0xd9b27c, {y: .1, r: .05}).box(2.8, 2, 2.3, wall, {y: 1.2, r: .1});
    for (const s of [-1, 1]) b.box(1.95, .18, 2.9, roof, {x: s * .78, y: 2.72, rz: -s * .62, r: .05}).box(.62, .7, .1, 0x7ec8ea, {x: s * .86, y: 1.4, z: 1.17, r: .03}).box(.8, .1, .2, 0xb8693a, {x: s * .86, y: 1, z: 1.2, r: .02});
    b.cone(1.55, 1.05, wall, {y: 2.62, z: 0, seg: 4, ry: Math.PI / 4, sz: .72}).box(.7, 1.25, .12, 0x8a4f28, {y: .85, z: 1.17, r: .04}).sphere(.05, 0xffd24a, {x: .22, y: .85, z: 1.26}).box(.36, .9, .36, 0xb8693a, {x: .85, y: 3.15, z: -.4, r: .04}); },
    parts(z, g) { let t0 = 0; const q = new z.T.Vector3(); return dt => { if ((t0 += dt) > .9) { t0 = 0; q.set(.85, 3.8, -.4).applyMatrix4(g.matrixWorld); z.fx.puff('steam', q.x, q.y, q.z, {n: 1}); } }; }},
  lamps: {sound: 'match', draw(b, i) { b.cyl(1.5, 1.7, .3, 0xe6c48e, {y: .1, seg: 18}); for (let k = 0; k < 3; k++) { const a = k * 2.094 + Math.PI, h = k ? 2.3 : 3.4, d = k ? 1.05 : 0; b.push({x: Math.sin(a) * d, z: Math.cos(a) * d}).cyl(.08, .13, h, 0x7a4a28, {y: h / 2, seg: 8}).box(.62, .1, .62, 0x7a4a28, {y: h + .05, r: .02}).cone(.52, .38, tone(BRIGHT, i + k), {y: h + .9, seg: 6}).pop(); } },
    parts(z, g) { const glow = Kit.build(b => { for (let k = 0; k < 3; k++) { const a = k * 2.094 + Math.PI, h = k ? 2.3 : 3.4, d = k ? 1.05 : 0; b.sphere(.3, 0xffdf7a, {x: Math.sin(a) * d, y: h + .4, z: Math.cos(a) * d, seg: 10}); } }, {shine: true}); g.add(glow); return (dt, t) => glow.scale.set(1, 1 + Math.sin(t * 3 + g.position.x) * .012, 1); }},
  springs: {sound: 'fountain', draw(b) { b.cyl(1.9, 2.05, .55, 0xe9d3a8, {y: .22, seg: 22}).cyl(1.62, 1.62, .06, 0x5cc6ea, {y: .52, seg: 22}).cyl(.24, .34, 1.5, 0xf3e2c0, {y: 1, seg: 12}).cyl(.95, .4, .34, 0xe9d3a8, {y: 1.8, seg: 18}).cyl(.8, .8, .05, 0x7fdcf5, {y: 1.96, seg: 18}).sphere(.2, 0xffd24a, {y: 2.15}); for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; b.model('waterplant-c', {x: Math.sin(a) * 2.2, z: Math.cos(a) * 2.2, s: 3, shadow: false}); } },
    parts(z, g) { let t0 = 0; return dt => { if ((t0 += dt) > .16) { t0 = 0; z.fx.puff('water', g.position.x, g.position.y + 2.3, g.position.z, {n: 2, up: [1.6, 2.6]}); } }; }},
  crystals: {sound: 'crystal1', draw(b, i, r) { b.sphere(1.6, 0x8d7fb0, {y: -.1, sy: .28, seg: 12}); const c = tone(BRIGHT, i); for (let k = 0; k < 7; k++) { const a = k * .9, d = k ? .75 : 0, h = k ? .9 + (k % 3) * .5 : 2.7; b.push({x: Math.sin(a) * d, z: Math.cos(a) * d, rx: k ? Math.cos(a) * .3 : 0, rz: k ? -Math.sin(a) * .3 : 0}).cyl(.24, .3, h, c, {y: h / 2, seg: 6}).cone(.24, .5, 0xffffff, {y: h + .25, seg: 6}).pop(); } }},
  mills: {sound: 'rail', draw(b, i) { b.cyl(.72, 1.2, 3.1, 0xfff0d6, {y: 1.55, seg: 10}).cone(.95, .9, tone(BRIGHT, i), {y: 3.5, seg: 10}).box(.62, 1.1, .16, 0x8a4f28, {y: .6, z: 1.06, rx: -.14, r: .03}).box(.42, .42, .12, 0x7ec8ea, {y: 1.9, z: .9, rx: -.14, r: .03}).cyl(.08, .08, .6, 0x7a4a28, {y: 2.95, z: .95, rx: Math.PI / 2, seg: 8}); },
    parts(z, g) { const fan = Kit.build(b => { b.sphere(.16, 0xffd24a); for (let k = 0; k < 4; k++) b.push({rz: k * Math.PI / 2}).box(.09, 1.7, .06, 0x8a5a34, {y: .85, r: 0}).box(.44, 1.25, .04, 0xffffff, {x: .2, y: 1.05, r: 0}).pop(); }); fan.position.set(0, 2.95, 1.28); g.add(fan); return dt => fan.rotation.z -= dt * 1.1; }},
  gates: {sound: 'hammer2', draw(b, i) { const c = tone(BRIGHT, i); b.box(4.3, .26, 1.8, 0xe6c48e, {y: .08, r: .05}); for (const s of [-1, 1]) b.cyl(.36, .42, 2.7, 0xfff3dc, {x: s * 1.5, y: 1.5, seg: 12}).box(1, .24, 1, 0xe6c48e, {x: s * 1.5, y: .32, r: .04}).box(1, .24, 1, c, {x: s * 1.5, y: 2.92, r: .04}); b.box(4.3, .5, 1, 0xfff3dc, {y: 3.25, r: .08}).torus(.62, .16, c, {y: 3.5, arc: Math.PI, seg: 14}).star(.36, 0xffd24a, {y: 3.86, z: .1}); }},
  planets: {sound: 'pop3', draw(b, i) { b.cyl(.9, 1.25, .5, 0x4d4a86, {y: .2, seg: 14}).cyl(.09, .13, 1.6, 0xffd24a, {y: 1.1, seg: 8}).sphere(.78, tone(BRIGHT, i), {y: 2.5, seg: 18}).sphere(.79, 0xffffff, {y: 2.5, sy: .16, seg: 18}).torus(1.18, .07, 0xffe08a, {y: 2.5, rx: Math.PI / 2 - .35, seg: 26}); },
    parts(z, g) { const moon = Kit.build(b => b.sphere(.22, 0xf4ead8, {seg: 10})); g.add(moon); return (dt, t) => moon.position.set(Math.sin(t * .9) * 1.75, 2.5 + Math.sin(t * .9) * .5, Math.cos(t * .9) * 1.75); }},
  clocks: {sound: 'bell', draw(b, i) { const c = tone(BRIGHT, i); b.cyl(1.2, 1.45, .35, 0xe6c48e, {y: .12, seg: 18}).cyl(.16, .24, 2.3, 0x7a4a28, {y: 1.4, seg: 10}).cyl(1.25, 1.25, .5, c, {y: 3.2, rx: Math.PI / 2, seg: 28}).cyl(1.05, 1.05, .56, 0xfffaf0, {y: 3.2, rx: Math.PI / 2, seg: 28});
      for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; b.box(.07, k % 3 ? .12 : .22, .05, 0x7a4a21, {x: Math.sin(a) * .86, y: 3.2 + Math.cos(a) * .86, z: .3, rz: -a, r: 0}); }
      const h = (i * 5 + 2) % 12 * Math.PI / 6; b.box(.12, .58, .05, 0x3a2a1c, {x: Math.sin(h) * .27, y: 3.2 + Math.cos(h) * .27, z: .33, rz: -h, r: 0}).sphere(.1, 0xffd24a, {y: 3.2, z: .36}); for (const s of [-1, 1]) b.sphere(.3, 0xffd24a, {x: s * .62, y: 4.3, seg: 10}); },
    parts(z, g) { const hand = Kit.build(b => b.box(.08, .8, .05, 0xe5483c, {y: .36, r: 0})); hand.position.set(0, 3.2, .38); g.add(hand); return dt => hand.rotation.z -= dt * .5; }},
  books: {sound: 'page1', draw(b, i) { let y = 0; for (let k = 0; k < 5; k++) { const w = 2.7 - (k % 3) * .3, h = .52; b.push({y: y + h / 2, ry: [-.14, .1, -.05, .2, -.1][k]}).box(w, h, 1.9, tone(BRIGHT, i + k), {r: .07}).box(w - .16, h - .2, 1.86, 0xfff6de, {x: .1, z: .06, r: .03}).box(.12, h + .02, 1.92, 0xffd24a, {x: -w / 2 + .3, r: .02}).pop(); y += h; } b.push({y: y + .14, rx: -.1}); for (const s of [-1, 1]) b.box(1, .1, 1.35, 0xfffaf0, {x: s * .5, rz: s * .16, r: .03}); b.pop(); }},
};
// مَعالم تُبنى طابقًا طابقًا: piece(b, k, n, u) الطابق k من n، وارتفاعه u، وقاعدته y=0.
const LANDMARKS = {
  tower: (b, k, n, u) => { const w = 2.1 - k / n * .8; if (!k) b.cyl(2.7, 3, .4, 0xe6c48e, {y: .1, seg: 20}); b.cyl(w - .05, w, u, k % 2 ? 0xffe3b4 : 0xfff3dc, {y: u / 2, seg: 14}).cyl(w + .12, w + .12, .16, tone(BRIGHT, k), {y: u - .08, seg: 14}).box(.42, u * .5, .14, 0x6fc0e8, {y: u / 2, z: w - .06, r: .03}); if (k === n - 1) b.cone(1.75, 2, 0xf06a4d, {y: u + 1, seg: 14}).sphere(.24, 0xffd24a, {y: u + 2.1}); },
  lighthouse: (b, k, n, u) => { const w = 1.9 - k / n * .75; if (!k) b.cyl(2.8, 3.1, .5, 0xb9b2a4, {y: .1, seg: 18}); b.cyl(w - .75 / n, w, u, k % 2 ? 0xffffff : 0xe8503f, {y: u / 2, seg: 16}); if (k === n - 1) b.cyl(1.5, 1.5, .18, 0x4a4f63, {y: u + .05, seg: 16}).cyl(.75, .75, 1.1, 0xffe58a, {y: u + .7, seg: 12}).cone(1.15, .9, 0xe8503f, {y: u + 1.65, seg: 16}); },
  tree: (b, k, n, u) => { const trunk = Math.ceil(n * .55), w = 1.15 - k / n * .7; if (!k) for (let i = 0; i < 5; i++) b.sphere(.6, 0x7a4a28, {x: Math.sin(i * 1.257) * 1.1, z: Math.cos(i * 1.257) * 1.1, y: .05, sx: 1.4, sy: .6, ry: i * 1.257, seg: 8}); b.cyl(w * .9, w, u, k % 2 ? 0x8a5630 : 0x7f4d2a, {y: u / 2, seg: 10}); if (k >= trunk - 1) for (let i = 0; i < 6; i++) { const a = i * 1.047 + k, d = 1.5 + (n - k) / n * 1.7; b.sphere(1.25, i % 2 ? 0x74c24a : 0x5aad3e, {x: Math.sin(a) * d, z: Math.cos(a) * d, y: u * .6, sy: .8, seg: 9, shade: .25}); } if (k === n - 1) b.sphere(1.9, 0x86d256, {y: u + .6, seg: 12, shade: .2}); },
  observatory: (b, k, n, u) => { if (!k) b.cyl(3, 3.2, .4, 0xd9d2ee, {y: .1, seg: 22}); b.cyl(2.2, 2.2, u, k % 2 ? 0xe9e6f8 : 0xffffff, {y: u / 2, seg: 20}).torus(2.22, .08, 0x5b62c9, {y: u, rx: Math.PI / 2, seg: 24}); if (k === n - 1) b.sphere(2.25, 0x5b62c9, {y: u, seg: 20}).cyl(.4, .48, 3, 0xffd24a, {y: u + 1.7, z: 1.4, rx: .85, seg: 12}); },
  clock: (b, k, n, u) => { const w = 2.9 - k / n * .7; if (!k) b.box(4.4, .4, 4.4, 0xe6c48e, {y: .1, r: .08}); b.box(w, u, w, k % 2 ? 0xffe3b4 : 0xfff3dc, {y: u / 2, r: .08}).box(w + .2, .16, w + .2, tone(BRIGHT, k), {y: u - .08, r: .04}); if (k < n - 1) return;
    b.push({y: u + 1.7}).box(3.7, 3.4, 3.7, 0x3f7fd6, {r: .16}); for (let q = 0; q < 4; q++) { b.push({ry: q * Math.PI / 2}).cyl(1.55, 1.55, .16, 0xffd24a, {z: 1.86, rx: Math.PI / 2, seg: 30}).cyl(1.36, 1.36, .2, 0xfffaf0, {z: 1.88, rx: Math.PI / 2, seg: 30}); for (let h = 0; h < 12; h++) { const a = h * Math.PI / 6; b.box(.1, h % 3 ? .16 : .3, .06, 0x7a4a21, {x: Math.sin(a) * 1.1, y: Math.cos(a) * 1.1, z: 2, rz: -a, r: 0}); }
      b.box(.17, .74, .06, 0x3a2a1c, {x: -.29, y: .17, z: 2.03, rz: 1.047, r: 0}).box(.12, 1.05, .06, 0xe5483c, {x: .43, y: .25, z: 2.06, rz: -1.047, r: 0}).sphere(.14, 0xffd24a, {z: 2.08}).pop(); } b.cone(2.9, 2.2, 0xf06a4d, {y: 2.8, seg: 4, ry: Math.PI / 4}).sphere(.24, 0xffd24a, {y: 4}).pop(); },
  monument: (b, k, n, u) => { const w = 3.6 - k / n * 2.2; b.box(w, u, w, k % 2 ? 0xe8c98e : 0xf6dfae, {y: u / 2, r: .08}).box(w + .16, .14, w + .16, tone(BRIGHT, k), {y: u - .07, r: .03}); if (k === n - 1) b.star(.95, 0xffcf2e, {y: u + 1.05, depth: .4}); },
};
function makeZone(index) {
  const s = stations[index], n = s.tasks.length, biome = BIOMES[s.biome] || BIOMES.meadow, kind = BUILDS[s.build] || BUILDS.garden, piece = LANDMARKS[s.landmark] || LANDMARKS.tower;
  const STEP = Math.PI * 2 / (n + 1), HOME = -STEP, RING = 10.4, SITE = 20.2, shift = index * 1.7, on = (a, r) => ({x: Math.sin(a) * r, z: Math.cos(a) * r});
  const ring = r => Array.from({length: 37}, (_, i) => { const q = on(i * Math.PI / 18, r); return [q.x, q.z]; }), home = on(HOME, 21);
  return {
    title: s.place || s.name, surface: s.biome === 'snow' || s.biome === 'desert' ? 'stone' : 'grass', ambient: biome.ambient, theme: biome.theme,
    start: {x: 0, z: 2.4, yaw: 0},
    spots: s.tasks.map((_, i) => ({...on(i * STEP, RING), yaw: i * STEP})),
    ground: {
      seed: 11 + index * 13, level: 1.1, colors: biome.colors,
      base: (x, z) => { const r = Math.hypot(x, z), a = Math.atan2(x, z); return 2.1 + Math.sin(x * .19 + shift) * Math.cos(z * .16 - shift) * 1.15 + Math.max(0, 1 - Math.abs(r - 28) / 6) * 1.5 - Math.max(0, r - 30.5 - Math.sin(a * (3 + index % 3) + shift) * 2.3) * .85; },
      paths: [{points: ring(RING), width: 3.8}, {points: [[0, 0], [0, RING]], width: 2.8}, {points: [[0, 0], [home.x * .5, home.z * .5]], width: 2.8}, {points: [[home.x * .5, home.z * .5], [home.x * .84, home.z * .84]], width: 2.8},
        ...s.tasks.map((_, i) => ({points: [on(i * STEP, RING), on(i * STEP, SITE - 2)].map(q => [q.x, q.z]), width: 2.4, soft: 5}))],
      flats: [{x: 0, z: 0, r: 4.8}, {...home, r: 4.4}, ...s.tasks.map((_, i) => ({...on(i * STEP, SITE), r: 2.9}))],
    },
    build(z) {
      const {T, ground, statics: b} = z, r = z.random;
      // ---- أراضٍ تنتظر العمارة
      const sites = s.tasks.map((task, i) => {
        const q = on(i * STEP, SITE), y = ground.height(q.x, q.z);
        b.cyl(2.5, 2.6, .12, 0xb98a5a, {x: q.x, y: y + .02, z: q.z, seg: 22, shadow: false}); for (let k = 0; k < 6; k++) { const a = k * 1.047; b.box(.14, .7, .14, 0xfff3dc, {x: q.x + Math.sin(a) * 2.45, y: y + .3, z: q.z + Math.cos(a) * 2.45, r: .02}); }
        const g = z.group(q.x, y + .08, q.z, i * STEP + Math.PI); g.visible = false; let live = null, made = false;
        const wall = ground.solid({x: q.x, z: q.z, r: 2, y1: y + 3.4, sight: false, on: false});
        return {g, wall, show(on) {
          if (on && !made) { made = true; g.add(Kit.build(m => kind.draw(m, i, r)));
            // اللافتة: ما تعلّمه الطفل يبقى في العالم
            const words = task.sign, text = String(words).length > 26 ? '' : words;
            if (text) { const board = Kit.label(text, 2.9, .74, {font: 'Baloo', y: .66}); board.position.set(0, .98, 2.75); g.add(board, Kit.build(m => { for (const q of [-1, 1]) m.cyl(.06, .07, 1, 0x8a5a34, {x: q * 1.05, y: .45, z: 2.7, seg: 7}); })); }
            live = kind.parts?.(z, g); }
          g.visible = on; g.scale.setScalar(1); wall.on = on; },
        tick(dt, t) { if (g.visible) live?.(dt, t); }};
      });
      z.update((dt, t) => { for (const site of sites) site.tick(dt, t); });
      // ---- المَعلَم: طابق لكل نشاط
      const u = 11 / n, baseY = ground.height(home.x, home.z), floors = s.tasks.map((_, k) => { const g = z.group(home.x, baseY + k * u, home.z, HOME + Math.PI); g.add(Kit.build(m => piece(m, k, n, u))); g.visible = false; return g; });
      const tall = ground.solid({x: home.x, z: home.z, r: 2.5, y1: baseY + .4}); b.cyl(3.3, 3.5, .2, 0xe6c48e, {x: home.x, y: baseY + .02, z: home.z, seg: 24});
      const plate = Kit.label(s.place || s.name, 3.6, .85, {font: 'Baloo', y: .66}), front = on(HOME, 16.6), py = ground.height(front.x, front.z); z.add(plate, front.x, py + 1.35, front.z, HOME + Math.PI); b.push({x: front.x, y: py, z: front.z, ry: HOME + Math.PI}); for (const q of [-1, 1]) b.cyl(.07, .09, 1.3, 0x8a5a34, {x: q * 1.3, y: .6, z: -.06, seg: 7}); b.pop();
      // ---- وسط الساحة والنبات
      b.cyl(1.35, 1.5, .34, 0xe6c48e, {y: 1.2, z: -1.6, seg: 20}); for (let i = 0; i < 9; i++) { const a = i * 2.4, d = .25 + (i % 3) * .36; b.model(['flower-red-c', 'flower-yellow-c', 'flower-purple-a'][i % 3], {x: Math.sin(a) * d, y: 1.36, z: -1.6 + Math.cos(a) * d, s: 3.2, shadow: false}); } ground.solid({x: 0, z: -1.6, r: 1.4, y1: 1.4, surface: 'stone'});
      const avoid = [...s.tasks.map((_, i) => ({...on(i * STEP, SITE), r: 4.6})), {...home, r: 6}, {...front, r: 3}, {...on((n - .5) * STEP, 20.5), r: 6}];
      if (biome.plant) for (let i = 0, tries = 0; i < 26 && tries < 400; tries++) {
        const q = on(r() * 6.283, 17 + Math.sqrt(r()) * 14), y = ground.height(q.x, q.z), size = z.rand(1, 1.6); if (y < .55 || ground.slope(q.x, q.z) > .8 || z.onPath(q.x, q.z) < 1.2 || avoid.some(a => Math.hypot(a.x - q.x, a.z - q.z) < a.r)) continue;
        b.push({x: q.x, y: y - .05, z: q.z, ry: r() * 6.283, s: size}); biome.plant(b, r); b.pop(); ground.solid({x: q.x, z: q.z, r: .3 * size, y1: y + 2.6, sight: false}); i++;
      } else z.scatter(biome.trees, 28, {from: 17, to: 31, s: [1.3, 2], solid: .28, sway: .5, clear: 1.2, avoid});
      z.scatter(biome.flowers === false ? ['rock-3-e'] : ['bush-1-c', 'bush-3-c', 'rock-3-e'], 18, {from: 5, to: 31, s: [1.1, 1.8], clear: .6, avoid});
      if (biome.flowers !== false) z.scatter(['flower-purple-a', 'flower-red-c', 'flower-yellow-c', 'mushroom-red-group'], 44, {from: 4, to: 30, s: [2.6, 3.8], clear: .3, sway: .2, avoid});
      // ---- السر: منصات قفز بين آخر أرض والمَعلَم
      const mid = (n - .5) * STEP; let last; [16.4, 19.2, 22, 24.8].forEach((d, k) => { const q = on(mid, d), y = Math.max(ground.height(q.x, q.z) + .9, 1.1 + 1.45 * (k + 1)); z.platform(q.x, y, q.z, 2.4, 2.4, {ry: mid, color: tone(BRIGHT, k)}); const low = ground.height(q.x, q.z); b.cyl(.16, .2, y - low, 0x9a5b30, {x: q.x, y: (y + low) / 2 - .3, z: q.z, seg: 8}); last = {...q, y: y + 1.1}; });
      z.quill = last; z.letters = [{x: 0, z: 5.4}, {...on(STEP * 1.5, 14.5)}, {...on(HOME - STEP * .5 + (n > 4 ? 0 : .3), 14.2), up: 1.4}];

      let shown = 0;
      function restore(k) { shown = k; sites.forEach((site, i) => site.show(i < k)); floors.forEach((g, i) => { g.visible = i < k; g.position.y = baseY + i * u; g.scale.setScalar(1); }); tall.y1 = baseY + .4 + k * u; ground.refresh(); }
      return {
        restore,
        present: (i, q, choices) => { const sq = on(i * STEP, SITE), sy = ground.height(sq.x, sq.z); return signs(z, i, q, choices, {target: {x: sq.x, y: sy + .6, z: sq.z}, also: [{x: sq.x, y: sy + 3, z: sq.z}], settle: () => restore(i + 1), 
          // تُعمَّر الأرض الخالية، ثم يرتفع المَعلَم
          async outcome(i, live) {
            const site = sites[i]; shown = i + 1; site.show(true); z.effect(kind.sound, {gain: .8}); z.fx.puff('dust', sq.x, sy + .4, sq.z, {n: 14, spread: 1.8}); z.fx.puff('spark', sq.x, sy + 2, sq.z, {n: 22, spread: 1.4}); await z.pop(site.g, .8); if (!live()) return;
            const g = floors[i], to = baseY + i * u; g.visible = true; await z.tween(.6, k => { g.position.y = to + (1 - k) * 5; }, 'bounce'); if (!live()) return; z.effect('land'); z.fx.puff('dust', home.x, to + .3, home.z, {n: 10, spread: 2}); restore(i + 1);
          },
        }); },
        async finish() {
          const a = HOME + Math.PI, eye = on(a + .35, 7); z.shot([eye.x, 7, eye.z], [home.x, baseY + 6, home.z], {k: 1.3}); z.effect('whistle', {gain: .3});
          for (let k = 0; k < 4 && z.alive; k++) { await z.wait(1); if (z.alive) { z.fx.burst(home.x + (k % 2 ? 2.4 : -2.4), baseY + 9 + k, home.z, 34); z.effect('pop2'); } }
        },
        exit: {x: 0, z: 2.2},
      };
    },
  };
}
// محطة فيها zone تأخذ منطقة جاهزة، وغيرها يُبنى من biome وbuild وlandmark
stations.forEach((s, i) => { Zones[i] = Templates[s.zone] ? fitZone(i) : makeZone(i); });
