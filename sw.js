// 离线缓存：只存软件自己的文件。录音、单词表这些用户的数据在 IndexedDB 里，不经过这里。
const KEY = 'kanahajiki-2bcac4443d27', FIRST = ["./","app.js","style.css","icon.svg","manifest.webmanifest","dict.txt","data/ui-zh-CN.json","data/ui-zh-TW.json","data/ui-zh-HK.json","data/ui-ja.json","data/ui-en.json","data/ui-ko.json","data/ui-es.json","data/ui-fr.json","data/ui-de.json","data/ui-ru.json","data/ui-pt.json","data/tr-zh-CN.json","data/tr-zh-TW.json","data/tr-zh-HK.json","data/tr-en.json","data/tr-ko.json","data/tr-es.json","data/tr-fr.json","data/tr-de.json","data/tr-ru.json","data/tr-pt.json"], ALL = new Set(["app.js","style.css","icon.svg","dict.txt","accent.txt","data/licenses.json","data/ui-zh-CN.json","data/ui-zh-TW.json","data/ui-zh-HK.json","data/ui-ja.json","data/ui-en.json","data/ui-ko.json","data/ui-es.json","data/ui-fr.json","data/ui-de.json","data/ui-ru.json","data/ui-pt.json","data/tr-zh-CN.json","data/tr-zh-TW.json","data/tr-zh-HK.json","data/tr-en.json","data/tr-ko.json","data/tr-es.json","data/tr-fr.json","data/tr-de.json","data/tr-ru.json","data/tr-pt.json","fonts/goround_bold.woff2","fonts/goround_medium.woff2","fonts/han_kr_bold.woff2","fonts/han_kr_medium.woff2","fonts/maru_sc_bold.woff2","fonts/maru_sc_medium.woff2","fonts/nunito_bold.woff2","fonts/nunito_medium.woff2","fonts/zen_maru_bold.woff2","fonts/zen_maru_medium.woff2","icon-192.png","icon-512.png","manifest.webmanifest"]), base = new URL('./', self.location).href;
const fresh = f => new Request(f, { cache: 'reload' });
// 以前按需下载过的（字体、重音表）换新版时也一起取来，不然更新完离线就打不开单词了。这些取不到不影响更新
async function carry(c) {
  const had = new Set(); for (const k of await caches.keys()) if (k.startsWith('kanahajiki-') && k !== KEY) for (const r of await (await caches.open(k)).keys()) had.add(r.url.slice(base.length));
  await Promise.all([...had].filter(f => ALL.has(f) && !FIRST.includes(f)).map(f => c.add(fresh(f)).catch(() => {})));
}
self.addEventListener('install', e => e.waitUntil(caches.open(KEY).then(async c => { await c.addAll(FIRST.map(fresh)); await carry(c).catch(() => {}); return self.skipWaiting(); })));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('kanahajiki-') && k !== KEY).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = r.url.split(/[?#]/)[0]; if (r.method !== 'GET' || !u.startsWith(base)) return; const f = u.slice(base.length), page = f === '' || f === 'index.html'; if (!page && !ALL.has(f)) return;
  // 字体和重音表第一次用到时才下载，之后离线也能用
  e.respondWith(caches.open(KEY).then(async c => { const got = await c.match(page ? './' : f); if (got) return got; const x = await fetch(r); if (x.ok && x.status === 200) e.waitUntil(c.put(page ? './' : f, x.clone()).catch(() => {})); return x; }));
});
