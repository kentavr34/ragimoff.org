# -*- coding: utf-8 -*-
"""Общее для сборщиков библиотеки: единый вид паспорта книги (book.json).
Паспорт — единственный источник сведений о книге для каталога, страницы книги и читалки:
адрес (id = имя папки), названия по языкам, обложка. Обложки лежат внутри новой версии —
assets/img/books/covers/ — и не зависят от старого сайта.
  • у авторских книг готовая обложка с названием на каждом языке: coverKey → covers/<ключ>-<язык>.jpg;
  • у остальных — фактура без надписи: cover → /images/books/covers/<файл>, название набирается поверх."""
import io, os, re, shutil
D = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
ROOT = r"D:\Projects\Ragimoff\old_versions\2026-11-12_site_before_v11"   # прежний сайт: источник текстов и картинок, только чтение (с 12.11.2026 версия 11 — корень сайта)
COVERS = os.path.join(D, "assets", "img", "books", "covers")
OWN = {"klinik-psixiatriya": "klinik", "virus-viny": "guilt", "shizofreniya": "pandemic", "phoenix-era": "phoenix"}      # папка книги → ключ готовой обложки
OWN_BY_KEY = dict((v, k) for k, v in OWN.items())


def local_cover(src):
    """/books/covers/x.jpg?v=… (старый сайт) → копия в assets/img/books/covers/x.jpg, в данных — /images/books/covers/x.jpg."""
    if not src:
        return ""
    if src.startswith("/images/"):
        return src
    name = os.path.basename(src.split("?")[0])
    old = os.path.join(ROOT, src.split("?")[0].lstrip("/").replace("/", os.sep))
    new = os.path.join(COVERS, name)
    if os.path.isfile(old) and (not os.path.isfile(new) or os.path.getsize(new) != os.path.getsize(old)):
        os.makedirs(COVERS, exist_ok=True)
        shutil.copyfile(old, new)
    return "/images/books/covers/" + name if os.path.isfile(new) else src


# ЧТЕНИЕ ЗАКРЫТО (слово Кенана 21.11.2026): английские версии четырёх книг по очереди выходят на Amazon (KDP Select требует,
# чтобы электронного текста не было в открытом доступе). Книга в каталоге остаётся, заказать можно, кнопка «Читать» неактивна,
# сам текст на сайт не выкладывается. Чтобы открыть чтение — убрать пару отсюда и пересобрать книгу.
CLOSED_READ = {("virus-viny", "en"), ("shizofreniya", "en"), ("klinik-psixiatriya", "en"), ("klinik-psixiatriya", "tr"), ("phoenix-era", "en")}


# названия книг на английском пишутся по правилам заглавия (как на обложке и в каталоге)
TITLE_FIX = {("virus-viny", "en"): "The Guilt Virus", ("shizofreniya", "en"): "A Pandemic of Madness",
             # 02.12.2026, слово Кенана: «шизофрения» из названия убрана на всех языках (база истины ещё со старым титулом)
             ("shizofreniya", "az"): "Cinnət pandemiyası", ("shizofreniya", "ru"): "Пандемия безумия"}
# подзаголовок «Пандемии безумия» — как у EN на Amazon (слово Кенана 23.11.2026)
SUB_FIX = {("shizofreniya", "az"): "Psixi pozuntuların müalicəsi prizmasından insan cinnətinin tarixi", ("shizofreniya", "ru"): "История человеческого безумия через призму лечения психических расстройств",
           ("shizofreniya", "en"): "A History of Human Madness Through the Lens of Treating Mental Illness"}


def finish(P):
    """Привести паспорт к единому виду перед записью."""
    for (b, l), t in TITLE_FIX.items():
        if P["id"] == b and l in P.get("t", {}):
            P["t"][l] = t
    for (b, l), t in SUB_FIX.items():
        if P["id"] == b and isinstance(P.get("sub"), dict):
            P["sub"][l] = t
    if P["id"] in OWN:
        P["coverKey"] = OWN[P["id"]]
        P["cover"] = ""
    else:
        P["cover"] = local_cover(P.get("cover", ""))
    return P
