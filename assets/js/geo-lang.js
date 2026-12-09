/* geo-lang.js — язык страницы по стране посетителя (слово Кенана 09.12.2026):
   Азербайджан → az, Россия (и русскоязычные страны СНГ) → ru, весь остальной мир → en. Касается всех страниц, в том числе книг и глав.
   Срабатывает только при прямом заходе (ссылка извне, закладка, поиск): переходы внутри сайта и переключатель языка не трогаются.
   Явный выбор языка переключателем (r11_lang_pick, ставит seo.js) главнее страны. Роботы поисковиков и ?lang=… — без перехода.
   Страна: часовой пояс устройства (мгновенно); если пояс неопределённый (UTC/Etc) — страна по IP через get.geojs.io (не дольше 1,5 с).
   Снимок страницы (window.__LANG задан) — переход на тот же адрес на нужном языке (link rel=alternate);
   шаблон корня (язык выбирается на месте) — язык кладётся в r11_lang до первой отрисовки. */
(function () {
  var RU_TZ = /^(Europe\/(Moscow|Kaliningrad|Samara|Volgograd|Saratov|Ulyanovsk|Astrakhan|Kirov|Simferopol|Minsk|Chisinau)|Asia\/(Yekaterinburg|Omsk|Novosibirsk|Barnaul|Tomsk|Novokuznetsk|Krasnoyarsk|Irkutsk|Chita|Yakutsk|Khandyga|Vladivostok|Ust-Nera|Magadan|Sakhalin|Srednekolymsk|Kamchatka|Anadyr|Almaty|Qostanay|Aqtobe|Aqtau|Atyrau|Oral|Qyzylorda|Bishkek|Tashkent|Samarkand|Dushanbe|Ashgabat|Yerevan))$/;
  var RU_C = { RU: 1, BY: 1, KZ: 1, KG: 1, UZ: 1, TJ: 1, TM: 1, AM: 1, MD: 1 };
  var ok = function (l) { return l === 'az' || l === 'ru' || l === 'en'; };
  var G = window.R11GEO = {
    pick: function () { var p = null; try { p = localStorage.getItem('r11_lang_pick'); } catch (e) {} return ok(p) ? p : null; },
    tz: function () {
      var z = ''; try { z = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
      if (!z || /^(UTC|GMT|Etc\/|Factory)/.test(z)) return null;
      return z === 'Asia/Baku' ? 'az' : (RU_TZ.test(z) ? 'ru' : 'en');
    },
    country: function (c) { c = String(c || '').toUpperCase(); return c === 'AZ' ? 'az' : (RU_C[c] ? 'ru' : 'en'); },
    direct: function () {
      if (/[?&]lang=/.test(location.search)) return false;
      if (navigator.webdriver || /bot|crawl|spider|slurp|lighthouse|headless|preview/i.test(navigator.userAgent || '')) return false;
      var r = document.referrer || '';
      if (r) { try { if (new URL(r).host === location.host) return false; } catch (e) {} }
      return true;
    },
    /* cb(язык) — выбор переключателем, иначе страна; null — страну узнать не удалось */
    resolve: function (cb) {
      var l = G.pick() || G.tz(); if (l) return cb(l);
      var done = false, fin = function (v) { if (!done) { done = true; cb(v); } };
      setTimeout(function () { fin(null); }, 1500);
      try { fetch('https://get.geojs.io/v1/ip/country.json').then(function (r) { return r.json(); }).then(function (j) { fin(j && j.country ? G.country(j.country) : null); }, function () { fin(null); }); } catch (e) { fin(null); }
    },
  };
  if (!G.direct()) return;
  var L = window.__LANG;
  if (!L) {                                   /* шаблон корня: язык до отрисовки (асинхронный IP здесь не ждём) */
    var s = G.pick() || G.tz(); if (s) { try { localStorage.setItem('r11_lang', s); } catch (e) {} }
    return;
  }
  G.resolve(function (l) {
    if (!l || l === L) return;
    var a = document.querySelector('link[rel="alternate"][hreflang="' + l + '"]'), to = '';
    try { to = a && a.href ? new URL(a.href).pathname : ''; } catch (e) {}
    if (!to) {                                /* главы нет на этом языке (например, английский текст книги закрыт) — страница книги на этом языке */
      var m = location.pathname.match(/^\/(az|ru|en)\/read\/([\w-]+)\//);
      if (m) to = '/' + l + '/book-' + m[2] + '.html';
    }
    if (to && to !== location.pathname) location.replace(to + location.hash);
  });
})();
