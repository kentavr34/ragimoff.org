/* Тесты-самопроверки по книгам Кенана Рагимова (слово Кенана 13.12.2026).
   Одна страница — один тест: <body data-slug="guilt-virus">; данные — /test/data/<slug>.json.
   Страница результата, которой поделились: /test/r/<slug>/<code>.html?p=<проценты шкал через точку>.
   Там друзья видят результат того, кто поделился, и кнопку «пройти самому».
   Счётчик — статистика сайта api.ragimoff.org/api/s (как у теста demon), метки <slug>:open/start/done/share_…/read_book. */
(function () {
  'use strict';
  var body = document.body, SLUG = body.getAttribute('data-slug'), SHARED = body.getAttribute('data-shared') === '1';
  var ROOT = 'https://ragimoff.org';
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var Q = new URLSearchParams(location.search);

  var S_API = 'https://api.ragimoff.org/api/s', S_ON = /(^|\.)ragimoff\.org$/.test(location.hostname) && !navigator.webdriver;
  function sid(st, k) { try { var v = st.getItem(k); if (!v) { v = Math.random().toString(36).slice(2, 10) + Date.now().toString(36); st.setItem(k, v); } return v; } catch (e) { return ''; } }
  function ping(ev, t) {
    if (!S_ON) return;
    var b = JSON.stringify([{ t: t || 'click', v: sid(localStorage, 'rgm_vid'), s: sid(sessionStorage, 'rgm_sid'), p: location.pathname + location.search,
      l: 'en', r: document.referrer, us: Q.get('utm_source') || Q.get('s') || '', um: Q.get('utm_medium') || '', uc: Q.get('utm_campaign') || '',
      d: innerWidth < 700 ? 'mob' : innerWidth < 1100 ? 'tab' : 'desk', x: SLUG + ':' + ev }]);
    try { if (navigator.sendBeacon && navigator.sendBeacon(S_API, new Blob([b], { type: 'text/plain' }))) return; } catch (e) {}
    try { fetch(S_API, { method: 'POST', body: b, headers: { 'Content-Type': 'text/plain' }, keepalive: true, mode: 'cors', credentials: 'omit' }).catch(function () {}); } catch (e) {}
  }

  var D = null, i = 0, ans = [], order = [];

  function levelOf(p) { var T = D.thresholds; if (T) return p >= T.high ? 'high' : p >= T.mid ? 'mid' : 'low';
    var L = D.levels; if (!L) return p <= 33 ? 'low' : p <= 66 ? 'mid' : 'high'; return p <= L.low.max_pct ? 'low' : p <= L.mid.max_pct ? 'mid' : 'high'; }

  function compute(a) {
    var sum = {}, n = {};
    D.questions.forEach(function (q, k) {
      if (a[k] == null) return;
      var v = q.reverse ? 4 - a[k] : a[k];
      sum[q.scale] = (sum[q.scale] || 0) + v; n[q.scale] = (n[q.scale] || 0) + 1;
    });
    return D.scales.map(function (s) { return n[s.id] ? Math.round(sum[s.id] / (4 * n[s.id]) * 100) : 0; });
  }

  function ranked(pct) {
    return D.scales.map(function (s, k) { return { s: s, p: pct[k], k: k }; })
      .sort(function (a, b) { return b.p - a.p || (a.s.ladder || a.k) - (b.s.ladder || b.k); });
  }

  function codeOf(pct) {
    var r = ranked(pct), top = r[0].s.id;
    if (!D.levels) return top;
    var ov = Math.round(pct.reduce(function (a, b) { return a + b; }, 0) / pct.length);
    return top + '-' + levelOf(ov);
  }

  function renderResult(pct, shared) {
    var r = ranked(pct), ov = Math.round(pct.reduce(function (a, b) { return a + b; }, 0) / pct.length);
    var h = '';
    if (shared) h += '<p class="sc-kicker">A friend shared their result</p>';
    if (D.levels) {
      var L = D.levels[levelOf(ov)];
      h += '<h2 class="sc-h">' + esc(L.title) + '</h2><p class="sc-ov">Overall: ' + ov + '%</p><p>' + esc(L.text) + '</p>';
    } else {
      var t = r[0].s, zone = '';
      (D.result_zones || []).forEach(function (z) { var a = String(z.ladder).split('-').map(Number); var b = a[1] || a[0]; if (t.ladder >= a[0] && t.ladder <= b) zone = z.text; });
      h += '<h2 class="sc-h">' + (shared ? '' : 'Your relationship model: ') + esc(t.name) + (t.tagline ? ', ' + esc(t.tagline.charAt(0).toLowerCase() + t.tagline.slice(1)) : '') + '</h2>' +
        '<p class="sc-ov">' + (t.ladder ? 'Step ' + t.ladder + ' of ' + D.scales.length + ' · ' : '') + r[0].p + '%</p>' + (zone ? '<p>' + esc(zone) + '</p>' : '') +
        '<p>' + esc(t.what) + '</p>';
    }
    h += '<ul class="sc-top">';
    r.slice(0, 3).forEach(function (x) {
      var lv = levelOf(x.p);
      h += '<li><b>' + esc(x.s.name) + ' — ' + x.p + '%.</b> ' + esc(x.s[lv]) + ' ' + esc(x.s.effect) + '</li>';
    });
    h += '</ul>';
    if (D.thresholds) {
      var also = r.slice(3).filter(function (x) { return x.p >= D.thresholds.high; }).map(function (x) { return esc(x.s.name) + ' (' + x.p + '%)'; });
      if (also.length) h += '<p>Also active in your life: ' + also.join(', ') + '.</p>';
    }
    if (r[0].s.growth) h += '<p class="sc-growth">' + esc(r[0].s.growth) + '</p>';
    h += '<div class="sc-bars">';
    r.forEach(function (x) { h += '<div class="sc-bar"><span>' + esc(x.s.name) + '</span><i><b style="width:' + x.p + '%"></b></i><em>' + x.p + '%</em></div>'; });
    h += '</div>';
    return { html: h, top: r, ov: ov, level: D.levels ? D.levels[levelOf(ov)].title : r[0].s.name };
  }

  function fill(t, R) {
    return t.replace('{test_url}', '').replace('{book_url}', '').replace('{ladder}', R.top[0].s.ladder || '').replace('{level}', R.level).replace('{overall}', R.ov).replace('{top1}', R.top[0].s.name)
      .replace('{top2}', R.top[1].s.name).replace('{top3}', R.top[2].s.name);
  }

  function shareBlock(pct, R) {
    var url = ROOT + '/test/r/' + SLUG + '/' + codeOf(pct) + '.html?p=' + pct.join('.') + '&s=share';
    var txt = fill(D.share.text_template, R), e = encodeURIComponent;
    var h = '<p class="sc-sh">Share your result — your friends will see it and can take the test too:</p><div class="sc-share">' +
      '<a target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=' + e(url) + '">Facebook</a>' +
      '<a target="_blank" rel="noopener" href="https://t.me/share/url?url=' + e(url) + '&text=' + e(txt) + '">Telegram</a>' +
      '<a target="_blank" rel="noopener" href="https://wa.me/?text=' + e(txt + ' ' + url) + '">WhatsApp</a>' +
      '<a target="_blank" rel="noopener" href="https://twitter.com/intent/tweet?url=' + e(url) + '&text=' + e(txt) + '">X</a>' +
      '<button type="button" id="sc-copy">Copy link</button></div>';
    return { html: h, url: url };
  }

  function bookBtn() {
    return '<p class="sc-cta">' + esc(D.cta) + '</p><p><a class="sc-btn" id="sc-book" href="' + esc(D.book_link + (SHARED ? 'share' : 'test')) + '">Read “' + esc(D.book) + '” on Amazon</a></p>';
  }

  function showStart() {
    var h = '<h1 class="sc-title">' + esc(D.title) + '</h1><p class="sc-sub">' + esc(D.subtitle) + '</p><p>' + esc(D.intro) + '</p>' +
      '<p><button class="sc-btn" id="sc-go">Start the test · ' + D.questions.length + ' questions</button></p><p class="sc-note">' + esc(D.disclaimer) + '</p>';
    $('sc-app').innerHTML = h;
    $('sc-go').onclick = function () { i = 0; ans = []; ping('start'); showQ(); };
  }

  function showQ() {
    var q = D.questions[i];
    var h = '<div class="sc-prog"><i style="width:' + (i / D.questions.length * 100) + '%"></i></div>' +
      '<p class="sc-qn">Question ' + (i + 1) + ' of ' + D.questions.length + '</p><p class="sc-q">' + esc(q.text) + '</p><div class="sc-opts">';
    D.answer_scale.forEach(function (a, k) { h += '<button type="button" class="sc-opt' + (ans[i] === k ? ' on' : '') + '" data-k="' + k + '">' + esc(a) + '</button>'; });
    h += '</div>' + (i > 0 ? '<p><button type="button" class="sc-back" id="sc-back">← Back</button></p>' : '');
    $('sc-app').innerHTML = h;
    Array.prototype.forEach.call(document.querySelectorAll('.sc-opt'), function (b) {
      b.onclick = function () { ans[i] = +b.getAttribute('data-k'); i++; if (i < D.questions.length) showQ(); else finish(); };
    });
    if ($('sc-back')) $('sc-back').onclick = function () { i--; showQ(); };
    window.scrollTo(0, 0);
  }

  function finish() {
    var pct = compute(ans), R = renderResult(pct, false), S = shareBlock(pct, R);
    ping('done_' + codeOf(pct));
    $('sc-app').innerHTML = '<div class="sc-card">' + R.html + '</div>' + S.html + bookBtn() +
      '<p><button type="button" class="sc-back" id="sc-again">Take the test again</button></p><p class="sc-note">' + esc(D.disclaimer) + '</p>';
    wire(S.url);
    $('sc-again').onclick = function () { i = 0; ans = []; showStart(); };
    window.scrollTo(0, 0);
  }

  function wire(url) {
    Array.prototype.forEach.call(document.querySelectorAll('.sc-share a'), function (a) { a.addEventListener('click', function () { ping('share_' + a.textContent); }); });
    if ($('sc-copy')) $('sc-copy').onclick = function () { if (navigator.clipboard) navigator.clipboard.writeText(url); $('sc-copy').textContent = 'Link copied'; ping('share_copy'); };
    if ($('sc-book')) $('sc-book').addEventListener('click', function () { ping('read_book'); });
  }

  function showShared() {
    var p = (Q.get('p') || '').split('.').map(Number);
    var pct = (p.length === D.scales.length && p.every(function (x) { return x >= 0 && x <= 100; })) ? p : null;
    if (!pct) { // ссылка без процентов — показываем результат по коду страницы
      var code = body.getAttribute('data-code') || '', top = code.split('-')[0], lv = code.split('-')[1] || 'high';
      var base = { low: 20, mid: 50, high: 80 }[lv];
      pct = D.scales.map(function (s) { return s.id === top ? Math.min(100, base + 10) : base - 10; });
    }
    var R = renderResult(pct, true);
    $('sc-app').innerHTML = '<div class="sc-card">' + R.html + '</div>' +
      '<p><a class="sc-btn" href="/test/' + SLUG + '.html?s=friend">Take the test yourself · ' + D.questions.length + ' questions</a></p>' + bookBtn() +
      '<p class="sc-note">' + esc(D.disclaimer) + '</p>';
    wire('');
    ping('shared_view', 'pv');
  }

  fetch('/test/data/' + SLUG + '.json').then(function (r) { return r.json(); }).then(function (d) {
    D = d;
    if (SHARED) showShared(); else { showStart(); ping('open', 'pv'); }
  }).catch(function () { $('sc-app').innerHTML = '<p>The test could not be loaded. Please refresh the page.</p>'; });
})();
