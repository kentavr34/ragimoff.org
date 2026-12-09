# -*- coding: utf-8 -*-
"""09.12.2026 (слово Кенана): магазин переезжает с адреса shop на прежний адрес books; shop остаётся переадресацией.
- books/index.html, books/ru/, books/en/ — переход в /<язык>/books.html (язык: /books/ru|en/ → он; явный выбор; страна; прежний язык);
- shop.html (шаблон корня) — живой посетитель уходит на /books/ (локальная сборка снимков на localhost не трогается);
- /az|ru|en/shop.html — переадресация на /<язык>/books.html (файлы не удаляются: на них могут вести старые ссылки).
  python -X utf8 _tools/patch_books_url_1209.py"""
import io, os, re, shutil
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
TAG = "_1209"


def bak(p):
    b = p + ".bak_books_url_20261209"
    if not os.path.exists(b):
        shutil.copy2(p, b)


rd = lambda p: io.open(p, encoding="utf-8").read()
wr = lambda p, s: io.open(p, "w", encoding="utf-8", newline="\n").write(s)

# 1. books/ru, books/en: адрес конкретного языка
for p in ("books/ru/index.html", "books/en/index.html"):
    s = rd(p)
    if "/books.html'" not in s:
        bak(p)
        s = s.replace("location.replace('/' + l + '/shop.html'", "location.replace('/' + l + '/books.html'")
        s = s.replace("/books/ ведёт в новый магазин /<язык>/shop.html.", "/books/ ведёт в магазин /<язык>/books.html (09.12.2026: магазин живёт по адресу books).")
        wr(p, s)
        print("исправлено:", p)

# 2. books/index.html: язык по стране (geo-lang.js), прежний региональный скрипт корзины — только для #sebet
p = "books/index.html"
s = rd(p)
if "R11GEO" not in s:
    bak(p)
    old = re.search(r"<script>/\* 17\.11\.2026 \(слово Кенана\): прежний каталог книг закрыт.*?</script>\n", s, re.S).group(0)
    new = """<script src="/assets/js/geo-lang.js"></script>
<script>/* 17.11.2026 (слово Кенана): прежний каталог книг закрыт; 09.12.2026: магазин живёт по адресу /<язык>/books.html.
   Здесь остаются только корзина и оплата (/books/#sebet): из магазина сюда приходят по кнопке корзины.
   Язык магазина: явный выбор переключателем → страна посетителя (Азербайджан — az, Россия и СНГ — ru, мир — en) → прежний язык. */
(function () {
  if (location.hash === '#sebet') return;
  window.__R11_GO = 1;
  var h = location.hash === '#freud' ? '#freud' : '', s = null;
  try { s = localStorage.getItem('r11_lang'); } catch (e) {}
  var go = function (l) { location.replace('/' + (l === 'ru' || l === 'en' ? l : 'az') + '/books.html' + h); };
  var G = window.R11GEO;
  if (!G) return go(s);
  if (!G.direct()) return go(G.pick() || s);
  G.resolve(function (l) { go(l || s); });
})();
</script>
"""
    s = s.replace(old, new, 1)
    # прежний региональный переход на /books/ru|en/ — только на странице корзины, иначе он спорит с переходом в магазин
    s = s.replace("  (function () {\n    try {\n      if (/[?&]lang=az/.test(location.search)) return;",
                  "  (function () {\n    try {\n      if (window.__R11_GO) return;   /* 09.12.2026: уже уходим в магазин */\n      if (/[?&]lang=az/.test(location.search)) return;", 1)
    assert "window.__R11_GO) return" in s, "не найден региональный скрипт"
    wr(p, s)
    print("исправлено:", p)

# 3. shop.html (шаблон корня): живой посетитель — на /books/
p = "shop.html"
s = rd(p)
if "/books/' + location.hash" not in s:
    bak(p)
    js = ("<script>/* 09.12.2026 (слово Кенана): магазин живёт по адресу /books (/<язык>/books.html); /shop — только переадресация.\n"
          "   Локальная сборка снимков (localhost) шаблон не переадресует. */\n"
          "if (!window.__LANG && !/^(localhost|127\\.0\\.0\\.1)$/.test(location.hostname)) location.replace('/books/' + location.hash);\n</script>\n")
    s = s.replace("<head>\n", "<head>\n" + js, 1)
    wr(p, s)
    print("исправлено:", p)

# 4. прежние снимки /<язык>/shop.html — переадресация
for lang in ("az", "ru", "en"):
    p = "%s/shop.html" % lang
    if os.path.exists(p) and "http-equiv=\"refresh\"" in rd(p):
        continue
    if os.path.exists(p):
        bak(p)
    to = "/%s/books.html" % lang
    wr(p, """<!doctype html>
<html lang="%s"><head><meta charset="utf-8">
<meta name="robots" content="noindex">
<link rel="canonical" href="https://ragimoff.org%s">
<meta http-equiv="refresh" content="0;url=%s">
<script>location.replace('%s' + location.hash);</script>
<title>Doctor Ragimoff</title></head>
<body><p><a href="%s">ragimoff.org%s</a></p></body></html>
""" % (lang, to, to, to, to, to))
    print("переадресация:", p, "→", to)
