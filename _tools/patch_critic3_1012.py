"""Отчёт критика, круг 2 (10.12.2026): пустая корзина — подсказка из четырёх книг с обложками. Повторный запуск безопасен."""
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


sub('assets/js/page-cart.js',
    "  if (!list.length) { $('#crtBody').innerHTML = `<div class=\"crt__empty\"><p>${esc(T.empty)}</p><a class=\"btn\" href=\"shop.html\">${esc(T.toShop)} ${ARR}</a></div>`; return; }",
    "  if (!list.length) {   /* пустая корзина — не голая строка: четыре книги-подсказки (критик 10.12.2026) */\n"
    "    const sug = d ? d.groups.flatMap(g => g.items).filter(x => x.cov && !x.bundle).slice(0, 4) : [];\n"
    "    const cards = sug.map(x => `<a class=\"crt__sg\" href=\"book.html?b=${encodeURIComponent(x.id)}\"><img src=\"assets/img/books/covers/${x.cov}-${lang}.jpg\" alt=\"\" width=\"160\" height=\"240\" loading=\"lazy\"><b>${esc(x.t)}</b></a>`).join('');\n"
    "    $('#crtBody').innerHTML = `<div class=\"crt__empty\"><p>${esc(T.empty)}</p>${cards ? `<div class=\"crt__sgs\">${cards}</div>` : ''}<a class=\"btn\" href=\"shop.html\">${esc(T.toShop)} ${ARR}</a></div>`; return; }")

CSS = r"""
/* пустая корзина — подсказка из книг */
.crt__empty { align-items: stretch; }
.crt__empty > .btn { align-self: flex-start; }
.crt__sgs { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: var(--r1); }
.crt__sg { display: grid; grid-template-rows: auto 1fr; gap: var(--p10); color: var(--milk); }
.crt__sg img { width: 100%; height: auto; aspect-ratio: 2 / 3; object-fit: cover; border-radius: 6px; box-shadow: var(--shadow); transition: transform var(--t1); }
.crt__sg:hover img { transform: translateY(-4px); }
.crt__sg b { font: 400 17px/1.3 var(--f-display); }
@media (max-width: 760px) { .crt__sgs { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
"""
p = ROOT + 'assets/css/site.css'
s = open(p, encoding='utf-8').read()
if 'пустая корзина — подсказка из книг' not in s:
    open(p, 'w', encoding='utf-8', newline='').write(s.rstrip('\n') + '\n' + CSS)
    print('правка site.css')
else:
    print('уже site.css')
