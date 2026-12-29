// يلعب اللعبة ثلاثية الأبعاد كما يلعبها الطفل: يمشي إلى كل نشاط، يخطئ مرة، يصيب، يتأكد من الحفظ، ثم يكمل.
// node tests/play.cjs [zones=1-9] [size=1366x768] [url=http://localhost:8100/index.html] [shots=مجلد] [all=1] [late=5000 لقطة بعد اكتمال الأثر] [flat=1 للوضع الخفيف]
// كل منطقة عملية متصفح مستقلة تبدأ من حفظ مزروع. يتطلب Playwright.
const {chromium} = require('playwright'), fs = require('fs');
const opt = Object.fromEntries(process.argv.slice(2).map(a => a.split(/=(.*)/s)));
const [w, h] = (opt.size || '1366x768').split('x').map(Number), url = opt.url || 'http://localhost:8100/index.html';
const [a, end] = (opt.zones || '1-9').split('-').map(Number), C = (() => { const w = {}; new Function('window', fs.readFileSync(require('path').join(__dirname, '../content.js'), 'utf8'))(w); return w.CONTENT; })(), KEY = 'adventure-' + C.id, counts = C.stations.map(s => s.tasks.length), LAST = counts.length - 1, first = i => counts.slice(0, i).reduce((x, y) => x + y, 0);
const b = Math.min(end ?? a, counts.length); const problems = []; const fail = m => { problems.push(m); console.log('✗', m); };
async function trace(page) {
  const box = await page.locator('#pen canvas').boundingBox();
  // نقاط النموذج الباهت من اللوحة نفسها، تُرسم أعمدةً متقاربة
  const strokes = await page.evaluate(() => { const c = document.querySelector('#pen canvas'), g = c.getContext('2d'), d = g.getImageData(0, 0, c.width, c.height).data, s = c.width / 960, out = [];
    const pale = i => Math.abs(d[i] - 195) + Math.abs(d[i + 1] - 211) + Math.abs(d[i + 2] - 223) < 36; // لون النموذج وحده
    for (let x = 8; x < 952; x += 17) { let run = null; for (let y = 8; y < 322; y += 4) { const i = (Math.round(y * s) * c.width + Math.round(x * s)) * 4, on = pale(i); if (on) { run ||= [x, y, y]; run[2] = y; } else if (run) { out.push(run); run = null; } } }
    return out; });
  for (const [x, y0, y1] of strokes) { const X = box.x + x / 960 * box.width, k = box.height / 330; await page.mouse.move(X, box.y + y0 * k); await page.mouse.down(); for (let y = y0; y <= y1; y += 14) await page.mouse.move(X, box.y + y * k); await page.mouse.move(X, box.y + y1 * k + .5); await page.mouse.up(); if (await page.locator('#done').isEnabled()) break; }
  if (!await page.locator('#done').isEnabled()) throw Error('التتبع لم يكتمل'); await page.click('#done');
}
async function flat(page, browser) { // البطاقات: خطأ مرة ثم صواب حتى الشهادة
  const total = counts.reduce((x, y) => x + y, 0); fs.mkdirSync(opt.shots || '/tmp', {recursive: true});
  for (let n = first(a - 1); n < total; n++) { await page.waitForSelector('.flat-card h2'); if (await page.locator('#flat-ready').count()) await page.click('#flat-ready');
    const q = await page.evaluate(n => { const q = Engine.tasks[n].q; return {trace: !!q.trace, answer: [].concat(q.answer ?? []), choices: q.choices}; }, n), hit = c => page.evaluate(c => [...document.querySelectorAll('.flat-options button')].find(b => b.dataset.choice === c).click(), c);
    if (opt.shots && n % 4 === 0) await page.screenshot({path: `${opt.shots}/flat-${n + 1}-${w}.png`}); if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) fail(n + 1 + ': تمرير أفقي');
    if (q.trace) { await page.evaluate(n => { save.complete(Engine.tasks[n]); }, n); await page.evaluate(() => { document.querySelector('#back').click(); document.querySelector('#play').click(); }); if (n + 1 < total) await page.waitForTimeout(200); continue; }
    const wrong = q.choices.find(c => c !== q.answer[0] && (q.answer.length > 1 || !q.answer.includes(c))); await hit(wrong); if (!(await page.textContent('.flat-note'))) fail(n + 1 + ': لا تلميح'); for (const c of q.answer) await hit(c); if (await page.evaluate(KEY => JSON.parse(localStorage.getItem(KEY)).done, KEY) !== n + 1) fail(n + 1 + ': لم يُحفظ'); await page.click('#flat-next'); }
  await page.waitForSelector('#award:not([hidden])', {timeout: 10000}); console.log(`الوضع الخفيف ${w}x${h}: ${problems.length ? problems.length + ' مشكلات' : 'سليم'}`); await browser.close(); process.exit(problems.length ? 1 : 0); }
(async () => {
  const browser = await chromium.launch({args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required']});
  const page = await (await browser.newContext({viewport: {width: w, height: h}, hasTouch: w < 1000})).newPage();
  page.on('pageerror', e => fail('خطأ: ' + e.stack.slice(0, 400))); page.on('requestfailed', r => fail('طلب: ' + r.url().slice(0, 100)));
  page.on('console', m => { if (['error', 'warning'].includes(m.type()) && !/three\.(min\.)?js|deprecated|GPU stall/.test(m.text())) fail('console: ' + m.text().slice(0, 300)); });
  await page.addInitScript(([done, KEY, quality]) => { if (!sessionStorage.seeded) { sessionStorage.seeded = 1; localStorage.setItem(KEY, JSON.stringify({v: 2, name: 'سارة', done, intro: true, letters: {}, words: [], quills: [], wear: {}, quality})); } }, [first(a - 1), KEY, opt.flat ? 0 : 1]);
  const saved = () => page.evaluate(KEY => JSON.parse(localStorage.getItem(KEY)).done, KEY), state = () => page.evaluate(() => game.state());
  await page.goto(url); await page.click('#play'); if (opt.flat) return flat(page, browser); await page.waitForFunction(() => window.game?.state().zone !== undefined, null, {timeout: 40000});
  // الرسم البرمجي بطيء: نرسم إطارًا من كل ثمانية أثناء اللعب، والمنطق كله كما هو
  const thin = on => page.evaluate(on => { const r = game.stage.renderer; r.real ||= r.render; let n = 0; r.render = on ? (...x) => { if (n++ % 8 === 0) r.real(...x); } : r.real; }, on); await thin(true);
  let peak = {calls: 0, triangles: 0}, budget = async at => { await thin(false); await page.waitForTimeout(500); const s = await state(); if (s.calls > peak.calls) peak = {...peak, calls: s.calls, atCalls: at}; if (s.triangles > peak.triangles) peak = {...peak, triangles: s.triangles, atTriangles: at}; await thin(true); };
  const geometry = [];
  for (let zone = a - 1; zone < b; zone++) for (let i = 0; i < counts[zone]; i++) {
    const n = first(zone) + i, name = `${zone + 1}-${i + 1}`;
    try {
      // إن كان الدب واقفًا عند البقعة التالية انفتح نشاطها فورًا، بلا لحظة تجوّل
      await page.waitForFunction(last => { const s = game.state(); return s.mode === 'free' || s.task && s.task !== last; }, i ? `${zone + 1}-${i}` : '', {timeout: 25000});
      const from = await state(); await page.evaluate(() => { if (game.state().mode === 'free') game.goTo(); });
      await page.waitForFunction(() => game.state().task, null, {timeout: 45000});
      const task = await page.evaluate(n => { const t = Engine.tasks[n]; return {id: t.id, trace: !!t.q.trace, answer: [].concat(t.q.answer ?? []), sequence: !!t.q.sequence}; }, n);
      if ((await state()).task !== task.id) fail(name + ': نشاط مختلف ' + (await state()).task);
      if (await page.locator('#ready').count()) { await page.waitForTimeout(700); if (opt.shots && (i === 0 || opt.all)) { await thin(false); await page.waitForTimeout(400); await page.screenshot({path: `${opt.shots}/${name}-${w}-learn.png`}); await thin(true); } await page.click('#ready'); }
      await page.waitForTimeout(1300);
      const spill = await page.evaluate(() => { const P = document.querySelector('#task').getBoundingClientRect(); return P.bottom > innerHeight * .62 ? 'اللوحة تغطي ' + Math.round(P.bottom / innerHeight * 100) + '٪ من الشاشة' : [...document.querySelectorAll('.option')].filter(e => { const s = e.querySelector('span:not(.emoji)'); return s && (s.scrollWidth > e.clientWidth + 2 || s.scrollHeight > e.clientHeight + 6); }).map(e => 'نص يفيض: ' + e.dataset.choice).join('، '); }); if (spill) fail(name + ': ' + spill);
      // العرض: الأزرار داخل الشاشة، ≥ ٤٨ بكسل، ولا تتداخل مع اللوحة ولا بينها
      if (!task.trace) for (const issue of await page.evaluate(() => { const out = [], P = document.querySelector('#task').getBoundingClientRect(), R = [...document.querySelectorAll('.option:not(.gone)')].map(e => [e.dataset.choice, e.getBoundingClientRect()]);
        for (const [c, r] of R) { if (Math.min(r.width, r.height) < 48) out.push(c + ' صغير ' + Math.round(Math.min(r.width, r.height))); if (r.left < 0 || r.right > innerWidth || r.bottom > innerHeight) out.push(c + ' خارج الشاشة'); if (r.top < P.bottom - 2 && r.left < P.right && r.right > P.left) out.push(c + ' تحت اللوحة'); }
        for (let i = 0; i < R.length; i++) for (let j = 0; j < i; j++) { const [p, q] = [R[i][1], R[j][1]]; if (p.left < q.right - 1 && q.left < p.right - 1 && p.top < q.bottom - 1 && q.top < p.bottom - 1) out.push(R[i][0] + ' فوق ' + R[j][0]); } return out; })) fail(name + ': ' + issue);
      if (opt.shots) { fs.mkdirSync(opt.shots, {recursive: true}); if (i === 0 || opt.all) await thin(false).then(() => page.waitForTimeout(400)).then(() => page.screenshot({path: `${opt.shots}/${name}-${w}.png`})).then(() => thin(true)); }
      if (i === 0 || i === counts[zone] - 1) await budget(name);
      if (task.trace) { if (await page.locator('#done').isEnabled()) fail(name + ': تمّت قبل الكتابة'); await trace(page); }
      else {
        const tap = c => page.locator('.option').evaluateAll((els, c) => { const e = els.find(e => e.dataset.choice === c && !e.disabled); if (!e) throw Error('لا زر ' + c); const r = e.getBoundingClientRect(), top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return {x: r.left + r.width / 2, y: r.top + r.height / 2, ok: e.contains(top)}; }, c).then(async q => { if (!q.ok) fail(name + ': زر محجوب ' + c); await page.mouse.click(q.x, q.y); });
        const wrong = await page.evaluate(({answer, sequence}) => [...document.querySelectorAll('.option')].map(e => e.dataset.choice).find(c => sequence ? c !== answer[0] : !answer.includes(c)), task);
        if (wrong) { await tap(wrong); await page.waitForTimeout(250); if (await saved() !== n) fail(name + ': الخطأ غيّر التقدم'); if (!(await page.locator('#note').textContent())) fail(name + ': لا تلميح'); }
        for (const c of task.answer) { await tap(c); await page.waitForTimeout(500); }
      }
      await page.waitForFunction(() => game.state().solved, null, {timeout: 5000});
      if (await saved() !== n + 1) fail(name + ': لم يُحفظ قبل التالي');
      if (i % 3 === 2) await page.waitForTimeout(100); else await page.waitForTimeout(2600); // مرة يستعجل الطفل ومرة ينتظر
      if (opt.shots && (i === 0 || opt.all)) await page.waitForTimeout(+opt.late || 0).then(() => thin(false)).then(() => page.waitForTimeout(300)).then(() => page.screenshot({path: `${opt.shots}/${name}-${w}-after.png`})).then(() => thin(true));
      await page.click('#next'); geometry.push((await state()).geometries);
    } catch (e) { fail(`${name}: ${e.message.split('\n')[0]} ${JSON.stringify(await state()).slice(0, 300)}`); if (opt.shots) await page.screenshot({path: `${opt.shots}/${name}-fail.png`}); await browser.close(); console.log('توقف'); process.exit(1); }
    if (i === counts[zone] - 1) { // الصفحة تعود، والساحة تستقبلها، ثم المنطقة التالية
      await page.waitForSelector('#page-back:not([hidden])', {timeout: 40000}); if (opt.shots) { await thin(false); await page.waitForTimeout(600); await page.screenshot({path: `${opt.shots}/${zone + 1}-page-${w}.png`}); await thin(true); }
      if (zone + 1 < b || zone === LAST) { await page.click('#page-go');
        if (zone === LAST) { await page.waitForSelector('#award:not([hidden])', {timeout: 60000}); await page.waitForTimeout(600); if (opt.shots) await page.screenshot({path: `${opt.shots}/award-${w}.png`}); }
        else { await page.waitForFunction(() => game.state().zone === 9 && game.state().mode === 'scene', null, {timeout: 60000}); await page.waitForFunction(() => game.state().mode === 'free', null, {timeout: 60000}); await budget('الساحة'); await page.click('#goal'); await page.waitForFunction(z => game.state().zone === z, zone + 1, {timeout: 60000}); } }
    }
  }
  console.log(`مناطق ${a}-${b} ${w}x${h}: ${problems.length ? problems.length + ' مشكلات' : 'سليمة'}، الذروة ${JSON.stringify(peak)}، الأشكال ${geometry[0]}→${geometry.at(-1)}`);
  await browser.close(); process.exit(problems.length ? 1 : 0);
})();
