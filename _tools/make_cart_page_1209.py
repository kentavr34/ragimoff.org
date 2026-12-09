# -*- coding: utf-8 -*-
"""09.12.2026 (слово Кенана): корзина и оформление заказа — в новом дизайне сайта (старая страница /books/#sebet уходит).
Собирает шаблон cart.html из каркаса shop.html (шапка, меню, подвал те же), страница рисуется assets/js/page-cart.js.
  python -X utf8 _tools/make_cart_page_1209.py"""
import io, os, re
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
s = io.open("shop.html", encoding="utf-8").read()
s = re.sub(r"<!--seo-->.*?<!--/seo-->\n*", "", s, flags=re.S)
s = re.sub(r"<script>/\* 09\.12\.2026 \(слово Кенана\): магазин живёт по адресу /books.*?</script>\n", "", s, flags=re.S)
s = s.replace("<head>\n", '<head>\n<meta name="robots" content="noindex"><script src="/assets/js/geo-lang.js"></script>\n', 1)
s = re.sub(r"<title>.*?</title>", "<title>Səbət — Doctor Ragimoff</title>", s, count=1, flags=re.S)
s = s.replace('data-kind="shop"', 'data-kind="cart"', 1)
main = ('<main id="top" class="pp crt">\n'
        '  <section class="pp__hero"><div class="wrap" id="crtHead"></div></section>\n'
        '  <section class="sec sec--crt"><div class="wrap" id="crtBody"></div></section>\n'
        '</main>')
s = re.sub(r'<main id="top" class="pp shp">.*?</main>', main, s, count=1, flags=re.S)
s = re.sub(r'<script type="module" src="assets/js/page-shop\.js\?v=\d+"></script>', '<script type="module" src="assets/js/page-cart.js?v=12091435"></script>', s)
assert 'page-cart.js' in s and 'crtBody' in s and 'data-kind="cart"' in s
io.open("cart.html", "w", encoding="utf-8", newline="\n").write(s)
print("cart.html:", len(s), "знаков")
