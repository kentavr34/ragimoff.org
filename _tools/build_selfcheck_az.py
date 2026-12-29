# -*- coding: utf-8 -*-
"""Азербайджанские тесты по книгам (слово Кенана 25.12.2026: «перевести тесты на азербайджанский… тест прошёл —
предлагается либо прочитать книгу, либо записаться на консультацию»).
Источник: D:/Projects/PR/ПРОДВИЖЕНИЕ/02_ЛИНИЯ_AZ/testy_az/<slug>.json. Подсчёт и id — как в английских тестах.
Выход: test/data/az/<slug>.json, az/test/index.html, az/test/<slug>.html, az/test/r/<slug>/<тип>.html и .png.
Шрифт: в Georgia нет буквы «ə», поэтому страницы — Literata, карточки — Palatino Linotype.
Запуск: python -X utf8 _tools/build_selfcheck_az.py"""
import json, os, re, html
from PIL import Image, ImageDraw, ImageFont
from build_selfcheck import wrap

SITE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = 'D:/Projects/PR/ПРОДВИЖЕНИЕ/02_ЛИНИЯ_AZ/testy_az'
ROOT = 'https://ragimoff.org'
FONT, FONT_B = 'C:/Windows/Fonts/pala.ttf', 'C:/Windows/Fonts/palab.ttf'
FONTS = ('<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
         '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Literata:ital,wght@0,400;0,700;1,400&amp;display=swap">')
FREE = 'Kitabı saytda pulsuz oxuyun'
SLUGS = {
    'guilt-virus': dict(consult='/az/consult.html', book='/az/book-virus-viny.html', btn=FREE,
                        card='48 qısa ifadə daxili həyatınızı günahkarlığın 12 tipindən hansının idarə etdiyini göstərir.'),
    'phoenix-era': dict(consult='/az/consult-aile-terapiyasi.html', book='/az/book-phoenix-era.html', btn=FREE,
                        card='Lilit, Sinderella, yoxsa Feniks? Öz münasibət modelinizi tapın.'),
    'pandemic': dict(consult='/az/consult.html', book='/az/books.html', btn='Kitablara baxın',
                     card='Hansı əsassız inanclar seçimlərinizi hiss etdirmədən idarə edir?'),
}
e = lambda s: html.escape(str(s), quote=True)
q = lambda s: re.sub('“([^“”]*)”', r'«\1»', s)   # на сайте AZ-кавычки «…»


def deep(x):
    if isinstance(x, str):
        # внутри «…» вложенные “…” остаются как есть
        return x if '«' in x else q(x)
    if isinstance(x, list): return [deep(i) for i in x]
    if isinstance(x, dict): return {k: deep(v) for k, v in x.items()}
    return x


def head(title, desc, img, url, en_url=''):
    alt = (f'<link rel="alternate" hreflang="az" href="{url}"><link rel="alternate" hreflang="en" href="{en_url}">\n' if en_url else '')
    return f'''<!DOCTYPE html>
<html lang="az">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{url}">
{alt}<meta property="og:type" content="website">
<meta property="og:locale" content="az_AZ">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:image" content="{img}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:url" content="{url}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/test/favicon.ico">
{FONTS}
<link rel="stylesheet" href="/test/selfcheck.css">
'''


def page(slug, d, title, desc, img, url, shared, code='', en_url=''):
    return head(title, desc, img, url, en_url) + f'''</head>
<body data-lang="az" data-slug="{slug}" data-shared="{1 if shared else 0}" data-code="{code}">
<div class="sc-wrap">
<div class="sc-topbar"><a href="/az/test/">Testlər</a><span>{e(d["book"])}</span></div>
<div id="sc-app"><p>Yüklənir…</p></div>
</div>
<script src="/test/selfcheck.js?v=20261225"></script>
</body>
</html>
'''


def og(path, kicker, title, sub, slug):
    im = Image.new('RGB', (1200, 630), '#0e1118'); dr = ImageDraw.Draw(im)
    for y in range(630):
        c = int(14 + 18 * (1 - y / 630)); dr.line([(0, y), (1200, y)], fill=(c, c + 3, c + 10))
    dr.rectangle([0, 0, 1200, 8], fill='#c9a54a')
    size = 64
    while size > 44 and len(wrap(dr, title, ImageFont.truetype(FONT_B, size), 1080)) > 3: size -= 4
    fk, fh, fs, ff = (ImageFont.truetype(FONT, 30), ImageFont.truetype(FONT_B, size), ImageFont.truetype(FONT, 32), ImageFont.truetype(FONT, 26))
    y = 54
    for l in wrap(dr, kicker, fk, 1080): dr.text((60, y), l, font=fk, fill='#9b978e'); y += 40
    y += 20
    for l in wrap(dr, title, fh, 1080): dr.text((60, y), l, font=fh, fill='#c9a54a'); y += int(size * 1.2)
    y += 14
    room = max(0, (492 - y) // 44)
    lines = wrap(dr, sub, fs, 1080)
    if len(lines) <= room:
        for l in lines: dr.text((60, y), l, font=fs, fill='#ece8df'); y += 44
    dr.text((60, 505), 'Bəs sizinki hansıdır? Pulsuz testdən keçin »', font=fs, fill='#c9a54a')
    dr.text((60, 565), 'ragimoff.org/az/test/' + slug, font=ff, fill='#9b978e')
    im.save(path, optimize=True)


def build(slug):
    c = SLUGS[slug]
    d = deep(json.load(open(f'{SRC}/{slug}.json', encoding='utf-8')))
    en = json.load(open(f'{SITE}/test/data/{slug}.json', encoding='utf-8'))
    assert [(x['id'], x['scale'], x['reverse']) for x in d['questions']] == [(x['id'], x['scale'], x['reverse']) for x in en['questions']], slug
    assert [x['id'] for x in d['scales']] == [x['id'] for x in en['scales']], slug
    d['lang'], d['book_link'], d['book_btn'], d['consult_link'] = 'az', c['book'] + '?s=aztest-' + slug, c['btn'], c['consult'] + '?s=aztest-' + slug
    for k in ('scoring', 'result_rule', 'sources_check'): d.pop(k, None)
    os.makedirs(f'{SITE}/test/data/az', exist_ok=True)
    rdir = f'{SITE}/az/test/r/{slug}'; os.makedirs(rdir, exist_ok=True)
    w = lambda p, s: open(p, 'w', encoding='utf-8', newline='\n').write(s)
    w(f'{SITE}/test/data/az/{slug}.json', json.dumps(d, ensure_ascii=False, indent=1))
    og(f'{rdir}/_test.png', f'Pulsuz test · {len(d["questions"])} sual', d['title'], d['subtitle'], slug)
    w(f'{SITE}/az/test/{slug}.html', page(slug, d, d['title'], d['subtitle'], f'{ROOT}/az/test/r/{slug}/_test.png',
                                          f'{ROOT}/az/test/{slug}.html', False, en_url=f'{ROOT}/test/{slug}.html'))
    for s in d['scales']:
        code, tn, tag = s['id'], s.get('type_name') or s['name'], s.get('tagline', '').strip('“”«»')
        title = d['share']['og_title_template'].replace('{type}', tn).replace('{top1}', tn).replace('{ladder}', str(s.get('ladder', '')))
        og(f'{rdir}/{code}.png', 'Mənim tipim · ' + d['book'], tn, f'«{tag}»' if '«' not in tag else tag, slug)
        w(f'{rdir}/{code}.html', page(slug, d, title, f'{tag} {d["subtitle"]}' if tag.endswith('.') else f'{tag}. {d["subtitle"]}',
                                      f'{ROOT}/az/test/r/{slug}/{code}.png', f'{ROOT}/az/test/r/{slug}/{code}.html', True, code))
    print(slug, 'вопросов', len(d['questions']), 'типов', len(d['scales']))
    return d


def hub(D):
    src = open(f'{SITE}/test/index.html', encoding='utf-8').read()
    style = re.search(r'<style>.*?</style>', src, re.S).group(0)
    script = re.findall(r'<script>\s*/\* Метка источника.*?</script>', src, re.S)[0].replace("l: 'en'", "l: 'az'")
    assert "l: 'az'" in script
    def card(slug, main):
        c = SLUGS[slug]
        lazy = '' if main else ' loading="lazy"'
        return (f'<a class="hb-t{" hb-main" if main else ""}" data-t="{slug}" href="/az/test/{slug}.html">\n'
                f'<img src="/az/test/r/{slug}/_test.png" alt="" width="1200" height="630"{lazy}>\n'
                f'<div class="hb-b"><h2>{e(D[slug]["book"])}</h2><p>{e(c["card"])}</p><span class="sc-btn">Testdən keçin</span></div></a>')
    t = 'Sizdə hansı virus var? Kənan Ragimoffun kitabları əsasında pulsuz testlər'
    s = head(t, 'Qeydiyyatsız üç pulsuz test: «Günahkarlıq virusu», «Feniks Erası» və «Cinnət pandemiyası». Nəticə son sualdan sonra dərhal görünür.',
             f'{ROOT}/az/test/r/guilt-virus/_test.png', f'{ROOT}/az/test/', f'{ROOT}/test/') + style + f'''
</head>
<body data-lang="az">
<div class="sc-wrap">
<div class="sc-topbar"><a href="/az/">ragimoff.org</a><span>Kənan Ragimoff</span></div>
<h1 class="sc-title">Virus sizə nə qədər yoluxub?</h1>
<p class="sc-sub">Pulsuz testlər, qeydiyyat yoxdur. Nəticə son sualdan sonra dərhal görünür.</p>

{card('guilt-virus', True)}

<div class="hb-two">
{card('phoenix-era', False)}
{card('pandemic', False)}
</div>

<div class="hb-more">
<p>Mütəxəssislə danışmaq istəyirsiniz? <a href="/az/consult.html?s=aztest-hub">Diaqnostik konsultasiyaya yazılın</a></p>
<p>Testlər kitablar əsasında hazırlanıb. <a href="/az/books.html?s=aztest-hub">Kitablara baxın</a></p>
<p>Təlim iştirakçıları üçün: <a href="/kabinet/">şəxsi kabinet və bilik testləri</a></p>
<p><a href="/test/">English version</a></p>
</div>
<p class="sc-note">Testlər özünümüşahidə üçündür. Onlar diaqnoz deyil və həkim konsultasiyasını əvəz etmir.</p>
</div>
{script}
</body>
</html>
'''
    open(f'{SITE}/az/test/index.html', 'w', encoding='utf-8', newline='\n').write(s)


if __name__ == '__main__':
    hub({s: build(s) for s in SLUGS})
