/* Страница «Обучение» (education.html, слово Кенана 10.12.2026): расписание 2027 года и все программы.
   Пункт меню «Обучение» ведёт сюда. Данные программ — programs.js, расписание — cal.js, форма — reg.js. */
import { PROGRAMS } from './programs.js?v=12111048';
import { initChrome, esc, ARR, progUrl } from './chrome.js?v=12111048';
import { renderCal, EDU, calGroups } from './cal.js?v=12111048';
import { regRender, regOpen } from './reg.js?v=12111048';
import { artMosaic } from './blocks.js?v=12111048';

const $ = s => document.querySelector(s);
const FACT = [0, 3, 4];   /* в карточке: длительность, начало, документ (порядок facts одинаков у всех программ) */

function card(s, t, lang, n) {
  const P = PROGRAMS.items[s], d = P[lang], u = t.pp, pr = (d.price && d.price.rows || [])[0];
  const facts = FACT.map(i => d.facts[i] || ['', '']);   /* всегда три строки — подсетка ряда (поля на одной высоте) */
  return `<article class="edc rv"><span class="edc__k">${String(n).padStart(2, '0')} · ${esc(P.kind === 'long' ? u.long : u.short)}</span>
    <h3 class="edc__t"><a href="${progUrl(s)}">${esc(d.title)}</a></h3>
    ${facts.map(f => `<dl class="edc__f"><div><dt>${esc(f[0])}</dt><dd>${esc(f[1])}</dd></div></dl>`).join('')}
    <p class="edc__p">${pr ? `<span>${esc(pr[0])}</span><b>${esc(pr[1])}</b>` : ''}</p>
    <a class="btn btn--line btn--sm" href="${progUrl(s)}">${esc(EDU[lang].more)} ${ARR}</a></article>`;
}

const page = initChrome({
  onRender(t, L, lang) {
    const x = EDU[lang] || EDU.az, g = calGroups(lang);
    document.title = x.title + ' — Doctor Ragimoff';
    $('#ppBack').innerHTML = '← ' + esc(x.back); $('#ppBack').href = 'index.html';
    $('#edKind').textContent = x.kind; $('#edT').textContent = x.h; $('#edLead').textContent = x.lead; $('#edArt').innerHTML = artMosaic(lang);   /* живые фото занятий в шапке (10.12.2026) */
    $('#edGo').textContent = x.go; $('#edReg').textContent = t.pp.reg;
    renderCal($('#calBox'), lang, PROGRAMS.order.map(progUrl), 'h2');
    $('#edProgH').textContent = x.progH; $('#edProgS').textContent = x.progS;
    let n = 0;
    $('#edList').innerHTML = ['long', 'short'].map(k => `<h3 class="edl__h rv">${esc(g[k])}</h3><div class="edl">${PROGRAMS.order.filter(s => PROGRAMS.items[s].kind === k).map(s => card(s, t, lang, ++n)).join('')}</div>`).join('');
    const h = t.reg; $('#regH').textContent = h.h; $('#regS').textContent = h.sub;
    regRender(t, lang); regOpen('edu');
    setTimeout(() => page && page.watch(), 0);
  },
});
page.watch();
