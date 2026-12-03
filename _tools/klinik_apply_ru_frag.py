# -*- coding: utf-8 -*-
"""Психиатрия RU на сайте: перенос частичных правок из TSV базы истины (para_id, old, new, reason) — по порядку файлов.
Каждое «было» заменяется во всех русских главах (вступление повторяется на 002/003); «было», которого нет на сайте, — ошибка.
Копии страниц до правки — _agent/archive/klinik_ru_before_<метка>.   python -X utf8 _tools/klinik_apply_ru_frag.py <метка> a.tsv [b.tsv ...] [--dry]"""
import csv, glob, html, io, os, sys, shutil
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8", errors="replace")
os.chdir(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))
args = [a for a in sys.argv[1:] if a != "--dry"]; dry = "--dry" in sys.argv
tag, tsvs = args[0], args[1:]
F = {f.replace("\\", "/"): io.open(f, encoding="utf-8").read() for f in sorted(glob.glob("books/klinik-psixiatriya/ru/*.html"))}
orig = dict(F); esc = lambda s: html.escape(s, quote=False); miss = []
for t in tsvs:
    for r in csv.DictReader(io.open(t, encoding="utf-8"), delimiter="\t"):
        n = 0
        for f in F:
            for o, nw in ((r["old"], r["new"]), (esc(r["old"]), esc(r["new"]))):
                if o in F[f]:
                    n += F[f].count(o); F[f] = F[f].replace(o, nw)
        print(r["para_id"].split(":")[-1], n)
        if not n: miss.append(r["para_id"])
changed = [f for f in F if F[f] != orig[f]]
print("файлов изменено:", len(changed), changed, "| не найдено:", miss)
if miss: sys.exit(1)
if not dry:
    bk = "_agent/archive/klinik_ru_before_" + tag; os.makedirs(bk, exist_ok=True)
    for f in changed:
        shutil.copy2(f, os.path.join(bk, os.path.basename(f))); io.open(f, "w", encoding="utf-8", newline="").write(F[f])
    print("записано; копии:", bk)
