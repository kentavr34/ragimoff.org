# -*- coding: utf-8 -*-
"""Психиатрия RU на сайте под Россию — перенос правок RU_v89 (id 1971, 04.12.2026).
Вступление на сайте повторяется на двух страницах (002, 003), поэтому «было» заменяется во всех местах русских глав;
неоднозначные короткие строки (строка таблицы EABCT, «Закон … «О психологической помощи»», пункт о 16 годах) — по контексту.
После замены проверяется, что ни одного «было» не осталось.  python -X utf8 _tools/klinik_apply_ru_russia.py <site_ru_v89.tsv> [--dry]"""
import csv, glob, html, io, os, re, sys, shutil
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8", errors="replace")
D = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
os.chdir(D)
dry = "--dry" in sys.argv
rows = list(csv.DictReader(io.open(sys.argv[1], encoding="utf-8"), delimiter="\t"))
F = {f.replace("\\", "/"): io.open(f, encoding="utf-8").read() for f in sorted(glob.glob("books/klinik-psixiatriya/ru/*.html"))}
orig = dict(F)
esc = lambda s: html.escape(s, quote=False)
SPECIAL = {"B01672", "B01673", "B01674", "B00420", "B01005", "B01122"}
by = {r["edit_id"]: r for r in rows}
log = []

def sub_all(old, new):
    n = 0
    for f in F:
        for o, nw in ((old, new), (esc(old), esc(new))):
            if o and o in F[f]:
                n += F[f].count(o); F[f] = F[f].replace(o, nw)
    return n

# 1) длинные строки сначала, чтобы короткие частичные правки не ломали длинные
for r in sorted(rows, key=lambda r: -len(r["old_text"])):
    k = r["edit_id"]
    if k in SPECIAL:
        continue
    n = sub_all(r["old_text"], r["new_text"])
    log.append((k, n))

# 2) по контексту
tbl_old = "<td>Азербайджан</td>\n<td>— (отсутствует)</td>\n<td>—</td>"
tbl_new = "<td>%s</td>\n<td>%s</td>\n<td>%s</td>" % (esc(by["B01672"]["new_text"]), esc(by["B01673"]["new_text"]), esc(by["B01674"]["new_text"]))
psy = "Закон Азербайджанской Республики «О психологической помощи»"
for f in F:
    if tbl_old in F[f]:
        F[f] = F[f].replace(tbl_old, tbl_new); log.append(("B01672-74", f))
    if psy in F[f]:
        new = by["B01005"]["new_text"] if f.endswith("/135.html") else by["B00420"]["new_text"]
        log.append(("B00420/B01005", f, F[f].count(psy))); F[f] = F[f].replace(psy, esc(new))
    m = re.search(r"<li>Старше 16 лет: с собственного согласия[^<]*</li>", F[f])
    if m:
        F[f] = F[f].replace(m.group(0), "<li>%s</li>" % esc(by["B01122"]["new_text"])); log.append(("B01122", f))

# 3) проверка: «было» не осталось (кроме коротких, совпадающих с другим текстом)
left = []
for r in rows:
    o = r["old_text"]
    if r["edit_id"] in SPECIAL or len(o) < 12:
        continue
    hits = [f for f in F if o in F[f] or esc(o) in F[f]]
    if hits:
        left.append((r["edit_id"], o[:70], hits))
bad = [(f, len(re.findall("Азербайдж", F[f]))) for f in F if "Азербайдж" in F[f]]
changed = [f for f in F if F[f] != orig[f]]
print("заменено мест:", sum(x[1] for x in log if len(x) == 2 and isinstance(x[1], int)), "| файлов изменено:", len(changed), changed)
print("не найдено (0 мест):", [x[0] for x in log if len(x) == 2 and x[1] == 0])
print("осталось «было»:", left)
print("Азербайдж по файлам:", bad)
if not dry and not left:
    bk = os.path.join("_agent", "archive", "klinik_ru_before_v89_20261204")
    os.makedirs(bk, exist_ok=True)
    for f in changed:
        shutil.copy2(f, os.path.join(bk, os.path.basename(f)))
        tmp = f + ".tmp"; io.open(tmp, "w", encoding="utf-8", newline="").write(F[f]); os.replace(tmp, f)
    print("записано; копии прежних страниц:", bk)
