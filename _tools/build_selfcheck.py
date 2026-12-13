# -*- coding: utf-8 -*-
"""Сборка тестов-самопроверок по книгам (слово Кенана 13.12.2026).
Источник: D:/Projects/PR/marketing/tests/<slug>.json (содержание тестов ведёт pr).
Выход: test/data/<slug>.json, test/<slug>.html, test/r/<slug>/<code>.html и <code>.png (превью для Facebook).
Код результата: <шкала-лидер>-<уровень> (если у теста есть общие уровни) или <шкала-лидер>.
Запуск: python -X utf8 _tools/build_selfcheck.py"""
import json, os, html
from PIL import Image, ImageDraw, ImageFont

SITE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = 'D:/Projects/PR/marketing/tests'
ROOT = 'https://ragimoff.org'
BOOK = {'guilt-virus': 'guilt-virus', 'pandemic': 'pandemic', 'phoenix-era': 'phoenix'}
EXTRA = {'phoenix-era': {'thresholds': {'mid': 50, 'high': 75}}}
FONT = 'C:/Windows/Fonts/georgia.ttf'
FONT_B = 'C:/Windows/Fonts/georgiab.ttf'
e = lambda s: html.escape(str(s), quote=True)

def page(slug, d, title, desc, img, url, shared, code=''):
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<meta property="og:type" content="website">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:image" content="{img}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:url" content="{url}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/test/favicon.ico">
<link rel="stylesheet" href="/test/selfcheck.css">
</head>
<body data-slug="{slug}" data-shared="{1 if shared else 0}" data-code="{code}">
<div class="sc-wrap">
<div class="sc-topbar"><a href="https://ragimoff.org/">ragimoff.org</a><span>{e(d["book"])}</span></div>
<div id="sc-app"><p>Loading…</p></div>
</div>
<script src="/test/selfcheck.js"></script>
</body>
</html>
'''

def wrap(dr, text, font, width):
    words, lines, cur = text.split(), [], ''
    for w in words:
        t = (cur + ' ' + w).strip()
        if dr.textlength(t, font=font) <= width: cur = t
        else: lines.append(cur); cur = w
    if cur: lines.append(cur)
    return lines

def og(path, kicker, head, sub, footer):
    im = Image.new('RGB', (1200, 630), '#0e1118'); dr = ImageDraw.Draw(im)
    for y in range(630):  # мягкий градиент
        c = int(14 + 18 * (1 - y / 630)); dr.line([(0, y), (1200, y)], fill=(c, c + 3, c + 10))
    dr.rectangle([0, 0, 1200, 8], fill='#c9a54a')
    fk, fh, fs, ff = ImageFont.truetype(FONT, 30), ImageFont.truetype(FONT_B, 64), ImageFont.truetype(FONT, 32), ImageFont.truetype(FONT, 26)
    y = 60
    for l in wrap(dr, kicker, fk, 1080): dr.text((60, y), l, font=fk, fill='#9b978e'); y += 40
    y += 24
    for l in wrap(dr, head, fh, 1080)[:3]: dr.text((60, y), l, font=fh, fill='#c9a54a'); y += 78
    y += 16
    for l in wrap(dr, sub, fs, 1080)[:4]: dr.text((60, y), l, font=fs, fill='#ece8df'); y += 44
    dr.text((60, 505), 'What’s yours? Take the free test →', font=fs, fill='#c9a54a')
    dr.text((60, 565), footer, font=ff, fill='#9b978e')
    im.save(path, optimize=True)

def build(slug):
    d = json.load(open(f'{SRC}/{slug}.json', encoding='utf-8'))
    d['book_link'] = f'{ROOT}/go/{BOOK[slug]}?s=test-'
    d.update(EXTRA.get(slug, {}))
    for k in ('sources_check',): d.pop(k, None)
    os.makedirs(f'{SITE}/test/data', exist_ok=True)
    json.dump(d, open(f'{SITE}/test/data/{slug}.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    footer = f'Self-check based on “{d["book"]}” · ragimoff.org/test/{slug}'
    # страница теста + превью
    rdir = f'{SITE}/test/r/{slug}'; os.makedirs(rdir, exist_ok=True)
    og(f'{rdir}/_test.png', 'Free self-check · ' + str(len(d['questions'])) + ' questions', d['title'], d['subtitle'], footer)
    open(f'{SITE}/test/{slug}.html', 'w', encoding='utf-8').write(
        page(slug, d, d['title'], d['subtitle'], f'{ROOT}/test/r/{slug}/_test.png', f'{ROOT}/test/{slug}.html', False))
    # страницы результатов
    n = 0
    names = {s['id']: s for s in d['scales']}
    levels = d.get('levels')
    for s in d['scales']:
        for lv in (['low', 'mid', 'high'] if levels else [None]):
            code = s['id'] + ('-' + lv if lv else '')
            if levels:
                L = levels[lv]
                title = f'My result: {L["title"]}'
                head = L['title']
                sub = f'Strongest: {s["name"]}. ' + s['effect']
                desc = f'Strongest direction: {s["name"]}. {d["subtitle"]}'
            else:
                title = f'I got “{s["name"]}” (step {s.get("ladder", "")} of {len(d["scales"])}). Which relationship model are you?'
                head = s['name'] + (', ' + s['tagline'].lower() if s.get('tagline') else '')
                sub = s['what']
                desc = d['share'].get('og_desc_template', d['subtitle'])
            og(f'{rdir}/{code}.png', 'A friend shared their result · ' + d['book'], head, sub, footer)
            open(f'{rdir}/{code}.html', 'w', encoding='utf-8').write(
                page(slug, d, title, desc, f'{ROOT}/test/r/{slug}/{code}.png', f'{ROOT}/test/r/{slug}/{code}.html', True, code))
            n += 1
    print(slug, 'вопросов', len(d['questions']), 'шкал', len(d['scales']), 'страниц результата', n)

if __name__ == '__main__':
    import sys
    for slug in (sys.argv[1:] or [f[:-5] for f in os.listdir(SRC) if f.endswith('.json')]):
        build(slug)
