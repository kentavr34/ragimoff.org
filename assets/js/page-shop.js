/* test/11 — прототип книжного магазина (shop.html) и страницы книги (book.html?b=<id>).
   Каталог — data/shop/index.<lang>.json (собирает _tools/build_shop.py из действующего магазина /books/, который не меняется).
   Чтение и заказ ведут в действующий магазин: корзина и оплата остаются там. Рама — chrome.js, стили — site.css (раздел SHP). */
import { initChrome, esc, ARR } from './chrome.js?v=12290510';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const V = '11131215', kind = document.body.dataset.kind, cache = {};
const bid = new URLSearchParams(((window.__Q || '').replace(/^[?]/, '') + '&' + location.search.slice(1))).get('b') || '';
import { ORD } from './shop-order.js?v=12290510';
import { fixImg } from './blocks.js?v=12290510';
import { cartRead, cartAdd } from './cart.js?v=12290510';
let turn = 0, filter = (location.hash || '').replace('#', '') || 'all';          /* shop.html#freud — каталог сразу на нужном авторе */

async function load(lang) {
  if (!(lang in cache)) { try { const r = await fetch('data/shop/index.' + lang + '.json?v=' + V); cache[lang] = r.ok ? await r.json() : null; } catch (e) { cache[lang] = null; } }
  return cache[lang];
}
/* обложка: готовая картинка или фактура с набранными автором и названием (буква Ə не превращается в квадрат) */
const cover = (it, lang, big) => it.small ? `<span class="shp__ct shp__ct--plain"><i>${esc(it.a)}</i><b${it.t.length > 34 ? ' class="is-long"' : ''}>${esc(it.t)}</b><u>${esc(it.y)}</u></span>` : it.cov
  ? `<img src="assets/img/books/covers/${it.cov}-${lang}.jpg" alt="${esc(it.t)}" loading="lazy" width="600" height="900">`
  : `<span class="shp__tex" style="background-image:url('${esc(fixImg(it.img))}')"></span><span class="shp__ct"><i>${esc(it.a)}</i><b${it.t.length > 34 ? ' class="is-long"' : ''}>${esc(it.t)}</b><u>${esc(it.y)}</u></span>`;
const book3d = (it, lang, href) => `<a class="shp__obj${it.cov ? '' : ' shp__obj--tex'}" href="${href}" aria-label="${esc(it.t)}">${cover(it, lang)}</a>`;
const url = it => 'book.html?b=' + encodeURIComponent(it.id);
const price = (it, u) => it.price ? `<p class="shp__price"><span>${esc(u.price)}</span><b>${esc(it.price)}</b></p>` : '';
/* корзина — общая со страницей заказа /books/ (тот же ключ в памяти браузера): здесь книга добавляется, оформление и оплата — там */
const SET_OFF = 10;   /* скидка набора Фрейда, %; цену набора считает и сервер оплаты: число книг × 30 − 10 % (13.11.2026) */
let SET_P = 0;
const CT = {
  ru: { read: 'Читать бесплатно', add: 'В корзину', added: 'Добавлено', cart: 'Корзина', go: 'оформить заказ', set: 'Все книги Фрейда одним набором', setN: 'книг', setOld: 'вместо', setOff: 'скидка', setAdd: 'Весь набор в корзину' },
  az: { read: 'Pulsuz oxuyun', add: 'Səbətə at', added: 'Əlavə edildi', cart: 'Səbət', go: 'sifarişi rəsmiləşdirin', set: 'Freydin bütün kitabları bir dəstdə', setN: 'kitab', setOld: 'əvəzinə', setOff: 'endirim', setAdd: 'Bütün dəsti səbətə atın' },
  en: { read: 'Read for free', add: 'Add to cart', added: 'Added', cart: 'Cart', go: 'place the order', set: 'All of Freud’s books as one set', setN: 'books', setOld: 'instead of', setOff: 'discount', setAdd: 'Add the whole set to cart' },
};
const ct = lang => CT[lang] || CT.ru;
/* 09.12.2026: корзина — общий модуль cart.js (значок в шапке, страница cart.html) */
function cartNote(lang) { const n = cartRead().reduce((s2, i) => s2 + (i.qty || 1), 0), T = ct(lang); $$('.shp__cart').forEach(el => { el.innerHTML = n ? `<a class="btn btn--line btn--sm" href="cart.html">${esc(T.cart)}: ${n} · ${esc(T.go)}</a>` : ''; }); }
/* две кнопки книги: читать и в корзину — одни и те же в карточке каталога и на странице книги */
const acts = (it, lang) => { const T = ct(lang), o = ORD.items[it.ord || it.id];
  return `<div class="shp__acts">${it.read ? `<a class="btn btn--sm" href="${esc(it.read_new || it.href)}">${esc(T.read)}</a>` : (it.closed ? `<span class="btn btn--sm btn--off" aria-disabled="true">${esc(T.read)}</span>` : '')}${o ? `<button type="button" class="btn btn--line btn--sm" data-cart="${esc(it.ord || it.id)}">${esc(T.add)}</button>` : ''}</div>`; };
/* 26.11.2026 (слово Кенана «Добавь»): бесплатный фрагмент Kindle на Amazon — только на странице книги.
   ASIN — из KDP (D:\Projects\PR\books\ОЖИДАЮТ_ВЫХОДА.md). Phoenix Era — добавлен 29.11.2026 после выхода Kindle. */
const AMZ = { 'klinik-psixiatriya': 'B0HSQ4FZ9Y', 'shizofreniya': 'B0HSQ4F6C2', 'virus-viny': 'B0HSNX72B6', 'phoenix-era': 'B0HCCRYQQ6' };
const AMZ_T = { az: 'Amazon Kindle-da pulsuz fraqment', ru: 'Бесплатный фрагмент в Amazon Kindle', en: 'Free Kindle sample on Amazon', tr: 'Amazon Kindle’da ücretsiz örnek' };
/* 30.11.2026 (мост №111 от pr): у книг с Kindle — ещё и прямая ссылка на покупку (amazon.com/dp/ASIN); учебник покупается через /cp/ (cpx). */
const AMZB_T = { az: 'Amazon-da alın', ru: 'Купить на Amazon', en: 'Get the book on Amazon', tr: 'Amazon’dan satın alın' };
const amzBuy = (it, lang) => AMZ[it.id] && it.id !== 'klinik-psixiatriya' ? `<p class="shp__amz"><a href="https://www.amazon.com/dp/${AMZ[it.id]}" target="_blank" rel="noopener">${esc(AMZB_T[lang] || AMZB_T.en)} ↗</a></p>` : '';
/* 01.12.2026 (мост №255 от pr): у учебника на EN — второе Kindle-издание, DSM-5-TR (ASIN B0H4DVYLDZ). */
const AMZ_DSM = { 'klinik-psixiatriya': 'B0H4DVYLDZ' };
const amzDsm = (it, lang) => AMZ_DSM[it.id] && lang === 'en' ? `<p class="shp__amz"><a href="https://www.amazon.com/dp/${AMZ_DSM[it.id]}" target="_blank" rel="noopener">Edition with DSM-5-TR codes on Amazon Kindle ↗</a></p>` : '';
const amz = (it, lang) => AMZ[it.id] ? `${amzBuy(it, lang)}<p class="shp__amz"><a href="https://read.amazon.com/sample/${AMZ[it.id]}?clientId=share" target="_blank" rel="noopener">${esc(AMZ_T[lang] || AMZ_T.en)} ↗</a></p>${amzDsm(it, lang)}` : '';
/* 30.11.2026 (мост №64 от pr): у учебника — открытая глава на сайте (/cp/read/, английский текст Kindle-издания) и покупка
   на Amazon через короткий адрес со счётчиком переходов (/cp/?s=book — метка источника «страница книги»). */
const CPX = { az: ['Pulsuz fəsil saytda (ingiliscə)', 'Amazon-da alın'], ru: ['Бесплатная глава на сайте (на английском)', 'Купить на Amazon'],
  en: ['Read a free chapter on this site', 'Get the book on Amazon'], tr: ['Sitede ücretsiz bölüm (İngilizce)', 'Amazon’dan satın alın'] };
const cpx = (it, lang) => it.id === 'klinik-psixiatriya' ? `<p class="shp__amz"><a href="/cp/read/">${esc((CPX[lang] || CPX.en)[0])} →</a></p><p class="shp__amz"><a href="/cp/?s=book" target="_blank" rel="noopener">${esc((CPX[lang] || CPX.en)[1])} ↗</a></p>` : '';
/* 09.12.2026 (слово Кенана): английская версия книги уже на Amazon — страница книги на EN становится страницей перехода:
   описание книги, переход к книге на Amazon (через /go/ со счётчиком) и к профилю автора на Amazon. Мёртвая кнопка «Read for free»
   и повтор ссылки «Get the book» здесь не показываются; бесплатный фрагмент Kindle и печатная книга (корзина) остаются. */
const AMZ_GO = { 'virus-viny': '/go/guilt-virus.html?s=site_en', 'shizofreniya': '/go/pandemic.html?s=site_en', 'phoenix-era': '/go/phoenix.html?s=site_en', 'klinik-psixiatriya': '/cp/?s=book' };
const AMZ_AUTHOR = 'https://www.amazon.com/author/kenanragimoff';
const amzEn = (it, lang) => lang === 'en' && AMZ_GO[it.id];
const amzBox = it => `<div class="shp__amzbox"><p class="shp__amzlead">The English edition is available on Amazon: Kindle and print.</p>${(it.f || []).length ? `<ul class="shp__feat">${it.f.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}<p class="shp__amzgo"><a class="btn btn--sm" href="${AMZ_GO[it.id]}" target="_blank" rel="noopener">Open on Amazon ↗</a><a class="btn btn--line btn--sm" href="${AMZ_AUTHOR}" target="_blank" rel="noopener">Kenan Ragimoff on Amazon ↗</a></p></div>`;
const amzSample = (it, lang) => AMZ[it.id] ? `<p class="shp__amz"><a href="https://read.amazon.com/sample/${AMZ[it.id]}?clientId=share" target="_blank" rel="noopener">${esc(AMZ_T[lang] || AMZ_T.en)} ↗</a></p>${amzDsm(it, lang)}` : '';
const actsEn = (it, lang) => acts(Object.assign({}, it, { read: false, closed: false }), lang);
/* 22.12.2026 (pr №2285): двухтомники учебника (ICD-11 и DSM-5-TR, т. I и т. II) — после основного блока; однотомник первым. */
const VOLS_CP = `<div class="shp__amzbox shp__vols"><p class="shp__amzlead">Also available as a two-volume edition (Kindle $24.99 · hardcover $49.99 per volume):</p><ul class="shp__feat"><li>ICD-11 edition — Volume I: <a href="/go/cp-icd-v1?s=book-2vol&amp;f=kindle" target="_blank" rel="noopener">Kindle ↗</a> · <a href="/go/cp-icd-v1?s=book-2vol" target="_blank" rel="noopener">Hardcover ↗</a></li><li>ICD-11 edition — Volume II: <a href="/go/cp-icd-v2?s=book-2vol&amp;f=kindle" target="_blank" rel="noopener">Kindle ↗</a> · <a href="/go/cp-icd-v2?s=book-2vol" target="_blank" rel="noopener">Hardcover ↗</a></li><li>Edition with DSM-5-TR codes — Volume I: <a href="/go/cp-dsm-v1?s=book-2vol&amp;f=kindle" target="_blank" rel="noopener">Kindle ↗</a> · <a href="/go/cp-dsm-v1?s=book-2vol" target="_blank" rel="noopener">Hardcover ↗</a></li><li>Edition with DSM-5-TR codes — Volume II: <a href="/go/cp-dsm-v2?s=book-2vol&amp;f=kindle" target="_blank" rel="noopener">Kindle ↗</a> · <a href="/go/cp-dsm-v2?s=book-2vol" target="_blank" rel="noopener">Hardcover ↗</a></li></ul></div>`;
const btns = (it, d, lang) => amzEn(it, lang)
  ? `<div class="shp__btns">${amzBox(it)}${it.id === 'klinik-psixiatriya' ? VOLS_CP : ''}${actsEn(it, lang)}${it.id === 'klinik-psixiatriya' ? `<p class="shp__amz"><a href="/cp/read/">${esc(CPX.en[0])} →</a></p>` : ''}${amzSample(it, lang)}<p class="shp__cart"></p></div>`
  : `<div class="shp__btns">${it.read || it.closed ? '' : `<span class="shp__soon">${esc(d.u.soon)}</span>`}${acts(it, lang)}${cpx(it, lang)}${amz(it, lang)}<p class="shp__cart"></p></div>`;

/* ЕДИНАЯ КАРТОЧКА КНИГИ: обложка, название, сведения, цена, две кнопки. Одна на все книги каталога и на блок «Другие книги» —
   изменение здесь меняет вид всех книг сразу. Малые тексты (несколько страниц) выводятся строкой без обложки. */
const card = (it, lang) => `<article class="shp__card rv"><a class="shp__cv" href="${url(it)}" aria-label="${esc(it.t)}">${cover(it, lang)}</a><div class="shp__cb"><a class="shp__ctl" href="${url(it)}"><b>${esc(it.t)}</b></a><span>${esc(it.meta)}</span>${it.price ? `<em>${esc(it.price)}</em>` : ''}${acts(it, lang)}</div></article>`;
const line = it => `<li><a href="${esc(it.read_new || it.href)}"><b>${esc(it.t)}</b><span>${esc(it.meta)}</span></a></li>`;
const grid = (items, lang) => items.length ? `<div class="shp__grid">${items.map(it => card(it, lang)).join('')}</div>` : '';

function shop(d, lang) {
  const all = d.groups.flatMap(g => g.items), T = ct(lang), B = ORD.bundle;
  if (filter !== 'all' && !d.groups.some(g => g.id === filter)) filter = 'all';
  const yr = it => it.wy || 9999;   /* год написания — из единого источника сведений (_tools/shop_facts.py) */
  /* 17.11.2026 (слово Кенана): набор «Все книги Фрейда» со скидкой — главное предложение магазина: идёт первым, до выбора авторов,
     и стоит на месте при любом выборе (страница не прыгает). Число книг и полная цена — по каталогу, цена набора — та, что берёт сервер оплаты. */
  const fg = d.groups.find(g => g.id === 'freud'), fb = fg ? fg.items.filter(it => !it.small) : [];
  const nSet = fb.filter(it => it.price).length, fullSet = fb.reduce((s2, it) => s2 + (parseInt(it.price, 10) || 0), 0), pSet = Math.round(fullSet * (100 - SET_OFF) / 100), off = fullSet ? Math.round(100 - 100 * pSet / fullSet) : 0;
  const money = lang === 'az' ? `${fullSet} AZN ${esc(T.setOld)} <b>${pSet} AZN</b>` : `<b>${pSet} AZN</b> ${esc(T.setOld)} ${fullSet} AZN`;
  if (fg) SET_P = pSet;
  const set = fg && B && pSet < fullSet ? `<div class="shp__set shp__set--top"><div><h2 class="shp__sett">${esc(T.set)}</h2><p class="shp__setm">${nSet} ${esc(T.setN)} · ${money}${off >= 5 ? ` · ${esc(T.setOff)} ${off} %` : ''}</p></div><button type="button" class="btn" data-cart="bundle">${esc(T.setAdd)}</button></div>` : '';
  /* выбор автора — «кирпичиками»: кнопки переносятся на следующую строку, за край экрана не уходят; у каждой — число книг */
  $('#shpHero').innerHTML = `<h1 class="pp__t">${esc(d.title)}</h1><p class="pp__lead">${esc(d.lead)}</p>${set}
    <div class="shp__chips" role="group">${[['all', d.u.all, all.length]].concat(d.groups.map(g => [g.id, g.name, g.items.length])).map(c => `<button type="button" class="chip" data-f="${c[0]}" aria-pressed="${String(filter === c[0])}">${esc(c[1])} <i>${c[2]}</i></button>`).join('')}</div><p class="shp__cart"></p>`;
  $('#shpBody').innerHTML = d.groups.filter(g => filter === 'all' || filter === g.id).map(g => {
    const books = g.items.filter(it => !it.small), small = g.items.filter(it => it.small);
    /* книги Фрейда — одним списком по времени написания, от ранних к поздним */
    const items = g.id === 'freud' ? books.map((it, i) => [yr(it), i, it]).sort((x, y) => x[0] - y[0] || x[1] - y[1]).map(x => x[2]) : books;
    const sm = small.length ? `<h3 class="shp__sh rv"><span>${esc(((g.sub || []).find(x => x.id === 'small') || {}).t || '')}</span><i>${small.length}</i></h3><p class="shp__note rv">${esc(g.smallNote || '')}</p><ul class="shp__lines rv">${small.map(line).join('')}</ul>` : '';
    return `<section class="sec shp__grp" data-g="${g.id}"><div class="wrap"><header class="shp__gh rv"><h2 class="shp__gt">${esc(g.name)}</h2><span class="shp__gn">${g.items.length}</span></header>${grid(items, lang)}${sm}</div></section>`;
  }).join('');
  document.title = d.title + ' — Doctor Ragimoff';
  cartNote(lang);
}

/* оглавление страницы книги — из паспорта книги в библиотеке (один источник с читалкой) */
async function passToc(it, d, lang) {
  let P = null;
  try { const r = await fetch('books/' + it.id + '/book.json?v=' + V); P = r.ok ? await r.json() : null; } catch (e) { P = null; }
  const box = $('#shpToc'); if (!P || !box || bid !== it.id) return;
  const l = P.langs.indexOf(lang) >= 0 ? lang : P.langs[0], list = (P.toc[l] || []).filter(x => !x.lvl), max = 24;
  if (!list.length) return;
  const idx = x => P.toc[l].indexOf(x) + 1;
  const FEW = 8, ALL = { az: 'Bütün mündəricat', ru: 'Всё содержание', en: 'Full contents' }, shown = list.slice(0, max);   /* длинное оглавление свёрнуто до 8 пунктов (критик 10.12.2026) */
  const cv = it.cov ? `<img class="shp__tocv rv" src="assets/img/books/covers/${it.cov}-${lang}.jpg" alt="" width="240" height="360" loading="lazy">` : '';
  box.innerHTML = `<section class="sec"><div class="wrap pp__two"><div class="shp__tocl"><h2 class="pp__h rv">${esc(d.u.toc)}</h2>${cv}</div><div>${l !== lang ? `<p class="shp__note rv">${esc(d.u.azNote)}</p>` : ''}<ol class="shp__toc rv${shown.length > FEW + 2 ? ' is-cut' : ''}" lang="${l}">${shown.map((x, i) => { const c = i >= FEW ? ' class="shp__tx"' : ''; return (P.closed || []).indexOf(l) >= 0 ? `<li${c}><span>${esc(x.t)}</span></li>` : `<li${c}><a href="read.html?b=${it.id}&${x.id ? 'p=' + x.id : 'c=' + idx(x)}">${esc(x.t)}</a></li>`; }).join('')}</ol>${shown.length > FEW + 2 ? `<button type="button" class="btn btn--line shp__tocb">${esc(ALL[lang] || ALL.az)} · ${shown.length}</button>` : ''}${list.length > max ? `<p class="shp__note">${esc(d.u.more)} ${list.length - max}…</p>` : ''}</div></div></section>`;
  const tb = box.querySelector('.shp__tocb'); if (tb) tb.onclick = () => { box.querySelector('.shp__toc').classList.remove('is-cut'); tb.remove(); };
  setTimeout(() => page && page.watch(), 0);
}

function book(d, lang) {
  const all = d.groups.flatMap(g => g.items.map(it => Object.assign({ g }, it)));
  const it = all.find(x => x.id === bid);
  if (!it) { $('#shpHero').innerHTML = `<div class="shp__txt"><h1 class="pp__t">${esc(d.u.none || '—')}</h1><p class="pp__cta"><a class="btn" href="shop.html">${esc(d.title)}</a></p></div>`; $('#shpBody').innerHTML = ''; return; }   /* нет такой книги — сообщение, как в читалке */
  const sib = all.filter(x => x.g.id === it.g.id && x.id !== it.id && !x.small && (!it.sec || x.sec === it.sec || it.small)), lead = all.filter(x => x.id !== it.id && x.f && x.g.id !== it.g.id), seen = {};
  const other = (sib.length >= 3 ? sib : sib.concat(lead)).filter(x => !seen[x.id] && (seen[x.id] = 1)).slice(0, 8);   /* shp__nf: без повторов */
  $('#shpHero').innerHTML = `<div class="shp__bk"><div class="shp__scene shp__scene--big">${book3d(it, lang, it.read ? esc(it.read_new || it.href) : '#')}</div>
    <div class="shp__txt"><a class="pp__back" href="shop.html">← ${esc(d.title)}</a><p class="pp__kind">${esc(it.g.name)}</p><h1 class="pp__t${it.t.length > 40 ? ' pp__t--long' : ''}">${esc(it.t)}</h1>
      <p class="shp__m">${esc(it.meta)}</p>${price(it, d.u)}${btns(it, d, lang)}</div></div>`;   /* 13.11 (Кенан): у всех книг один набор — автор, название, год · страницы, цена, кнопки */
  const toc = `<div id="shpToc"></div>`; passToc(it, d, lang);
  const tocOld = it.toc ? `<section class="sec"><div class="wrap pp__two"><div><h2 class="pp__h rv">${esc(d.u.toc)}</h2></div><div><p class="shp__note rv">${esc(d.u.azNote)}</p><ol class="shp__toc rv" lang="az">${it.toc.map(x => `<li>${esc(x)}</li>`).join('')}</ol>${it.tocMore ? `<p class="shp__note">${esc(d.u.more)} ${it.tocMore}…</p>` : ''}</div></div></section>` : '';
  $('#shpBody').innerHTML = toc + `<section class="sec"><div class="wrap"><header class="shp__gh rv"><h2 class="shp__gt">${esc(d.u.other)}</h2><a class="sh__link" href="shop.html">${esc(d.title)} ${ARR}</a></header>
    ${grid(other, lang)}</div></section>`;
  document.title = it.t + ' — Doctor Ragimoff';
  cartNote(lang);
}

const page = initChrome({
  async onRender(t, L, lang) {
    const my = ++turn, d = await load(lang) || await load('az');
    if (my !== turn || !d) return;
    (kind === 'book' ? book : shop)(d, lang);
    const hc = $('#headCta'); if (hc) { hc.href = L.form || 'index.html#reg'; }
    setTimeout(() => page && page.watch(), 0);
  },
});
page.watch();
document.addEventListener('click', e => {
  const cb = e.target.closest('[data-cart]');
  if (cb) { const lang = document.documentElement.lang, o = cb.dataset.cart === 'bundle' ? Object.assign({}, ORD.bundle, SET_P ? { p: SET_P + ' ₼' } : {}) : ORD.items[cb.dataset.cart]; if (o) { cartAdd(o); cb.textContent = ct(lang).added; cb.classList.add('is-added'); cartNote(lang); } return; }
  const c = e.target.closest('.shp__chips .chip'); if (!c) return;
  filter = c.dataset.f; const lang = document.documentElement.lang; if (cache[lang]) { shop(cache[lang], lang); setTimeout(() => page.watch(), 0); }
});
/* книга слегка поворачивается за указателем (только там, где есть мышь) */
if (matchMedia('(hover: hover) and (pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.addEventListener('pointermove', e => { const s = e.target.closest && e.target.closest('.shp__scene'); if (!s) return; const r = s.getBoundingClientRect(), o = s.querySelector('.shp__obj'); if (o) o.style.setProperty('--ry', (-26 + ((e.clientX - r.left) / r.width - .5) * 30).toFixed(1) + 'deg'); });
  document.addEventListener('pointerout', e => { const s = e.target.closest && e.target.closest('.shp__scene'); if (s && !s.contains(e.relatedTarget)) { const o = s.querySelector('.shp__obj'); if (o) o.style.removeProperty('--ry'); } });
}
