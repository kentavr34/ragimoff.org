"""Отчёт критика, круг 2 (10.12.2026): страница теста — описание и картина рядом с формой. Повторный запуск безопасен."""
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


sub('test.html',
    '  <section class="pp__hero"><div class="wrap tst">\n'
    '    <a class="pp__back" id="tstBack" href="index.html#edu"></a>\n'
    '    <p class="pp__kind">Test</p>\n'
    '    <h1 class="pp__t">Sistemli ailə terapiyası</h1>\n'
    '    <div id="test-app"><p class="t-who">Yüklənir…</p></div>\n'
    '  </div></section>',
    '  <section class="pp__hero"><div class="wrap tstw"><div class="tst">\n'
    '    <a class="pp__back" id="tstBack" href="index.html#edu"></a>\n'
    '    <p class="pp__kind">Test</p>\n'
    '    <h1 class="pp__t">Sistemli ailə terapiyası</h1>\n'
    '    <p class="pp__lead tst__lead">«Ailə terapiyası» proqramının dinləyiciləri üçün bilik testi. Adınızı və soyadınızı yazın, bütün suallara cavab verin — nəticə göndərilir və qeydə alınır.</p>\n'
    '    <div id="test-app"><p class="t-who">Yüklənir…</p></div>\n'
    '  </div><figure class="tst__art"><img src="assets/img/programs/family-session.jpg" alt="" width="1000" height="1500" loading="lazy"></figure></div></section>')

CSS = r"""
/* страница теста — описание и картина рядом с формой */
.tstw { display: grid; grid-template-columns: minmax(0, 1fr) minmax(260px, 380px); gap: var(--r3); align-items: start; }
.tstw .tst { max-width: 760px; }
.tst__lead { max-width: 60ch; }
.tst__art { position: sticky; top: calc(var(--hd76) + var(--r1)); margin: var(--r3) 0 0; border-radius: var(--rad); overflow: hidden; box-shadow: var(--shadow); }
.tst__art img { display: block; width: 100%; height: auto; aspect-ratio: 2 / 3; object-fit: cover; }
@media (max-width: 900px) { .tstw { grid-template-columns: 1fr; } .tst__art { position: static; order: -1; margin: 0; } .tst__art img { aspect-ratio: 16 / 9; object-position: 50% 45%; } }
"""
p = ROOT + 'assets/css/site.css'
s = open(p, encoding='utf-8').read()
if 'страница теста — описание и картина' not in s:
    open(p, 'w', encoding='utf-8', newline='').write(s.rstrip('\n') + '\n' + CSS)
    print('правка site.css')
else:
    print('уже site.css')
