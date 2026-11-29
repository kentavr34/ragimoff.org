# -*- coding: utf-8 -*-
"""Открытый фрагмент «Clinical Psychiatry» (EN) на сайте: ragimoff.org/cp/read/ (мост №64 от pr, 30.11.2026).

Источник (только чтение) — действующее Kindle-издание: D:\\Projects\\PR\\books\\clinical_psychiatry\\amazon\\1_однотомник\\Clinical_Psychiatry_Kindle.epub
(тот же текст, что продаётся на Amazon). На страницу идут оглавление книги и ОДНА глава целиком — «6A60–6A8Z Mood disorders»
(~6 % текста книги; KDP Select допускает не больше 10 % вне Amazon). Кнопки Amazon ведут через счётчик ragimoff.org/cp/?s=read.
Запуск: python -X utf8 _tools/build_cp_sample.py   (повторный запуск даёт тот же файл)."""
import os, re, sys, html, zipfile

EPUB = r"D:\Projects\PR\books\clinical_psychiatry\amazon\1_однотомник\Clinical_Psychiatry_Kindle.epub"
CHAPTER = "sections/section0016.xhtml"
D = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
OUT = os.path.join(D, "cp", "read", "index.html")
SKIP_TOC = {"Section 1", "APPENDICES"}

z = zipfile.ZipFile(EPUB)
css = z.read("OEBPS/styles/stylesheet.css").decode("utf-8")
src = z.read("OEBPS/" + CHAPTER).decode("utf-8")
toc_x = z.read("OEBPS/toc.xhtml").decode("utf-8")


def props(cls):
    m = re.search(r"\." + re.escape(cls) + r"\s*\{([^}]*)\}", css)
    return m.group(1) if m else ""


BOLD = {c for c in set(re.findall(r'class="(span\d+)"', src)) if "bold" in props(c)}
ITAL = {c for c in set(re.findall(r'class="(span\d+)"', src)) if "italic" in props(c)}


def text_of(frag):
    return html.unescape(re.sub(r"<[^>]+>", "", frag)).strip()


def inline(frag):
    """span → <strong>/<em> по стилю класса; <br/> сохраняется; прочие теги снимаются."""
    out = []
    for m in re.finditer(r'<span class="(span\d+)">(.*?)</span>|<br\s*/>', frag, re.S):
        if m.group(0).startswith("<br"):
            out.append("<br>")
            continue
        c, t = m.group(1), m.group(2)
        t = re.sub(r"<br\s*/>", "<br>", t)
        t = re.sub(r"<(?!br>)[^>]+>", "", t)
        if c in BOLD and c in ITAL:
            t = "<strong><em>%s</em></strong>" % t
        elif c in BOLD:
            t = "<strong>%s</strong>" % t
        elif c in ITAL:
            t = "<em>%s</em>" % t
        out.append(t)
    s = "".join(out)
    s = re.sub(r"</strong><strong>", "", s)
    s = re.sub(r"</em><em>", "", s)
    return s


def para(cls, inner):
    t = text_of(inner)
    if not t:
        return ""
    spans = set(re.findall(r'class="(span\d+)"', inner))
    if cls == "para11":
        return ""                                    # заголовок главы набирается отдельно
    if spans == {"span12"}:
        return "<h4>%s</h4>" % html.escape(t)
    if spans == {"span15"}:
        return "<h5>%s</h5>" % html.escape(t)
    s = inline(inner)
    if cls in ("para15", "para33"):
        n = re.match(r"^\s*(\d+)\.[\s\u00a0\t]+", s)
        if n:                                        # нумерованный список источников: номер вместо точки-маркера
            return '<p class="li num"><span class="n">%s.</span> %s</p>' % (n.group(1), s[n.end():])
        s = re.sub(r"^\s*•[\s\u00a0\t]*", "", s)
        return '<p class="li%s">%s</p>' % (" li2" if cls == "para33" else "", s)
    return "<p>%s</p>" % s


body = re.search(r"<body[^>]*>(.*)</body>", src, re.S).group(1)
parts, pos = [], 0
for m in re.finditer(r'<table class="table0">.*?</table>|<p class="(para\d+)">(.*?)</p>', body, re.S):
    if m.group(0).startswith("<table"):
        rows = []
        for tr in re.findall(r"<tr[^>]*>(.*?)</tr>", m.group(0), re.S):
            cells = ["<td>%s</td>" % "".join(inline(p) for p in re.findall(r'<p class="para\d+">(.*?)</p>', td, re.S))
                     for td in re.findall(r"<td[^>]*>(.*?)</td>", tr, re.S)]
            rows.append("<tr>%s</tr>" % "".join(cells))
        parts.append('<div class="tw"><table>%s</table></div>' % "".join(rows))
    else:
        p = para(m.group(1), m.group(2))
        if p:
            parts.append(p)

title_raw = text_of(re.search(r'<p class="para11">(.*?)</p>', body, re.S).group(1))     # «6A60–6A8Z MOOD DISORDERS»
code, name = title_raw.split(" ", 1)
if parts and parts[0] == "<p>Mood disorders</p>":
    parts = parts[1:]
# у каждого расстройства в издании — таблица кодов, затем «1. Definition…» с названием в первой фразе:
# «Bipolar type I disorder (ICD-11: 6A60; …)». Название и код МКБ-11 ставятся заголовком перед таблицей.
dis = 0
for i, p in enumerate(parts):
    if not p.startswith('<div class="tw">'):
        continue
    for q in parts[i + 1:i + 6]:
        m = re.match(r"<p>(.*?)\s*\(ICD-11:\s*([0-9A-Z.]+(?:[–-][0-9A-Z.]+)?)", re.sub(r"</?(strong|em)>", "", q))
        if m:
            nm = html.unescape(m.group(1)).strip()
            parts[i] = '<h3 class="dis"><span>%s</span>%s</h3>\n%s' % (html.escape(m.group(2)), html.escape(nm[:1].upper() + nm[1:]), p)
            dis += 1
            break
chapter_html = "\n".join(parts)

toc = []
for h, x in re.findall(r'<a href="([^"]+)">(.*?)</a>', toc_x, re.S):
    t = text_of(x)
    if t in SKIP_TOC:
        continue
    if h.split("#")[0] == CHAPTER:
        toc.append('<li class="on"><a href="#chapter">%s</a> <span>free chapter</span></li>' % html.escape(t))
    else:
        toc.append("<li>%s</li>" % html.escape(t))

words = len(text_of(chapter_html).split())
AMZ = "/cp/?s=read"
TITLE = "Clinical Psychiatry — free chapter: Mood disorders · Kenan Ragimoff, MD"
DESC = ("Read a full chapter of Clinical Psychiatry: Diagnostic and Treatment Standards (ICD-11 · DSM-5-TR) by Kenan Ragimoff, MD — "
        "mood disorders, bipolar and depressive disorders — plus the complete table of contents.")

page = """<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>%(TITLE)s</title>
<meta name="description" content="%(DESC)s">
<link rel="canonical" href="https://ragimoff.org/cp/read/">
<meta property="og:type" content="book">
<meta property="og:title" content="Clinical Psychiatry — a free chapter">
<meta property="og:description" content="%(DESC)s">
<meta property="og:url" content="https://ragimoff.org/cp/read/">
<meta property="og:image" content="https://ragimoff.org/assets/img/books/covers/klinik-en.jpg?v=1130">
<link rel="icon" href="/favicon.ico">
<script>/* просмотр главы — тот же счётчик без личных данных (метка cpread, источник ?s=) */
(function(){try{var s=(new URLSearchParams(location.search).get('s')||'direct').replace(/[^\\w-]/g,'').slice(0,24);var u='https://go.45-67-216-36.sslip.io/hit?k=cpread&s='+encodeURIComponent(s);if(!(navigator.sendBeacon&&navigator.sendBeacon(u)))new Image().src=u;}catch(e){}})();</script>
<script type="application/ld+json">{"@context":"https://schema.org","@type":"Book","name":"Clinical Psychiatry: Diagnostic and Treatment Standards","author":{"@type":"Person","name":"Kenan Ragimoff","honorificSuffix":"MD"},"inLanguage":"en","bookFormat":"https://schema.org/EBook","image":"https://ragimoff.org/assets/img/books/covers/klinik-en.jpg?v=1130","url":"https://www.amazon.com/dp/B0HSQ4FZ9Y"}</script>
<!-- Собрано _tools/build_cp_sample.py из Kindle-издания (не править вручную). Глава: %(CHAPTER)s, слов: %(WORDS)d. -->
<style>
:root{--bg:#f7f5f0;--ink:#1d2430;--mut:#5b6573;--line:#d9d4c8;--acc:#1f4e8c;--accbg:#e8eef7;--card:#fff}
@media (prefers-color-scheme:dark){:root{--bg:#10161f;--ink:#e6e9ee;--mut:#9aa4b2;--line:#2a3442;--acc:#8fb6ff;--accbg:#182436;--card:#151d29}}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%%}
body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.62 Georgia,"Times New Roman",serif}
a{color:var(--acc)}
.wrap{max-width:760px;margin:0 auto;padding:0 16px}
header.top{border-bottom:1px solid var(--line);font:14px/1.4 system-ui,sans-serif}
header.top .wrap{display:flex;justify-content:space-between;align-items:center;gap:12px;padding-top:12px;padding-bottom:12px}
header.top a{text-decoration:none;color:var(--ink);font-weight:600;letter-spacing:.04em}
.hero{display:grid;grid-template-columns:180px 1fr;gap:28px;align-items:center;padding:36px 0 28px}
.hero img{width:100%%;height:auto;border-radius:4px;box-shadow:0 8px 28px rgba(0,0,0,.25)}
.kick{font:600 12px/1.4 system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:var(--mut);margin:0 0 8px}
h1{font-size:34px;line-height:1.15;margin:0 0 8px;font-weight:700}
.sub{margin:0 0 6px;color:var(--mut)}
.by{margin:0 0 18px;font:15px/1.4 system-ui,sans-serif}
.btn{display:inline-block;background:var(--acc);color:#fff;text-decoration:none;font:600 15px/1 system-ui,sans-serif;padding:13px 20px;border-radius:6px}
@media (prefers-color-scheme:dark){.btn{color:#0d1420}}
.btn2{display:inline-block;margin-left:14px;font:15px/1 system-ui,sans-serif}
section{border-top:1px solid var(--line);padding:26px 0}
h2{font-size:24px;line-height:1.25;margin:0 0 14px}
.toc{columns:2;column-gap:28px;margin:0;padding-left:20px;font:14px/1.45 system-ui,sans-serif;color:var(--mut)}
.toc li{break-inside:avoid;margin:0 0 6px}
.toc li.on{color:var(--ink);font-weight:600}.toc li.on span{font-weight:400;color:var(--acc);white-space:nowrap}
.ch .code{font:600 13px/1.4 system-ui,sans-serif;letter-spacing:.1em;color:var(--acc);margin:0 0 4px}
.ch h3.dis{font-size:23px;margin:40px 0 12px;padding-top:22px;border-top:2px solid var(--acc)}.ch h3.dis span{display:block;font:600 13px/1.4 system-ui,sans-serif;letter-spacing:.1em;color:var(--acc);margin-bottom:4px}.ch h4{font-size:19px;margin:26px 0 10px}.ch h5{font-size:17px;font-style:italic;margin:18px 0 8px}
.ch p{margin:0 0 10px}.ch p.li{padding-left:22px;position:relative;margin-bottom:6px}
.ch p.li:before{content:"•";position:absolute;left:6px;color:var(--acc)}.ch p.li2{padding-left:44px}.ch p.li2:before{left:28px}.ch p.num{padding-left:30px;font-size:15px}.ch p.num:before{content:none}.ch p.num .n{position:absolute;left:0;color:var(--mut)}
.tw{overflow-x:auto;margin:14px 0 18px}
table{border-collapse:collapse;width:100%%;font:14px/1.4 system-ui,sans-serif;background:var(--card)}
td{border:1px solid var(--line);padding:6px 9px;vertical-align:top}
td:first-child{width:24%%;color:var(--mut)}
.end{background:var(--accbg);border-radius:8px;padding:22px;margin:10px 0 0}
.end p{margin:0 0 14px}
footer{border-top:1px solid var(--line);font:13px/1.5 system-ui,sans-serif;color:var(--mut);padding:18px 0 40px}
@media (max-width:640px){.hero{grid-template-columns:110px 1fr;gap:16px;padding:22px 0}h1{font-size:25px}.toc{columns:1}.btn2{display:block;margin:12px 0 0}body{font-size:16px}}
</style>
</head>
<body>
<header class="top"><div class="wrap"><a href="/en/">RAGIMOFF.ORG</a><a class="btn2" href="%(AMZ)s" style="margin:0">Amazon ↗</a></div></header>
<main class="wrap">
<div class="hero">
<img src="/assets/img/books/covers/klinik-en.jpg?v=1130" alt="Clinical Psychiatry — cover" width="640" height="960">
<div>
<p class="kick">Free chapter · Textbook</p>
<h1>Clinical Psychiatry</h1>
<p class="sub">Diagnostic and Treatment Standards · ICD-11 · DSM-5-TR</p>
<p class="by">Kenan Ragimoff, MD</p>
<a class="btn" href="%(AMZ)s">Get the book on Amazon</a><a class="btn2" href="#chapter">Read the chapter ↓</a>
</div>
</div>
<section>
<h2>Contents</h2>
<ol class="toc">
%(TOC)s
</ol>
</section>
<section class="ch" id="chapter">
<p class="code">%(CODE)s</p>
<h2>%(NAME)s</h2>
%(CH)s
</section>
<section>
<div class="end">
<p><strong>This is one of 23 chapters.</strong> The full textbook covers the ICD-11 classification of mental and behavioural disorders with DSM-5-TR and ICD-10 codes, diagnostic criteria, differential diagnosis, treatment standards and the author’s clinical protocols.</p>
<a class="btn" href="%(AMZ)s">Get the book on Amazon</a>
</div>
</section>
</main>
<footer><div class="wrap">© 2026 Kenan Ragimoff · <a href="/en/">ragimoff.org</a> · <a href="/crosswalk/">ICD-11 / ICD-10 / DSM-5-TR crosswalk</a> · The chapter is published for information; it is not a substitute for clinical judgement.</div></footer>
</body>
</html>
""" % {"TITLE": html.escape(TITLE), "DESC": html.escape(DESC), "CHAPTER": CHAPTER, "WORDS": words, "AMZ": AMZ,
       "TOC": "\n".join(toc), "CODE": html.escape(code), "NAME": html.escape(name.capitalize()), "CH": chapter_html}

os.makedirs(os.path.dirname(OUT), exist_ok=True)
old = open(OUT, encoding="utf-8").read() if os.path.exists(OUT) else None
if old != page:
    open(OUT, "w", encoding="utf-8", newline="\n").write(page)
print(OUT, "| пунктов оглавления:", len(toc), "| слов в главе:", words, "| блоков:", len(parts), "| расстройств:", dis, "| изменён:", old != page)
