/* cart.js — корзина книг нового сайта (слово Кенана 09.12.2026: старой версии сайта не должно остаться, корзина — в новом дизайне).
   Хранится в браузере под прежним ключом ragimoff_cart_v1 (то, что люди уже положили, не теряется): [{ title, qty, price }].
   title — название книги для заказа (как его знает сервер оплаты), price — «30 ₼».
   Значок корзины со счётчиком ставится в шапку каждой страницы (initCartIcon) и ведёт на cart.html. */

export const CKEY = 'ragimoff_cart_v1';
const EV = 'r11-cart';

export const cartRead = () => { try { const a = JSON.parse(localStorage.getItem(CKEY) || '[]'); return Array.isArray(a) ? a.filter(x => x && x.title) : []; } catch (e) { return []; } };
export function cartWrite(a) { try { localStorage.setItem(CKEY, JSON.stringify(a)); } catch (e) {} dispatchEvent(new Event(EV)); }
export const cartCount = () => cartRead().reduce((s, i) => s + (parseInt(i.qty, 10) || 1), 0);
/* o — позиция из shop-order.js: { o: название для заказа, p: «30 ₼» } */
export function cartAdd(o) { const a = cartRead(), x = a.find(i => i.title === o.o); if (x) x.qty = (parseInt(x.qty, 10) || 1) + 1; else a.push({ title: o.o, qty: 1, price: o.p }); cartWrite(a); }

const LBL = { az: 'Səbət', ru: 'Корзина', en: 'Cart' };
const ICON = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M3 4h2.2l2.1 10.2a1.6 1.6 0 0 0 1.6 1.3h8.4a1.6 1.6 0 0 0 1.6-1.2L20.6 8H6.2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="9.5" cy="19.5" r="1.4" fill="currentColor"/><circle cx="17" cy="19.5" r="1.4" fill="currentColor"/></svg>';

/* значок корзины в шапке: всегда виден, число книг — кружком; обновляется сразу и при изменении корзины в другой вкладке */
export function initCartIcon(getLang) {
  const box = document.querySelector('.head__r');
  if (!box) return;
  let a = box.querySelector('.head__cart');
  if (!a) {
    a = document.createElement('a');
    a.className = 'head__cart';
    a.href = 'cart.html';
    a.setAttribute('data-keep-href', '');
    box.insertBefore(a, box.firstChild);
  }
  const draw = () => {
    const n = cartCount(), l = (getLang && getLang()) || document.documentElement.lang || 'az', t = LBL[l] || LBL.az;
    a.innerHTML = ICON + (n ? `<b class="head__cnt">${n > 99 ? '99+' : n}</b>` : '');
    a.setAttribute('aria-label', n ? `${t}: ${n}` : t);
    a.title = t;
  };
  draw();
  addEventListener(EV, draw);
  addEventListener('storage', e => { if (e.key === CKEY) draw(); });
  new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
}
