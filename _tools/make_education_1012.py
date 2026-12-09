# -*- coding: utf-8 -*-
"""10.12.2026 (слово Кенана): отдельная страница «Обучение» — education.html (таблица 2027 + все программы).
Шаблон собирается из contact.html: та же шапка, подвал и порядок подключения; своё содержимое <main> и свой скрипт."""
import io, re, sys

src = io.open("contact.html", encoding="utf-8").read()
s = re.sub(r"<!--seo-->.*?<!--/seo-->\n*", "", src, flags=re.S)        # превью и canonical допишет build_static.py
s = s.replace('<body class="inner" data-kind="page" data-slug="contact">', '<body class="inner" data-kind="edu">', 1)
main = '''<main id="top" class="pp ed">
  <section class="pp__hero"><div class="wrap">
    <a class="pp__back" id="ppBack" href="index.html"></a>
    <p class="pp__kind" id="edKind"></p>
    <h1 class="pp__t" id="edT"></h1>
    <p class="pp__lead" id="edLead"></p>
    <p class="pp__cta"><a class="btn" href="#progs" id="edGo"></a><a class="btn btn--line" href="#reg" id="edReg"></a></p>
  </div></section>
  <section class="sec" id="cal"><div class="wrap"><div class="cal rv" id="calBox"></div></div></section>
  <section class="sec" id="progs"><div class="wrap"><header class="sh"><h2 class="sh__h rv" id="edProgH"></h2><p class="sh__s rv" id="edProgS"></p></header><div id="edList"></div></div></section>
  <section class="sec" id="reg"><div class="wrap"><header class="sh"><h2 class="sh__h rv" id="regH"></h2><p class="sh__s rv" id="regS"></p></header><div class="reg" id="regBox"></div></div></section>
  <section class="sec sec--soc"><div class="wrap"><div class="soc rv"><p class="soc__h" id="socH"></p><ul class="soc__l" id="socList"></ul></div></div></section>
</main>'''
s2 = re.sub(r'<main id="top".*?</main>', lambda m: main, s, count=1, flags=re.S)
if s2 == s:
    sys.exit("не найден <main>")
s3 = re.sub(r'<script type="module" src="assets/js/page\.js\?v=(\d+)"></script>', r'<script type="module" src="assets/js/page-education.js?v=\1"></script>', s2)
if s3 == s2:
    sys.exit("не найден скрипт page.js")
io.open("education.html", "w", encoding="utf-8", newline="\n").write(s3)
print("education.html записан")
