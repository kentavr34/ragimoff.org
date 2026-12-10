"""Отчёт критика, круг 2 (10.12.2026): оглавление книги — первые 8 пунктов и кнопка «всё оглавление», слева закреплённая обложка;
читалка — не повторять заголовок главы, если глава сама начинается с того же заголовка. Повторный запуск безопасен."""
import sys
ROOT = 'D:/Projects/Ragimoff/site/'


def sub(path, old, new):
    p = ROOT + path
    s = open(p, encoding='utf-8').read()
    if new in s:
        print('уже', path); return
    if s.count(old) != 1:
        sys.exit('не найдено (%d) в %s: %s' % (s.count(old), path, old[:80]))
    open(p, 'w', encoding='utf-8', newline='').write(s.replace(old, new))
    print('правка', path)


sub('assets/js/page-shop.js',
    "  box.innerHTML = `<section class=\"sec\"><div class=\"wrap pp__two\"><div><h2 class=\"pp__h rv\">${esc(d.u.toc)}</h2></div><div>${l !== lang ? `<p class=\"shp__note rv\">${esc(d.u.azNote)}</p>` : ''}<ol class=\"shp__toc rv\" lang=\"${l}\">${list.slice(0, max).map(x => (P.closed || []).indexOf(l) >= 0 ? `<li><span>${esc(x.t)}</span></li>` : `<li><a href=\"read.html?b=${it.id}&${x.id ? 'p=' + x.id : 'c=' + idx(x)}\">${esc(x.t)}</a></li>`).join('')}</ol>${list.length > max ? `<p class=\"shp__note\">${esc(d.u.more)} ${list.length - max}…</p>` : ''}</div></div></section>`;",
    "  const FEW = 8, ALL = { az: 'Bütün mündəricat', ru: 'Всё содержание', en: 'Full contents' }, shown = list.slice(0, max);   /* длинное оглавление свёрнуто до 8 пунктов (критик 10.12.2026) */\n"
    "  const cv = it.cov ? `<img class=\"shp__tocv rv\" src=\"assets/img/books/covers/${it.cov}-${lang}.jpg\" alt=\"\" width=\"240\" height=\"360\" loading=\"lazy\">` : '';\n"
    "  box.innerHTML = `<section class=\"sec\"><div class=\"wrap pp__two\"><div class=\"shp__tocl\"><h2 class=\"pp__h rv\">${esc(d.u.toc)}</h2>${cv}</div><div>${l !== lang ? `<p class=\"shp__note rv\">${esc(d.u.azNote)}</p>` : ''}<ol class=\"shp__toc rv${shown.length > FEW + 2 ? ' is-cut' : ''}\" lang=\"${l}\">${shown.map((x, i) => { const c = i >= FEW ? ' class=\"shp__tx\"' : ''; return (P.closed || []).indexOf(l) >= 0 ? `<li${c}><span>${esc(x.t)}</span></li>` : `<li${c}><a href=\"read.html?b=${it.id}&${x.id ? 'p=' + x.id : 'c=' + idx(x)}\">${esc(x.t)}</a></li>`; }).join('')}</ol>${shown.length > FEW + 2 ? `<button type=\"button\" class=\"btn btn--line shp__tocb\">${esc(ALL[lang] || ALL.az)} · ${shown.length}</button>` : ''}${list.length > max ? `<p class=\"shp__note\">${esc(d.u.more)} ${list.length - max}…</p>` : ''}</div></div></section>`;\n"
    "  const tb = box.querySelector('.shp__tocb'); if (tb) tb.onclick = () => { box.querySelector('.shp__toc').classList.remove('is-cut'); tb.remove(); };")

sub('assets/js/reader.js',
    "    $('#rdChap .rdr__body').innerHTML = html || `<p class=\"rdr__note\">${esc(t.none)}</p>`;",
    "    $('#rdChap .rdr__body').innerHTML = html || `<p class=\"rdr__note\">${esc(t.none)}</p>`;\n"
    "    { const h = $('#rdChap .rdr__body').querySelector('h1, h2, h3'), nz = s => String(s || '').replace(/\\s+/g, ' ').trim().toLowerCase();   /* заголовок главы не дважды (критик 10.12.2026) */\n"
    "      if (h && nz(h.textContent) === nz(x.t) && !h.previousElementSibling) h.remove(); }")

CSS = r"""
/* оглавление книги: свёрнуто до 8 пунктов, слева обложка */
.shp__toc.is-cut .shp__tx { display: none; }
.shp__tocb { margin-top: var(--r1); }
.shp__tocl { align-self: start; position: sticky; top: calc(var(--hd76) + var(--r1)); }
.shp__tocv { display: block; width: min(220px, 100%); height: auto; aspect-ratio: 2 / 3; object-fit: cover; margin-top: var(--r1); border-radius: 6px; box-shadow: var(--shadow); }
@media (max-width: 900px) { .shp__tocl { position: static; } .shp__tocv { display: none; } }
"""
p = ROOT + 'assets/css/site.css'
s = open(p, encoding='utf-8').read()
if 'оглавление книги: свёрнуто до 8' not in s:
    open(p, 'w', encoding='utf-8', newline='').write(s.rstrip('\n') + '\n' + CSS)
    print('правка site.css')
