"""Страница программы: фон шапки (P.bg), модули программы (d.modules) с кнопкой записи на модуль. Слово Кенана 10.12.2026."""
import pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
F = ROOT / 'assets/js/page-program.js'
s = F.read_text(encoding='utf-8')

OLD_PROG = s[s.index("    $('#ppProg').innerHTML = d.program.map("):]
OLD_PROG = OLD_PROG[:OLD_PROG.index('\n') + 1]
NEW_PROG = r"""    const acc = (list) => list.map((m, i) => `<details class="acc rv"${i === 0 ? ' open' : ''}><summary><span>${esc(m.t)}</span><i aria-hidden="true"></i></summary><ul>${m.items.map(x => `<li>${esc(x)}</li>`).join('')}</ul></details>`).join('');
    /* программа из нескольких модулей (семейная терапия, слово Кенана 10.12.2026): карточки модулей с датами и записью, ниже — темы каждого модуля */
    $('#ppProg').innerHTML = d.modules
      ? `<div class="mods">${d.modules.map(o => `<article class="mod rv"><p class="mod__k">${esc(o.k)}</p><h3 class="mod__t">${esc(o.t)}</h3><p class="mod__w">${esc(o.when)}</p><p class="mod__d">${esc(o.d)}</p><p class="mod__m">${esc(d.modMeta)}</p><a class="btn mod__go" href="#reg" data-mod="${o.n}">${esc(u.reg)}</a></article>`).join('')}</div>`
        + d.modules.map(o => `<h3 class="mod__h rv">${esc(o.k)} — ${esc(o.t)} <span>· ${esc(o.when)}</span></h3><div class="accs">${acc(d.program.filter(m => m.m === o.n))}</div>`).join('')
      : acc(d.program);
    sec('prog', d.program.length);
"""
s = s.replace(OLD_PROG, NEW_PROG)

OLD_LEAD = "    $('#ppT').textContent = d.title; $('#ppLead').textContent = d.lead;\n"
assert s.count(OLD_LEAD) == 1
NEW_LEAD = OLD_LEAD + r"""    const hero = $('.pp__hero');   /* фон шапки — фото программы без текста (семейная терапия, 10.12.2026) */
    if (P.bg && hero && !hero.querySelector('.pp__bg')) { hero.classList.add('pp__hero--bg'); hero.insertAdjacentHTML('afterbegin', `<div class="pp__bg" aria-hidden="true"><img src="${esc(P.bg)}" alt="" width="900" height="1600" fetchpriority="high"></div>`); }
"""
s = s.replace(OLD_LEAD, NEW_LEAD)

OLD_REG = "    regRender(t, lang); regOpen('edu', null, P.reg);\n"
assert s.count(OLD_REG) == 1
s = s.replace(OLD_REG, OLD_REG)

OLD_CLICK = "  if (e.target.closest('#docBtn')) {"
assert s.count(OLD_CLICK) == 1
s = s.replace(OLD_CLICK, "  const mg = e.target.closest('[data-mod]'); if (mg) { regOpen('edu', null, P.reg, null, +mg.dataset.mod); }   /* запись на выбранный модуль */\n" + OLD_CLICK)
F.write_text(s, encoding='utf-8')
print('ok')
