"""Общая страница «Консультации» (consult.html?c=index): шапка с обоими специалистами и карточки тем с картинами
вместо голого списка ссылок (слово Кенана 10.12.2026: «в блоке героя ... общей по консультациям — скукота и примитивщина»)."""
import pathlib, re
F = pathlib.Path(__file__).resolve().parent.parent / 'assets/js/page.js'
s = F.read_text(encoding='utf-8')

s, n = re.subn(r"import \{ renderBlocks, fixImg, fixUrl, rich \} from '\./blocks\.js\?v=(\d+)';",
               r"import { renderBlocks, fixImg, fixUrl, rich, artDuo } from './blocks.js?v=\1';", s)
assert n == 1

OLD = "    if (d && !d.title && Array.isArray(d.items)) d = { title: t.nav.cons, blocks: [{ type: 'links', items: d.items.map(x => [x.title, 'consult.html?c=' + x.slug]) }] };\n"
assert s.count(OLD) == 1
NEW = """    let hub = null;
    if (d && !d.title && Array.isArray(d.items)) {   /* карточки тем: картина, раздел, название, описание — из страницы каждой консультации */
      const pages = await Promise.all(d.items.map(x => load('cons', x.slug, lang))); if (my !== turn) return;
      hub = d.items.map((x, i) => Object.assign({}, x, { p: pages[i] || {} }));
      d = Object.assign({ title: t.nav.cons, blocks: [] }, HUB[lang] || HUB.az);
    }
"""
s = s.replace(OLD, NEW)

OLD2 = "    hero(d, u, u.back[kind], backHref, cta);\n"
assert s.count(OLD2) == 1
NEW2 = """    hero(d, u, hub ? u.home : u.back[kind], hub ? 'index.html' : backHref, cta);
    if (hub) { $('#pgHero').classList.add('pg__hero--art'); $('#pgHero').insertAdjacentHTML('beforeend', artDuo(lang)); }
"""
s = s.replace(OLD2, NEW2)

OLD3 = "    $('#pgBlocks').innerHTML = kind === 'blog' ? blogPage(d, u) : renderBlocks(blocks, u, { t, blog });\n"
assert s.count(OLD3) == 1
NEW3 = """    $('#pgBlocks').innerHTML = hub
      ? `<section class="sec"><div class="wrap"><div class="csl">${hub.map(x => `<a class="csc rv" href="consult.html?c=${esc(x.slug)}"><span class="csc__ph">${x.p.img ? `<img src="${esc(fixImg(x.p.img))}" alt="" loading="lazy" width="1664" height="928">` : ''}</span><span class="csc__k">${esc(x.p.eye || '')}</span><b class="csc__t">${esc(x.title)}</b><span class="csc__d">${esc(x.p.lead || '')}</span><span class="csc__m">${esc(t.edu.more)} →</span></a>`).join('')}</div></div></section>`
      : kind === 'blog' ? blogPage(d, u) : renderBlocks(blocks, u, { t, blog });
"""
s = s.replace(OLD3, NEW3)

OLD4 = "let cat = 'all', turn = 0;\n"
assert s.count(OLD4) == 1
s = s.replace(OLD4, OLD4 + """const HUB = {   /* шапка общей страницы консультаций */
  az: { eye: 'Psixiatr və klinik psixoloq qəbulu', lead: 'Kənan Rəhimov və Samirə Rəhimova qəbul edir — əyani və onlayn. Mövzunu seçin: hər birinin öz səhifəsi və müalicə üsulları var.' },
  ru: { eye: 'Приём психиатра и клинического психолога', lead: 'Принимают Кенан Рагимов и Самира Рагимова — очно и онлайн. Выберите тему: у каждой своя страница и свои методы лечения.' },
  en: { eye: 'Psychiatrist and clinical psychologist', lead: 'Kenan Ragimov and Samira Ragimova see clients in person and online. Choose a topic: each has its own page and treatment methods.' },
};
""")
F.write_text(s, encoding='utf-8')
print('ok')
