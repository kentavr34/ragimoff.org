/* test/11 — страница программы обучения: один шаблон на все программы. Данные — programs.js, подписи — content.js (T[l].pp), форма — reg.js. */
import { PROGRAMS } from './programs.js?v=12251449';
import { initChrome, esc, ARR, progUrl } from './chrome.js?v=12251449';
import { rich, fixImg, artMosaic, artPhoto } from './blocks.js?v=12251449';
import { regRender, regOpen } from './reg.js?v=12251449';

const $ = s => document.querySelector(s);
const slug = (() => { const p = new URLSearchParams(((window.__Q || '').replace(/^[?]/, '') + '&' + location.search.slice(1))).get('p'); return PROGRAMS.items[p] ? p : PROGRAMS.order[0]; })();
const P = PROGRAMS.items[slug];
const LAW_ON = slug === 'general' || slug === 'clinical';          /* блок «Юридические основы деятельности» — только у программ с дипломом института */
const V = '12101100', lawCache = {};
const ext = u => (/^https?:/.test(u) ? ' target="_blank" rel="noopener"' : '');
async function lawRender(lang) {
  if (!(lang in lawCache)) { try { const r = await fetch('data/law/law.' + lang + '.json?v=' + V); lawCache[lang] = r.ok ? await r.json() : null; } catch (e) { lawCache[lang] = null; } }
  const d = lawCache[lang]; if (!d || document.documentElement.lang !== lang) return;
  $('#hLaw').textContent = d.h; $('#sLaw').textContent = d.sub; $('#hLawDocs').textContent = d.docs;
  $('#ppLawDocs').innerHTML = d.gallery.filter(x => !x.only || x.only.indexOf(slug) >= 0).map(x => `<button type="button" class="gal__i rv" data-zoom="${esc(fixImg(x.src))}" data-cap="${esc(x.cap || '')}"><img src="${esc(fixImg(x.thumb || x.src))}" alt="${esc(x.cap || '')}" loading="lazy" width="400" height="300"><span>${esc(x.cap || '')}</span></button>`).join('');
  $('#ppLaw').innerHTML = d.items.map((x, i) => `<details class="acc acc--law rv"${i === 0 ? ' open' : ''}><summary><span>${esc(x.q)}</span><i aria-hidden="true"></i></summary><div class="law__a"><p>${esc(x.a)}</p>${x.law ? `<p class="law__n">${esc(x.law)}</p>` : ''}${(x.quotes || []).map(q => `${q[0] ? `<p class="law__c">${esc(q[0])}</p>` : ''}${q[2] ? `<blockquote class="law__q">${rich(q[1])}</blockquote>` : `<p>${rich(q[1])}</p>`}`).join('')}${[].concat(x.link ? [x.link] : [], x.links || []).map(a => `<a class="law__l" href="${esc(a[1])}"${ext(a[1])}>${esc(a[0])} ↗</a>`).join('')}</div></details>`).join('');
  sec('law', true); setTimeout(() => page && page.watch(), 0);
  if (location.hash === '#law' && !lawRender.done) { lawRender.done = true; setTimeout(() => $('#law').scrollIntoView(), 60); }   /* переход по ссылке «Юридические основы» */
}
const sec = (id, on) => { const el = $('#' + id); if (el) el.hidden = !on; };

const page = initChrome({
  onRender(t, L, lang) {
    const d = P[lang], u = t.pp;
    document.title = d.title + ' — Doctor Ragimoff';
    $('#ppBack').innerHTML = '← ' + esc(u.back); $('#ppBack').href = 'education.html';
    $('#ppKind').textContent = P.kind === 'long' ? u.long : u.short;
    $('#ppT').textContent = d.title; $('#ppLead').textContent = d.lead;
    $('#ppArt').innerHTML = P.bg ? artPhoto(P.bg, d.title) : artMosaic(lang);   /* картина шапки: фото программы или живые фото занятий (10.12.2026) */
    $('#ppFacts').innerHTML = d.facts.filter(f => f[1]).map(f => `<div class="fact"><dt>${esc(f[0])}</dt><dd>${esc(f[1])}</dd></div>`).join('');
    $('#ppGo').textContent = u.reg; $('#ppGo2').textContent = u.reg;
    [['hFor', u.forWhom], ['hTeach', u.teachers], ['hInc', u.includes], ['hProg', u.program], ['hDoc', u.doc], ['hFaq', u.faq], ['hPrice', u.price]].forEach(([id, v]) => { $('#' + id).textContent = v; });
    $('#ppFor').innerHTML = d.forWhom.map(x => `<li>${esc(x)}</li>`).join(''); sec('for', d.forWhom.length);
    $('#ppTeach').innerHTML = d.teachers.map(x => { const sam = /Самир|Samir/.test(x[0]); return `<a class="tch rv" href="${L.spec[sam ? 1 : 0]}"><span class="tch__ph"><img src="assets/img/specialists/${sam ? 'samira' : 'kenan'}.jpg" alt="${esc(x[0])}" loading="lazy" width="96" height="96"></span><span class="tch__b"><b>${esc(x[0])}</b><span>${esc(x[1])}</span></span></a>`; }).join(''); sec('teach', d.teachers.length);
    $('#ppInc').innerHTML = d.includes.map(x => `<li>${esc(x)}</li>`).join(''); sec('inc', d.includes.length);
    const acc = (list) => list.map((m, i) => `<details class="acc rv"${i === 0 ? ' open' : ''}><summary><span>${esc(m.t)}</span><i aria-hidden="true"></i></summary><ul>${m.items.map(x => `<li>${esc(x)}</li>`).join('')}</ul></details>`).join('');
    /* программа из нескольких модулей (семейная терапия, слово Кенана 10.12.2026): карточки модулей с датами и записью, ниже — темы каждого модуля */
    $('#ppProg').innerHTML = d.modules
      ? `<div class="mods">${d.modules.map(o => `<article class="mod rv">${o.ph ? (o.zoom ? `<button type="button" class="gal__i mod__ph mod__ph--z" data-zoom="${esc(o.ph)}" data-cap="${esc(o.zoom)}"><img src="${esc(o.ph)}" alt="${esc(o.zoom)}" loading="lazy" width="1131" height="1600"><span>${esc(o.zoom)}</span></button>` : `<span class="mod__ph"><img src="${esc(o.ph)}" alt="" loading="lazy" width="1664" height="928"></span>`) : ''}<p class="mod__k">${esc(o.k)}</p><h3 class="mod__t">${esc(o.t)}</h3><p class="mod__w">${esc(o.when)}</p><p class="mod__d">${esc(o.d)}</p><p class="mod__m">${esc(d.modMeta)}</p><a class="btn mod__go" href="#reg" data-mod="${o.n}">${esc(u.reg)}</a></article>`).join('')}</div>`
        + d.modules.map(o => `<h3 class="mod__h rv">${esc(o.k)} — ${esc(o.t)} <span>· ${esc(o.when)}</span></h3><div class="accs">${acc(d.program.filter(m => m.m === o.n))}</div>`).join('')
      : acc(d.program);
    sec('prog', d.program.length);
    $('#ppDoc').innerHTML = `<div class="doc__b"><h3 class="doc__t">${esc(d.doc.t)}</h3><p class="doc__d">${esc(d.doc.d)}</p></div><button type="button" class="doc__i" id="docBtn" aria-label="${esc(u.sample)}"><img src="assets/img/programs/proof/${P.sample}.jpg" alt="${esc(d.doc.t)}" loading="lazy" width="1500" height="1070"><span>${esc(u.sample)}</span></button>`; sec('doc', !!d.doc.t);
    $('#ppFaq').innerHTML = d.faq.map(q => `<details class="acc rv"><summary><span>${esc(q[0])}</span><i aria-hidden="true"></i></summary><p>${esc(q[1])}</p></details>`).join(''); sec('faq', d.faq.length);
    $('#ppPrice').innerHTML = d.price.rows.map(r => `<div class="prow"><span>${esc(r[0])}</span><b>${esc(r[1])}</b></div>`).join('') + (d.price.note ? `<p class="pnote">${esc(d.price.note)}</p>` : ''); sec('price', d.price.rows.length);
    const h = t.reg; $('#regH').textContent = h.h; $('#regS').textContent = h.sub;
    $('#ppOther').innerHTML = `<span>${esc(u.other)}</span>` + PROGRAMS.order.filter(s => s !== slug).map(s => `<a href="${progUrl(s)}">${esc(PROGRAMS.items[s][lang].title)}</a>`).join('');
    sec('law', false); if (LAW_ON) lawRender(lang);
    regRender(t, lang); regOpen('edu', null, P.reg);
    setTimeout(() => page && page.watch(), 0);
  },
});
page.watch();
let gz = null;   /* открытый документ галереи */
document.addEventListener('click', e => {
  const mg = e.target.closest('[data-mod]'); if (mg) { regOpen('edu', null, P.reg, null, +mg.dataset.mod); }   /* запись на выбранный модуль */
  if (e.target.closest('#docBtn')) { gz = null; const lb = $('#lb'); $('#lbImg').src = $('#docBtn img').src; $('#lbCap').textContent = $('#docBtn img').alt; lb.classList.add('is-open'); lb.setAttribute('aria-hidden', 'false'); return; }
  const z = e.target.closest('.gal__i'); if (z) { gz = z; const lb = $('#lb'); lb.classList.add('lb--doc');     /* документ открывается во всю ширину и листается */ $('#lbImg').src = z.dataset.zoom; $('#lbCap').textContent = z.dataset.cap; lb.classList.add('is-open'); lb.setAttribute('aria-hidden', 'false'); return; }
  if (e.target.closest('#lb')) { $('#lb').classList.remove('is-open'); $('#lb').setAttribute('aria-hidden', 'true'); }
});

addEventListener('keydown', e => { if (e.key === 'Escape' && $('#lb').classList.contains('is-open')) { $('#lb').classList.remove('is-open'); $('#lb').setAttribute('aria-hidden', 'true'); } });
/* 25.12.2026 (слово Кенана: «чтобы свайпы все работали»): открытый диплом или лицензия листается свайпом, как на страницах специалистов */
let dg = null;
$('#lb').addEventListener('touchstart', e => { dg = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
$('#lb').addEventListener('touchend', e => { if (!dg || !gz) return; const dx = e.changedTouches[0].clientX - dg[0], dy = e.changedTouches[0].clientY - dg[1]; dg = null;
  if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.4 || (window.visualViewport && visualViewport.scale > 1.05)) return;
  const all = [...gz.closest('.gal').querySelectorAll('.gal__i')]; gz = all[(all.indexOf(gz) + (dx < 0 ? 1 : -1) + all.length) % all.length];
  $('#lbImg').src = gz.dataset.zoom; $('#lbCap').textContent = gz.dataset.cap; $('#lb').scrollTop = 0; }, { passive: true });
