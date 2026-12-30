/* test/11 — единая читалка библиотеки: read.html?b=<книга>&c=<глава>.
   Текст хранится отдельно: books/<книга>/book.json (паспорт и оглавление) и books/<книга>/<язык>/NN.html (главы) —
   собирает _tools/build_library.py. Новая книга или язык не требуют новых страниц.
   Как в прежней читалке: одна глава на экране, листание кнопками, клавишами ←/→ и свайпом, оглавление, размер шрифта,
   сноски во всплывающем окне, место чтения запоминается. Рама (шапка, темы, язык) — chrome.js, стили — site.css (раздел RDR). */
import { initChrome, esc } from './chrome.js?v=12300748';
import { marks, markAdd, markDel, markBack, onMarks, lastOf, lastSet, openPanel, setPanel, TX, ICO } from './bookmarks.js?v=12300748';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const V = '11121146', q = new URLSearchParams(((window.__Q || '').replace(/^[?]/, '') + '&' + location.search.slice(1))), bid = (q.get('b') || '').replace(/[^\w-]/g, '');
const U = {
  ru: { about: 'О книге, цена и заказ печатного издания', toc: 'Содержание', start: 'Начать чтение', cont: 'Продолжить чтение', prev: 'Назад', next: 'Дальше', title: 'Титульная страница', lib: 'Все книги', notes: 'Примечания', fs: 'Размер шрифта',
        only: 'Эта книга издана на языке:', other: 'Читать на другом языке:', none: 'Книга не найдена', ch: 'Глава', of: 'из', close: 'Закрыть', search: 'Поиск по книге', searchPh: 'Название или код, например 6B00', nores: 'Ничего не найдено', toggle: 'Открыть или закрыть группу', names: { az: 'азербайджанском', ru: 'русском', en: 'английском', tr: 'турецком' }, short: { az: 'Azərbaycanca', ru: 'По-русски', en: 'English', tr: 'Türkçe' } },
  az: { about: 'Kitab haqqında, qiymət və çap nüsxəsinin sifarişi', toc: 'Mündəricat', start: 'Oxumağa başlayın', cont: 'Oxumağa davam edin', prev: 'Geri', next: 'İrəli', title: 'Titul səhifəsi', lib: 'Bütün kitablar', notes: 'Qeydlər', fs: 'Şriftin ölçüsü',
        only: 'Bu kitab bu dildə nəşr olunub:', other: 'Başqa dildə oxuyun:', none: 'Kitab tapılmadı', ch: 'Fəsil', of: '/', close: 'Bağlayın', search: 'Kitabda axtarış', searchPh: 'Ad və ya kod, məsələn 6B00', nores: 'Heç nə tapılmadı', toggle: 'Qrupu açın və ya bağlayın', names: { az: 'Azərbaycan dili', ru: 'rus dili', en: 'ingilis dili', tr: 'türk dili' }, short: { az: 'Azərbaycanca', ru: 'По-русски', en: 'English', tr: 'Türkçe' } },
  en: { about: 'About the book, price and ordering a printed copy', toc: 'Contents', start: 'Start reading', cont: 'Continue reading', prev: 'Back', next: 'Next', title: 'Title page', lib: 'All books', notes: 'Notes', fs: 'Font size',
        only: 'This book is published in:', other: 'Read in another language:', none: 'Book not found', ch: 'Chapter', of: 'of', close: 'Close', search: 'Search the book', searchPh: 'Title or code, e.g. 6B00', nores: 'Nothing found', toggle: 'Open or close the group', names: { az: 'Azerbaijani', ru: 'Russian', en: 'English', tr: 'Turkish' }, short: { az: 'Azərbaycanca', ru: 'По-русски', en: 'English', tr: 'Türkçe' } },
  tr: { about: 'Kitap hakkında, fiyat ve basılı kitap siparişi', toc: 'İçindekiler', start: 'Okumaya başlayın', cont: 'Okumaya devam edin', prev: 'Geri', next: 'İleri', title: 'Başlık sayfası', lib: 'Tüm kitaplar', notes: 'Notlar', fs: 'Yazı boyutu',
        only: 'Bu kitabın yayımlandığı dil:', other: 'Başka dilde okuyun:', none: 'Kitap bulunamadı', ch: 'Bölüm', of: '/', close: 'Kapat', search: 'Kitapta arama', searchPh: 'Ad veya kod, örneğin 6B00', nores: 'Hiçbir şey bulunamadı', toggle: 'Grubu aç veya kapat', names: { az: 'Azerbaycan dili', ru: 'Rusça', en: 'İngilizce', tr: 'Türkçe' }, short: { az: 'Azərbaycanca', ru: 'По-русски', en: 'English', tr: 'Türkçe' } },
};
for (const k of Object.keys(U)) Object.assign(U[k], { home: { ru: 'На главную', az: 'Ana səhifə', en: 'Home', tr: 'Ana sayfa' }[k], theme: { ru: 'Тема', az: 'Mövzu', en: 'Theme', tr: 'Tema' }[k], lng: { ru: 'Язык книги', az: 'Kitabın dili', en: 'Book language', tr: 'Kitabın dili' }[k] });
/* авторское право и запрет печати (слово Кенана 11.12.2026): книги — только для чтения онлайн; печать и «Сохранить как PDF» закрыты;
   копирование сайта и распространение книг в электронном или печатном виде запрещено; цитировать — со ссылкой на источник */
const LAW = {
  ru: { by: 'Кенан Рагимов', src: 'Источник', law: '© Кенан Рагимов. Все права защищены. Книги на этом сайте открыты только для чтения онлайн. Копирование сайта, сохранение книг в PDF, а также распространение книг полностью или частями в виде электронных или печатных изданий без письменного разрешения автора запрещены: это нарушение авторских прав, такие копии являются контрафактом и влекут ответственность по закону. Цитировать материалы сайта можно только с указанием автора и ссылкой на источник — ragimoff.org.',
        print: 'Печать и сохранение книг в PDF недоступны. Книги сайта ragimoff.org открыты только для чтения онлайн. © Кенан Рагимов.' },
  az: { by: 'Kenan Ragimoff', src: 'Mənbə', law: '© Kenan Ragimoff. Bütün hüquqlar qorunur. Bu saytdakı kitablar yalnız onlayn oxumaq üçündür. Saytın surətinin çıxarılması, kitabların PDF formatında saxlanılması, habelə kitabların tam və ya hissə-hissə elektron və ya çap nəşri şəklində müəllifin yazılı icazəsi olmadan yayılması qadağandır: bu, müəllif hüquqlarının pozulmasıdır, belə nüsxələr kontrafakt sayılır və qanunla məsuliyyətə səbəb olur. Sayt materiallarından yalnız müəllifi və mənbəni — ragimoff.org — göstərməklə sitat gətirmək olar.',
        print: 'Kitabları çap etmək və PDF formatında saxlamaq mümkün deyil. ragimoff.org saytındakı kitablar yalnız onlayn oxumaq üçündür. © Kenan Ragimoff.' },
  en: { by: 'Kenan Ragimoff', src: 'Source', law: '© Kenan Ragimoff. All rights reserved. The books on this site are for online reading only. Copying the site, saving the books as PDF, or distributing the books in whole or in part as e-books or printed editions without the author’s written permission is prohibited: it infringes copyright, such copies are counterfeit, and liability arises under the law. You may quote materials from the site only with attribution to the author and a link to the source, ragimoff.org.',
        print: 'Printing and saving the books as PDF are not available. The books on ragimoff.org are for online reading only. © Kenan Ragimoff.' },
  tr: { by: 'Kenan Ragimoff', src: 'Kaynak', law: '© Kenan Ragimoff. Tüm hakları saklıdır. Bu sitedeki kitaplar yalnızca çevrimiçi okuma içindir. Sitenin kopyalanması, kitapların PDF olarak kaydedilmesi ve yazarın yazılı izni olmadan kitapların tamamen veya kısmen elektronik ya da basılı kitap olarak dağıtılması yasaktır: bu, telif hakkı ihlalidir; bu tür kopyalar korsan sayılır ve yasal sorumluluk doğurur. Site içeriğinden yalnızca yazar ve kaynak (ragimoff.org) belirtilerek alıntı yapılabilir.',
        print: 'Kitapları yazdırmak ve PDF olarak kaydetmek mümkün değildir. ragimoff.org sitesindeki kitaplar yalnızca çevrimiçi okuma içindir. © Kenan Ragimoff.' },
};
const law = () => LAW[lang] || LAW[site] || LAW.ru;
function lawNote() {
  const L = law(); let p = $('#rdLaw');
  if (!p) { p = document.createElement('p'); p.id = 'rdLaw'; p.className = 'rdr__law'; $('#rdPager').after(p); }
  p.textContent = L.law; p.lang = lang;
  document.body.dataset.noprint = L.print;
}
document.documentElement.classList.add('rd-noprint');
/* Ctrl+P / Cmd+P — не печатать, а показать запрет; печать из меню браузера даёт пустой лист с тем же текстом (site.css, раздел RDR-PRINT) */
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && !e.altKey && (e.key === 'p' || e.key === 'P' || e.code === 'KeyP')) {
    e.preventDefault(); e.stopImmediatePropagation();
    const pop = $('#rdPop'); if (pop) { pop.innerHTML = `<p>${esc(law().print)}</p>`; pop.hidden = false; }
  }
}, true);
/* скопированный из книги текст уходит с подписью автора и ссылкой на источник */
const copyTail = () => { const L = law(); return `\n\n— ${L.by}${B && B.t && B.t[lang] ? ', «' + B.t[lang] + '»' : ''}. ${L.src}: ${location.origin}${location.pathname}`; };
document.addEventListener('copy', e => {
  const s = getSelection(), txt = s ? String(s) : '';
  if (!txt.trim() || !e.clipboardData || !s.anchorNode || !$('#rdChap') || !$('#rdChap').contains(s.anchorNode)) return;
  e.clipboardData.setData('text/plain', txt + copyTail()); e.preventDefault();
});
const SITE = ['az', 'ru', 'en'];
const store = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };
let B = null, site = 'ru', lang = 'az', cur = 0, curId = '', turn = 0, clsSel = store.get('r11_rd_cls_' + bid) || 'icd', forced = window.__LANG || (new URLSearchParams(location.search).get('l') || '').toLowerCase();   /* снимок главы: язык книги = язык адреса; ?l=tr — прямая ссылка на язык книги */
let fs = Math.min(1.5, Math.max(.9, parseFloat(store.get('r11_rd_fs') || '1.1')));
const u = () => U[B ? lang : site] || U[site] || U.ru, toc = () => (B && B.toc[lang]) || [], N = () => toc().length;
const idxById = id => { const k = toc().findIndex(x => x.id === id); return k < 0 ? 0 : k + 1; };
const cd = c => esc(c).replace(/–/g, '⁠–<wbr>');   /* тире держится за первой частью; при крупном шрифте вторая часть кода уходит на новую строку (слово Кенана 23.11.2026) */
const pad = n => String(n).padStart(2, '0');
const hrefDyn = i => 'read.html?b=' + bid + (toc()[i - 1] && toc()[i - 1].id ? '&p=' + encodeURIComponent(toc()[i - 1].id) : '&c=' + i) + '&l=' + lang;
/* на постоянной странице (/<язык>/read/<книга>/<глава>.html) адрес главы — тоже постоянный, чтобы ссылкой можно было поделиться с превью */
const hrefOf = i => window.__LANG && lang === window.__LANG ? '/' + lang + '/read/' + bid + '/' + (i ? (toc()[i - 1] && toc()[i - 1].id ? encodeURIComponent(toc()[i - 1].id) : i) : 'index') + '.html' : hrefDyn(i);
const trees = () => (B && B.trees && B.trees[lang]) || null;
const startIdx = () => { const p = q.get('p'); return p ? idxById(p) : (+(q.get('c') || 0) || 0); };
const posKey = () => 'r11_rd_pos_' + bid + '_' + lang;

async function passport() {
  if (B !== null) return B;
  try { const r = await fetch('books/' + bid + '/book.json?v=' + V); B = r.ok ? await r.json() : false; } catch (e) { B = false; }
  if (B && B.closed) B.langs = B.langs.filter(l => B.closed.indexOf(l) < 0);   /* чтение на этом языке закрыто (libcommon.CLOSED_READ) */
  return B;
}
/* обложка — та же, что в каталоге: готовая (авторские книги, coverKey) или фактура из assets/img/books/covers с набранным названием */
const cover = () => B.coverKey
  ? `<div class="rdr__cover rdr__cover--img"><img src="assets/img/books/covers/${B.coverKey}-${['az', 'ru', 'en'].indexOf(lang) >= 0 ? lang : 'en'}.jpg" alt="${esc(B.t[lang])}" width="600" height="900"></div>`
  : `<div class="rdr__cover" style="background-image:url('${esc(B.cover.indexOf('/images/') === 0 ? 'assets/img/' + B.cover.slice(8) : B.cover)}')"><span class="rdr__ca">${esc(B.kicker[lang] || '')}</span><span class="rdr__ct">${esc(B.t[lang])}</span></div>`;

const li = (x, i) => `${x.part ? `<li class="rdr__part">${esc(x.part)}</li>` : ''}<li><a href="${hrefOf(i + 1)}" data-go="${i + 1}"><span>${pad(i + 1)}</span><b>${esc(x.t)}</b></a></li>`;
function tocMarkup(search) {
  const T = trees(), t = u();
  if (!T) return null;
  if (!T[clsSel]) clsSel = T.order[0];
  const ids = {}; toc().forEach((x, i) => { if (x.id) ids[x.id] = i + 1; });
  const inTree = {}; (T.icd || T[T.order[0]]).forEach(g => { if (g.id) inTree[g.id] = 1; g.items.forEach(it => { inTree[it.id] = 1; }); });
  let a = -1, z = -1; toc().forEach((x, i) => { if (inTree[x.id]) { if (a < 0) a = i; z = i; } });
  const row = (x, i) => `<li><a href="${hrefOf(i + 1)}" data-go="${i + 1}"><span>—</span><b>${esc(x.t)}</b></a></li>`;
  const front = toc().map((x, i) => i < a ? row(x, i) : '').join(''), back = toc().map((x, i) => i > z ? row(x, i) : '').join('');
  const tabs = T.order.map(k => `<button type="button" class="rdr__ct" data-cls="${k}" aria-pressed="${k === clsSel}">${esc(T.names[k] || k)}</button>`).join('');
  const groups = T[clsSel].map(g => {
    const head = g.id && ids[g.id] ? `<a class="rdr__ga" href="${hrefOf(ids[g.id])}" data-go="${ids[g.id]}"><span>${cd(g.code)}</span><b>${esc(g.t)}</b></a>` : `<button type="button" class="rdr__ga" data-tg><span>${cd(g.code)}</span><b>${esc(g.t)}</b></button>`;
    return `<div class="rdr__g">${head}<button type="button" class="rdr__gt" data-tg aria-expanded="false" aria-label="${esc(t.toggle)}"></button><div class="rdr__gi" hidden>${g.items.filter(it => ids[it.id]).map(it => `<a href="${hrefOf(ids[it.id])}" data-go="${ids[it.id]}"><span>${cd(it.code)}</span><b>${esc(it.t)}</b></a>`).join('')}</div></div>`;
  }).join('');
  return `${search ? `<div class="rdr__q"><input type="search" id="rdQ" placeholder="${esc(t.searchPh)}" aria-label="${esc(t.search)}" autocomplete="off"><ol class="rdr__sr" id="rdSr"></ol></div>` : ''}<div class="rdr__fb"><ol>${front}</ol></div><div class="rdr__cts" role="group">${tabs}</div><div class="rdr__tree">${groups}</div><div class="rdr__fb"><ol>${back}</ol></div>`;
}
function markTree() {
  $$('#rdTocL a, .rdr__contents a').forEach(a => a.setAttribute('aria-current', String(+a.dataset.go === cur)));
  $$('.rdr__g').forEach(g => { if (g.querySelector('a[aria-current="true"]')) { g.classList.add('is-open'); g.querySelector('.rdr__gi').hidden = false; g.querySelector('.rdr__gt').setAttribute('aria-expanded', 'true'); } });
}
function renderTocs() {
  const pm = tocMarkup(true), tm = tocMarkup(false);
  if (pm) { $('#rdTocL').innerHTML = `<li class="rdr__tl">${pm}</li>`; $('.rdr__contents').lastElementChild.outerHTML = `<div class="rdr__tl">${tm}</div>`; markTree(); }
}
function bodyCls() {
  if (!$('#rdChap .rdr__body') || !trees()) return;
  $$('#rdChap .cls-tab').forEach(x => x.classList.toggle('is-active', x.dataset.cls === clsSel));
  $$('#rdChap .cls-panel').forEach(x => { x.hidden = x.dataset.cls !== clsSel; });
}
function setCls(k) { clsSel = k; store.set('r11_rd_cls_' + bid, k); renderTocs(); bodyCls(); }
function search(v) {
  const box = $('#rdSr'); if (!box) return;
  const w = v.toLowerCase().split(/\s+/).filter(Boolean);
  if (!w.length) { box.innerHTML = ''; return; }
  const tr = trees(), extra = {};                       /* коды и названия из всех трёх классификаций: страница находится и по F41.1 */
  if (tr) ['icd', 'dsm', 'icd10'].forEach(k => (tr[k] || []).forEach(g => (g.items || []).forEach(it => { if (it.id) extra[it.id] = (extra[it.id] || '') + ' ' + (it.code || '') + ' ' + (it.t || ''); })));
  const hit = []; toc().forEach((x, i) => { const h = (x.t + ' ' + (x.code || '') + ' ' + (x.en || '') + ' ' + (extra[x.id] || '')).toLowerCase(); if (w.every(k => h.indexOf(k) >= 0)) hit.push(i); });
  box.innerHTML = hit.length ? hit.slice(0, 20).map(i => `<li><a href="${hrefOf(i + 1)}" data-go="${i + 1}"><span>${toc()[i].code ? cd(toc()[i].code) : '—'}</span><b>${esc(toc()[i].t)}</b></a></li>`).join('') : `<li class="rdr__no">${esc(u().nores)}</li>`;
}
const themes = t => `<span class="seg rdr__th" role="group" aria-label="${esc(t.theme)}">${['night', 'paper', 'sepia'].map(k => `<button type="button" data-theme-btn="${k}" aria-label="${k}" aria-pressed="${String(document.documentElement.dataset.theme === k)}"><span class="dot dot--${k}"></span></button>`).join('')}</span>`;
/* язык книги: выбранный в читалке (турецкий хранится отдельно — у сайта его нет), иначе язык сайта, иначе первый язык издания */
function pick() {
  const f = (store.get('r11_rd_lang_' + bid) || '').split('|');
  if (f[0] && f[1] === site && B.langs.indexOf(f[0]) >= 0) return f[0];
  if (B.langs.indexOf('tr') >= 0 && turkVisitor()) return 'tr';   /* слово Кенана 28.11: из Турции книга открывается по-турецки */
  return B.langs.indexOf(site) >= 0 ? site : B.langs[0];
}
/* посетитель из Турции: турецкий язык браузера или часовой пояс Стамбула (без внешних запросов) */
function turkVisitor() {
  let tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
  const ls = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || '']).map(x => (x || '').slice(0, 2).toLowerCase());
  return tz === 'Europe/Istanbul' || tz === 'Asia/Istanbul' || ls[0] === 'tr';
}
function frame() {
  const t = u(), lr = lastOf(bid), saved = (lr && lr.l === lang && chapOf(lr)) || +(store.get(posKey()) || 0);
  document.documentElement.style.setProperty('--rd-fs', fs + 'rem'); document.documentElement.style.setProperty('--rd-k', (fs / 1.1).toFixed(3));
  $('#rdTocT').textContent = t.toc; $('#rdTocX').setAttribute('aria-label', t.close);
  /* боковое меню книги: «Все книги» и язык книги кнопками из двух букв (слово Кенана 17.11.2026) */
  { let g = $('#rdTocLg'); if (!g) { g = document.createElement('div'); g.id = 'rdTocLg'; g.className = 'rdr__lg rdr__lg--toc'; $('.rdr__toch').after(g); }
    g.innerHTML = `<a class="rdr__lib" href="shop.html">← ${esc(t.lib)}</a>` + (B.langs.length > 1 ? `<span class="rdr__lgs" role="group" aria-label="${esc(t.lng)}">${B.langs.map(l => `<button type="button" data-rl="${l}" aria-pressed="${String(l === lang)}" aria-label="${esc((t.short && t.short[l]) || l)}">${l.toUpperCase()}</button>`).join('')}</span>` : '')
      + `<span class="rdr__fs" role="group" aria-label="${esc(t.fs)}"><button type="button" data-fs="m" aria-label="${esc(t.fs)} −">A−</button><button type="button" data-fs="p" aria-label="${esc(t.fs)} +">A+</button></span>`
      + `<button type="button" class="rdr__bml" data-rd-marks>${ICO.mark}<span>${esc((TX[lang] || TX.ru).h)}</span></button>`; }
  $('#rdTocL').innerHTML = `<li><a href="#" data-go="0"><span>—</span><b>${esc(t.title)}</b></a></li>` + toc().map(li).join('');
  /* шапка читалки = шапка сайта (один элемент): полный логотип, тема и язык — по одной кругляшке, A−, A+, меню книги */
  $('#rdBar').innerHTML = `<a class="logo rdr__home" href="index.html" aria-label="Doctor Ragimoff — ${esc(t.home)}"><span class="logo__r">R<i></i></span><span class="logo__w">AGIMOFF</span></a><b class="rdr__bt">${esc(B.t[lang])}</b><span class="rdr__tools">${themes(t)}${B.langs.length > 1 ? `<span class="rdr__lg" role="group" aria-label="${esc(t.lng)}">${B.langs.map(l => `<button type="button" data-rl="${l}" aria-pressed="${String(l === lang)}" aria-label="${esc((t.short && t.short[l]) || l)}">${l.toUpperCase()}</button>`).join('')}</span>` : ''}<button type="button" id="rdFsM" aria-label="${esc(t.fs)} −">A−</button><button type="button" id="rdFsP" aria-label="${esc(t.fs)} +">A+</button>${toolMark()}<button type="button" id="rdTocB" class="rdr__menu" aria-label="${esc(t.toc)}"><i></i><i></i></button></span>`;
  const others = B.langs.filter(l => l !== lang);
  const note = (others.length ? `<p class="rdr__langs"><span>${esc(t.other)}</span>${others.map(l => `<button type="button" class="chip" data-rl="${l}">${esc(t.short[l] || l)}</button>`).join('')}</p>` : '');
  $('#rdTitle').innerHTML = `<div class="rdr__tp">${cover()}<div class="rdr__ti">${B.kicker[lang] ? `<p class="pp__kind">${esc(B.kicker[lang])}</p>` : ''}<h1 class="pp__t${B.t[lang].length > 40 ? ' pp__t--long' : ''}">${esc(B.t[lang])}</h1>${B.sub[lang] ? `<p class="pp__lead">${esc(B.sub[lang])}</p>` : ''}
    <dl class="rdr__meta">${(B.meta[lang] || []).map(m => `<div><dt>${esc(m[0])}</dt><dd>${esc(m[1])}</dd></div>`).join('')}</dl>${note}
    <p class="rdr__more"><a class="sh__link" href="book.html?b=${bid}">${esc(t.about)}</a></p>
    <p class="pp__cta"><button type="button" class="btn" data-cont data-go="${saved > 0 && saved <= N() ? saved : 1}">${esc(saved > 0 && saved <= N() ? t.cont : t.start)}</button></p></div></div>
    <nav class="rdr__contents" aria-label="${esc(t.toc)}"><h2 class="pp__h">${esc(t.toc)}</h2><ol>${toc().map(li).join('')}</ol></nav>`;
  renderTocs(); lawNote(); dock();
  document.title = B.t[lang] + ' — Doctor Ragimoff'; document.documentElement.lang = lang;
}

/* at — место внутри главы: закладка или запомненное место чтения */
async function show(i, push, hash, at) {
  const my = ++turn, t = u(); clearTimeout(lastT); if (cur > 0) keepPlace();
  cur = Math.max(0, Math.min(N(), i | 0));
  document.body.classList.toggle('is-reading', cur > 0); document.body.classList.remove('rd-toc-open');
  $('#rdTitle').hidden = cur !== 0; $('#rdChap').hidden = cur === 0; $('#rdPager').hidden = cur === 0;
  curId = cur ? (toc()[cur - 1].id || '') : '';
  markTree();
  const url = (cur || (window.__LANG && lang === window.__LANG) ? hrefOf(cur) : 'read.html?b=' + bid) + (hash || '');
  if (push) history.pushState({ c: cur }, '', url); else history.replaceState({ c: cur }, '', url);
  if (cur > 0) {
    store.set(posKey(), cur);
    const x = toc()[cur - 1];
    $('#rdChap').innerHTML = `<header class="rdr__ch">${x.code ? `<p class="rdr__n">${esc(x.code)}</p>` : ''}${x.part ? `<p class="rdr__pt">${esc(x.part)}</p>` : ''}<h1 class="rdr__h">${esc(x.t)}</h1>${x.en ? `<p class="rdr__en" lang="en">${esc(x.en)}</p>` : ''}<span class="rdr__orn" aria-hidden="true"></span></header><div class="rdr__body" lang="${lang}"><p class="rdr__load">…</p></div>`;
    let html = '';
    try { const r = await fetch('books/' + bid + '/' + lang + '/' + String(cur).padStart(3, '0') + '.html?v=' + V); html = r.ok ? await r.text() : ''; } catch (e) { html = ''; }
    if (my !== turn) return;
    $('#rdChap .rdr__body').innerHTML = html || `<p class="rdr__note">${esc(t.none)}</p>`;
    { const h = $('#rdChap .rdr__body').querySelector('h1, h2, h3'), nz = s => String(s || '').replace(/\s+/g, ' ').trim().toLowerCase();   /* заголовок главы не дважды (критик 10.12.2026) */
      if (h && nz(h.textContent) === nz(x.t) && !h.previousElementSibling) h.remove(); }
    $$('#rdChap .rdr__body table').forEach(tb => { if (!tb.parentElement.classList.contains('rdr__tw') && !(trees() && (tb.parentElement.classList.contains('tbl-wrap') || tb.classList.contains('bk-codes')))) { const w = document.createElement('div'); w.className = 'rdr__tw'; tb.replaceWith(w); w.appendChild(tb); } });
    const pv = $('#rdPrev'), nx = $('#rdNext');
    pv.querySelector('span').textContent = cur > 1 ? toc()[cur - 2].t : t.title; pv.querySelector('i').textContent = '← ' + t.prev;
    nx.hidden = cur >= N(); if (cur < N()) { nx.querySelector('span').textContent = toc()[cur].t; nx.querySelector('i').textContent = t.next + ' →'; }
  }
  bodyCls();
  scrollTo(0, 0); if (hash && cur) anchor(hash); else if (at && cur) toPlace(at); progress();
  document.body.classList.remove('rd-dock-off'); if (cur) { clearTimeout(lastT); lastT = setTimeout(keepPlace, 700); markPaint(); hintFirst(); }
}
function anchor(h) { let el = null; try { el = document.getElementById(decodeURIComponent(String(h).replace(/^#/, ''))); } catch (e) {} if (el) el.scrollIntoView(); return !!el; }
function progress() { const d = document.documentElement, h = d.scrollHeight - innerHeight, p = cur > 0 && h > 0 ? scrollY / h : 0; $('#rdProg').style.transform = 'scaleX(' + ((Math.max(0, cur - 1) + p) / Math.max(1, N())).toFixed(4) + ')'; }

const page = initChrome({
  async onRender(t, L, l) {
    if (!forced || SITE.indexOf(forced) < 0) site = l;
    const hc = $('#headCta'); if (hc) hc.href = L.form || 'index.html#reg';
    if (!bid || !(await passport())) { $('#rdTitle').innerHTML = `<div class="rdr__ti"><h1 class="pp__t">${esc(u().none)}</h1><p class="pp__cta"><a class="btn" href="shop.html">${esc(u().lib)}</a></p></div>`; $('#rdTitle').hidden = false; return; }
    document.querySelector('.rdr').dataset.book = bid;
    const want = forced && B.langs.indexOf(forced) >= 0 ? forced : pick();
    const init = !$('#rdTocL').children.length, keep = curId; lang = want;
    frame();
    const oldCh = (location.hash.match(/^#ch(\d+)$/) || [])[1];
    if (!init) { const m = hereRec(); show(keep ? (idxById(keep) || cur) : cur, false, '', m && m.l === lang ? m : null); return; }
    /* 30.12.2026: вход в книгу. z — открыть закладку (номер) или запомненное место (last). Вход «с начала книги» (кнопка «Читать» на странице
       книги ведёт на index) и повторное открытие той же главы — на то место, где читатель остановился. */
    const z = q.get('z'), lr = lastOf(bid), mk = z && z !== 'last' ? marks().find(x => x.id === z) : null, same = lr && lr.l === lang ? lr : null;
    let at = mk || (z === 'last' ? same : null), to = Math.min(oldCh ? +oldCh : startIdx(), N());
    if (!at && !oldCh && !location.hash && same) { const k = chapOf(same); if (k && k <= N() && (k === to || /\/read\/[\w-]+\/(index(\.html)?)?$/.test(location.pathname))) at = same; }
    if (at && chapOf(at) && chapOf(at) <= N()) { await show(chapOf(at), false, '', at); if (!mk && (at.i > 2 || chapOf(at) > 1)) toast(w().here, w().top, () => scrollTo(0, 0)); }
    else show(to, false, oldCh ? '' : location.hash);
  },
});
page.watch();

document.addEventListener('click', e => {
  const go = e.target.closest('[data-go]'); if (go) { e.preventDefault(); const lr = go.hasAttribute('data-cont') ? lastOf(bid) : null; show(+go.dataset.go, true, '', lr && lr.l === lang && chapOf(lr) === +go.dataset.go ? lr : null); return; }
  let rl = e.target.closest('[data-rl]');
  /* язык книги в шапке — одна кругляшка: нажатие на текущий язык — следующий язык издания (AZ → RU → EN → TR) */
  if (rl && rl.closest('.rdr__bar') && rl.getAttribute('aria-pressed') === 'true') { const all = [...rl.parentElement.querySelectorAll('[data-rl]')]; rl = all[(all.indexOf(rl) + 1) % all.length]; }
  if (rl) { const alt = window.__LANG && document.querySelector('link[rel="alternate"][hreflang="' + rl.dataset.rl + '"]'); if (alt) { location.href = new URL(alt.href).pathname; return; } const keep = curId; forced = rl.dataset.rl; lang = forced;
    if (SITE.indexOf(lang) >= 0) { site = lang; store.set('r11_lang', lang); store.set('r11_rd_lang_' + bid, ''); } else store.set('r11_rd_lang_' + bid, lang + '|' + site);   /* язык сайта идёт за языком книги */
    frame(); show(keep ? idxById(keep) : 0, false); return; }
  const tg = e.target.closest('[data-tg]'); if (tg) { const g = tg.closest('.rdr__g'), op = g.classList.toggle('is-open'); g.querySelector('.rdr__gi').hidden = !op; g.querySelector('.rdr__gt').setAttribute('aria-expanded', String(op)); return; }
  const ct = e.target.closest('.rdr__ct, #rdChap .cls-tab'); if (ct) { setCls(ct.dataset.cls); return; }
  const ia = e.target.closest('.rdr__body a[href]');
  if (ia && !ia.closest('.fn-ref')) {
    const h = ia.getAttribute('href');
    if (h.charAt(0) === '#') { e.preventDefault(); if (anchor(h)) history.replaceState(history.state, '', location.pathname + location.search + h); return; }
    try { const uu = new URL(h, location.href), p = uu.searchParams.get('p');
      if (/read\.html$/.test(uu.pathname) && uu.searchParams.get('b') === bid) { e.preventDefault(); const k = p ? idxById(p) : (+uu.searchParams.get('c') || 0); if (k === cur) { if (uu.hash) { anchor(uu.hash); history.replaceState(history.state, '', hrefOf(cur) + uu.hash); } else scrollTo(0, 0); } else if (k) show(k, true, uu.hash); return; } } catch (er) {}
  }
  if (e.target.closest('#rdTocB')) { document.body.classList.add('rd-toc-open'); const ac = $('#rdTocL a[aria-current="true"]'); if (ac && trees()) setTimeout(() => ac.scrollIntoView({ block: 'center' }), 60); return; }
  if (e.target.closest('#rdTocX') || e.target.closest('#rdScrim')) { document.body.classList.remove('rd-toc-open'); return; }
  if (e.target.closest('#rdPrev')) { show(cur - 1, true); return; }
  if (e.target.closest('#rdNext')) { show(cur + 1, true); return; }
  const fm = e.target.closest('#rdFsM, [data-fs="m"]'), fp = e.target.closest('#rdFsP, [data-fs="p"]');
  if (fm || fp) { const m = scrollY > 40 ? topLine() : null; fs = Math.min(1.5, Math.max(.9, +(fs + (fp ? .06 : -.06)).toFixed(2))); document.documentElement.style.setProperty('--rd-fs', fs + 'rem'); document.documentElement.style.setProperty('--rd-k', (fs / 1.1).toFixed(3)); store.set('r11_rd_fs', fs); toLine(m); mark = topLine(); return; }
  /* сноска: текст примечания показывается во всплывающем окне, а не прыжком в конец главы */
  const ref = e.target.closest('.fn-ref a'); const pop = $('#rdPop');
  if (ref) { e.preventDefault(); const n = document.getElementById((ref.getAttribute('href') || '').slice(1)); if (n) { const c = n.cloneNode(true); c.querySelectorAll('.fn-back').forEach(x => x.remove()); pop.innerHTML = `<b>${esc(u().notes)} · ${esc(ref.textContent)}</b><p>${c.innerHTML}</p>`; pop.hidden = false; } return; }
  if (e.target.closest('.fn-back')) { e.preventDefault(); return; }
  if (!e.target.closest('#rdPop')) pop.hidden = true;
});
addEventListener('popstate', () => { const sp = new URLSearchParams(location.search), m = location.pathname.match(/\/read\/[\w-]+\/([^/]+)\.html$/), x = m && !sp.get('b') ? decodeURIComponent(m[1]) : '';
  const p = x ? (/^\d+$/.test(x) || x === 'index' ? '' : x) : sp.get('p'), c = x ? (x === 'index' ? 0 : +x || 0) : +(sp.get('c') || 0) || 0; show(p ? idxById(p) : c, false, location.hash); });
document.addEventListener('input', e => { if (e.target.id === 'rdQ') search(e.target.value); });
addEventListener('scroll', progress, { passive: true });
document.addEventListener('keydown', e => {
  if (e.target.closest && e.target.closest('input,textarea,select')) return;
  if (e.key === 'Escape') { document.body.classList.remove('rd-toc-open'); $('#rdPop').hidden = true; }
  if (!B || e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.key === 'ArrowRight' && cur < N()) show(cur + 1, true);
  if (e.key === 'ArrowLeft' && cur > 0) show(cur - 1, true);
});
/* СВАЙП (25.12.2026, слово Кенана: «чтобы свайпы все работали»): влево — дальше, вправо — назад; работает и на титуле книги.
   Прежде засчитывался только быстрый (до 0,6 с), длинный (от 90 px) и почти ровный жест. Теперь — от 48 px, если движение
   больше вбок, чем вниз. Не листает: таблица, которая сама прокручивается вбок; оглавление; окно сноски; выделение текста;
   два пальца и увеличенная щипком страница. touch-action в site.css (RDR-PHONE) отдаёт горизонтальный жест читалке. */
const sideScroll = el => { for (let x = el; x && x !== document.body; x = x.parentElement) if (x.scrollWidth > x.clientWidth + 2 && /auto|scroll/.test(getComputedStyle(x).overflowX)) return true; return false; };
const selected = () => { const s = getSelection(); return !!s && !s.isCollapsed; };
let sw = null;
document.addEventListener('touchstart', e => {
  const p = e.touches[0], el = e.target.nodeType === 1 ? e.target : e.target.parentElement, vv = window.visualViewport;
  if (!B || e.touches.length > 1 || !el || document.documentElement.classList.contains('bm-open') || document.body.classList.contains('rd-hint') || el.closest('.rdr__dock, .rdr__sel, .rdr__toast') || document.body.classList.contains('rd-toc-open') || selected() || (vv && vv.scale > 1.05) || el.closest('input, textarea, select, #rdToc, #rdPop, #lb') || sideScroll(el)) { sw = null; return; }
  sw = { x: p.clientX, y: p.clientY, lx: p.clientX, ly: p.clientY, t: Date.now() };
}, { passive: true });
document.addEventListener('touchmove', e => { if (!sw) return; if (e.touches.length > 1) { sw = null; return; } sw.lx = e.touches[0].clientX; sw.ly = e.touches[0].clientY; }, { passive: true });
const swipeEnd = e => {
  if (!sw) return; const g = sw, p = e.type === 'touchend' && e.changedTouches[0]; sw = null; if (p) { g.lx = p.clientX; g.ly = p.clientY; }
  const dx = g.lx - g.x, dy = g.ly - g.y;
  if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.4 || Date.now() - g.t > 1500 || selected()) return;
  if (dx > 0) { if (cur > 0) show(cur - 1, true); return; }
  if (cur > 0) { if (cur < N()) show(cur + 1, true); return; }
  const cb = $('#rdTitle [data-cont]'); if (cb) cb.click();   /* титул: то же, что кнопка «Начать / Продолжить чтение» */
};
document.addEventListener('touchend', swipeEnd, { passive: true }); document.addEventListener('touchcancel', swipeEnd, { passive: true });

/* МЕСТО ЧТЕНИЯ при повороте телефона и смене размера букв: строка, которая была вверху экрана, остаётся вверху (25.12.2026) */
const topLine = () => {
  if (!cur) return null; const b = $('#rdBar').getBoundingClientRect().bottom + 4;
  for (const el of blocks()) { const r = el.getBoundingClientRect(); if (r.height && r.bottom > b) return { el, f: Math.max(0, (b - r.top) / r.height), d: Math.max(0, r.top - b) }; }
  return null;
};
const toLine = m => { if (!m || !m.el.isConnected) return; const r = m.el.getBoundingClientRect(), b = $('#rdBar').getBoundingClientRect().bottom + 4; scrollBy(0, r.top + r.height * m.f - b - m.d); };
let mark = null, vw = innerWidth, rst = 0, quiet = 0;
addEventListener('scroll', () => { if (innerWidth !== vw || Date.now() < quiet) return; clearTimeout(rst); rst = setTimeout(() => { mark = topLine(); }, 120); }, { passive: true });
addEventListener('resize', () => { if (innerWidth === vw) return; vw = innerWidth; quiet = Date.now() + 500; dq = quiet; clearTimeout(rst); const m = scrollY > 40 ? mark : null; if (!m) return; toLine(m); setTimeout(() => { toLine(m); progress(); }, 250); });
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
const blocks = () => $$('#rdChap .rdr__ch > *, #rdChap .rdr__body p, #rdChap .rdr__body li, #rdChap .rdr__body tr, #rdChap .rdr__body h2, #rdChap .rdr__body h3, #rdChap .rdr__body h4');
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
  const el = blockOf(r); if (!el || !(r.i > 0 || r.f > 0)) return false; dq = Date.now() + 600;
  const m = { el, f: r.f || 0, d: 0 }, go = () => { if (el.getBoundingClientRect().height) toLine(m); };
  /* 30.12.2026: при первом открытии шрифт книги догружается уже после перехода и текст сдвигается: возвращаемся к абзацу, пока читатель сам не коснулся экрана */
  let own = false; const ev = ['touchstart', 'pointerdown', 'wheel', 'keydown'], stop = () => { own = true; ev.forEach(n => removeEventListener(n, stop, true)); }; ev.forEach(n => addEventListener(n, stop, { capture: true, passive: true }));
  const again = () => { if (own || !el.isConnected) return; dq = Date.now() + 600; go(); progress(); };
  go(); [120, 350, 900, 1800].forEach(ms => setTimeout(again, ms)); setTimeout(stop, 1900); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => requestAnimationFrame(again));
  return true;
}
const chapOf = r => (r.p && idxById(r.p)) || (+r.c || 0);
/* запомнить место: после остановки прокрутки и при сворачивании приложения */
let lastT = 0, moved = false;   /* moved — листали после последней записи; при сворачивании без листания место не перемеряем */
const keepPlace = () => { const r = B && hereRec(); if (r) { lastSet(r); moved = false; } };
addEventListener('scroll', () => { moved = true; clearTimeout(lastT); lastT = setTimeout(() => { keepPlace(); markState(); }, 400); }, { passive: true });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && moved) keepPlace(); });
addEventListener('pagehide', () => { if (moved) keepPlace(); });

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
let dy = 0, dl = 0, dq = 0;   /* dq — прокрутка самой читалкой (закладка, поворот, новая глава): кнопки не прячем */
addEventListener('scroll', () => { const y = scrollY, k = y - dl; dl = y; if (Date.now() < dq) { dy = 0; return; } if ((k > 0) !== (dy > 0)) dy = 0; dy += k; const end = innerHeight + y > document.documentElement.scrollHeight - 80; if (y < 80 || dy < -24 || end) document.body.classList.remove('rd-dock-off'); else if (dy > 60 && !document.body.classList.contains('rd-hint')) document.body.classList.add('rd-dock-off'); }, { passive: true });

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

/* приложение, установленное до 25.12.2026, держит экран вертикально: просим разрешить поворот (где браузер это не поддерживает — без последствий) */
if (matchMedia('(display-mode: standalone)').matches && screen.orientation && screen.orientation.lock) { try { screen.orientation.lock('any').catch(() => {}); } catch (e) {} }
