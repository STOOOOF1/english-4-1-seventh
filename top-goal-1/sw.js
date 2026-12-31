// يحفظ ملفات اللعبة على الجهاز لتعمل بلا إنترنت. القائمة أدناه يولّدها bundle.py: مسار ← [بصمة، حجم].
// كل ملف محفوظ ببصمته، فالتحديث ينزّل ما تغيّر فقط، والتحميل المنقطع يُستأنف من حيث وقف.
const files = {"index.html":["Pdbxs2lvtgXUUfNL4rPoKI3CLdJKZd1qz3u1zEDxEBk=",7537],"assets/img/bear.svg":["gnz6lp2XxYK4p/seu09aQs2nvlXKgt2hOTQF/iOtv/0=",1716],"manifest.webmanifest":["unh5AarER6jbHyjA3wlBOQNgCs10FJAM5E8766leZfQ=",796],"app/icon-180.png":["1xMpKnyZTV1FmpQPCMJbA1Dce9NMgLAMczjhwxLcaEA=",23157],"style.css":["hFQuKPLpu8C/TfnDY9GHtW3Xx1Hu5J7dqoiI7Www1w8=",25518],"assets/img/star.svg":["buD4oCP/RpLIkQcjLbsduBU3ZnLhI1B07c12RJqonmY=",984],"content.js":["a77EVQJd8TnFflWxGcEC/xUMtwVfbr+axXE02w5BnTk=",31486],"assets/sfx.js":["bwsPqj/RoJ9DmL7rMHybLV5hhTW/sUGznYZ3UlkJxfE=",1392],"js/engine.js":["JQu1UJWAUZyECYvWGcfZz3RVvgDf9PBKr9C7J6wviZI=",6206],"js/save.js":["3+cdMQYZ3OM0XrPs8MRJKApyQBLtKWQYGPRP4A0ph/Y=",1662],"js/voices.js":["abvqe8rjMc5iEKB2fta+EhqzWrHcD8YkAnnaSK+kYmQ=",169],"js/sound.js":["4UWlPqRaVomo9n33tMv/x7A/Ja24E4Woma/u2eeMQIs=",10616],"js/common.js":["j1Pw4XSzfukgZEumnN4amArXnMODnqRDvngwtl50a6o=",2160],"js/trace.js":["djuVuasgBGotPuUf1RVbtEnjhliNG1N2ppcKkGegORY=",5141],"js/award.js":["G4DPjAvu6QP0Pl+LMJyALMInImR5jP3WjYhjuCHxq6c=",10101],"js/flat.js":["5C7BAvR6PlcgfoOI+zB6IY+Q6JNQ8BvS5ouivq/pzvM=",4474],"js/kit.js":["NQ4/WH9rruFwupJrBi1Ax1bRg7sTRZpagC4yzQ01TSs=",16121],"js/ground.js":["dcIblW++1OXBolV1zep2n4zk7NrcZ+wEc43aCVWt9JE=",15448],"js/bear.js":["hQV7hkyAJVZBTCypEsW6DeQq0p8n3MAk3HRvVuOU3zg=",9339],"js/stage.js":["AtE3c1JxJHQHgz/7N8DCIlugOUwPJHvyqOoNR4HVV4w=",22949],"js/bird.js":["N83HCOLRjgcyAjG69QNOz0z+bIZdqOZE8lgG+3xsGcA=",14007],"js/play.js":["sIiJhNXmxvsivQvmFIDcSWwATH05fKc7jyeoh902Cy0=",57367],"js/intro.js":["eW8095nPO+ReA9bDzLUYd9v8bheTzKlGPIu4ahoiUPU=",3242],"js/zones/fit.js":["RMletYhHQTFj19OjlZXS9tn3PDLZse7wdAejVR4bwd4=",9684],"js/zones/station.js":["FMzi5O1HkxCghbIBVJ5uS+23gPT5sfYn3xCJqCNKgFw=",13789],"js/zones/orchard.js":["xB+uEcGdyj56O/7Qe0I4aH0NWFs3bXrPS119Z5dowAU=",38251],"js/zones/workshop.js":["zD8zHUS+r65mSErwnqnL0MG1afGxCyuQwQjkHQB1AHk=",40290],"js/zones/caves.js":["WcSl+rav0vfaEHfCNbXV91sUk00dFy3LaVOpZarpHM8=",36779],"js/zones/bridges.js":["OmOoWcUKF8HUHxnfT/wUTrzfNjqFGlUEd90yMs4FePM=",8304],"js/zones/harbour.js":["ayZ0WVgCPma7JVgTaE+PM0ehGi9Fm5W1i1r4k3CrTiw=",44167],"js/zones/world.js":["qt/gQ+lXRi3owKP3GIqSG1k4JXLSzjg7t16Tcl9xV0c=",22325],"js/zones/hub.js":["blBAGL5+QLEOSbs22j33KUtq7kljY6zM2FfD/k8wewE=",13863],"js/game.js":["3A3ehRwrJO3CXLPCQTGlufZfkLdCDVpgyBB7vkdiUEw=",10844],"js/app.js":["gWRGCi6GUt7NdTq7Uv9gyHAvtjH9s6x1dkHRbpqCGtg=",5202],"js/analytics.js":["ZuwzMBrRlbd03R0IEoJVhYie9tljhUCDNI6hzHqkrDk=",5907],"assets/audio/valley.mp3":["qcovd9QJfpXywhmC9Rhf0gRQlP/2oT6xnGK43zgxmvM=",448605],"assets/baloo-bhaijaan-2.woff2":["SksP0YGj59PtAa2C14tlIE4K8tjsSp5X4fe8hlNioN4=",18948],"assets/baloo-latin.woff2":["dEUF5eQ4JA7xOQpblkjIhYuuMfbo54tZrs3VcKzB90Y=",21828],"assets/img/bed.svg":["Mexr6DPGsF3QIQbY3WWjs2hWG2Ej5h/+07SJ799Atns=",1831],"assets/img/bike.svg":["s/jeHjmY2KU0fk7IAiQrmkfIh+w2CaTxs1QTCFJMEKI=",11684],"assets/img/books.svg":["/CzJCB0T0q+o9vlB3n6pda2Y97EbnQO2Q1iXmy+IkDU=",4540],"assets/img/broom.svg":["vmOjPj0o3n0gqP0Q5uInCVUswAKbY0OHLsOFLTrg0cc=",5467],"assets/img/bus.svg":["sVh71XAPmRmTDhnInMm/ila4/2TxkVYFnRN6WJzaeNM=",2951],"assets/img/calendar.svg":["wasba/OKIxC0xGOejebJFt3egYbsoOcJJaFt2nCfhnw=",3036],"assets/img/camera.svg":["8QZU6RQhArMzvxoZB6ZWQZMOLXhY3GZ/qm3YMNsbHvQ=",5791],"assets/img/cat.svg":["bJUg71HEG1CNDurGcY8bM6DnoGUZTGS8dxBES6xIwrM=",2520],"assets/img/clock.svg":["LFtt8561VoG275NcCGiHVGBn99XI7YAiu8pXoFJ2bPM=",4116],"assets/img/cousins.svg":["UtUMuR0MxqtXxv3J7psAclcbqV0N12yvMgpySZkD/w0=",18874],"assets/img/dishes.svg":["0Izsa9Qb6ECbM8V8E2PnHt85OMRtCyy9HiI3NFNFysY=",4109],"assets/img/fish.svg":["IJKbPGEgkOEHBKffApY7cDNOfkff6sMHGz7U9odiPRI=",2530],"assets/img/flower.svg":["gYiXTirlrVEB2fIJc311OHJMitTiuvre8JhlGMg2WU4=",5106],"assets/img/gamepad.svg":["7qn4HWL9qc/jcBeM2ZFJulw97LVt3s0P1asB5zQ+zAg=",3816],"assets/img/grandparents.svg":["lYXu08TsgmJLruEyyti6jD0KKCy9i+okA0KgwiKWgKI=",6488],"assets/img/laugh.svg":["FBPR2NNsdzmoOl/BzhdFnjzVKF7TFxtIz3K1n99Vp1Y=",4973],"assets/img/link.svg":["0aNjKY2DoUhFNL1d4b0WdWlmGI8qrgOIWZvkzSRjY2M=",3852],"assets/img/lost.svg":["b1yCi3SZ8AXE9bbM+uH+NfGdGr18XtOw6QPxO0Nf0zQ=",7957],"assets/img/medal.svg":["sBfpQ4GBqOsYpVAsqgn7NvibIokLRmsu7i/TuYejofY=",6665],"assets/img/palm.svg":["fvFG31kgobsPXRpz8LJQ5I59R9P1FT9rP3qgnFvSTS0=",3958],"assets/img/parents.svg":["rdbATb8pPG0vC75JWK/TcuFs9AWs4ozjTWZJD/K9hsA=",5554],"assets/img/pencil.svg":["OXvn9Gh3PLeDitkEMlHWFrAfu5+Pjb9+y0tRhNle2Tk=",3263],"assets/img/phone.svg":["ZKpFNy3f7oaiXXf7TGIgjYp7rytOH9c7Ggr5qTMIZIE=",1023],"assets/img/rose.svg":["Ut94Nn/pI9b4kOQ0kH63uEWXtQSZb/KkBavRNo5NW0Y=",7603],"assets/img/sleeping.svg":["dfTOwYIz0RFhgOKoilnkL9okLhpaeZyMgteTgGcWukQ=",1966],"assets/img/sneeze.svg":["EdEhj5yUUEFBX/MwfVxpydTOUsficRKHbfwlirFiuAI=",4592],"assets/img/speech.svg":["2nQVRY6mxigC+uzrKZcrqBZwYkHXVvP3XgsE1X8+j3s=",1929],"assets/img/strong.svg":["zt01Rv/XgIRtHV8Vbk5g1GCK6OpVLESQLMhYXnU0ZCQ=",19978],"assets/img/sun.svg":["9kwvK1E68tvlTcVHimILnIH/zaBr8tTeGmi1AMZu1Qo=",3228],"assets/img/tools.svg":["6pYvqNquT3lj/Iw4MAIrTo7VbMYrQJN4NDzhJgCbMJs=",4871],"assets/img/trash.svg":["QUfzRS0YIk+HJlO11jlGywEh9tHRwgiLI8LD6hRifOo=",7701],"assets/img/trophy.svg":["4ddh0y0Ac4fjcStkMRpqKnbsB6kECrTYE7s7czh7VK8=",13817],"assets/lalezar.woff2":["rPnkPqrFG9g5qQqFGrmvG0ZxsMlKORn3wdN1pVj0iCY=",50072],"assets/models.js":["v0P37x1PbgV2y+CR2IUe1pnsv53gxJPqBGQChBiIW9s=",494486],"assets/noto-naskh-arabic.woff2":["hwwTIMTnMyxtDjlquqiBhNRCe7T3GgEQ/0ldfSKKJec=",49596],"assets/sfx.mp3":["VRxHJXtBXWe3jc+eIItvTV6LlyD0/fln3i6hBmQIgxs=",422829],"assets/three.min.js":["FwxnifQyF8lrMXD0tC+v4TXef3zUhJekIY+XV+4dSfo=",669884],"assets/valley.webp":["ccDW6/PzTYjP54bHaPAv63Gem7F+f6H/7f/ouRoYg+U=",325520],"assets/licenses/credits.txt":["FqrDSBCIvsT0pjCduJWZ7cFI4Jq040xCiN3R0GFfxdU=",793],"app/icon-192.png":["0gAh6jxzSboK02fTpcBnw0tsr/ZLp4+BOULYDZoF8Ms=",26154],"app/icon-512.png":["2HOg/HnCP9kJ/aE/GE8uB9+8DshAIQWa421IG7VnL/E=",143980]};
const store = 'adventure-top-goal-1-grade-4', root = new URL('./', self.location).href;
const key = path => root + path + '?v=' + encodeURIComponent(files[path][0]);

async function download() {
  const cache = await caches.open(store), queue = Object.keys(files), total = queue.reduce((n, p) => n + files[p][1], 0);
  let done = 0;
  const report = async () => { for (const page of await self.clients.matchAll({includeUncontrolled: true})) page.postMessage({done, total}); };
  const worker = async () => {
    for (let path; (path = queue.shift());) {
      if (!await cache.match(key(path))) {
        const response = await fetch(key(path), {integrity: 'sha256-' + files[path][0], cache: 'no-store'});
        if (!response.ok) throw new Error(path + ' ' + response.status);
        await cache.put(key(path), response);
      }
      done += files[path][1]; report();
    }
  };
  await Promise.all(Array.from({length: 6}, worker));
}
async function clean() {
  const cache = await caches.open(store), keep = new Set(Object.keys(files).map(key));
  for (const request of await cache.keys()) if (!keep.has(request.url)) await cache.delete(request);
}
// تطلب بعض المتصفحات الصوت مجزّأً
async function part(response, range) {
  const data = await response.arrayBuffer(), [, a, b] = /bytes=(\d*)-(\d*)/.exec(range) || [], size = data.byteLength;
  const from = a ? +a : Math.max(0, size - b), to = a && b ? Math.min(+b, size - 1) : size - 1;
  if (!(from <= to)) return new Response(null, {status: 416, headers: {'Content-Range': 'bytes */' + size}});
  return new Response(data.slice(from, to + 1), {status: 206, headers: {'Content-Type': response.headers.get('Content-Type') || '', 'Content-Range': `bytes ${from}-${to}/${size}`, 'Content-Length': String(to - from + 1), 'Accept-Ranges': 'bytes'}});
}
self.addEventListener('install', e => e.waitUntil(download()));
self.addEventListener('activate', e => e.waitUntil(clean().then(() => self.clients.claim())));
self.addEventListener('message', e => { if (e.data === 'update') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url); url.search = url.hash = '';
  if (e.request.method !== 'GET' || !url.href.startsWith(root)) return;
  const path = decodeURIComponent(url.href.slice(root.length)) || 'index.html';
  if (!Object.hasOwn(files, path)) return;
  e.respondWith(caches.open(store).then(cache => cache.match(key(path))).then(hit => {
    const range = e.request.headers.get('range');
    return !hit ? fetch(e.request) : range ? part(hit, range) : hit;
  }));
});
