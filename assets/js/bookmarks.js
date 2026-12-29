/* bookmarks.js — закладки и место чтения (слово Кенана 30.12.2026: «зайдя в приложение, увидеть раздел закладки… одним кликом сделать
   закладку… несколько в разных книгах… удалять… даже без регистрации»).
   Хранится на устройстве читателя, без регистрации и без отправки на сервер:
     r11_marks    — [{ id, b, l, p, c, i, f, s, q, ct, bt, at }]
     r11_rd_last  — { книга: { b, l, p, c, i, f, s, ct, bt, at } } — где читатель остановился
   b книга, l язык, p код главы, c номер главы, i номер абзаца, f доля абзаца выше экрана, s начало абзаца (по нему место находится
   и после исправлений книги), q показываемая цитата, ct глава, bt название книги, at время.
   Приложение Android открывает этот же сайт, поэтому закладки в нём и в Chrome на том же телефоне общие. */
const MK = 'r11_marks', LK = 'r11_rd_last', EV = 'r11-marks';
const get = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v && typeof v === 'object' ? v : d; } catch (e) { return d; } };
const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export const marks = () => { const a = get(MK, []); return Array.isArray(a) ? a.filter(x => x && x.id && x.b) : []; };
const save = a => { const ok = put(MK, a.slice(0, 500)); dispatchEvent(new Event(EV)); return ok; };
export function markAdd(r) {
  const x = Object.assign({}, r, { id: r.id || Date.now().toString(36) + Math.random().toString(36).slice(2, 6), at: r.at || Date.now() });
  const ok = save([x].concat(marks().filter(m => m.id !== x.id)));
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) {}   /* просим браузер не стирать закладки при нехватке места */
  return ok ? x : null;
}
export const markDel = id => save(marks().filter(m => m.id !== id));
export const onMarks = f => { addEventListener(EV, f); addEventListener('storage', e => { if (e.key === MK) f(); }); };

const lastAll = () => { const o = get(LK, {}); return Array.isArray(o) ? {} : o; };
export const lastOf = b => lastAll()[b] || null;
export const lasts = () => Object.values(lastAll()).filter(x => x && x.b && x.at).sort((a, z) => z.at - a.at);
export function lastSet(r) { const o = lastAll(); o[r.b] = Object.assign({}, r, { at: Date.now() }); const k = Object.keys(o); if (k.length > 60) { k.sort((a, z) => o[a].at - o[z].at); delete o[k[0]]; } put(LK, o); }

/* адрес места: читалка сама находит абзац по закладке (z = номер закладки или last) */
export const placeUrl = (r, z) => '/read.html?b=' + encodeURIComponent(r.b) + (r.p ? '&p=' + encodeURIComponent(r.p) : '&c=' + (+r.c || 1)) + '&l=' + encodeURIComponent(r.l) + '&z=' + encodeURIComponent(z);

export const TX = {
  ru: { h: 'Закладки', now: 'Вы читаете', mine: 'Мои закладки', none: 'Закладок пока нет. Откройте книгу и нажмите на значок закладки.', del: 'Удалить закладку', gone: 'Закладка удалена', undo: 'Вернуть', close: 'Закрыть', keep: 'Закладки хранятся на этом устройстве. Регистрация не нужна.', cont: 'Продолжить чтение', open: 'Открыть', help: 'Подсказки', upd: 'Новая версия приложения', updD: 'Экран теперь поворачивается вместе с телефоном и планшетом.', updG: 'Обновить' },
  az: { h: 'Əlfəcinlər', now: 'Oxuduğunuz kitablar', mine: 'Mənim əlfəcinlərim', none: 'Hələ əlfəcin yoxdur. Kitabı açın və əlfəcin işarəsinə toxunun.', del: 'Əlfəcini silin', gone: 'Əlfəcin silindi', undo: 'Geri qaytarın', close: 'Bağlayın', keep: 'Əlfəcinlər bu cihazda saxlanılır. Qeydiyyat lazım deyil.', cont: 'Oxumağa davam edin', open: 'Açın', help: 'İpucları', upd: 'Tətbiqin yeni versiyası', updD: 'Ekran indi telefon və planşetlə birlikdə dönür.', updG: 'Yeniləyin' },
  en: { h: 'Bookmarks', now: 'Now reading', mine: 'My bookmarks', none: 'No bookmarks yet. Open a book and tap the bookmark icon.', del: 'Delete bookmark', gone: 'Bookmark deleted', undo: 'Undo', close: 'Close', keep: 'Bookmarks are kept on this device. No sign-up needed.', cont: 'Continue reading', open: 'Open', help: 'Tips', upd: 'New version of the app', updD: 'The screen now rotates with your phone or tablet.', updG: 'Update' },
  tr: { h: 'Yer imleri', now: 'Okuduğunuz kitaplar', mine: 'Yer imlerim', none: 'Henüz yer imi yok. Kitabı açın ve yer imi simgesine dokunun.', del: 'Yer imini sil', gone: 'Yer imi silindi', undo: 'Geri al', close: 'Kapat', keep: 'Yer imleri bu cihazda saklanır. Kayıt gerekmez.', cont: 'Okumaya devam edin', open: 'Aç', help: 'İpuçları', upd: 'Uygulamanın yeni sürümü', updD: 'Ekran artık telefon ve tabletle birlikte dönüyor.', updG: 'Güncelle' },
};
export const ICO = {
  mark: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path class="bm-f" d="M7 4h10v16l-5-4-5 4z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
  list: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 4h6v11l-3-2.400-3 2.400zM13.500 6H20M13.500 11H20M4 19h16" fill="none" stroke="currentColor" stroke-width="1.600" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};

/* ── панель закладок: одна на всех страницах; в читалке onGo открывает место без перезагрузки ── */
let onGo = null, onHelp = null, langOf = () => document.documentElement.lang || 'az', back = null;
const T = () => TX[langOf()] || TX.az;
export function setPanel(o) { if (o.lang) langOf = o.lang; if (o.go) onGo = o.go; if (o.help) onHelp = o.help; }
const day = at => { const d = new Date(at), p = n => String(n).padStart(2, '0'); return p(d.getDate()) + '.' + p(d.getMonth() + 1) + '.' + d.getFullYear(); };
function draw() {
  const box = document.querySelector('.bmk__in'); if (!box) return;
  const t = T(), L = lasts().slice(0, 6), M = marks(), by = {};
  M.forEach(m => { (by[m.b + '|' + m.l] = by[m.b + '|' + m.l] || []).push(m); });
  box.innerHTML = `<div class="bmk__h"><h2 id="bmkT">${esc(t.h)}</h2><button type="button" class="bmk__x" data-bm-close aria-label="${esc(t.close)}">×</button></div>`
    + (L.length ? `<h3 class="bmk__k">${esc(t.now)}</h3><ul class="bmk__l">${L.map(r => `<li class="bmk__i"><a href="${esc(placeUrl(r, 'last'))}" data-bm-last="${esc(r.b)}"><b>${esc(r.bt)}</b><span>${esc(r.ct)}</span></a></li>`).join('')}</ul>` : '')
    + `<h3 class="bmk__k">${esc(t.mine)}${M.length ? ' · ' + M.length : ''}</h3>`
    + (M.length ? Object.values(by).map(g => `<p class="bmk__b">${esc(g[0].bt)}</p><ul class="bmk__l">${g.map(m => `<li class="bmk__i" data-bm-row="${esc(m.id)}"><a href="${esc(placeUrl(m, m.id))}" data-bm-go="${esc(m.id)}"><b>${esc(m.ct)}</b><span>${esc(m.q || m.s)}</span><small>${day(m.at)}</small></a><button type="button" class="bmk__d" data-bm-del="${esc(m.id)}" aria-label="${esc(t.del)}">×</button></li>`).join('')}</ul>`).join('') : `<p class="bmk__n">${esc(t.none)}</p>`)
    + `<p class="bmk__n">${esc(t.keep)}</p>` + (onHelp ? `<button type="button" class="bmk__help" data-bm-help>${esc(t.help)}</button>` : '');
}
export function closePanel() { const r = document.documentElement; if (!r.classList.contains('bm-open')) return; r.classList.remove('bm-open'); if (back && back.isConnected) back.focus({ preventScroll: true }); back = null; }
export function openPanel() {
  let p = document.querySelector('.bmk');
  if (!p) {
    p = document.createElement('div'); p.className = 'bmk'; p.setAttribute('data-keep-href', '');
    p.innerHTML = '<div class="bmk__s" data-bm-close></div><aside class="bmk__in" role="dialog" aria-modal="true" aria-labelledby="bmkT"></aside>';
    document.body.appendChild(p); void p.offsetHeight;
    p.addEventListener('click', e => {
      if (e.target.closest('[data-bm-close]')) { closePanel(); return; }
      if (e.target.closest('[data-bm-help]')) { closePanel(); onHelp(); return; }
      const d = e.target.closest('[data-bm-del]');
      if (d) {
        const m = marks().find(x => x.id === d.dataset.bmDel), li = d.closest('.bmk__i'); if (!m) return;
        markDel(m.id); const t = T();
        li.innerHTML = `<p class="bmk__g">${esc(t.gone)}</p><button type="button" class="bmk__u">${esc(t.undo)}</button>`;
        const u = li.querySelector('.bmk__u'); u.onclick = ev => { ev.stopPropagation(); markBack(m); draw(); }; u.focus({ preventScroll: true });
        return;
      }
      const g = e.target.closest('[data-bm-go]'), l = e.target.closest('[data-bm-last]');
      if ((g || l) && !e.ctrlKey && !e.metaKey) { const r = g ? marks().find(x => x.id === g.dataset.bmGo) : lastOf(l.dataset.bmLast); if (r && onGo && onGo(r)) { e.preventDefault(); closePanel(); } }
    });
  }
  back = document.activeElement; draw(); document.documentElement.classList.add('bm-open');
  setTimeout(() => { const x = p.querySelector('.bmk__x'); if (x) x.focus({ preventScroll: true }); }, 60);
}
/* вернуть удалённую на прежнее место в списке */
export function markBack(m) { const a = marks().filter(x => x.id !== m.id); a.push(m); a.sort((x, z) => z.at - x.at); save(a); }
document.addEventListener('keydown', e => { if (e.key === 'Escape') closePanel(); });

/* ── остальные страницы сайта: строка «Закладки» в меню телефона и плашка «Продолжить чтение» на главной и в книгах ── */
const ss = { get: k => { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) {} } };
const app = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;
function plate(ico, h, d, go, href, more) {
  if (document.querySelector('.app-bar')) return null;
  const t = T(), b = document.createElement('div');
  b.className = 'app-bar bmk-bar'; b.setAttribute('data-keep-href', ''); b.setAttribute('role', 'region'); b.setAttribute('aria-label', h);
  b.innerHTML = `<span class="bmk-bar__i" aria-hidden="true">${ico}</span><span class="app-bar__txt"><b>${esc(h)}</b><small>${esc(d)}</small>${more ? `<button type="button" class="bmk-bar__m">${esc(more)}</button>` : ''}</span><a class="app-bar__go bmk-bar__go" href="${esc(href)}">${esc(go)}</a><button type="button" class="app-bar__x" aria-label="${esc(t.close)}">×</button>`;
  document.body.appendChild(b); void b.offsetHeight; setTimeout(() => b.classList.add('is-in'), 30);
  b.off = () => { b.classList.remove('is-in'); setTimeout(() => b.remove(), 500); };
  b.querySelector('.app-bar__x').onclick = b.off;
  const m = b.querySelector('.bmk-bar__m'); if (m) m.onclick = () => { b.off(); openPanel(); };
  return b;
}
function resume() {
  const r = lasts()[0], n = marks().length, t = T(); if (!r) return;
  if (!app() && ss.get('r11_res')) return;                    /* в браузере — один раз за посещение; в приложении — при каждом входе на главную */
  if (plate(ICO.mark, t.cont, r.bt + ' · ' + r.ct, t.open, placeUrl(r, 'last'), t.h + (n ? ' · ' + n : ''))) ss.set('r11_res', '1');
}
export function initMarks(getLang) {
  if (document.body.dataset.kind === 'read') return;          /* в читалке — своя панель кнопок */
  langOf = getLang || langOf;
  const mob = document.getElementById('mobIn');
  const row = () => {
    if (!mob) return; const t = T(), has = lasts().length || marks().length; let b = mob.querySelector('.bmk-row');
    if (!has) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement('button'); b.type = 'button'; b.className = 'bmk-row'; const g = mob.querySelector('.mob__g'); mob.insertBefore(b, g); }
    const h = ICO.mark + `<span>${esc(t.h)}</span>`; if (b.dataset.l !== t.h) { b.dataset.l = t.h; b.innerHTML = h; }
  };
  if (mob) { row(); new MutationObserver(row).observe(mob, { childList: true }); onMarks(row); mob.addEventListener('click', e => { if (e.target.closest('.bmk-row')) { const x = document.getElementById('burger'); if (x) x.click(); openPanel(); } }); }
  const home = /^\/((az|ru|en)\/)?(index\.html)?$/.test(location.pathname), shop = /^\/((az|ru|en)\/)?(shop|books)(\.html)?$/.test(location.pathname);
  if (!home && !shop) return;
  setTimeout(() => {
    const old = ss.get('r11_app_old'); let seen = 0; try { seen = +localStorage.getItem('r11_app_upd') || 0; } catch (e) {}   /* r11_app_old ставит 404.html: прежний стартовый адрес приложения */
    /* приложение версии 1.0 (собрано 08.11.2026) держит экран вертикально — предложить версию 1.1; не чаще раза в три дня */
    if (home && old && Date.now() - seen > 2592e5) {
      const t = T(), b = plate(ICO.mark, t.upd, t.updD, t.updG, '/app/ragimoff.apk', '');
      if (b) { try { localStorage.setItem('r11_app_upd', String(Date.now())); } catch (e) {} b.querySelector('.app-bar__x').onclick = () => { b.off(); setTimeout(resume, 600); }; return; }
    }
    resume();
  }, 700);
}
