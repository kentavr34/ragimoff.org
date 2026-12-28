/* page-cart.js — корзина и оформление заказа книг в новом дизайне сайта (слово Кенана 09.12.2026: старой версии сайта не должно
   остаться; прежняя корзина /books/#sebet была в старом дизайне, со старыми обложками и без значка в шапке).
   Путь покупки — канон Кенана: корзина (только книги, сумма и одна кнопка) → оформление (язык издания, имя, телефон, адрес)
   → две галочки и договор PDF → своя страница оплаты: перевод на карту или счёт, чек в Telegram или WhatsApp
   (без ePoint и рассрочки банка — слово Кенана 27.12.2026). Адрес запроса прежний, /api/billing/epoint/create: сервер сам ведёт на страницу перевода; сумму считает он.
   Книги Фрейда продаются только на азербайджанском; книги Кенана и Самиры — на AZ, RU, EN (08.11.2026). */
import { initChrome, esc, ARR } from './chrome.js?v=12281402';
import { ORD } from './shop-order.js?v=12281402';
import { cartRead, cartWrite } from './cart.js?v=12281402';
import { phoneFull, PHONE_HINT } from './phone.js?v=12281402';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const API = 'https://api.ragimoff.org', PAY_API = API + '/api/billing/epoint/create';
const BOOK_API = 'https://api.ragimoff.org/api/book-order';
const ORDER_API = 'https://script.google.com/macros/s/AKfycbw-ejwk4wslNpEhMB11Yknj5cjPBZJkoc4nf8BTMP8lxROc8ZxtAWkkXtgv5E8GLzxyfw/exec';
const PKEY = 'ragimoff_profile_v1';
const V = '12091435', cache = {};
let step = 'cart', buyLang = '', turn = 0, okD = false, okC = false;
const docNo = Array.from(crypto.getRandomValues(new Uint8Array(3)), x => x.toString(16).padStart(2, '0')).join('').toUpperCase();   /* один номер у открытого и у принятого договора */
const KART = 'rgm_kart', lastPay = () => { try { const u = localStorage.getItem(KART) || ''; return /^\/kart\/[\w-]{20,40}$/.test(u) ? API + u : ''; } catch (e) { return ''; } };

const TX = {
  az: { h: 'Səbət', lead: 'Seçdiyiniz kitablar. Sifarişi rəsmiləşdirib karta və ya bank köçürməsi ilə ödəyirsiniz.', empty: 'Səbət boşdur.', toShop: 'Kitablara keçin', toBooks: 'Kitablar',
        qty: 'Say', remove: 'Sil', total: 'Cəm', items: 'kitab', checkout: 'Sifarişi rəsmiləşdir', more: 'Kitab seçməyə davam edin', clear: 'Səbəti təmizlə',
        h2: 'Sifarişin rəsmiləşdirilməsi', lead2: 'Çatdırılma üçün məlumatları yazın, sonra ödəniş səhifəsinə keçin.', back: 'Səbətə qayıt',
        lang: 'Kitabın dili', freud: 'Freydin kitabları yalnız Azərbaycan dilində satılır.', name: 'Ad Soyad', phone: 'Mobil nömrə',
        addr: 'Çatdırılma ünvanı', addrPh: 'Ölkə, şəhər, küçə, ev, mənzil, poçt indeksi', geo: 'Ünvanı avtomatik təyin et', geoWait: 'Yer müəyyən edilir…',
        geoNo: 'Ünvanı təyin etmək alınmadı — zəhmət olmasa əl ilə yazın.', fill: 'Zəhmət olmasa ad, telefon və ünvanı yazın.',
        pay: 'Ödə', payNote: 'Növbəti səhifədə karta və ya bank köçürməsini seçib çeki göndərirsiniz.', okD: 'Fərdi məlumatlarımın işlənməsinə razıyam.', okDl: 'Razılığın mətni', okC: 'Müqavilənin şərtlərini oxudum və qəbul edirəm.', okCl: 'Müqaviləni aç (PDF)', okNeed: 'Davam etmək üçün hər iki razılığı qeyd edin.', lastPay: 'Ödəniş səhifənizə qayıt', payable: 'Ödəniləcək', send: 'Göndərilir…',
        payErr: 'Ödənişə keçmək alınmadı. Yenidən cəhd edin.',
        orderOnly: 'Sifariş ver — qiyməti telefonla dəqiqləşdirəcəyik', done: 'Təşəkkür edirik! Sifarişiniz qeydə alındı — tezliklə əlaqə saxlayacağıq.', ask: 'qiymət sorğu ilə', set: 'dəst', setT: 'Freydin bütün kitabları bir dəstdə' },
  ru: { h: 'Корзина', lead: 'Выбранные книги. Оформите заказ и оплатите переводом на карту или на счёт.', empty: 'Корзина пуста.', toShop: 'Перейти к книгам', toBooks: 'Книги',
        qty: 'Кол-во', remove: 'Удалить', total: 'Итого', items: 'книг', checkout: 'Оформить заказ', more: 'Продолжить выбор книг', clear: 'Очистить корзину',
        h2: 'Оформление заказа', lead2: 'Укажите данные для доставки и переходите к оплате.', back: 'Вернуться в корзину',
        lang: 'Язык издания', freud: 'Книги Фрейда продаются только на азербайджанском.', name: 'Имя и фамилия', phone: 'Мобильный телефон',
        addr: 'Адрес доставки', addrPh: 'Страна, город, улица, дом, квартира, индекс', geo: 'Определить адрес автоматически', geoWait: 'Определяем местоположение…',
        geoNo: 'Не удалось определить адрес — введите вручную.', fill: 'Пожалуйста, укажите имя, телефон и адрес.',
        pay: 'Оплатить', payNote: 'На следующей странице выберете перевод на карту или на счёт и отправите чек.', okD: 'Согласен(на) на обработку моих персональных данных.', okDl: 'Текст согласия (на азербайджанском)', okC: 'Прочитал(а) условия договора и принимаю их.', okCl: 'Открыть договор (PDF, на азербайджанском)', okNeed: 'Чтобы продолжить, отметьте оба согласия.', lastPay: 'Вернуться на вашу страницу оплаты', payable: 'К оплате', send: 'Отправляем…',
        payErr: 'Не удалось перейти к оплате. Попробуйте снова.',
        orderOnly: 'Оформить заказ — цену уточним по телефону', done: 'Спасибо! Заказ принят — мы скоро свяжемся с вами.', ask: 'цена по запросу', set: 'набор', setT: 'Все книги Фрейда одним набором' },
  en: { h: 'Cart', lead: 'Your selected books. Place the order and pay by transfer to our card or bank account.', empty: 'Your cart is empty.', toShop: 'Go to the books', toBooks: 'Books',
        qty: 'Qty', remove: 'Remove', total: 'Total', items: 'books', checkout: 'Place the order', more: 'Continue choosing books', clear: 'Clear the cart',
        h2: 'Checkout', lead2: 'Enter the delivery details, then go to the payment page.', back: 'Back to the cart',
        lang: 'Edition language', freud: 'Books by Freud are sold in Azerbaijani only.', name: 'Full name', phone: 'Mobile phone',
        addr: 'Delivery address', addrPh: 'Country, city, street, building, apartment, postal code', geo: 'Detect my address', geoWait: 'Detecting location…',
        geoNo: 'Could not detect the address. Please type it.', fill: 'Please enter your name, phone and address.',
        pay: 'Pay', payNote: 'On the next page you choose a transfer to our card or bank account and send the receipt.', okD: 'I agree to the processing of my personal data.', okDl: 'Consent text (in Azerbaijani)', okC: 'I have read the contract terms and accept them.', okCl: 'Open the contract (PDF, in Azerbaijani)', okNeed: 'To continue, tick both boxes.', lastPay: 'Back to your payment page', payable: 'Payable', send: 'Sending…',
        payErr: 'Could not proceed to payment. Please try again.',
        orderOnly: 'Place the order (we will confirm the price by phone)', done: 'Thank you! Your order has been received; we will contact you soon.', ask: 'price on request', set: 'set', setT: 'All of Freud’s books as one set' },
};
const tx = l => TX[l] || TX.az;

/* «свои» книги (Кенан, Самира) — язык издания выбирает покупатель; ключи — как на сервере (epoint_routes.py, _MY_BOOK_KEYS) */
const MY = ['klinik psixiatriya', 'клиническая психиатрия', 'clinical psychiatry', 'günahkarlıq virusu', 'вирус вины', 'guilt virus',
  'şizofreniya', 'шизофрения', 'schizophrenia', 'cinnət pandemiyası', 'пандемия безумия', 'pandemic of madness', 'feniks', 'феникс', 'phoenix'];
const clean = t => String(t || '').replace(/\s*·\s*(Kağız nüsxə|Бумажный экземпляр|Paper copy)\s*$/i, '').trim();
const isMy = t => { const s = clean(t).toLowerCase(); return MY.some(k => s.indexOf(k) >= 0); };
const num = it => { const m = String(it.price || it.title || '').match(/(\d[\d\s]*)\s*(₼|AZN)/); return m ? parseFloat(m[1].replace(/\s/g, '')) : null; };
const qtyOf = it => Math.max(1, parseInt(it.qty, 10) || 1);

/* название для заказа → книга каталога (обложка и название на языке страницы) */
const BY_O = {};
Object.keys(ORD.items).forEach(id => { BY_O[ORD.items[id].o.toLowerCase()] = id; });
async function load(lang) {
  if (!(lang in cache)) { try { const r = await fetch('data/shop/index.' + lang + '.json?v=' + V); cache[lang] = r.ok ? await r.json() : null; } catch (e) { cache[lang] = null; } }
  return cache[lang];
}
function bookOf(it, d) {
  const t = clean(it.title).toLowerCase();
  if (ORD.bundle && t === ORD.bundle.o.toLowerCase()) return { bundle: true };
  const id = BY_O[t]; if (!id || !d) return null;
  for (const g of d.groups) for (const x of g.items) if (x.id === id) return x;
  return null;
}
const cover = (b, lang) => b && b.cov ? `<img src="assets/img/books/covers/${b.cov}-${lang}.jpg" alt="" width="120" height="180" loading="lazy">`
  : `<span class="crt__ph" aria-hidden="true">${b && b.bundle ? 'F' : 'R'}</span>`;

function profile() { try { return JSON.parse(localStorage.getItem(PKEY) || 'null'); } catch (e) { return null; } }
function profileSave(p) { try { localStorage.setItem(PKEY, JSON.stringify({ name: p.name.slice(0, 120), phone: p.phone.slice(0, 40), address: p.address.slice(0, 300), ts: Date.now() })); } catch (e) {} }

function sums(list) { let sum = 0, ask = false; list.forEach(it => { const n = num(it); if (n == null) ask = true; else sum += n * qtyOf(it); }); return { sum, ask, n: list.reduce((s, it) => s + qtyOf(it), 0) }; }

function head(lang) {
  const T = tx(lang);
  $('#crtHead').innerHTML = step === 'form'
    ? `<p class="pp__kind"><a href="cart.html" data-back>← ${esc(T.back)}</a></p><h1 class="pp__t">${esc(T.h2)}</h1><p class="pp__lead">${esc(T.lead2)}</p>`
    : `<a class="pp__back" href="shop.html">← ${esc(T.toBooks)}</a><h1 class="pp__t">${esc(T.h)}</h1><p class="pp__lead">${esc(T.lead)}</p>`;
}

function side(lang, list, btn) {
  const T = tx(lang), s = sums(list);
  return `<aside class="reg__side crt__side"><p class="reg__pl">${esc(step === 'form' ? T.payable : T.total)}</p><p class="reg__p">${s.sum} ₼</p>
    <p class="reg__ps">${s.n} ${esc(T.items)}${s.ask ? ' · ' + esc(T.ask) : ''}</p>${btn}</aside>`;
}

function renderCart(lang, d) {
  const T = tx(lang), list = cartRead();
  head(lang);
  if (!list.length) {   /* пустая корзина — не голая строка: четыре книги-подсказки (критик 10.12.2026) */
    const sug = d ? d.groups.flatMap(g => g.items).filter(x => x.cov && !x.bundle).slice(0, 4) : [];
    const cards = sug.map(x => `<a class="crt__sg" href="book.html?b=${encodeURIComponent(x.id)}"><img src="assets/img/books/covers/${x.cov}-${lang}.jpg" alt="" width="160" height="240" loading="lazy"><b>${esc(x.t)}</b></a>`).join('');
    const lp = lastPay();
    $('#crtBody').innerHTML = `<div class="crt__empty"><p>${esc(T.empty)}</p>${lp ? `<p class="reg__back"><a href="${esc(lp)}">${esc(T.lastPay)}</a></p>` : ''}${cards ? `<div class="crt__sgs">${cards}</div>` : ''}<a class="btn" href="shop.html">${esc(T.toShop)} ${ARR}</a></div>`; return; }
  const rows = list.map((it, i) => {
    const b = bookOf(it, d), n = num(it), t = b && b.bundle ? T.setT : (b ? b.t : clean(it.title));
    const sub = b && b.bundle ? `${ORD.bundle.n || ''} ${esc(T.items)}` : (b ? esc(b.a || '') : '');
    return `<div class="crt__row"><a class="crt__cv" href="${b && !b.bundle ? 'book.html?b=' + encodeURIComponent(b.id) : 'shop.html#freud'}" tabindex="-1">${cover(b, lang)}</a>
      <div class="crt__t"><b>${esc(t)}</b>${sub ? `<span>${sub}</span>` : ''}</div>
      <div class="step" role="group" aria-label="${esc(T.qty)}"><button type="button" class="step__b" data-q="${i}" data-d="-1" aria-label="−">−</button><span class="step__v">${qtyOf(it)}</span><button type="button" class="step__b" data-q="${i}" data-d="1" aria-label="+">+</button></div>
      <b class="crt__p">${n == null ? esc(T.ask) : n * qtyOf(it) + ' ₼'}</b>
      <button type="button" class="crt__x" data-x="${i}" aria-label="${esc(T.remove)}" title="${esc(T.remove)}">×</button></div>`;
  }).join('');
  $('#crtBody').innerHTML = `<div class="reg__f crt__f"><div class="reg__main crt__list">${rows}
      <p class="crt__more"><a href="shop.html">${esc(T.more)} ${ARR}</a><button type="button" class="crt__clr" data-clear>${esc(T.clear)}</button></p></div>
    ${side(lang, list, `<button type="button" class="btn reg__go" data-next>${esc(T.checkout)}</button>`)}</div>`;
}

function renderForm(lang) {
  const T = tx(lang), list = cartRead(), s = sums(list), my = list.some(it => isMy(it.title)), fr = list.some(it => !isMy(it.title));
  head(lang);
  if (!list.length) { step = 'cart'; return renderCart(lang, cache[lang]); }
  if (!buyLang) buyLang = ['az', 'ru', 'en'].indexOf(lang) >= 0 ? lang : 'az';
  const p = profile() || {};
  const langs = my ? `<div class="frow"><span class="frow__l">${esc(T.lang)}</span><div class="chips">${['az', 'ru', 'en'].map(k => `<button type="button" class="chip${k === buyLang ? ' is-on' : ''}" data-bl="${k}" aria-pressed="${k === buyLang}">${k.toUpperCase()}</button>`).join('')}</div>${fr ? `<p class="reg__ps crt__note">${esc(T.freud)}</p>` : ''}</div>`
    : `<p class="reg__ps crt__note">${esc(T.freud)}</p>`;
  const nm = it => { const b = bookOf(it, cache[lang]); return b && b.bundle ? T.setT : (b ? b.t : clean(it.title)); };
  const brief = `<ul class="crt__brief">${list.map(it => `<li><span>${esc(nm(it))} ×${qtyOf(it)}</span><b>${num(it) == null ? '—' : num(it) * qtyOf(it) + ' ₼'}</b></li>`).join('')}</ul>`;
  const btns = s.ask && !s.sum
    ? `<div class="reg__pay"><button type="button" class="btn" data-order>${esc(T.orderOnly)}</button></div>`
    : `<div class="reg__sn"><label class="reg__ok"><input type="checkbox" data-ok="d"${okD ? ' checked' : ''}><span>${esc(T.okD)}</span></label><a href="${API}/sened/ferdi-melumatlar" target="_blank" rel="noopener">${esc(T.okDl)}</a>
        <label class="reg__ok"><input type="checkbox" data-ok="c"${okC ? ' checked' : ''}><span>${esc(T.okC)}</span></label><button type="button" data-doc>${esc(T.okCl)}</button></div>
      <div class="reg__pay"><button type="button" class="btn" data-pay>${esc(T.pay)} · ${s.sum} ₼</button><p class="reg__ps">${esc(T.payNote)}</p></div>`;
  $('#crtBody').innerHTML = `<div class="reg__f crt__f"><form class="reg__main" id="crtForm" novalidate>${langs}
      <label class="fld"><span>${esc(T.name)}</span><input class="inp" id="cName" type="text" autocomplete="name" required value="${esc(p.name || '')}"></label>
      <label class="fld"><span>${esc(T.phone)}</span><input class="inp" id="cPhone" type="tel" autocomplete="tel" placeholder="+994 XX XXX XX XX" required value="${esc(p.phone || '')}"></label>
      <label class="fld"><span>${esc(T.addr)}</span><textarea class="inp crt__addr" id="cAddr" rows="3" autocomplete="street-address" placeholder="${esc(T.addrPh)}" required>${esc(p.address || '')}</textarea></label>
      <p><button type="button" class="btn btn--line btn--sm" data-geo>${esc(T.geo)}</button></p>
      <p class="reg__msg" id="crtMsg" role="status" aria-live="polite"></p></form>
    ${side(lang, list, brief + btns)}</div>`;
}

function render(lang) { (step === 'form' ? renderForm : renderCart)(lang, cache[lang]); setTimeout(() => page && page.watch(), 0); }

function form(lang) {
  const T = tx(lang), v = id => (($('#' + id) || {}).value || '').trim();
  const o = { name: v('cName'), phone: v('cPhone'), address: v('cAddr') };
  $$('#crtForm .inp').forEach(i => i.classList.toggle('is-bad', !i.value.trim()));
  if (!o.name || !o.phone || !o.address) { msg(T.fill, true); return null; }
  const ph = phoneFull(o.phone); $('#cPhone').classList.toggle('is-bad', !ph);   /* неполный номер не принимаем (слово Кенана 25.12.2026) */
  if (!ph) { msg(PHONE_HINT[lang] || PHONE_HINT.az, true); return null; }
  o.phone = ph;
  profileSave(o); return o;
}
function msg(t, err) { const m = $('#crtMsg'); if (m) { m.textContent = t; m.classList.toggle('is-err', !!err); } }

const orderItems = list => list.map(x => ({ title: clean(x.title), qty: qtyOf(x), price: x.price || '', lang: isMy(x.title) ? buyLang : 'az' }));

/* договор открывается обычной отправкой формы в новую вкладку: так он открывается и внутри Instagram */
function openDoc(lang) {
  const o = form(lang), list = cartRead(); if (!o || !list.length) return;
  const f = document.createElement('form'); f.method = 'post'; f.action = API + '/api/sened/pdf'; f.target = '_blank'; f.hidden = true;
  Object.entries({ name: o.name, phone: o.phone, address: o.address, lang: buyLang, n: docNo, items: JSON.stringify(orderItems(list)) }).forEach(([n, v]) => { const i = document.createElement('input'); i.type = 'hidden'; i.name = n; i.value = v; f.appendChild(i); });
  document.body.appendChild(f); f.submit(); f.remove();
}

function pay(btn, lang) {
  const T = tx(lang), o = form(lang), list = cartRead(); if (!o || !list.length) return;
  $$('[data-ok]').forEach(i => i.closest('.reg__ok').classList.toggle('is-bad', !i.checked));
  if (!okD || !okC) { msg(T.okNeed, true); return; }
  const label = btn.textContent; btn.disabled = true; btn.textContent = T.send;
  const back = () => { btn.disabled = false; btn.textContent = label; };
  fetch(PAY_API, { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ items: orderItems(list), name: o.name, phone: o.phone, address: o.address, lang: buyLang, ui: lang, contract: okC, data: okD, n: docNo }) })
    .then(r => r.json()).then(d => {
      if (d && d.ok && d.redirect_url) {   /* заказ уже на сервере: корзину очищаем, ссылка на страницу оплаты остаётся в пустой корзине */
        if (d.redirect_url.indexOf(API + '/kart/') === 0) { try { localStorage.setItem(KART, d.redirect_url.slice(API.length)); } catch (e) {} cartWrite([]); }
        location.href = d.redirect_url; return; }
      back();
      msg((d && d.error) || T.payErr, true);
    }).catch(() => { back(); msg(T.payErr, true); });
}

function orderOnly(lang) {        /* книги без цены: заявка без оплаты, как раньше — сервер сайта и таблица заказов */
  const T = tx(lang), o = form(lang), list = cartRead(); if (!o) return;
  const parts = o.name.split(/\s+/), s = sums(list);
  const note = list.map(x => clean(x.title) + ' x' + qtyOf(x) + (num(x) != null ? ' = ' + num(x) * qtyOf(x) + ' ₼' : '')).join('; ') + ' | Cəm: ' + s.sum + ' ₼ | dil: ' + buyLang;
  const body = JSON.stringify({ type: 'registration', fname: parts[0] || '', lname: parts.slice(1).join(' '), phone: o.phone, address: o.address,
    service: 'Səbət sifarişi — ' + list.length + ' kitab', note, source: 'ragimoff.org' + location.pathname });
  try { fetch(BOOK_API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body }).catch(() => {}); } catch (e) {}
  try { fetch(ORDER_API, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body }).catch(() => {}); } catch (e) {}
  cartWrite([]);
  $('#crtBody').innerHTML = `<div class="crt__empty"><p>${esc(T.done)}</p><a class="btn" href="shop.html">${esc(T.toShop)} ${ARR}</a></div>`;
}

function geo(lang) {
  const T = tx(lang), out = $('#cAddr'); if (!out) return;
  if (!navigator.geolocation) { msg(T.geoNo, true); return; }
  out.value = T.geoWait;
  navigator.geolocation.getCurrentPosition(pos => {
    const la = pos.coords.latitude.toFixed(6), lo = pos.coords.longitude.toFixed(6);
    fetch('https://nominatim.openstreetmap.org/reverse?format=json&zoom=18&addressdetails=1&lat=' + la + '&lon=' + lo, { headers: { Accept: 'application/json' } })
      .then(r => r.json()).then(d => { const a = (d && d.address) || {}; const p = [a.road || a.pedestrian, a.house_number, a.suburb || a.neighbourhood, a.city || a.town || a.village || a.county, a.country].filter(Boolean); out.value = p.length ? p.join(', ') : (d && d.display_name) || la + ', ' + lo; })
      .catch(() => { out.value = la + ', ' + lo; });
  }, () => { out.value = ''; msg(T.geoNo, true); }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 });
}

const page = initChrome({
  async onRender(t, L, lang) {
    const my = ++turn; await load(lang); if (my !== turn) return;
    render(lang);
    document.title = tx(lang).h + ' — Doctor Ragimoff';
    const hc = $('#headCta'); if (hc) hc.href = L.form || 'index.html#reg';
  },
});
document.addEventListener('click', e => {
  const lang = document.documentElement.lang, list = cartRead();
  const q = e.target.closest('[data-q]');
  if (q) { const i = +q.dataset.q, it = list[i]; if (!it) return; const n = qtyOf(it) + (+q.dataset.d); if (n < 1) list.splice(i, 1); else it.qty = n; cartWrite(list); render(lang); return; }
  const x = e.target.closest('[data-x]'); if (x) { list.splice(+x.dataset.x, 1); cartWrite(list); render(lang); return; }
  if (e.target.closest('[data-clear]')) { cartWrite([]); render(lang); return; }
  if (e.target.closest('[data-next]')) { step = 'form'; render(lang); scrollTo({ top: 0, behavior: 'smooth' }); return; }
  if (e.target.closest('[data-back]')) { e.preventDefault(); step = 'cart'; render(lang); return; }
  const bl = e.target.closest('[data-bl]'); if (bl) { buyLang = bl.dataset.bl; $$('[data-bl]').forEach(b => { b.classList.toggle('is-on', b === bl); b.setAttribute('aria-pressed', String(b === bl)); }); return; }
  const pb = e.target.closest('[data-pay]'); if (pb) { pay(pb, lang); return; }
  if (e.target.closest('[data-doc]')) { openDoc(lang); return; }
  const ok = e.target.closest('[data-ok]'); if (ok) { if (ok.dataset.ok === 'd') okD = ok.checked; else okC = ok.checked; ok.closest('.reg__ok').classList.remove('is-bad'); return; }
  if (e.target.closest('[data-order]')) { orderOnly(lang); return; }
  if (e.target.closest('[data-geo]')) geo(lang);
});
addEventListener('storage', e => { if (e.key === 'ragimoff_cart_v1') render(document.documentElement.lang); });
