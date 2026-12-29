/* RAGIMOFF — приложение (PWA). Восстановлено 13.11.2026 по слову Кенана для новой версии сайта.
   Всё, что человек открыл (страницы, читалка, главы книг, картинки), сохраняется на устройстве; без интернета открывается из памяти.
   Страницы, стили и сценарии: сначала сеть (всегда свежая версия), без сети — сохранённая копия. Остальные файлы (шрифты,
   картинки, главы книг, данные): сразу из памяти, в фоне обновляются. Заявки и оплата (api.ragimoff.org, POST, /payment/) — никогда.
   Копии прежнего сайта (rgm-v1…v4) при первом запуске стираются. */
var V = 'rgm-v8';   /* 20.12.2026: v6 — стереть у всех старые копии глав книг (Кенан видел старый текст «Klinik Psixiatriya») ; 28.12.2026: v7 — стереть сохранённые турецкие главы (договор); 29.12.2026: v8 — имя автора Ragimoff */
var PAGES = V + '-pages', FILES = V + '-files';
var MAX_PAGES = 400, MAX_FILES = 2500;
var OFFLINE = '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>RAGIMOFF</title>' +
  '<body style="background:#07090E;color:#e8e2d6;font:16px/1.5 system-ui;display:grid;place-items:center;min-height:100vh;margin:0;padding:24px;text-align:center">' +
  '<div><p style="font-size:28px;margin:0 0 12px">RAGIMOFF</p><p>İnternet yoxdur · Нет интернета · No connection</p><p><a style="color:#c9a961" href="/">↻</a></p></div>';

self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf(V) !== 0; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function trim(name, max) {
  caches.open(name).then(function (c) {
    c.keys().then(function (keys) { if (keys.length > max) { c.delete(keys[0]).then(function () { trim(name, max); }); } });
  });
}

self.addEventListener('fetch', function (e) {
  var req = e.request, url = new URL(req.url);
  if (req.method !== 'GET') return;
  var same = url.origin === self.location.origin, fonts = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!same && !fonts) return;                                   /* оплата, заявки, внешние сервисы — мимо */
  if (url.pathname.indexOf('/payment/') === 0 || /\.apk$/.test(url.pathname)) return;
  if (req.mode === 'navigate' || (req.headers.get('accept') || '').indexOf('text/html') !== -1) {
    e.respondWith(fetch(req).then(function (res) {
      if (res && res.ok) { var copy = res.clone(); caches.open(PAGES).then(function (c) { c.put(req, copy); trim(PAGES, MAX_PAGES); }); }
      return res;
    }).catch(function () {
      return caches.match(req).then(function (hit) {
        return hit || caches.match(req, { ignoreSearch: true }).then(function (h2) {
          return h2 || new Response(OFFLINE, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
        });
      });
    }));
    return;
  }
  /* 23.11.2026: стили и сценарии — сначала сеть. Снимки страниц подключают site.css без номера версии,
     и «сразу из памяти» показывало исправление вёрстки только со второго открытия (оглавление читалки). */
  /* 20.12.2026: главы книг (/books/), данные (.json) и стили/сценарии — сначала сеть: исправления книг видны сразу, без сети — копия. */
  if (same && (/\.(css|js|mjs|json)$/.test(url.pathname) || url.pathname.indexOf('/books/') === 0 || url.pathname.indexOf('/read/') !== -1)) {
    e.respondWith(fetch(req, { cache: 'no-cache' }).then(function (res) {   /* перепроверка у сервера: при неизменном файле — короткий ответ 304 */
      if (res && res.ok) { var copy = res.clone(); caches.open(FILES).then(function (c) { c.put(req, copy); trim(FILES, MAX_FILES); }); }
      return res;
    }).catch(function () {
      return caches.match(req).then(function (hit) { return hit || caches.match(req, { ignoreSearch: true }); });
    }));
    return;
  }
  e.respondWith(caches.match(req).then(function (hit) {
    var net = fetch(req).then(function (res) {
      if (res && (res.ok || res.type === 'opaque')) { var copy = res.clone(); caches.open(FILES).then(function (c) { c.put(req, copy); trim(FILES, MAX_FILES); }); }
      return res;
    }).catch(function () { return hit; });
    return hit || net;
  }));
});
