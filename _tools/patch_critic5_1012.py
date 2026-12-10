"""Отчёт критика, круг 2 (10.12.2026): на «Контактах» — карта (OpenStreetMap, без куки) по координатам из кнопки «Маршрут»."""
import sys
ROOT = 'D:/Projects/Ragimoff/site/'
p = ROOT + 'assets/js/blocks.js'
s = open(p, encoding='utf-8').read()
old = "  contact: (b) => `<div class=\"cts\">${b.items.map(x => `<div class=\"ct rv\"><h3 class=\"ct__t\">${rich(x.t || '')}</h3>${(x.p || []).map(p => `<p class=\"ct__p\">${rich(p)}</p>`).join('')}${btns(x.btns)}${x.note ? `<p class=\"pnote\">${rich(x.note)}</p>` : ''}</div>`).join('')}</div>`"
new = ("  contact: (b) => `<div class=\"cts\">${b.items.map(x => `<div class=\"ct rv\"><h3 class=\"ct__t\">${rich(x.t || '')}</h3>${(x.p || []).map(p => `<p class=\"ct__p\">${rich(p)}</p>`).join('')}${btns(x.btns)}${x.note ? `<p class=\"pnote\">${rich(x.note)}</p>` : ''}</div>`).join('')}</div>${ctMap(b)}`")
if new in s:
    print('уже')
else:
    if s.count(old) != 1:
        sys.exit('не найдено')
    fn = ("/* карта на «Контактах» (критик 10.12.2026): координаты берутся из кнопки «Маршрут» (destination=широта,долгота) */\n"
          "function ctMap(b) {\n"
          "  const m = JSON.stringify(b.items || []).match(/destination=(-?[\\d.]+),(-?[\\d.]+)/); if (!m) return '';\n"
          "  const la = +m[1], lo = +m[2], d = .004, bb = [lo - d * 1.6, la - d, lo + d * 1.6, la + d].map(v => v.toFixed(5)).join('%2C');\n"
          "  return `<div class=\"ct__map rv\"><iframe src=\"https://www.openstreetmap.org/export/embed.html?bbox=${bb}&amp;layer=mapnik&amp;marker=${la}%2C${lo}\" title=\"Map\" loading=\"lazy\" referrerpolicy=\"no-referrer\"></iframe></div>`;\n"
          "}\n")
    s = s.replace(old, new)
    i = s.find('const R = {')
    if i < 0:
        i = s.find('const BLOCKS')
    if i < 0:
        sys.exit('нет BLOCKS')
    s = s[:i] + fn + s[i:]
    open(p, 'w', encoding='utf-8', newline='').write(s)
    print('правка blocks.js')

CSS = r"""
/* карта на «Контактах» */
.ct__map { margin-top: var(--r2); border-radius: var(--rad); overflow: hidden; border: 1px solid var(--line); aspect-ratio: 16 / 7; }
.ct__map iframe { display: block; width: 100%; height: 100%; border: 0; }
@media (max-width: 760px) { .ct__map { aspect-ratio: 4 / 3; } }
"""
p = ROOT + 'assets/css/site.css'
s = open(p, encoding='utf-8').read()
if 'карта на «Контактах»' not in s:
    open(p, 'w', encoding='utf-8', newline='').write(s.rstrip('\n') + '\n' + CSS)
    print('правка site.css')
