/* تتبّع زيارات مجهول الهوية للعبة المنشورة فقط.
   لا يُرسل الاسم ولا أي هوية: فقط مدينة تقريبية (من الخادم) ومدة بقاء ومهام منجزة.
   لا يعمل عند فتح الملف محليًا أو بلا إنترنت. */
(() => {
  'use strict';
  if (!/^https:$/.test(location.protocol)) return;
  if (!/^(en41\.horoof\.top|stoooof1\.github\.io)$/.test(location.hostname)) return;
  if (navigator.doNotTrack === '1') return;

  const endpoint = 'https://horoof.top/en41-analytics/track.php';
  const startedAt = Date.now();
  let ended = false;

  function makeId() {
    if (crypto && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
      const r = Math.random() * 16 | 0;
      return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
    });
  }
  function stored(storage, key) {
    try {
      let value = storage.getItem(key);
      if (!value) { value = makeId(); storage.setItem(key, value); }
      return value;
    } catch { return makeId(); }
  }
  const visitor = stored(localStorage, 'en41.visitor');
  const session = stored(sessionStorage, 'en41.session');
  let newVisitor = false;
  try {
    newVisitor = !localStorage.getItem('en41.seen');
    localStorage.setItem('en41.seen', '1');
  } catch {}

  function progress() {
    let done = 0, total = 0;
    try {
      const save = JSON.parse(localStorage.getItem('adventure-top-goal-1-grade-4') || 'null');
      if (save && Number.isFinite(save.done)) done = save.done;
    } catch {}
    try { total = (window.Engine && Engine.total) || 0; } catch {}
    return {done, total};
  }
  /* طراز الجوال: كروم أندرويد يكشفه عند الطلب، والآيفون لا يكشف طرازه. */
  let deviceModel = '';
  try {
    const m = navigator.userAgent.match(/Android[^;]*;\s*([^;)]+?)(?:\s+Build\/|\))/);
    if (m && m[1].trim().toUpperCase() !== 'K') deviceModel = m[1].trim().slice(0, 60);
    if (navigator.userAgentData && navigator.userAgentData.getHighEntropyValues) {
      navigator.userAgentData.getHighEntropyValues(['model'])
        .then(v => { if (v && v.model) deviceModel = String(v.model).slice(0, 60); })
        .catch(() => {});
    }
  } catch {}
  function props() {
    return {...progress(), duration_s: Math.round((Date.now() - startedAt) / 1000), model: deviceModel};
  }
  function send(event, beacon) {
    const payload = JSON.stringify({
      event, visitor, session, new_visitor: newVisitor,
      referrer: document.referrer || '', props: props()
    });
    try {
      if (beacon && navigator.sendBeacon) {
        navigator.sendBeacon(endpoint, new Blob([payload], {type: 'application/json'}));
        return;
      }
      fetch(endpoint, {
        method: 'POST', body: payload, keepalive: true, credentials: 'omit',
        headers: {'Content-Type': 'application/json'}
      }).catch(() => {});
    } catch {}
  }

  let lastDone = progress().done;
  send('page_view', false);

  /* التتبع الموحد لكل أدوات أبو وتين: تظهر زيارات اللعبة أيضًا في لوحة
     t.zarraqai.com باسم en41، إلى جانب لوحتها الخاصة بالمهام والمدينة. */
  try {
    const unified = document.createElement('script');
    unified.defer = true;
    unified.src = 'https://stoooof1.github.io/landing-pages/analytics.js';
    unified.dataset.page = 'en41';
    document.head.append(unified);
  } catch {}

  /* المدينة الفعلية: إذن موقع مرة واحدة عند أول لمسة، بدقة منخفضة تكفي للمدينة.
     الإحداثيات لا تُرسل إلينا ولا تُحفظ؛ تُحوَّل على الجهاز إلى اسم مدينة فقط.
     إن رُفض الإذن بقيت مدينة الشبكة التقريبية من الخادم. */
  function sendCity(city) {
    if (!city) return;
    try { localStorage.setItem('en41.city', city); } catch {}
    const payload = JSON.stringify({
      event: 'geo_city', visitor, session, new_visitor: newVisitor,
      referrer: '', props: {...props(), city}
    });
    fetch(endpoint, {
      method: 'POST', body: payload, keepalive: true, credentials: 'omit',
      headers: {'Content-Type': 'application/json'}
    }).catch(() => {});
  }
  let cityAsked = false;
  function askCity() {
    if (cityAsked) return;
    cityAsked = true;
    let cached = '';
    try { cached = localStorage.getItem('en41.city') || ''; } catch {}
    if (cached) { sendCity(cached); return; }
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(pos => {
      const {latitude, longitude} = pos.coords;
      fetch('https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=' +
            latitude.toFixed(3) + '&longitude=' + longitude.toFixed(3) + '&localityLanguage=ar')
        .then(r => r.json())
        .then(d => sendCity(d.city || d.locality || ''))
        .catch(() => {});
    }, () => {}, {enableHighAccuracy: false, timeout: 8000, maximumAge: 3600000});
  }
  addEventListener('pointerdown', askCity, {once: true});
  addEventListener('keydown', askCity, {once: true});

  setInterval(() => {
    const {done, total} = progress();
    if (done > lastDone) {
      lastDone = done;
      send(total && done >= total ? 'game_complete' : 'task_complete', false);
    }
  }, 4000);
  setInterval(() => { if (document.visibilityState === 'visible') send('heartbeat', false); }, 30000);

  function endSession() {
    if (ended) return;
    ended = true;
    send('session_end', true);
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') endSession();
    else ended = false;
  });
  addEventListener('pagehide', endSession);
})();
