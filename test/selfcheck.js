/* Тесты-самопроверки по книгам Кенана Рагимова (слово Кенана 13.12.2026, вечер).
   Одна страница — один тест: <body data-slug="guilt-virus">; данные — /test/data/<slug>.json.
   12 типов результата у каждого теста (как знаки гороскопа). Результат = главный тип.
   Страница результата, которой поделились: /test/r/<slug>/<тип>.html?p=<проценты шкал через точку> —
   в превью соцсети видно только название типа; друзья видят результат и кнопку «пройти и сравнить».
   Текст результата скопировать нельзя (запрет выделения и копирования) — делиться только кнопками.
   Делиться — без условий и наград (правила Meta запрещают «поделись, чтобы открыть»): весь результат виден сразу.
   Счётчик — статистика сайта api.ragimoff.org/api/s, метки <slug>:open/start/done_<тип>/share_<сеть>/shared_view/read_book/compare.
   Доля типов «у N % такой же тип» — api.ragimoff.org/api/promo/types?test=<slug> (показывается при 30+ прохождениях). */
(function () {
  'use strict';
  var body = document.body, SLUG = body.getAttribute('data-slug'), SHARED = body.getAttribute('data-shared') === '1';
  /* 25.12.2026 (слово Кенана): азербайджанские тесты — <body data-lang="az">, страницы /az/test/, данные /test/data/az/.
     После результата: консультация → книга на сайте → поделиться. Сборка — _tools/build_selfcheck_az.py. */
  var LANG = body.getAttribute('data-lang') === 'az' ? 'az' : 'en', AZ = LANG === 'az', BASE = AZ ? '/az/test' : '/test';
  var SERIF = AZ ? 'Literata, "Palatino Linotype", "Times New Roman", serif' : 'Georgia';
  var T = AZ ? {
    friend: 'Dostunuzun nəticəsi', your: 'Sizin tipiniz', lq: '«', rq: '»', overall: 'ümumi göstərici',
    step: function (a, b) { return 'Pillə ' + a + '/' + b + ' · '; }, type: function (a, b) { return 'Tip ' + a + '/' + b; },
    also: 'Həyatınızda bunlar da aktivdir: ', mine: 'Mənim tipim', whats: 'Bəs sizinki? Pulsuz testdən keçin',
    saved: 'Şəkil yadda saxlanıldı. Instagram → Hekayəniz bölməsində bu şəkli seçin və link stikeri əlavə edin: ',
    ph: 'Nəticənizi paylaşın: dostlarınız da öz tipini tapıb sizinlə müqayisə etsin', more: 'Digər…', copy: 'Linki kopyala', copied: 'Link kopyalandı',
    vsA: 'Dostunuzun nəticəsi: ', vsB: '. Testdən keçin və müqayisə edin.', start: 'Testə başlayın · ', qs: ' sual',
    qn: function (a, b) { return 'Sual ' + a + '/' + b; }, back: '← Geri',
    rare: function (p) { return ' · iştirakçıların ' + p + '%-i bu tipdəndir'; },
    you: 'Siz: ', fr: ' · dostunuz: ', same: ' — eyni tip!', again: 'Testi yenidən keçin',
    shA: 'Dostunuz testdən keçdi, nəticəsi: ', shB: '. Bəs sizin tipiniz hansıdır?', cmp: 'Testdən keçin və müqayisə edin · ', find: 'Öz tipinizi tapın',
    err: 'Test yüklənmədi. Səhifəni yeniləyin.', consult: 'Diaqnostik konsultasiyaya yazılın'
  } : {
    friend: 'A friend’s result', your: 'Your type', lq: '“', rq: '”', overall: 'overall',
    step: function (a, b) { return 'Step ' + a + ' of ' + b + ' · '; }, type: function (a, b) { return 'Type ' + a + ' of ' + b; },
    also: 'Also active in your life: ', mine: 'My type is', whats: 'What’s yours? Take the free test',
    saved: 'Image saved. Open Instagram → Your story → choose this image and add a link sticker: ',
    ph: 'Share your result and recommendations so your friends can discover theirs and compare', more: 'More…', copy: 'Copy link', copied: 'Link copied',
    vsA: 'Your friend got ', vsB: '. Take the test and compare.', start: 'Start the test · ', qs: ' questions',
    qn: function (a, b) { return 'Question ' + a + ' of ' + b; }, back: '← Back',
    rare: function (p) { return ' · ' + p + '% of people get this type'; },
    you: 'You: ', fr: ' · your friend: ', same: ' — the same type!', again: 'Take the test again',
    shA: 'A friend took the test and got ', shB: '. Which type are you?', cmp: 'Take the test and compare · ', find: 'Find your type',
    err: 'The test could not be loaded. Please refresh the page.', consult: ''
  };
  var ROOT = 'https://ragimoff.org', API = 'https://api.ragimoff.org';
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var Q = new URLSearchParams(location.search);

  var S_API = API + '/api/s', S_ON = /(^|\.)ragimoff\.org$/.test(location.hostname) && !navigator.webdriver;
  function sid(st, k) { try { var v = st.getItem(k); if (!v) { v = Math.random().toString(36).slice(2, 10) + Date.now().toString(36); st.setItem(k, v); } return v; } catch (e) { return ''; } }
  function ping(ev, t) {
    if (!S_ON) return;
    var b = JSON.stringify([{ t: t || 'click', v: sid(localStorage, 'rgm_vid'), s: sid(sessionStorage, 'rgm_sid'), p: location.pathname + location.search,
      l: LANG, r: document.referrer, us: Q.get('utm_source') || Q.get('s') || '', um: Q.get('utm_medium') || '', uc: Q.get('utm_campaign') || '',
      d: innerWidth < 700 ? 'mob' : innerWidth < 1100 ? 'tab' : 'desk', x: SLUG + ':' + ev }]);
    try { if (navigator.sendBeacon && navigator.sendBeacon(S_API, new Blob([b], { type: 'text/plain' }))) return; } catch (e) {}
    try { fetch(S_API, { method: 'POST', body: b, headers: { 'Content-Type': 'text/plain' }, keepalive: true, mode: 'cors', credentials: 'omit' }).catch(function () {}); } catch (e) {}
  }

  /* запрет копирования текста результата */
  function lockCopy() {
    var stop = function (e) { if (e.target.closest && e.target.closest('input,textarea')) return; e.preventDefault(); };
    ['copy', 'cut', 'contextmenu', 'selectstart', 'dragstart'].forEach(function (t) { document.addEventListener(t, stop); });
    document.addEventListener('keydown', function (e) {
      var k = (e.key || '').toLowerCase();
      if ((e.ctrlKey || e.metaKey) && 'acxspu'.indexOf(k) >= 0) { e.preventDefault(); }
    });
  }

  var D = null, i = 0, ans = [];
  function tname(s) { return s.type_name || s.name; }
  function levelOf(p) { var T = D.thresholds; if (T) return p >= T.high ? 'high' : p >= T.mid ? 'mid' : 'low';
    var L = D.levels; if (!L) return p <= 33 ? 'low' : p <= 66 ? 'mid' : 'high'; return p <= L.low.max_pct ? 'low' : p <= L.mid.max_pct ? 'mid' : 'high'; }
  function compute(a) {
    var sum = {}, n = {};
    D.questions.forEach(function (q, k) { if (a[k] == null) return; var v = q.reverse ? 4 - a[k] : a[k];
      sum[q.scale] = (sum[q.scale] || 0) + v; n[q.scale] = (n[q.scale] || 0) + 1; });
    return D.scales.map(function (s) { return n[s.id] ? Math.round(sum[s.id] / (4 * n[s.id]) * 100) : 0; });
  }
  function ranked(pct) {
    return D.scales.map(function (s, k) { return { s: s, p: pct[k], k: k }; })
      .sort(function (a, b) { return b.p - a.p || (a.s.ladder || a.k) - (b.s.ladder || b.k); });
  }
  function byId(id) { for (var k = 0; k < D.scales.length; k++) if (D.scales[k].id === id) return D.scales[k]; return null; }

  var PAL = ['#c9a54a', '#d77a61', '#6fa8dc', '#8fbf7f', '#b48ead', '#e0b05a', '#5fb3a8', '#d98fb0', '#9aa5ce', '#c7885c', '#7fb2d9', '#bfa36b'];
  function color(k) { return PAL[k % PAL.length]; }

  function renderResult(pct, shared) {
    var r = ranked(pct), t = r[0].s, ov = Math.round(pct.reduce(function (a, b) { return a + b; }, 0) / pct.length);
    var h = '<div class="sc-type" style="--tc:' + color(r[0].k) + '"><p class="sc-kicker">' + (shared ? T.friend : T.your) + '</p>' +
      '<h2 class="sc-h">' + esc(tname(t)) + '</h2>' + (t.tagline ? '<p class="sc-tag">' + quo(t.tagline, esc) + '</p>' : '') +
      '<p class="sc-ov" id="sc-rare">' + (t.ladder ? T.step(t.ladder, D.scales.length) : '') + T.type(r[0].k + 1, D.scales.length) + '</p></div>';
    if (D.levels) {
      var L = D.levels[levelOf(ov)];
      h += '<p class="sc-lvl"><b>' + esc(L.title) + '</b> · ' + T.overall + ' ' + ov + '%</p><p>' + esc(L.text) + '</p>';
    } else {
      var zone = '';
      (D.result_zones || []).forEach(function (z) { var a = String(z.ladder).split('-').map(Number); var b = a[1] || a[0]; if (t.ladder >= a[0] && t.ladder <= b) zone = z.text; });
      h += (zone ? '<p>' + esc(zone) + '</p>' : '') + '<p>' + esc(t.what) + '</p>';
    }
    h += '<ul class="sc-top">';
    r.slice(0, 3).forEach(function (x) { h += '<li><b>' + esc(tname(x.s)) + ' — ' + x.p + '%.</b> ' + esc(x.s[levelOf(x.p)]) + ' ' + esc(x.s.effect) + '</li>'; });
    h += '</ul>';
    if (D.thresholds) {
      var also = r.slice(3).filter(function (x) { return x.p >= D.thresholds.high; }).map(function (x) { return esc(tname(x.s)) + ' (' + x.p + '%)'; });
      if (also.length) h += '<p>' + T.also + also.join(', ') + '.</p>';
    }
    if (t.growth) h += '<p class="sc-growth">' + esc(t.growth) + '</p>';
    h += '<div class="sc-bars">';
    r.forEach(function (x) { h += '<div class="sc-bar"><span>' + esc(tname(x.s)) + '</span><i><b style="width:' + x.p + '%"></b></i><em>' + x.p + '%</em></div>'; });
    h += '</div>';
    return { html: h, top: r, ov: ov, type: tname(t), tag: t.tagline || '', code: t.id, k: r[0].k };
  }

  function quo(s, f) { s = String(s).replace(/^[“«]|[”»]$/g, ''); return AZ && s.indexOf('«') >= 0 ? f(s) : T.lq + f(s) + T.rq; }

  function fill(tpl, R) {
    return String(tpl || '').replace('{type}', R.type).replace('{tagline}', R.tag).replace('{top1}', R.type).replace('{test_url}', '').replace('{book_url}', '')
      .replace('{level}', R.type).replace('{overall}', R.ov).replace('{ladder}', R.top[0].s.ladder || '').replace(/\s+$/, '');
  }

  /* карточка результата: 1080×1920 для Stories */
  function wrap(x, text, max) { var words = String(text).split(' '), out = [], cur = ''; words.forEach(function (wd) { var t = (cur + ' ' + wd).trim(); if (x.measureText(t).width <= max) cur = t; else { if (cur) out.push(cur); cur = wd; } }); if (cur) out.push(cur); return out; }
  function card(R) {
    var w = 1080, h = 1920, c = document.createElement('canvas'); c.width = w; c.height = h; var x = c.getContext('2d'), col = color(R.k);
    var g = x.createRadialGradient(w / 2, h * 0.35, 40, w / 2, h / 2, h); g.addColorStop(0, '#222a3a'); g.addColorStop(1, '#0b0e14'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = col; x.fillRect(0, 0, w, 14);
    x.textAlign = 'center'; x.fillStyle = '#9b978e'; x.font = '46px ' + SERIF; x.fillText(AZ ? D.book.toLocaleUpperCase('az') : D.book.toUpperCase(), w / 2, 260);
    x.fillStyle = '#ece8df'; x.font = '54px ' + SERIF; x.fillText(T.mine, w / 2, 620);
    x.fillStyle = col; x.font = 'bold ' + (AZ ? 104 : 120) + 'px ' + SERIF;
    var y = 780; wrap(x, R.type, w - 140).forEach(function (l) { x.fillText(l, w / 2, y); y += 132; });
    if (R.tag) { x.fillStyle = '#d9d4c9'; x.font = 'italic 52px ' + SERIF; y += 20; wrap(x, quo(R.tag, String), w - 180).forEach(function (l) { x.fillText(l, w / 2, y); y += 66; }); }
    x.fillStyle = col; x.font = 'bold 50px system-ui, sans-serif'; x.fillText(T.whats, w / 2, h - 300);
    x.fillStyle = '#ece8df'; x.font = '48px system-ui, sans-serif'; x.fillText('ragimoff.org' + BASE + '/' + SLUG, w / 2, h - 220);
    return c;
  }

  function storyShare(R) {
    card(R).toBlob(function (b) {
      var f = new File([b], SLUG + '-' + R.code + '.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [f] })) {
        navigator.share({ files: [f], title: fill(D.share.og_title_template, R), text: fill(D.share.text_template, R) + ' ' + ROOT + BASE + '/' + SLUG + '.html' }).catch(function () {});
        return;
      }
      var a = document.createElement('a'); a.download = f.name; a.href = URL.createObjectURL(b); a.click();
      Array.prototype.forEach.call(document.querySelectorAll('.sc-hint'), function (m) { m.textContent = T.saved + 'ragimoff.org' + BASE + '/' + SLUG; });
    }, 'image/png');
  }

  function shareBlock(pct, R) {
    var url = ROOT + BASE + '/r/' + SLUG + '/' + R.code + '.html?p=' + pct.join('.') + '&s=share';
    var txt = fill(D.share.text_template, R), e = encodeURIComponent;
    var h = '<div class="sc-panel"><p class="sc-ph">' + T.ph + '</p><div class="sc-share">' +
      '<a class="fb" target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=' + e(url) + '">Facebook</a>' +
      '<button type="button" class="ig">Instagram Stories</button>' +
      '<a class="wa" target="_blank" rel="noopener" href="https://wa.me/?text=' + e(txt + ' ' + url) + '">WhatsApp</a>' +
      '<a class="x" target="_blank" rel="noopener" href="https://twitter.com/intent/tweet?url=' + e(url) + '&text=' + e(txt) + '">X</a>' +
      '<a class="li" target="_blank" rel="noopener" href="https://www.linkedin.com/sharing/share-offsite/?url=' + e(url) + '">LinkedIn</a>' +
      '<a class="tg" target="_blank" rel="noopener" href="https://t.me/share/url?url=' + e(url) + '&text=' + e(txt) + '">Telegram</a>' +
      (navigator.share ? '<button type="button" class="more">' + T.more + '</button>' : '') +
      '<button type="button" class="cp">' + T.copy + '</button></div><p class="sc-hint"></p></div>';
    return { html: h, url: url, txt: txt };
  }

  function bookBtn() {
    if (AZ) return '<p class="sc-cta">' + esc(D.cta) + '</p><div class="sc-two"><a class="sc-btn" id="sc-cons" href="' + esc(D.consult_link) + '">' + esc(T.consult) + '</a>' +
      '<a class="sc-btn sc-btn2" id="sc-book" href="' + esc(D.book_link) + '">' + esc(D.book_btn) + '</a></div>';
    return '<p class="sc-cta">' + esc(D.cta) + '</p><p><a class="sc-btn" id="sc-book" href="' + esc(D.book_link + (SHARED ? 'share' : 'test')) + '">Read “' + esc(D.book) + '” on Amazon</a></p>';
  }

  function showStart() {
    var vs = Q.get('vs'), f = vs && byId(vs);
    var h = (f ? '<p class="sc-vs">' + T.vsA + '<b>' + esc(tname(f)) + '</b>' + T.vsB + '</p>' : '') +
      '<h1 class="sc-title">' + esc(D.title) + '</h1><p class="sc-sub">' + esc(D.subtitle) + '</p><p>' + esc(D.intro) + '</p>' +
      '<p><button class="sc-btn" id="sc-go">' + T.start + D.questions.length + T.qs + '</button></p><p class="sc-note">' + esc(D.disclaimer) + '</p>';
    $('sc-app').innerHTML = h;
    $('sc-go').onclick = function () { i = 0; ans = []; ping('start'); showQ(); };
  }

  function showQ() {
    var q = D.questions[i];
    var h = '<div class="sc-prog"><i style="width:' + (i / D.questions.length * 100) + '%"></i></div>' +
      '<p class="sc-qn">' + T.qn(i + 1, D.questions.length) + '</p><p class="sc-q">' + esc(q.text) + '</p><div class="sc-opts">';
    D.answer_scale.forEach(function (a, k) { h += '<button type="button" class="sc-opt' + (ans[i] === k ? ' on' : '') + '" data-k="' + k + '">' + esc(a) + '</button>'; });
    h += '</div>' + (i > 0 ? '<p><button type="button" class="sc-back" id="sc-back">' + T.back + '</button></p>' : '');
    $('sc-app').innerHTML = h;
    Array.prototype.forEach.call(document.querySelectorAll('.sc-opt'), function (b) {
      b.onclick = function () { ans[i] = +b.getAttribute('data-k'); i++; if (i < D.questions.length) showQ(); else finish(); };
    });
    if ($('sc-back')) $('sc-back').onclick = function () { i--; showQ(); };
    window.scrollTo(0, 0);
  }

  function rarity(R) {
    fetch(API + '/api/promo/types?test=' + encodeURIComponent(SLUG)).then(function (r) { return r.json(); }).then(function (d) {
      if (!d || !d.ok || d.total < 30) return;
      var n = d.types[R.code] || 0, p = Math.max(1, Math.round(100 * n / d.total));
      var el = $('sc-rare'); if (el) el.textContent += T.rare(p);
    }).catch(function () {});
  }

  function finish() {
    var pct = compute(ans), R = renderResult(pct, false), S = shareBlock(pct, R);
    ping('done_' + R.code);
    var vs = Q.get('vs'), f = vs && byId(vs), cmp = '';
    if (f) { cmp = '<p class="sc-vs">' + T.you + '<b>' + esc(R.type) + '</b>' + T.fr + '<b>' + esc(tname(f)) + '</b>' + (f.id === R.code ? T.same : '') + '</p>'; ping('compare'); }
    $('sc-app').innerHTML = (AZ ? cmp + '<div class="sc-card sc-lock">' + R.html + '</div>' + bookBtn() + S.html :
      cmp + S.html + '<div class="sc-card sc-lock">' + R.html + '</div>' + S.html + bookBtn()) +
      '<p><button type="button" class="sc-back" id="sc-again">' + T.again + '</button></p><p class="sc-note">' + esc(D.disclaimer) + '</p>';
    wire(S, R);
    rarity(R);
    $('sc-again').onclick = function () { i = 0; ans = []; showStart(); };
    window.scrollTo(0, 0);
  }

  function wire(S, R) {
    var all = function (sel, fn) { Array.prototype.forEach.call(document.querySelectorAll(sel), fn); };
    all('.sc-share a', function (a) { a.addEventListener('click', function () { ping('share_' + a.className); }); });
    all('.sc-share .cp', function (b) { b.onclick = function () { if (navigator.clipboard) navigator.clipboard.writeText(S.url); b.textContent = T.copied; ping('share_copy'); }; });
    all('.sc-share .ig', function (b) { b.onclick = function () { ping('share_instagram'); storyShare(R); }; });
    all('.sc-share .more', function (b) { b.onclick = function () { ping('share_native'); navigator.share({ title: fill(D.share.og_title_template, R), text: S.txt, url: S.url }).catch(function () {}); }; });
    if ($('sc-book')) $('sc-book').addEventListener('click', function () { ping('read_book'); });
    if ($('sc-cons')) $('sc-cons').addEventListener('click', function () { ping('consult'); });
  }

  function showShared() {
    var p = (Q.get('p') || '').split('.').map(Number);
    var code = body.getAttribute('data-code') || '';
    var pct = (p.length === D.scales.length && p.every(function (x) { return x >= 0 && x <= 100; })) ? p : null;
    if (!pct) pct = D.scales.map(function (s) { return s.id === code ? 80 : 45; });
    var R = renderResult(pct, true), go = BASE + '/' + SLUG + '.html?s=friend&vs=' + encodeURIComponent(R.code);
    $('sc-app').innerHTML = '<p class="sc-vs">' + T.shA + '<b>' + esc(R.type) + '</b>' + T.shB + '</p>' +
      '<p><a class="sc-btn" href="' + go + '">' + T.cmp + D.questions.length + T.qs + '</a></p>' +
      '<div class="sc-card sc-lock">' + R.html + '</div>' +
      '<p><a class="sc-btn" href="' + go + '">' + T.find + '</a></p>' + bookBtn() +
      '<p class="sc-note">' + esc(D.disclaimer) + '</p>';
    if ($('sc-book')) $('sc-book').addEventListener('click', function () { ping('read_book'); });
    if ($('sc-cons')) $('sc-cons').addEventListener('click', function () { ping('consult'); });
    ping('shared_view', 'pv');
  }

  lockCopy();
  fetch('/test/data/' + (AZ ? 'az/' : '') + SLUG + '.json').then(function (r) { return r.json(); }).then(function (d) {
    D = d;
    if (SHARED) showShared(); else { showStart(); ping('open', 'pv'); }
  }).catch(function () { $('sc-app').innerHTML = '<p>' + T.err + '</p>'; });
})();
