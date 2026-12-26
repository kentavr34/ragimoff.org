/* soc-test.js — полоска «Бесплатный тест» на главной (слово Кенана 26.12.2026: «Да, поставить»).
   Видят её только гости из Instagram и TikTok: ссылка в шапке профиля там ведёт на главную, а теста на ней не видно.
   Остальным посетителям, роботам и сборщику снимков (build_static.py) страница показывается без изменений.
   Подключается в <head> ДО geo-lang.js: тот может перевести на /az/ или /en/, и источник перехода потеряется.
   Русского теста нет — на русской странице полоски нет. Крестик убирает полоску до конца визита.
   Метки переходов: main-ig-az, main-ig-en, main-tt-az, main-tt-en. */
(function () {
  var UA = navigator.userAgent || '';
  if (navigator.webdriver || /bot|crawl|spider|slurp|lighthouse|headless|preview|facebookexternalhit/i.test(UA)) return;
  var get = function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } };
  var set = function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} };

  var host = ''; try { host = document.referrer ? new URL(document.referrer).hostname : ''; } catch (e) {}
  var src = /(^|\.)instagram\.com$/.test(host) || /Instagram/.test(UA) || /[?&]utm_source=ig(&|$)/.test(location.search) ? 'ig'
    : /(^|\.)tiktok\.com$/.test(host) || /musical_ly|BytedanceWebview|TikTok/i.test(UA) ? 'tt' : '';
  if (src) set('rgm_soc', src); else src = get('rgm_soc');
  if ((src !== 'ig' && src !== 'tt') || get('rgm_soc_off')) return;

  var T = {
    az: { k: 'Pulsuz test', q: 'Sizdə hansı günahkarlıq virusu yaşayır?', b: 'Başla', x: 'Bağla', u: '/az/test/guilt-virus.html' },
    en: { k: 'Free test', q: 'Which guilt virus lives in you?', b: 'Start', x: 'Close', u: '/test/guilt-virus.html' },
  };
  var root = document.documentElement, bar = null;

  function css() {
    var s = document.createElement('style');
    s.textContent = '.soct{position:fixed;left:0;right:0;top:0;z-index:41;height:64px;display:flex;align-items:center;background:#C9A961;color:#0B0D12;font-family:Inter,system-ui,sans-serif}'
      + '.soct[hidden]{display:none}'
      + '.soct__a{flex:1 1 auto;min-width:0;height:100%;display:flex;align-items:center;justify-content:center;gap:14px;padding:0 0 0 16px;color:inherit;text-decoration:none}'
      + '.soct__t{min-width:0;font-size:14px;line-height:1.25}.soct__t b{display:block;font-size:12px;font-weight:600}'
      + '.soct__b{flex:0 0 auto;padding:10px 16px;border-radius:99px;background:#0B0D12;color:#F2EDE3;font-size:14px;line-height:1;font-weight:600}'
      + '.soct__x{flex:0 0 44px;height:64px;border:0;background:none;color:inherit;font-size:22px;line-height:1;cursor:pointer}'
      + '.soct__a:focus-visible,.soct__x:focus-visible{outline:2px solid #0B0D12;outline-offset:-4px}'
      + 'html.has-soct .mob{top:64px}html.has-soct .head{top:64px}html.has-soct .head.is-hidden{transform:translateY(calc(-110% - 64px))}'
      + '@media(min-width:700px){.soct__t{font-size:16px}.soct__t b{display:inline;font-size:16px;margin-right:8px}}';
    document.head.appendChild(s);
  }
  function draw() {
    var t = T[root.lang];
    root.classList.toggle('has-soct', !!t);
    bar.hidden = !t;
    if (!t) return;
    bar.querySelector('.soct__a').href = t.u + '?s=main-' + src + '-' + root.lang;
    bar.querySelector('b').textContent = t.k;
    bar.querySelector('.soct__q').textContent = t.q;
    bar.querySelector('.soct__b').textContent = t.b;
    bar.querySelector('.soct__x').setAttribute('aria-label', t.x);
  }
  function start() {
    css();
    bar = document.createElement('div');
    bar.className = 'soct';
    bar.innerHTML = '<a class="soct__a"><span class="soct__t"><b></b><span class="soct__q"></span></span><span class="soct__b"></span></a><button class="soct__x" type="button">×</button>';
    bar.querySelector('.soct__x').addEventListener('click', function () { set('rgm_soc_off', '1'); bar.remove(); root.classList.remove('has-soct'); mo.disconnect(); });
    document.body.insertBefore(bar, document.body.firstChild);
    var mo = new MutationObserver(draw);                       /* переключатель языка меняет lang на месте */
    mo.observe(root, { attributes: true, attributeFilter: ['lang'] });
    draw();
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
