# -*- coding: utf-8 -*-
"""Текст книг сайта = итоговая версия базы истины (28.11.2026, слово Кенана «на сайте всё 1 к 1 с базой истины»).

Устройство сайта не меняется: те же главы books/<книга>/<язык>/NNN.html, те же заголовки, сноски, таблицы, курсив.
Меняется только текст внутри блоков (p, h1–h6, li, td, th):
  1) блоки сайта и абзацы базы (по порядку truth.paragraph.ord, со вставками version_extra) выравниваются по порядку:
     сначала точные совпадения-якоря, затем между якорями — по похожести (rapidfuzz);
  2) у сопоставленного блока текст правится посимвольно (difflib), разметка внутри блока (em, strong, sup-сноски, a) остаётся;
  3) абзац базы без пары между двумя сопоставленными блоками той же главы — вставляется новым <p>;
     блок сайта без пары в коротком промежутке (≤ 4 блоков) между якорями — снимается (в базе его нет);
     длинные несопоставленные куски (титул, оглавление, разделы сайта, которых нет в базе) не трогаются, идут в отчёт.
  Для AZ к тексту базы применяется term_fix.fix_text — та же номенклатура, что у всех сборщиков сайта.
Вход — выгрузка D:/Projects/_MEMORY/tools/site_truth_export.py. Перед записью — копия главы в _agent/bak_truth_sync_<дата>/.
  python -X utf8 _tools/truth_sync.py <папка выгрузки> <книга сайта> <язык> [--dry] [--report файл.md]"""
import io, os, re, sys, json, glob, html, difflib, shutil, time
from rapidfuzz import fuzz

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8", errors="replace")
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from term_fix import fix_text

D = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
MAP = {"freud-aforizmlar": "freud-aphor", "freud-fliesse-mektublari": "freud-fliess", "phoenix-era": "era-feniksa",
       "shizofreniya": "pandemia-bezumiya"}
# у отдельной книги афоризмов источник («— Kitab N, «…»») стоит на сайте подписью <footer>, в базе — в конце абзаца
STRIP_TAIL = {"freud-aforizmlar": re.compile(r"\s+—\s+Kitab \d+, «.*$")}
BLOCK = re.compile(r"<(p|h[1-6]|td|th)(\s[^>]*)?>(.*?)</\1>", re.S)
LI = re.compile(r"<(li)(\s[^>]*)?>(.*?)</li>", re.S)
TOK = re.compile(r"(<[^>]+>)")
SKIP_OPEN = re.compile(r"<(sup)\b[^>]*class=\"[^\"]*fn-ref|<(a)\b[^>]*class=\"[^\"]*fn-back")   # номер сноски и обратная ссылка — не текст
NOTE_MARK = re.compile(r"\s*\[\d+\]")
TOC_LINE = re.compile(r"(…{2,}|\.{4,}|\t\d+\s*$)")
SMALL_GAP = 4


def norm(s):
    s = html.unescape(s or "").replace("\u00ad", "").replace("\u00a0", " ")
    return re.sub(r"\s+", " ", s).strip()


class Block:
    """Блок главы: разбор внутреннего HTML на теги и куски текста; plain — текст без номеров сносок."""
    def __init__(self, f, start, end, tag, attrs, inner):
        self.f, self.start, self.end, self.tag, self.attrs, self.inner = f, start, end, tag, attrs or "", inner
        self.toks = TOK.split(inner)
        self.text_idx = []          # (номер куска, позиция в нём) для каждого знака plain
        depth_skip, skip_tag, plain = 0, None, []
        for i, t in enumerate(self.toks):
            if i % 2 == 1:          # тег
                m = SKIP_OPEN.match(t) if depth_skip == 0 else None
                if m:
                    depth_skip, skip_tag = 1, m.group(1) or m.group(2)
                elif depth_skip:
                    if re.match(r"<%s\b" % skip_tag, t): depth_skip += 1
                    elif t.startswith("</" + skip_tag): depth_skip -= 1
                continue
            if depth_skip:
                continue
            u = html.unescape(t)
            self.toks[i] = u        # кусок текста хранится без сущностей; при записи экранируется снова
            for k in range(len(u)):
                self.text_idx.append((i, k)); plain.append(u[k])
        self.plain = "".join(plain)
        self.key = norm(self.plain)
        self.new = None
        self.note = False

    def patch(self, target):
        """Посимвольно привести plain к target, не трогая теги."""
        src = self.plain
        sm = difflib.SequenceMatcher(None, src, target, autojunk=False)
        edits = {}                  # номер куска -> список (поз, длина_удаления, вставка)
        for op, a1, a2, b1, b2 in sm.get_opcodes():
            if op == "equal":
                continue
            ins = target[b1:b2]
            if a1 < a2:
                first = True
                for p in range(a1, a2):
                    i, k = self.text_idx[p]
                    edits.setdefault(i, []).append((k, 1, ins if first else ""))
                    first = False
            else:                   # чистая вставка — после предыдущего знака (или перед первым)
                if a1 > 0:
                    i, k = self.text_idx[a1 - 1]; edits.setdefault(i, []).append((k + 1, 0, ins))
                elif self.text_idx:
                    i, k = self.text_idx[0]; edits.setdefault(i, []).append((k, 0, ins))
                else:
                    self.toks[0] = ins + self.toks[0]
        for i, lst in edits.items():
            s = self.toks[i]
            for k, dl, ins in sorted(lst, key=lambda x: (x[0], -x[1]), reverse=True):
                s = s[:k] + ins + s[k + dl:]
            self.toks[i] = s
        self.new = self.render()

    def render(self):
        out, depth, tg = [], 0, None
        for i, t in enumerate(self.toks):
            if i % 2 == 1:
                out.append(t)
                m = SKIP_OPEN.match(t) if depth == 0 else None
                if m: depth, tg = 1, m.group(1) or m.group(2)
                elif depth:
                    if re.match(r"<%s\b" % tg, t): depth += 1
                    elif t.startswith("</" + tg): depth -= 1
            else:
                out.append(t if depth else html.escape(t, quote=False))
        return "".join(out)


def site_blocks(book, lang):
    files = sorted(glob.glob(os.path.join(D, "books", book, lang, "*.html")))
    blocks, texts = [], {}
    for f in files:
        t = io.open(f, encoding="utf-8").read(); texts[f] = t
        spans = [(m.start(), m.end(), m.group(1), m.group(2), m.group(3)) for m in BLOCK.finditer(t)]
        for m in LI.finditer(t):        # пункт списка без вложенных абзацев
            if "<p" in m.group(3) or any(s <= m.start() < e for s, e, *_ in spans):
                continue
            spans.append((m.start(), m.end(), "li", m.group(2), m.group(3)))
        asides = [(m.start(), m.end()) for m in re.finditer(r"<aside\b[^>]*rd-notes.*?</aside>", t, re.S)]
        for s, e, tag, attrs, inner in sorted(spans):
            if re.search(r"<(p|h[1-6]|table|ul|ol|div|section|aside|blockquote)\b", inner):
                continue            # составной блок — его части разберутся отдельно
            b = Block(f, s, e, tag, attrs, inner)
            b.note = any(a <= s < z for a, z in asides) or bool(re.search(r'id="fn\d', attrs or "")) or "fn-back" in inner
            if b.key:
                blocks.append(b)
    return blocks, texts


def db_items(J, lang, path_hint):
    extra = {}
    for a, s, k, x in J.get("extra", []):
        extra.setdefault(a, []).append(x)
    out = []
    # сноска: вид footnote (тома GW) или абзац, начинающийся «[N] » (книги, загруженные из Word вне серии)
    FN_HEAD = re.compile(r"^\s*\[\d+\]\s")
    has_fn = any(r[2] == "footnote" or FN_HEAD.match(r[5] or "") for r in J["paras"])
    for pid, o, kind, bt, lv, x in J["paras"]:
        for y in [x] + extra.get(pid, []):
            if not y or not y.strip():
                continue
            y = norm(y)
            is_note = kind == "footnote" or bool(FN_HEAD.match(y))
            if has_fn:              # номер сноски на сайте — отдельной разметкой, в тексте его нет
                # в базе сноска начинается номером «[1]» или распознанным «¹)» = «i)» — на сайте номер отдельной ссылкой
                y = re.sub(r"^(\[\d+\]|[il1¹]\))\s*", "", y) if is_note else NOTE_MARK.sub("", y)
            if lang == "az":
                y = fix_text(y, path=path_hint)[0]
            out.append({"pid": pid, "kind": kind, "t": y, "note": is_note})
    return out


def align(S, B):
    """Сноски и основной текст выравниваются отдельно (на сайте сноски собраны в конце главы, в базе — после абзаца)."""
    A, P = [], []
    for g in (False, True):
        si = [i for i, x in enumerate(S) if x.note == g]; bj = [j for j, x in enumerate(B) if x["note"] == g]
        a, p = align1([S[i] for i in si], [B[j] for j in bj])
        A += [(si[i], bj[j]) for i, j in a]; P += [(si[i], bj[j]) for i, j in p]
    return A, P


def align1(S, B):
    """Возвращает список пар (i, j) по возрастанию: i — блок сайта, j — абзац базы."""
    pos = {}
    for j, b in enumerate(B):
        pos.setdefault(b["t"], []).append(j)
    # якоря: точные совпадения, монотонно (жадно по порядку, уникальные тексты)
    anchors, last_j = [], -1
    cnt_s = {}
    for s in S:
        cnt_s[s.key] = cnt_s.get(s.key, 0) + 1
    for i, s in enumerate(S):
        js = pos.get(s.key)
        if not js or len(js) != 1 or cnt_s[s.key] != 1:
            continue
        j = js[0]
        if j > last_j:
            anchors.append((i, j)); last_j = j
    pairs = []
    prev = (-1, -1)
    for a in anchors + [(len(S), len(B))]:
        i0, j0 = prev[0] + 1, prev[1] + 1
        pairs += gap_align(S, B, i0, a[0], j0, a[1])
        if a[0] < len(S):
            pairs.append(a)
        prev = a
    return anchors, pairs


def gap_align(S, B, i0, i1, j0, j1):
    n, m = i1 - i0, j1 - j0
    if n <= 0 or m <= 0:
        return []
    if n * m > 400000:
        return []                   # слишком большой промежуток — не трогаем, в отчёт
    sc = [[0.0] * (m + 1) for _ in range(n + 1)]
    bk = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        a = S[i0 + i - 1].key
        for j in range(1, m + 1):
            r = fuzz.ratio(a, B[j0 + j - 1]["t"])
            best, how = sc[i - 1][j], 1
            if sc[i][j - 1] > best: best, how = sc[i][j - 1], 2
            if r >= 60 and sc[i - 1][j - 1] + r > best: best, how = sc[i - 1][j - 1] + r, 3
            sc[i][j], bk[i][j] = best, how
    out, i, j = [], n, m
    while i > 0 and j > 0:
        h = bk[i][j]
        if h == 3: out.append((i0 + i - 1, j0 + j - 1)); i -= 1; j -= 1
        elif h == 1: i -= 1
        else: j -= 1
    return out[::-1]


def main():
    src, book, lang = sys.argv[1], sys.argv[2], sys.argv[3]
    dry = "--dry" in sys.argv
    rep_path = sys.argv[sys.argv.index("--report") + 1] if "--report" in sys.argv else None
    J = json.load(open(os.path.join(src, f"{MAP.get(book, book)}__{lang}.json"), encoding="utf-8"))
    S, texts = site_blocks(book, lang)
    B = db_items(J, lang, os.path.join(D, "books", book, lang, "x.html"))
    if book in STRIP_TAIL:
        for b in B:
            b["t"] = STRIP_TAIL[book].sub("", b["t"])
    anchors, pairs = align(S, B)
    pm_s = {i: j for i, j in pairs}; pm_b = {j: i for i, j in pairs}
    changed = 0
    for i, j in pairs:
        s = S[i]
        if s.key != B[j]["t"]:
            if s.tag.startswith("h") and s.key.casefold() == B[j]["t"].casefold():
                continue            # заголовок: регистр на сайте приведён сборщиком — не трогаем
            s.patch(B[j]["t"]); changed += 1
    # вставки и снятия — только в коротких промежутках между сопоставленными блоками
    inserts, removes, untouched_s, untouched_b = {}, set(), [], []
    sorted_pairs = sorted(pairs)
    gaps = []
    for g in (False, True):
        sp = [p for p in sorted_pairs if S[p[0]].note == g]
        gaps += [(g, a, b) for a, b in zip(sp, sp[1:])]
    for g, (ia, ja), (ib, jb) in gaps:
        if ib < ia or jb < ja:
            continue
        gs = [i for i in range(ia + 1, ib) if i not in pm_s and S[i].note == g]
        gb = [j for j in range(ja + 1, jb) if j not in pm_b and B[j]["note"] == g]
        same_file = S[ia].f == S[ib].f
        gb_done = True
        if gb:
            ok = same_file and len(gb) <= 12 and all(B[j]["kind"] != "table_cell" and not TOC_LINE.search(B[j]["t"]) for j in gb)
            if ok and S[ia].tag == "p":
                inserts.setdefault(ia, []).extend(gb)
            else:
                untouched_b += gb; gb_done = False
        if gs:
            # снимается только ЗАМЕНА: в том же промежутке вставлен новый абзац базы; сноски, короткие строки
            # (подзаголовки абзацем) и чистые удаления не снимаются — остаются и идут в отчёт
            if gb and gb_done and len(gs) <= SMALL_GAP and same_file and all(
                    S[i].tag == "p" and not S[i].note and len(S[i].key) >= 80 for i in gs):
                removes.update(gs)
            else:
                untouched_s += gs
    # снимаемый блок сначала ищется по всей базе: есть похожий абзац (перестановка) — правится к нему, а не снимается
    from rapidfuzz import process
    allb = [b["t"] for b in B]
    for i in sorted(removes):
        m = process.extractOne(S[i].key, allb, scorer=fuzz.ratio, score_cutoff=60)
        if not m:
            continue                # в базе ничего похожего — снимается
        removes.discard(i)
        j = m[2]
        if m[1] >= 85 and j not in pm_b:
            S[i].patch(B[j]["t"]); pm_b[j] = i; changed += 1
            if j in untouched_b: untouched_b.remove(j)
        elif m[1] < 85:
            untouched_s.append(i)   # похоже лишь отчасти — оставлено, в отчёт
    untouched_b = [j for j in untouched_b if j not in pm_b]
    lead_s = [i for i in range(len(S)) if i not in pm_s and (not sorted_pairs or i < sorted_pairs[0][0] or i > sorted_pairs[-1][0])]
    lead_b = [j for j in range(len(B)) if j not in pm_b and (not sorted_pairs or j < sorted_pairs[0][1] or j > sorted_pairs[-1][1])]
    # запись
    by_file = {}
    for k, s in enumerate(S):
        by_file.setdefault(s.f, []).append(k)
    stamp = time.strftime("%Y%m%d")
    bak = os.path.join(D, "_agent", f"bak_truth_sync_{stamp}", book, lang)
    files_changed = 0
    for f, ks in by_file.items():
        t = texts[f]
        for k in sorted(ks, key=lambda k: S[k].start, reverse=True):
            s = S[k]
            frag = t[s.start:s.end]
            if k in removes:
                frag = ""
            elif s.new is not None:
                frag = f"<{s.tag}{s.attrs}>{s.new}</{s.tag}>"
            if k in inserts:
                frag += "".join(f"\n<p>{html.escape(B[j]['t'], quote=False)}</p>" for j in inserts[k])
            if frag != t[s.start:s.end]:
                t = t[:s.start] + frag + t[s.end:]
        if t != texts[f]:
            files_changed += 1
            if not dry:
                os.makedirs(bak, exist_ok=True)
                if not os.path.exists(os.path.join(bak, os.path.basename(f))):
                    shutil.copy2(f, os.path.join(bak, os.path.basename(f)))
                tmp = f + ".tmp"
                io.open(tmp, "w", encoding="utf-8", newline="").write(t)
                os.replace(tmp, f)
    ni = sum(len(v) for v in inserts.values())
    summ = (f"{book} {lang} ← {J['code']}: блоков сайта {len(S)}, абзацев базы {len(B)}, якорей {len(anchors)}, пар {len(pairs)}; "
            f"исправлено {changed}, вставлено {ni}, снято {len(removes)}; не тронуто: сайт {len(untouched_s)}+{len(lead_s)} (края), "
            f"база {len(untouched_b)}+{len(lead_b)} (края); глав изменено {files_changed}{' (проба)' if dry else ''}")
    print(summ)
    if rep_path:
        L = [f"# {summ}", "", "## Абзацы базы без места на сайте (не вставлены)"]
        L += [f"- {B[j]['pid']}: {B[j]['t'][:200]}" for j in untouched_b + lead_b]
        L += ["", "## Блоки сайта без пары в базе (оставлены)"]
        L += [f"- {os.path.basename(S[i].f)} <{S[i].tag}>: {S[i].key[:200]}" for i in untouched_s + lead_s]
        L += ["", "## Снятые блоки сайта"] + [f"- {os.path.basename(S[i].f)}: {S[i].key[:200]}" for i in sorted(removes)]
        io.open(rep_path, "w", encoding="utf-8").write("\n".join(L) + "\n")


if __name__ == "__main__":
    main()
