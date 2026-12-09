# -*- coding: utf-8 -*-
"""09.12.2026 (слово Кенана): «старая версия сайта вообще не должна существовать» — прежняя страница заказа /books/ (старый
дизайн, старые обложки, своя корзина) уходит с сайта.
- books/index.html, books/ru/index.html, books/en/index.html → короткие страницы-переадресации:
  #sebet / #cart (старые ссылки на корзину) → /cart.html (новая корзина), остальное → магазин /<язык>/books.html;
- прежние файлы страницы заказа (books/index.html, ru, en, books.js, books.css, order-form.js, covers/, _lang-switch.js) —
  в архив D:/Projects/Ragimoff/old_versions/2026-12-09_books_order_page/ (не удаляются; в git они остаются в истории);
- payment/success.html и error.html (возврат из ePoint) — оформление нового сайта, три языка, «Повторить» ведёт в новую корзину;
  после оплаченного заказа книг корзина очищается. Логика оплаты частями и тексты консультаций/тренингов не меняются.
  python -X utf8 _tools/retire_old_books_1209.py"""
import io, os, re, shutil
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
ARCH = "D:/Projects/Ragimoff/old_versions/2026-12-09_books_order_page"
rd = lambda p: io.open(p, encoding="utf-8").read()
wr = lambda p, s: io.open(p, "w", encoding="utf-8", newline="\n").write(s)

# 1. архив прежней страницы заказа
os.makedirs(ARCH, exist_ok=True)
for src in ("books/index.html", "books/ru/index.html", "books/en/index.html", "books/books.js", "books/books.css",
            "books/order-form.js", "books/covers", "_lang-switch.js"):
    dst = os.path.join(ARCH, src)
    if not os.path.exists(src):
        continue
    if src.endswith("index.html"):
        if "СТАРАЯ_СТРАНИЦА_УБРАНА" in rd(src):
            continue
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        shutil.copy2(src, dst)                     # страница заменяется переадресацией ниже
    else:
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        if os.path.exists(dst):
            continue
        shutil.move(src, dst)
    print("в архив:", src)

STUB = """<!doctype html>
<html lang="%(l)s"><head><meta charset="utf-8">
<!-- СТАРАЯ_СТРАНИЦА_УБРАНА 09.12.2026 (слово Кенана): прежняя страница заказа книг — в архиве old_versions/2026-12-09_books_order_page.
     Магазин — /<язык>/books.html, корзина и оплата — /cart.html. -->
<meta name="robots" content="noindex">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Doctor Ragimoff</title>
<script src="/assets/js/geo-lang.js"></script>
<script>
(function () {
  var h = location.hash;
  if (h === '#sebet' || h === '#cart') { location.replace('/cart.html'); return; }
  var fixed = %(fixed)s, s = null; try { s = localStorage.getItem('r11_lang'); } catch (e) {}
  var go = function (l) { location.replace('/' + (l === 'ru' || l === 'en' ? l : 'az') + '/books.html' + (h === '#freud' ? '#freud' : '')); };
  if (fixed) return go(fixed);
  var G = window.R11GEO;
  if (!G) return go(s);
  if (!G.direct()) return go(G.pick() || s);
  G.resolve(function (l) { go(l || s); });
})();
</script>
<noscript><meta http-equiv="refresh" content="0;url=/%(l)s/books.html"></noscript>
</head><body style="background:#07090E"><p><a href="/%(l)s/books.html" style="color:#C9A961">ragimoff.org</a></p></body></html>
"""
for p, l, fixed in (("books/index.html", "az", "null"), ("books/ru/index.html", "ru", "'ru'"), ("books/en/index.html", "en", "'en'")):
    wr(p, STUB % {"l": l, "fixed": fixed})
    print("переадресация:", p)

# 2. страницы возврата из ePoint — оформление нового сайта
STYLE = """<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Alegreya:wght@400;500&family=Cormorant+Garamond:wght@400;500&family=Oswald:wght@500&display=swap" rel="stylesheet">
<style>
  /* 09.12.2026: оформление нового сайта (цвета и шрифты assets/css/site.css, тема «ночь») */
  body{margin:0;background:#07090E;color:#CFC9BD;font:400 17px/1.55 Alegreya,Georgia,serif;display:flex;flex-direction:column;min-height:100vh}
  .pay__top{padding:22px 28px}.pay__logo{font:500 20px/1 Oswald,'Arial Narrow',sans-serif;letter-spacing:.22em;color:#F2EDE3;text-decoration:none}
  .pay__logo b{color:#C9A961;font-weight:500}
  .pay{flex:1;display:flex;align-items:center;justify-content:center;padding:24px}
  .pay__in{max-width:600px;width:100%;background:#0F131B;border:1px solid rgba(242,237,227,.13);border-radius:22px;padding:44px 34px;text-align:center}
  .pay__ico{width:64px;height:64px;margin:0 auto 18px;border-radius:50%;border:1px solid #C9A961;color:#C9A961;display:grid;place-items:center;font-size:28px}
  .pay__t{font:400 clamp(30px,4vw,42px)/1.1 'Cormorant Garamond',Georgia,serif;color:#F2EDE3;margin:0 0 14px}
  .pay__m{margin:0 0 26px;color:#CFC9BD}
  .pay__b{display:inline-flex;align-items:center;justify-content:center;min-height:50px;padding:0 26px;border-radius:99px;background:#C9A961;color:#0B0D12;
          font:500 16px/1 Alegreya,Georgia,serif;text-decoration:none;margin:6px}
  .pay__b:hover{background:#E6CE93}
  .pay__b--ghost{background:transparent;color:#F2EDE3;border:1px solid rgba(201,169,97,.6)}.pay__b--ghost:hover{background:#C9A961;color:#0B0D12}
  .pay__note{font:400 14px/1.55 Alegreya,Georgia,serif;color:#948F85;margin:22px 0 0}
</style>"""
LANG_JS = """<script>
/* 09.12.2026: язык страницы — тот, на котором человек смотрел сайт */
(function () {
  var l = 'az'; try { l = localStorage.getItem('r11_lang') || localStorage.getItem('rgm_pay_lang') || 'az'; } catch (e) {}
  if (l !== 'ru' && l !== 'en') return;
  document.documentElement.lang = l;
  var T = window.__PAY_T && window.__PAY_T[l]; if (!T) return;
  [['.pay__t', 't'], ['.pay__m', 'm'], ['.pay__note', 'n']].forEach(function (x) { var e = document.querySelector(x[0]); if (e && T[x[1]]) e.textContent = T[x[1]]; });
  var b = document.querySelectorAll('.pay__b'); if (b[0] && T.b0) b[0].textContent = T.b0; if (b[1] && T.b1) b[1].textContent = T.b1;
  if (T.title) document.title = T.title;
})();
</script>"""
TEXTS = {
    "payment/success.html": ("&#10003;", "/books/", """{ ru: { title: 'Оплата прошла — Doctor Ragimoff', t: 'Оплата прошла успешно', m: 'Заказ зарегистрирован, оплата подтверждена. Книги печатаются и будут доставлены по адресу. Оператор скоро свяжется с вами.', b0: 'Вернуться к книгам', b1: 'Главная', n: 'Если эту оплату совершали не вы, свяжитесь с нами.' },
  en: { title: 'Payment successful — Doctor Ragimoff', t: 'Payment successful', m: 'Your order is registered and the payment is confirmed. The books are being printed and will be delivered to your address. An operator will contact you soon.', b0: 'Back to the books', b1: 'Home', n: 'If you did not make this payment, please contact us.' } }"""),
    "payment/error.html": ("&#10005;", "/cart.html", """{ ru: { title: 'Оплата не прошла — Doctor Ragimoff', t: 'Оплата не прошла', m: 'Оплата не завершена или отменена. Корзина сохранена — можно попробовать ещё раз.', b0: 'Вернуться в корзину', b1: 'Главная', n: 'Если деньги списались с карты или есть вопрос по оплате, свяжитесь с нами — мы разберёмся.' },
  en: { title: 'Payment failed — Doctor Ragimoff', t: 'Payment was not completed', m: 'The payment was not completed or was cancelled. Your cart is saved, so you can try again.', b0: 'Back to the cart', b1: 'Home', n: 'If money was taken from your card or you have a question about the payment, please contact us and we will look into it.' } }"""),
}
for p, (ico, first, tj) in TEXTS.items():
    s = rd(p)
    if "09.12.2026: оформление нового сайта" in s:
        continue
    b = p + ".bak_newdesign_20261209"
    os.makedirs(os.path.join(ARCH, "payment"), exist_ok=True)
    shutil.copy2(p, os.path.join(ARCH, p))
    s = re.sub(r'<link rel="stylesheet" href="/books/books\.css">\s*<style>.*?</style>', lambda m: STYLE, s, count=1, flags=re.S)
    s = s.replace("— RAGIMOFF</title>", "— Doctor Ragimoff</title>")
    s = s.replace('<main class="pay">', '<header class="pay__top"><a class="pay__logo" href="/">R<b>A</b>GIMOFF</a></header>\n  <main class="pay"><div class="pay__in">', 1)
    s = s.replace("  </main>", "  </div></main>", 1)
    s = re.sub(r'<div class="pay__ico">&#\d+;</div>', '<div class="pay__ico">%s</div>' % ico, s, count=1)
    s = re.sub(r'(<a class="pay__b" href=")/books/(")', r"\g<1>%s\2" % first, s, count=1)
    s = s.replace("</main>", "</main>\n<script>window.__PAY_T = %s;</script>\n%s" % (tj, LANG_JS), 1)
    if p.endswith("success.html"):
        # оплаченный заказ книг — корзина очищается (консультации и тренинги корзину не трогают)
        s = s.replace("        } else if (d && d.ok && d.done) {\n",
                      "        } else if (d && d.ok && d.done) {\n          if (!consult && !training) { try { localStorage.removeItem('ragimoff_cart_v1'); } catch (e) {} }   /* 09.12.2026 */\n", 1)
        assert "removeItem('ragimoff_cart_v1')" in s
    assert "books.css" not in s and "pay__in" in s, p
    wr(p, s)
    print("новое оформление:", p)
