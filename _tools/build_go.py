# -*- coding: utf-8 -*-
"""build_go.py — отслеживаемые ссылки на книги в Amazon (поручение pr №691, 07.12.2026: оценивать эффективность каналов).

Адрес: https://ragimoff.org/go/<книга>?s=<канал>[&f=kindle]  (каналы: fb, tg, mail, goodreads, site …)
Страница go/<книга>.html отправляет событие click в свою статистику сайта (api.ragimoff.org/api/s — тот же приёмник,
что у stats.js; сервер не менялся) и сразу переводит на страницу книги в Amazon.
В статистике: тип click, метка x = go:<книга>:<ASIN>, источник src = канал (поле us, как utm_source).
Смотреть: админка → Статистика → действия/переходы, источники.

Запуск: python _tools/build_go.py   (пишет go/*.html; книгу добавить — строкой в BOOKS)
"""
import os

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(os.path.dirname(HERE), "go")

# книга: (название для страницы, ASIN основной, ASIN Kindle или None)
BOOKS = {
    "guilt-virus": ("The Guilt Virus", "B0HSNX72B6", None),
    "pandemic": ("Pandemic of Madness", "B0HSQ4F6C2", None),
    "phoenix": ("The Phoenix Era", "B0HCCRYQQ6", None),
    "cp-dsm": ("Clinical Psychiatry (DSM-5-TR)", "B0HV24H5YC", "B0H4DVYLDZ"),
    "cp-icd": ("Clinical Psychiatry (ICD-11)", "B0HSQ2719Y", "B0HSQ4FZ9Y"),
    # 22.12.2026 (pr №2285): двухтомники — твёрдая обложка основная, Kindle через f=kindle
    "cp-icd-v1": ("Clinical Psychiatry (ICD-11), Volume I", "B0HSQD6DW3", "B0HTMGFVMY"),
    "cp-icd-v2": ("Clinical Psychiatry (ICD-11), Volume II", "B0HV5SWWWQ", "B0HV5K63P9"),
    "cp-dsm-v1": ("Clinical Psychiatry (DSM-5-TR), Volume I", "B0HW9S798S", "B0HTKMY9J9"),
    "cp-dsm-v2": ("Clinical Psychiatry (DSM-5-TR), Volume II", "B0HX43GNF6", "B0HX3Q3K8D"),
}

TPL = """<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="robots" content="noindex,nofollow">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title} — Amazon</title>
<link rel="canonical" href="https://www.amazon.com/dp/{asin}">
<noscript><meta http-equiv="refresh" content="0;url=https://www.amazon.com/dp/{asin}"></noscript>
<style>body{{font:16px/1.5 Georgia,serif;margin:18vh auto;max-width:34rem;padding:0 1rem;color:#333;text-align:center}}a{{color:#8a6d2b}}</style>
</head><body>
<p>{title}</p>
<p><a id="go" href="https://www.amazon.com/dp/{asin}">Amazon &rarr;</a></p>
<script>
(function () {{
  var BOOK = "{slug}", MAIN = "{asin}", KINDLE = "{kindle}";
  var q = new URLSearchParams(location.search);
  var ch = (q.get("s") || q.get("utm_source") || "direct").toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 30) || "direct";
  var asin = (q.get("f") === "kindle" && KINDLE) ? KINDLE : MAIN;
  var url = "https://www.amazon.com/dp/" + asin;
  document.getElementById("go").href = url;
  try {{
    if (/(^|\\.)ragimoff\\.org$/.test(location.hostname) && !navigator.webdriver) {{
      var rid = function () {{ return Math.random().toString(36).slice(2, 10) + Date.now().toString(36); }};
      var vid = "", sid = "";
      try {{ vid = localStorage.getItem("rgm_vid") || ""; if (!vid) {{ vid = rid(); localStorage.setItem("rgm_vid", vid); }} }} catch (e) {{ vid = rid(); }}
      try {{ sid = sessionStorage.getItem("rgm_sid") || rid(); }} catch (e) {{ sid = rid(); }}
      var ev = [{{ t: "click", v: vid, s: sid, p: "/go/" + BOOK, l: "", r: document.referrer || "", us: ch,
                  d: innerWidth < 700 ? "mob" : innerWidth < 1100 ? "tab" : "desk", b: BOOK, x: "go:" + BOOK + ":" + asin }}];
      var body = JSON.stringify(ev), api = "https://api.ragimoff.org/api/s";
      if (!(navigator.sendBeacon && navigator.sendBeacon(api, new Blob([body], {{ type: "text/plain" }})))) {{
        fetch(api, {{ method: "POST", body: body, headers: {{ "Content-Type": "text/plain" }}, keepalive: true, mode: "cors", credentials: "omit" }}).catch(function () {{}});
      }}
    }}
  }} catch (e) {{}}
  location.replace(url);
}})();
</script>
</body></html>
"""


def main():
    os.makedirs(OUT, exist_ok=True)
    for slug, (title, asin, kindle) in BOOKS.items():
        with open(os.path.join(OUT, slug + ".html"), "w", encoding="utf-8", newline="\n") as f:
            f.write(TPL.format(title=title, asin=asin, kindle=kindle or "", slug=slug))
        print("go/%s.html -> %s%s" % (slug, asin, (" | kindle " + kindle) if kindle else ""))


if __name__ == "__main__":
    main()
