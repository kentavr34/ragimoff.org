"""Закладки, место чтения, копирование и подсказки в читалке (слово Кенана 30.12.2026). Запуск один раз из корня сайта: python _tools/patch_zakladki_20261230.py
Копии до правки — _agent/archive/before_zakladki_20261230/. Повторный запуск останавливается: замена не найдена."""
import io


def ed(p, pairs):
    t = io.open(p, encoding='utf-8', newline='').read(); crlf = '\r\n' in t; t = t.replace('\r\n', '\n')
    for a, b in pairs:
        assert t.count(a) == 1, (p, t.count(a), a[:90]); t = t.replace(a, b)
    return p, t.replace('\n', '\r\n') if crlf else t


out = []
out.append(ed('assets/js/bookmarks.js', [
    ("let old = null; try { old = localStorage.getItem('r11_app_old'); } catch (e) {}",
     "const old = ss.get('r11_app_old'); let seen = 0; try { seen = +localStorage.getItem('r11_app_upd') || 0; } catch (e) {}   /* r11_app_old ставит 404.html: прежний стартовый адрес приложения */"),
    ("if (home && app() && old && Date.now() - (+old || 0) > 2592e5) {", "if (home && old && Date.now() - seen > 2592e5) {"),
    ("localStorage.setItem('r11_app_old', String(Date.now()))", "localStorage.setItem('r11_app_upd', String(Date.now()))"),
    ("p = document.createElement('div'); p.className = 'bmk';", "p = document.createElement('div'); p.className = 'bmk'; p.setAttribute('data-keep-href', '');"),
    ("b.className = 'app-bar bmk-bar';", "b.className = 'app-bar bmk-bar'; b.setAttribute('data-keep-href', '');"),
]))
out.append(ed('404.html', [
    ("if (/^\\/test\\/nocturne(\\/|$)/.test(p)) to = '/index.html' + location.search;",
     "if (/^\\/test\\/nocturne(\\/|$)/.test(p)) { to = '/index.html' + location.search; try { sessionStorage.setItem('r11_app_old', '1'); } catch (e) {} }   /* 30.12.2026: по этой метке bookmarks.js предложит версию 1.1 */"),
]))
out.append(ed('assets/js/chrome.js', [
    ("import { initCartIcon } from './cart.js?v=12291955';", "import { initCartIcon } from './cart.js?v=12291955';\nimport { initMarks } from './bookmarks.js?v=12291955';"),
    ("initCartIcon(() => lang); initApp(() => lang);", "initCartIcon(() => lang); initMarks(() => lang); initApp(() => lang);"),
]))
out.append(ed('assets/js/site.js', [
    ("import { initCartIcon } from './cart.js?v=12291955';", "import { initCartIcon } from './cart.js?v=12291955';\nimport { initMarks } from './bookmarks.js?v=12291955';"),
    ("initCartIcon(() => lang); initApp(() => lang);", "initCartIcon(() => lang); initMarks(() => lang); initApp(() => lang);"),
]))

SEL = "'#rdChap .rdr__ch > *, #rdChap .rdr__body p, #rdChap .rdr__body li, #rdChap .rdr__body tr, #rdChap .rdr__body h2, #rdChap .rdr__body h3, #rdChap .rdr__body h4'"
NEW = r'''
/* ЗАКЛАДКИ, МЕСТО ЧТЕНИЯ, КОПИРОВАНИЕ, ПОДСКАЗКИ (слово Кенана 30.12.2026, со слов студентов). Хранение и панель — bookmarks.js. */
const W = {
  ru: { add: 'Поставить закладку', rem: 'Убрать закладку', ok: 'Закладка поставлена', bad: 'Не удалось сохранить: память браузера закрыта или заполнена', all: 'Все закладки', here: 'Продолжаем с места, где вы остановились', top: 'В начало главы', copy: 'Копировать', copied: 'Скопировано', nocopy: 'Не удалось скопировать', mark: 'В закладки',
        ht: 'Как удобнее читать', h: ['Размер букв — попробуйте прямо здесь', 'Закладка на этом месте — одним нажатием', 'Все ваши закладки: открыть или удалить', 'Выделите текст — появится кнопка «Копировать»', 'Листайте главы вбок. Экран можно повернуть'], hs: 'Место, где вы остановились, запоминается само.', hk: 'Понятно' },
  az: { add: 'Əlfəcin qoyun', rem: 'Əlfəcini götürün', ok: 'Əlfəcin qoyuldu', bad: 'Yadda saxlamaq mümkün olmadı: brauzerin yaddaşı bağlıdır və ya doludur', all: 'Bütün əlfəcinlər', here: 'Dayandığınız yerdən davam edirik', top: 'Fəslin əvvəlinə', copy: 'Kopyalayın', copied: 'Kopyalandı', nocopy: 'Kopyalamaq mümkün olmadı', mark: 'Əlfəcinlərə',
        ht: 'Necə daha rahat oxumalı', h: ['Hərflərin ölçüsü — elə burada yoxlayın', 'Bu yerə əlfəcin — bir toxunuşla', 'Bütün əlfəcinləriniz: açın və ya silin', 'Mətni seçin — «Kopyalayın» düyməsi görünəcək', 'Fəsilləri yana sürüşdürün. Ekranı çevirmək olar'], hs: 'Dayandığınız yer özü yadda qalır.', hk: 'Aydındır' },
  en: { add: 'Add a bookmark', rem: 'Remove the bookmark', ok: 'Bookmark added', bad: 'Could not save: browser storage is blocked or full', all: 'All bookmarks', here: 'Continuing from where you stopped', top: 'To the start of the chapter', copy: 'Copy', copied: 'Copied', nocopy: 'Could not copy', mark: 'Bookmark',
        ht: 'Reading tips', h: ['Text size — try it right here', 'Bookmark this place with one tap', 'All your bookmarks: open or delete', 'Select text and a Copy button appears', 'Swipe sideways to change chapters. You can rotate the screen'], hs: 'The place where you stopped is remembered automatically.', hk: 'Got it' },
  tr: { add: 'Yer imi koy', rem: 'Yer imini kaldır', ok: 'Yer imi kondu', bad: 'Kaydedilemedi: tarayıcı belleği kapalı veya dolu', all: 'Tüm yer imleri', here: 'Kaldığınız yerden devam ediyoruz', top: 'Bölümün başına', copy: 'Kopyala', copied: 'Kopyalandı', nocopy: 'Kopyalanamadı', mark: 'Yer imi',
        ht: 'Daha rahat okumak için', h: ['Yazı boyutu — hemen burada deneyin', 'Bu yere tek dokunuşla yer imi', 'Tüm yer imleriniz: açın veya silin', 'Metni seçin, «Kopyala» düğmesi çıkar', 'Bölümler arasında yana kaydırın. Ekranı çevirebilirsiniz'], hs: 'Kaldığınız yer kendiliğinden hatırlanır.', hk: 'Anladım' },
};
const w = () => W[lang] || W[site] || W.ru;
const blocks = () => $$(SEL);
const snip = el => el.textContent.replace(/\s+/g, ' ').trim().slice(0, 90);
const rec = (el, f) => { const x = toc()[cur - 1] || {}; return { b: bid, l: lang, p: x.id || '', c: cur, i: Math.max(0, blocks().indexOf(el)), f: +(f || 0).toFixed(3), s: snip(el), ct: x.t || '', bt: B.t[lang] || '' }; };
const hereRec = () => { if (!cur || !$('#rdChap .rdr__body') || $('#rdChap .rdr__load')) return null; const m = scrollY > 40 ? topLine() : null, el = m ? m.el : blocks()[0]; return el ? rec(el, m ? m.f : 0) : null; };
/* абзац закладки: по номеру, а если книгу с тех пор исправили — по началу абзаца, ближайший к прежнему номеру */
function blockOf(r) {
  const a = blocks(); if (!a.length) return null;
  if (a[r.i] && (!r.s || snip(a[r.i]) === r.s)) return a[r.i];
  const k = String(r.s || '').slice(0, 40), h = k ? a.filter(x => snip(x).slice(0, 40) === k) : [];
  return h.length ? h.reduce((p, x) => Math.abs(a.indexOf(x) - r.i) < Math.abs(a.indexOf(p) - r.i) ? x : p) : a[Math.min(r.i || 0, a.length - 1)];
}
function toPlace(r) {
  const el = blockOf(r); if (!el || !(r.i > 0 || r.f > 0)) return false;
  const m = { el, f: r.f || 0, d: 0 }, go = () => { if (el.getBoundingClientRect().height) toLine(m); };
  go(); const y = scrollY; setTimeout(() => { if (Math.abs(scrollY - y) < 4) go(); progress(); }, 300);   /* шрифт и картинки догрузились */
  return true;
}
const chapOf = r => (r.p && idxById(r.p)) || (+r.c || 0);
/* запомнить место: после остановки прокрутки и при сворачивании приложения */
let lastT = 0;
const keepPlace = () => { const r = B && hereRec(); if (r) lastSet(r); };
addEventListener('scroll', () => { clearTimeout(lastT); lastT = setTimeout(() => { keepPlace(); markState(); }, 400); }, { passive: true });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') keepPlace(); });
addEventListener('pagehide', keepPlace);

/* закладки этой главы, видимые сейчас на экране */
const mine = () => marks().filter(m => m.b === bid && m.l === lang && chapOf(m) === cur);
const seenMarks = () => { const t = $('#rdBar').getBoundingClientRect().bottom, z = innerHeight; return mine().filter(m => { const el = blockOf(m); if (!el) return false; const r = el.getBoundingClientRect(); return r.height && r.bottom > t + 2 && r.top < z; }); };
function markState() {
  const on = cur > 0 && seenMarks().length > 0;
  $$('[data-rd-mark]').forEach(b => { b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', on ? w().rem : w().add); b.title = on ? w().rem : w().add; });
}
function markPaint() { $$('#rdChap .rd-mk').forEach(x => x.classList.remove('rd-mk')); if (cur) mine().forEach(m => { const el = blockOf(m); if (el && el.tagName !== 'TR') el.classList.add('rd-mk'); }); markState(); }
onMarks(() => { if (B) markPaint(); });
function markToggle() {
  const on = seenMarks();
  if (on.length) { on.forEach(m => markDel(m.id)); toast(TX[lang] ? TX[lang].gone : TX.ru.gone, (TX[lang] || TX.ru).undo, () => on.forEach(markBack)); return; }
  const r = hereRec(); if (r) toast(markAdd(r) ? w().ok : w().bad, w().all, openPanel);
}

let toastT = 0;
function toast(text, act, fn) {
  let b = $('#rdToast'); if (!b) { b = document.createElement('div'); b.id = 'rdToast'; b.className = 'rdr__toast'; b.setAttribute('role', 'status'); document.body.appendChild(b); void b.offsetHeight; }
  b.innerHTML = `<span>${esc(text)}</span>${act ? `<button type="button">${esc(act)}</button>` : ''}`;
  const off = () => b.classList.remove('is-in'); if (act) b.querySelector('button').onclick = () => { off(); fn(); };
  b.classList.add('is-in'); clearTimeout(toastT); toastT = setTimeout(off, 6000);
}

/* кнопки чтения: на компьютере — в шапке, на телефоне и планшете — внизу под большим пальцем (уходят при чтении вниз, возвращаются при движении вверх) */
const toolMark = () => `<button type="button" class="rdr__mk" data-rd-mark aria-pressed="false">${ICO.mark}</button><button type="button" class="rdr__mk" data-rd-marks aria-label="${esc(w().all)}" title="${esc(w().all)}">${ICO.list}</button>`;
function dock() {
  let d = $('#rdDock'); if (!d) { d = document.createElement('div'); d.id = 'rdDock'; d.className = 'rdr__dock'; d.setAttribute('role', 'toolbar'); document.body.appendChild(d); }
  d.innerHTML = `<button type="button" data-fs="m" aria-label="${esc(u().fs)} −">A−</button><button type="button" data-fs="p" aria-label="${esc(u().fs)} +">A+</button>` + toolMark(); markState();
}
let dy = 0, dl = 0;
addEventListener('scroll', () => { const y = scrollY, k = y - dl; dl = y; if ((k > 0) !== (dy > 0)) dy = 0; dy += k; const end = innerHeight + y > document.documentElement.scrollHeight - 80; if (y < 80 || dy < -24 || end) document.body.classList.remove('rd-dock-off'); else if (dy > 60 && Date.now() > quiet && !document.body.classList.contains('rd-hint')) document.body.classList.add('rd-dock-off'); }, { passive: true });

/* выделил текст — «Копировать» и «В закладки»; скопированное уходит с подписью автора (обработчик copy выше) */
let selT = 0, selTxt = '', selEl = null;
function selBar() {
  const s = getSelection(), a = s && s.rangeCount ? s.getRangeAt(0).startContainer : null, box = $('#rdChap .rdr__body'), n = a && (a.nodeType === 1 ? a : a.parentElement);
  let b = $('#rdSel'); const ok = !!s && !s.isCollapsed && !!box && !!n && box.contains(n) && String(s).trim().length > 1;
  document.body.classList.toggle('rd-sel', ok);
  if (!ok) return;
  selTxt = String(s).replace(/\s+/g, ' ').trim(); selEl = n.closest('p, li, tr, h2, h3, h4') || blocks()[0];
  if (!b) {
    b = document.createElement('div'); b.id = 'rdSel'; b.className = 'rdr__sel'; b.setAttribute('role', 'toolbar'); document.body.appendChild(b);
    b.addEventListener('pointerdown', e => e.preventDefault()); b.addEventListener('mousedown', e => e.preventDefault());   /* выделение не должно сняться */
    b.addEventListener('click', e => {
      if (e.target.closest('[data-sel="copy"]')) copySel();
      else if (e.target.closest('[data-sel="mark"]') && selEl) { const r = rec(blocks().indexOf(selEl) < 0 ? blocks()[0] : selEl, 0); r.q = selTxt.slice(0, 160); getSelection().removeAllRanges(); toast(markAdd(r) ? w().ok : w().bad, w().all, openPanel); }
    });
  }
  b.innerHTML = `<button type="button" data-sel="copy">${esc(w().copy)}</button><button type="button" data-sel="mark">${esc(w().mark)}</button>`;
}
async function copySel() {
  const txt = String(getSelection()); let ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
  if (!ok) { try { await navigator.clipboard.writeText(txt + copyTail()); ok = true; } catch (e) {} }
  if (ok) getSelection().removeAllRanges(); toast(ok ? w().copied : w().nocopy);
}
document.addEventListener('selectionchange', () => { clearTimeout(selT); selT = setTimeout(selBar, 220); });

/* подсказка о возможностях: сама — один раз, при первом открытии главы; потом — из панели закладок */
function hint() {
  if ($('#rdHint')) return; const t = w(), d = document.createElement('div'); d.id = 'rdHint'; d.className = 'rdr__hint'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-labelledby', 'rdHintT');
  const ic = [`<span class="rdr__ha"><button type="button" data-fs="m" aria-label="${esc(u().fs)} −">A−</button><button type="button" data-fs="p" aria-label="${esc(u().fs)} +">A+</button></span>`, ICO.mark, ICO.list, `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M9 9h10v11H9zM15 9V4H5v11h4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>`, `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 12h16M8 8l-4 4 4 4M16 8l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`];
  const touch = matchMedia('(pointer: coarse)').matches;
  d.innerHTML = `<h2 id="rdHintT">${esc(t.ht)}</h2><ul>${t.h.map((x, i) => i === 4 && !touch ? '' : `<li><i>${ic[i]}</i><span>${esc(x)}</span></li>`).join('')}</ul><p>${esc(t.hs)}</p><button type="button" class="btn btn--sm" data-hint-ok>${esc(t.hk)}</button>`;
  document.body.appendChild(d); document.body.classList.remove('rd-dock-off'); document.body.classList.add('rd-hint'); store.set('r11_rd_hint', '1');
  setTimeout(() => { const b = d.querySelector('[data-hint-ok]'); if (b) b.focus({ preventScroll: true }); }, 60);
}
const hintOff = () => { const d = $('#rdHint'); if (d) { d.remove(); document.body.classList.remove('rd-hint'); } };
let hintT = 0;
function hintFirst() { if (store.get('r11_rd_hint') || hintT || navigator.webdriver) return; hintT = setTimeout(() => { hintT = 0; if (cur > 0 && !store.get('r11_rd_hint')) hint(); }, 1200); }

setPanel({ lang: () => lang, help: () => { if (cur < 1) show(1, true).then(hint); else hint(); },
  go: r => { if (r.b !== bid || r.l !== lang) return false; const k = chapOf(r); if (!k) return false; document.body.classList.remove('rd-toc-open'); show(k, k !== cur, '', r); return true; } });
document.addEventListener('click', e => {
  if (e.target.closest('[data-rd-mark]')) { markToggle(); return; }
  if (e.target.closest('[data-rd-marks]')) { document.body.classList.remove('rd-toc-open'); openPanel(); return; }
  if (e.target.closest('[data-hint-ok]')) hintOff();
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') hintOff(); });
/* читалка целиком — в память приложения: закладка откроется и без интернета, если глава уже читалась */
if ('serviceWorker' in navigator && navigator.serviceWorker.controller) setTimeout(() => { fetch('/read.html', { headers: { Accept: 'text/html' } }).catch(() => {}); }, 3000);
'''.replace('$$(SEL)', '$$(' + SEL + ')')

out.append(ed('assets/js/reader.js', [
    ("import { initChrome, esc } from './chrome.js?v=12291955';",
     "import { initChrome, esc } from './chrome.js?v=12291955';\nimport { marks, markAdd, markDel, markBack, onMarks, lastOf, lastSet, openPanel, setPanel, TX, ICO } from './bookmarks.js?v=12291955';"),
    # подпись к скопированному — одна на оба способа копирования
    ("/* скопированный из книги текст уходит с подписью автора и ссылкой на источник */\n",
     "/* скопированный из книги текст уходит с подписью автора и ссылкой на источник */\nconst copyTail = () => { const L = law(); return `\\n\\n— ${L.by}${B && B.t && B.t[lang] ? ', «' + B.t[lang] + '»' : ''}. ${L.src}: ${location.origin}${location.pathname}`; };\n"),
    ("  const L = law(), tail = `\\n\\n— ${L.by}${B && B.t && B.t[lang] ? ', «' + B.t[lang] + '»' : ''}. ${L.src}: ${location.origin}${location.pathname}`;\n  e.clipboardData.setData('text/plain', txt + tail);",
     "  e.clipboardData.setData('text/plain', txt + copyTail());"),
    # адрес без языка терял язык книги при обновлении страницы
    ("encodeURIComponent(toc()[i - 1].id) : '&c=' + i);\n/* на постоянной", "encodeURIComponent(toc()[i - 1].id) : '&c=' + i) + (lang !== site ? '&l=' + lang : '');\n/* на постоянной"),
    ("<button type=\"button\" id=\"rdTocB\" class=\"rdr__menu\"", "${toolMark()}<button type=\"button\" id=\"rdTocB\" class=\"rdr__menu\""),
    ("aria-label=\"${esc(t.fs)} +\">A+</button></span>`; }\n", "aria-label=\"${esc(t.fs)} +\">A+</button></span>`\n      + `<button type=\"button\" class=\"rdr__bml\" data-rd-marks>${ICO.mark}<span>${esc((TX[lang] || TX.ru).h)}</span></button>`; }\n"),
    ("  const t = u(), saved = +(store.get(posKey()) || 0);\n", "  const t = u(), lr = lastOf(bid), saved = (lr && lr.l === lang && chapOf(lr)) || +(store.get(posKey()) || 0);\n"),
    ("<button type=\"button\" class=\"btn\" data-go=\"${saved > 0 && saved <= N() ? saved : 1}\">", "<button type=\"button\" class=\"btn\" data-cont data-go=\"${saved > 0 && saved <= N() ? saved : 1}\">"),
    ("  renderTocs(); lawNote();\n", "  renderTocs(); lawNote(); dock();\n"),
    ("async function show(i, push, hash) {\n  const my = ++turn, t = u();\n", "/* at — место внутри главы: закладка или запомненное место чтения */\nasync function show(i, push, hash, at) {\n  const my = ++turn, t = u(); clearTimeout(lastT); if (cur > 0) keepPlace();\n"),
    ("  scrollTo(0, 0); if (hash && cur) anchor(hash); progress();\n}", "  scrollTo(0, 0); if (hash && cur) anchor(hash); else if (at && cur) toPlace(at); progress();\n  document.body.classList.remove('rd-dock-off'); if (cur) { clearTimeout(lastT); lastT = setTimeout(keepPlace, 700); markPaint(); hintFirst(); }\n}"),
    ("    if (init) show(Math.min(oldCh ? +oldCh : startIdx(), N()), false, oldCh ? '' : location.hash); else show(keep ? (idxById(keep) || cur) : cur, false);",
     """    if (!init) { const m = hereRec(); show(keep ? (idxById(keep) || cur) : cur, false, '', m && m.l === lang ? m : null); return; }
    /* 30.12.2026: вход в книгу. z — открыть закладку (номер) или запомненное место (last). Вход «с начала книги» (кнопка «Читать» на странице
       книги ведёт на index) и повторное открытие той же главы — на то место, где читатель остановился. */
    const z = q.get('z'), lr = lastOf(bid), mk = z && z !== 'last' ? marks().find(x => x.id === z) : null, same = lr && lr.l === lang ? lr : null;
    let at = mk || (z === 'last' ? same : null), to = Math.min(oldCh ? +oldCh : startIdx(), N());
    if (!at && !oldCh && !location.hash && same) { const k = chapOf(same); if (k && k <= N() && (k === to || /\\/read\\/[\\w-]+\\/(index(\\.html)?)?$/.test(location.pathname))) at = same; }
    if (at && chapOf(at) && chapOf(at) <= N()) { await show(chapOf(at), false, '', at); if (!mk && (at.i > 2 || chapOf(at) > 1)) toast(w().here, w().top, () => scrollTo(0, 0)); }
    else show(to, false, oldCh ? '' : location.hash);"""),
    ("const go = e.target.closest('[data-go]'); if (go) { e.preventDefault(); show(+go.dataset.go, true); return; }",
     "const go = e.target.closest('[data-go]'); if (go) { e.preventDefault(); const lr = go.hasAttribute('data-cont') ? lastOf(bid) : null; show(+go.dataset.go, true, '', lr && lr.l === lang && chapOf(lr) === +go.dataset.go ? lr : null); return; }"),
    ("  const s = +(store.get(posKey()) || 0); show(s > 0 && s <= N() ? s : 1, true);   /* титул", "  const cb = $('#rdTitle [data-cont]'); if (cb) cb.click();   /* титул"),
    ("if (!B || e.touches.length > 1 || !el || ", "if (!B || e.touches.length > 1 || !el || document.documentElement.classList.contains('bm-open') || document.body.classList.contains('rd-hint') || el.closest('.rdr__dock, .rdr__sel, .rdr__toast') || "),
    ("for (const el of $$(" + SEL + ")) {", "for (const el of blocks()) {"),
    ("/* приложение, установленное до 25.12.2026,", NEW.strip('\n') + "\n\n/* приложение, установленное до 25.12.2026,"),
]))

CSS = '''
/* RDR-MARKS 30.12.2026 (слово Кенана): закладки, кнопки чтения внизу экрана, копирование, подсказки. Код — bookmarks.js и reader.js.
   Размеры букв — по правилу RDR-PHONE: вместе с A−/A+, но не крупнее 1,2. */
.rdr__dock, .rdr__toast, .rdr__sel, .rdr__hint { --k: min(var(--rd-k, 1), 1.2); }
.rdr__tools .rdr__mk { padding: 0; width: var(--hc); min-width: var(--hc); height: var(--hc); min-height: var(--hc); display: grid; place-items: center; border-radius: 50%; }
.rdr__mk.is-on { color: var(--gold-hi); border-color: var(--gold); } .rdr__mk.is-on .bm-f, .rdr__hint .is-on .bm-f { fill: currentColor; }
.rdr__dock { display: none; }
.rdr__bml { display: flex; align-items: center; gap: var(--p10); flex: 1 0 100%; min-height: var(--tap); padding: 0 var(--p18); border: 1px solid var(--line); border-radius: 99px; color: var(--gold-hi); font: 500 calc(15px * min(var(--rd-k, 1), 1.2))/1.2 var(--f-sub); text-align: left; }
.rdr__bml:hover { border-color: var(--gold); } .rdr__lg--toc { flex-wrap: wrap; }
.rdr__body .rd-mk, .rdr__ch .rd-mk { position: relative; }
.rdr__body .rd-mk::before, .rdr__ch .rd-mk::before { content: ""; position: absolute; left: calc(var(--p14) * -1); top: .3em; width: 9px; height: 15px; background: var(--gold); clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 72%, 0 100%); pointer-events: none; }
.rdr__toast { position: fixed; left: 50%; bottom: calc(var(--p20) + env(safe-area-inset-bottom, 0px)); z-index: 67; display: flex; align-items: center; justify-content: space-between; gap: var(--p14); width: max-content; max-width: min(560px, calc(100vw - 2 * var(--p12))); padding: var(--p8) var(--p8) var(--p8) var(--p20); border: 1px solid color-mix(in srgb, var(--gold) 55%, transparent); border-radius: var(--rad); background: var(--layer); color: var(--milk); box-shadow: 0 24px 50px -24px var(--shadow); font: 400 calc(15px * var(--k))/1.35 var(--f-read); opacity: 0; visibility: hidden; transform: translate(-50%, 12px); transition: opacity var(--t1), transform var(--t1), visibility var(--t1); }
.rdr__toast.is-in { opacity: 1; visibility: visible; transform: translate(-50%, 0); }
.rdr__toast span { padding: var(--p8) var(--p12) var(--p8) 0; }
.rdr__toast button { flex: 0 1 auto; min-height: var(--tap); padding: 0 var(--p14); border-radius: 99px; color: var(--gold-hi); font: 500 calc(14px * var(--k))/1.2 var(--f-sub); } .rdr__toast button:hover { background: color-mix(in srgb, var(--gold) 14%, transparent); }
.rdr__sel { position: fixed; left: 50%; bottom: calc(var(--p20) + env(safe-area-inset-bottom, 0px)); z-index: 68; display: none; gap: var(--p6); padding: var(--p6); border: 1px solid var(--gold); border-radius: 99px; background: var(--layer); box-shadow: 0 24px 50px -24px var(--shadow); transform: translateX(-50%); }
.rd-sel .rdr__sel { display: flex; } .rd-sel .rdr__dock, .rd-sel .rdr__toast { visibility: hidden; }
.rdr__sel button { min-height: var(--tap); padding: 0 var(--p18); border-radius: 99px; color: var(--milk); font: 500 calc(15px * var(--k))/1 var(--f-sub); white-space: nowrap; } .rdr__sel button:first-child { background: var(--gold); color: var(--on-gold); }
.rdr__hint { position: fixed; right: var(--pad); bottom: var(--r1); z-index: 66; width: min(400px, calc(100vw - 2 * var(--p12))); max-height: calc(100vh - 2 * var(--r2)); max-height: calc(100dvh - 2 * var(--r2)); overflow-y: auto; padding: var(--p20); border: 1px solid var(--gold); border-radius: var(--rad); background: var(--layer); color: var(--text); box-shadow: 0 0 0 100vmax rgba(5, 6, 9, .55); }
.rdr__hint h2 { font: 400 calc(24px * var(--k))/1.15 var(--f-display); color: var(--milk); } .rdr__hint ul { list-style: none; margin: var(--p10) 0 0; padding: 0; }
.rdr__hint li { display: grid; grid-template-columns: 96px minmax(0, 1fr); gap: var(--p14); align-items: center; min-height: 52px; padding: var(--p6) 0; border-bottom: 1px solid var(--line); font: 400 calc(15.5px * var(--k))/1.35 var(--f-read); }
.rdr__hint li > i { display: grid; place-items: center; color: var(--gold-hi); font-style: normal; } .rdr__ha { display: flex; gap: var(--p6); }
.rdr__ha button { width: var(--hc); height: var(--hc); border: 1px solid var(--gold); border-radius: 50%; color: var(--gold-hi); font: 600 14px/1 var(--f-sub); }
.rdr__hint p { margin: var(--p12) 0; font: 400 calc(14.5px * var(--k))/1.4 var(--f-read); color: var(--smoke); } .rdr__hint .btn { width: 100%; }
@keyframes rdPulse { 0%, 100% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--gold) 60%, transparent); } 50% { box-shadow: 0 0 0 7px transparent; } }
.rd-hint .rdr__dock { z-index: 67; } .rd-hint .rdr__dock button, .rd-hint #rdFsM, .rd-hint #rdFsP, .rd-hint .rdr__tools .rdr__mk { border-color: var(--gold); color: var(--gold-hi); animation: rdPulse 1.6s ease-in-out infinite; }
@media (max-width: 900px) {
  .rdr__bar #rdFsM, .rdr__bar #rdFsP, .rdr__bar .rdr__mk { display: none !important; }
  .is-reading .rdr__dock { position: fixed; left: 50%; bottom: calc(var(--p10) + env(safe-area-inset-bottom, 0px)); z-index: 60; display: flex; gap: var(--p6); padding: var(--p6); border: 1px solid var(--line); border-radius: 99px; background: color-mix(in srgb, var(--layer) 94%, transparent); box-shadow: 0 18px 40px -20px var(--shadow); transform: translateX(-50%); transition: transform var(--t2) var(--e), opacity var(--t1), visibility var(--t2); }
  .rdr__dock button { width: 48px; height: var(--tap); display: grid; place-items: center; border: 1px solid transparent; border-radius: 99px; color: var(--text); font: 600 15px/1 var(--f-sub); } .rdr__dock .rdr__mk.is-on { color: var(--gold-hi); }
  .rd-dock-off .rdr__dock, .rd-toc-open .rdr__dock, .bm-open .rdr__dock { opacity: 0; visibility: hidden; transform: translate(-50%, 140%); }
  body[data-kind="read"].is-reading .rdr__law { padding-bottom: calc(var(--tap) + var(--p28)); }
  .rdr__toast, .rdr__sel { bottom: calc(var(--tap) + var(--p32) + env(safe-area-inset-bottom, 0px)); } .rdr__toast { width: calc(100vw - 2 * var(--p12)); }
  .rdr__hint { right: 50%; bottom: calc(var(--tap) + var(--p32) + env(safe-area-inset-bottom, 0px)); max-height: calc(100vh - 2 * var(--tap) - var(--p40)); max-height: calc(100dvh - 2 * var(--tap) - var(--p40)); transform: translateX(50%); }
}
/* планшет и телефон на боку: текст занимает ширину экрана, а не узкую колонку («страница могла растягиваться под размеры экрана») */
@media (pointer: coarse) and (min-width: 600px) { .rdr { --rd-w: min(100%, 104ch); } }
@media (orientation: landscape) and (max-height: 500px) { .rdr__hint { bottom: var(--p8); max-height: calc(100vh - 2 * var(--p8)); max-height: calc(100dvh - 2 * var(--p8)); width: min(560px, calc(100vw - 2 * var(--p12))); } .rdr__hint li { min-height: 46px; } .rd-hint .rdr__dock { visibility: hidden; } }

/* панель закладок — на всех страницах */
.bmk { position: fixed; inset: 0; z-index: 1001; visibility: hidden; transition: visibility var(--t2); } .bm-open .bmk { visibility: visible; } .bm-open { overflow: hidden; }
.bmk__s { position: absolute; inset: 0; background: rgba(5, 6, 9, .6); opacity: 0; transition: opacity var(--t1); } .bm-open .bmk__s { opacity: 1; }
.bmk__in { position: absolute; right: 0; top: 0; bottom: 0; width: min(440px, 94vw); padding: var(--p20) var(--p20) calc(var(--r1) + env(safe-area-inset-bottom, 0px)); overflow-y: auto; overscroll-behavior: contain; background: var(--bg); border-left: 1px solid var(--line); transform: translateX(102%); transition: transform var(--t2) var(--e); } .bm-open .bmk__in { transform: none; }
.bmk__h { display: flex; align-items: center; justify-content: space-between; gap: var(--p14); } .bmk__h h2 { font: 300 30px/1.1 var(--f-display); color: var(--milk); }
.bmk__x, .bmk__d { flex: 0 0 auto; width: var(--tap); height: var(--tap); border-radius: 50%; border: 1px solid var(--line); color: var(--gold); font-size: 22px; line-height: 1; } .bmk__d { border-color: transparent; color: var(--smoke); } .bmk__x:hover, .bmk__d:hover { border-color: var(--gold); color: var(--gold-hi); }
.bmk__k { margin-top: var(--p24); font: 600 12.5px/1.3 var(--f-sub); letter-spacing: .14em; text-transform: uppercase; color: var(--gold); } .bmk__b { margin-top: var(--p14); font: 400 15px/1.35 var(--f-read); color: var(--smoke); }
.bmk__l { list-style: none; margin: 0; padding: 0; } .bmk__i { display: flex; align-items: center; justify-content: space-between; gap: var(--p10); min-height: 60px; border-bottom: 1px solid var(--line); }
.bmk__i a { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: var(--p4); padding: var(--p12) 0; } .bmk__i a b { font: 400 18px/1.25 var(--f-display); color: var(--milk); } .bmk__i a:hover b { color: var(--gold-hi); }
.bmk__i a span { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; font: 400 15px/1.4 var(--f-read); color: var(--text); overflow-wrap: anywhere; } .bmk__i a small { font: 400 13px/1.2 var(--f-num); color: var(--smoke); }
.bmk__n, .bmk__g { font: 400 15px/1.5 var(--f-read); color: var(--smoke); } .bmk__n { margin-top: var(--p18); }
.bmk__u, .bmk__help { min-height: var(--tap); padding: 0 var(--p18); border: 1px solid var(--line); border-radius: 99px; color: var(--gold-hi); font: 500 15px/1 var(--f-sub); } .bmk__help { margin-top: var(--p14); } .bmk__u:hover, .bmk__help:hover { border-color: var(--gold); }
.bmk-row { display: flex; align-items: center; gap: var(--p12); width: 100%; min-height: 56px; border-bottom: 1px solid var(--line); color: var(--gold-hi); font: 400 22px/1.2 var(--f-display); text-align: left; }
.bmk-bar__i { flex: 0 0 auto; display: grid; place-items: center; width: var(--tap); height: var(--tap); border-radius: 50%; border: 1px solid var(--line); color: var(--gold-hi); } .bmk-bar .app-bar__txt small { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.bmk-bar__m { align-self: flex-start; min-height: var(--tap); padding: 0; color: var(--gold-hi); font: 500 14px/1.2 var(--f-sub); text-decoration: underline; text-underline-offset: .25em; } .bmk-bar__go { display: inline-flex; align-items: center; }
@media (max-width: 480px) { .bmk-bar .bmk-bar__i { display: none; } }
@media (prefers-reduced-motion: reduce) { .rdr__toast, .rdr__dock, .bmk__in, .bmk__s { transition: none !important; } .rd-hint button { animation: none !important; } }
'''
t = io.open('assets/css/site.css', encoding='utf-8', newline='').read(); assert 'RDR-MARKS' not in t
out.append(('assets/css/site.css', t.rstrip() + '\n' + CSS))
for p, x in out:
    io.open(p, 'w', encoding='utf-8', newline='').write(x); print('записано', p, len(x))
