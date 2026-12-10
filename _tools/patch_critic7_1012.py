"""Отчёт критика, круг 2 (10.12.2026): страницы специалистов — у Самиры девичья фамилия не в заголовке через «/», а в подзаголовке;
пустая левая колонка «Профессионального пути» — картина (поле side блока: Кенан — фото с группой, Самира — обложка её книги).
JSON пишется с прежним отступом (indent=1). Повторный запуск безопасен."""
import io, json, sys
ROOT = 'D:/Projects/Ragimoff/site/'

H = {'az': ('Samirə Rəhimova/Rüstəmova', 'Samirə Rəhimova', 'qızlıq soyadı Rüstəmova'),
     'ru': ('Самира Рагимова/Рустамова', 'Самира Рагимова', 'девичья фамилия Рустамова'),
     'en': ('Samira Ragimova/Rustamova', 'Samira Ragimova', 'née Rustamova')}
for l, (old, new, maiden) in H.items():
    p = ROOT + 'data/spec/samira.%s.json' % l
    d = json.load(io.open(p, encoding='utf-8'))
    for b in d['blocks']:
        if b.get('type') == 'timeline':
            if b.get('h') == old:
                b['h'] = new
                b['sub'] = (b.get('sub', '') + ' · ' + maiden).strip(' ·')
            b['side'] = '/assets/img/books/covers/phoenix-%s.jpg' % l
    io.open(p, 'w', encoding='utf-8', newline='').write(json.dumps(d, ensure_ascii=False, indent=1) + '\n')
    print('правка', p)
for l in ('az', 'ru', 'en'):
    p = ROOT + 'data/spec/kenan.%s.json' % l
    d = json.load(io.open(p, encoding='utf-8'))
    for b in d['blocks']:
        if b.get('type') == 'timeline':
            b['side'] = '/assets/img/specialists/kenan/photo-portal-crop.jpg'
    io.open(p, 'w', encoding='utf-8', newline='').write(json.dumps(d, ensure_ascii=False, indent=1) + '\n')
    print('правка', p)

p = ROOT + 'assets/js/blocks.js'
s = open(p, encoding='utf-8').read()
old = "<div class=\"pg__hd\">${h ? `<h2 class=\"pp__h rv\">${rich(h)}</h2>` : ''}</div>"
new = "<div class=\"pg__hd\">${h ? `<h2 class=\"pp__h rv\">${rich(h)}</h2>` : ''}${b.side ? `<img class=\"pg__side rv\" src=\"${esc(fixImg(b.side))}\" alt=\"\" loading=\"lazy\">` : ''}</div>"
if new not in s:
    if s.count(old) != 1:
        sys.exit('нет обёртки блока')
    open(p, 'w', encoding='utf-8', newline='').write(s.replace(old, new))
    print('правка blocks.js')

CSS = r"""
/* левая колонка блока — картина (поле side), закреплена при прокрутке длинного «пути» */
.pg__hd:has(.pg__side) { align-self: start; position: sticky; top: calc(var(--hd76) + var(--r1)); }
.pg__side { display: block; width: min(300px, 100%); height: auto; margin-top: var(--r1); border-radius: var(--rad); box-shadow: var(--shadow); }
@media (max-width: 900px) { .pg__hd:has(.pg__side) { position: static; } .pg__side { display: none; } }
"""
p = ROOT + 'assets/css/site.css'
s = open(p, encoding='utf-8').read()
if 'левая колонка блока — картина' not in s:
    open(p, 'w', encoding='utf-8', newline='').write(s.rstrip('\n') + '\n' + CSS)
    print('правка site.css')
