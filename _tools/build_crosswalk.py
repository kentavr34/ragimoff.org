# -*- coding: utf-8 -*-
"""Открытая страница-инструмент ragimoff.org/crosswalk/ (EN): соответствие диагнозов ICD-11 ↔ ICD-10 ↔ DSM-5-TR
по закреплённой «карте модели» учебника «Clinical Psychiatry» (мост №65 от pr, слово Кенана 30.11.2026 — только бесплатное продвижение).

Источник (только чтение): D:\\Projects\\Psychiatry\\_GM\\DX_MAP\\DX_MAP.tsv — карта трёх классификаций (104 расстройства).
Карта не правится (слово Кенана 28.11.2026). Перед сборкой sha256 карты сверяется с замком DX_MAP.lock.json:
не совпало — страница НЕ собирается. На страницу идут только английские столбцы (код и название ICD-11, ICD-10, DSM-5-TR).
Разделы — главы ICD-11 из оглавления действующего Kindle-издания. Кнопки Amazon — через счётчик ragimoff.org/cp/?s=xwalk.
Запуск: python -X utf8 _tools/build_crosswalk.py"""
import os, re, sys, csv, json, html, hashlib, zipfile

MAP = r"D:\Projects\Psychiatry\_GM\DX_MAP\DX_MAP.tsv"
LOCK = r"D:\Projects\Psychiatry\_GM\DX_MAP\DX_MAP.lock.json"
EPUB = r"D:\Projects\PR\books\clinical_psychiatry\amazon\1_однотомник\Clinical_Psychiatry_Kindle.epub"
D = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
OUT = os.path.join(D, "crosswalk", "index.html")
AMZ = "/cp/?s=xwalk"

raw = open(MAP, "rb").read()
lock = json.load(open(LOCK, encoding="utf-8"))
sha = hashlib.sha256(raw).hexdigest()
if not lock.get("locked") or lock.get("sha256") != sha:
    sys.exit("СТОП: карта DX_MAP.tsv не совпадает с замком (sha256 %s ≠ %s) — страницу не собираю" % (sha, lock.get("sha256")))
rows = list(csv.DictReader(raw.decode("utf-8").splitlines(), delimiter="\t"))
if len(rows) != lock.get("rows"):
    sys.exit("СТОП: строк в карте %d, в замке %s" % (len(rows), lock.get("rows")))

# главы ICD-11 (блоки кодов) — из оглавления Kindle-издания: «6A60–6A8Z MOOD DISORDERS»
toc = zipfile.ZipFile(EPUB).read("OEBPS/toc.xhtml").decode("utf-8")
blocks = []
for t in re.findall(r'<a href="[^"]+">(.*?)</a>', toc, re.S):
    t = html.unescape(re.sub(r"<[^>]+>", "", t)).strip()
    m = re.match(r"^([0-9A-Z]{4})(?:–([0-9A-Z]{4}))?(?:\s*·\s*[0-9A-Z]{4})?\s+(.+)$", t)
    if m:
        blocks.append((m.group(1), m.group(2) or m.group(1), m.group(3)))
SMALL = {"or", "and", "of", "with", "to", "the", "in", "due", "associated", "specifically", "classified", "elsewhere", "related", "during"}
def title_case2(s):
    out = []
    for i, x in enumerate(s.lower().split()):
        out.append(x if (i and x in SMALL) else x[:1].upper() + x[1:])
    return " ".join(out)

def block_of(code):
    c = code.split("–")[0].split(".")[0][:4]
    for a, b, name in blocks:
        if a <= c <= b:
            return a, b, name
    return None

groups, order, nob = {}, [], []
last = None
for r in rows:
    b = block_of(r["МКБ-11"])
    if not b:
        # код из другой главы ICD-11, который книга даёт в этой главе (8A05.0 — тики, глава 8; GA34.41 — ПМДР, глава 16;
        # HA40 — в главе «HA00–HA2Z · HA40»): строка остаётся в главе книги, где стоит по порядку карты
        if last is None:
            nob.append(r["МКБ-11"])
            continue
        b = last
    last = b
    if b not in groups:
        groups[b] = []
        order.append(b)
    groups[b].append(r)
if nob:
    sys.exit("СТОП: коды без главы: %s" % nob)

def cell(code, name):
    return '<td><b class="c">%s</b><span class="n">%s</span></td>' % (html.escape(code or "—"), html.escape(name or "—"))

# принятые английские сокращения для поиска (в таблице не показываются; только ищутся)
ABBR = [("ptsd", r"post-?traumatic stress"), ("cptsd", r"complex post-?traumatic"), ("ocd", r"obsessive-?compulsive disorder"),
        ("adhd", r"attention.deficit"), ("asd autism", r"autis"), ("gad", r"generali[sz]ed anxiety"), ("mdd depression", r"depressi"),
        ("bpd", r"borderline"), ("pmdd", r"premenstrual dysphoric"), ("bed", r"binge"), ("arfid", r"avoidant.restrictive"),
        ("did", r"dissociative identity"), ("odd", r"oppositional"), ("ied", r"intermittent explosive"), ("bdd", r"body dysmorphic"),
        ("aud alcohol", r"alcohol"), ("oud opioid", r"opioid"), ("gambling", r"gambling"), ("dementia", r"dementia|neurocognitive"),
        ("tourette tics", r"tic disorder|tourette"), ("insomnia", r"insomnia"), ("panic", r"panic"), ("anorexia", r"anorexia"),
        ("bulimia", r"bulimia"), ("schizophrenia psychosis", r"schizo|psychot"), ("bipolar mania", r"bipolar|manic")]

body = []
for b in order:
    a, z, name = b
    gid = "ch-" + a
    rng = a if a == z else "%s–%s" % (a, z)
    body.append('<tbody class="g" id="%s"><tr class="gh"><th colspan="3"><span>%s</span> %s</th></tr>' % (gid, html.escape(rng), html.escape(title_case2(name))))
    for r in groups[b]:
        rid = re.sub(r"[^0-9A-Za-z]", "", r["МКБ-11"].split("–")[0])
        allnames = " ".join((r["МКБ-11 EN"], r["МКБ-10 EN"], r["DSM-5-TR EN"])).lower()
        kw = " ".join(k for k, rx in ABBR if re.search(rx, allnames))
        body.append('<tr id="%s" data-k="%s">%s%s%s</tr>' % (rid, kw,cell(r["МКБ-11"], r["МКБ-11 EN"]), cell(r["МКБ-10"], r["МКБ-10 EN"]), cell(r["DSM-5-TR"], r["DSM-5-TR EN"])))
    body.append("</tbody>")

n = len(rows)
TITLE = "ICD-11 to DSM-5-TR and ICD-10 Crosswalk — Mental Disorders Code Table"
DESC = ("Free searchable crosswalk of %d mental, behavioural and neurodevelopmental disorders: ICD-11 codes mapped to ICD-10 "
        "and DSM-5-TR (ICD-10-CM) codes, from the textbook Clinical Psychiatry by Kenan Ragimoff, MD." % n)
jsonld = {"@context": "https://schema.org", "@type": "WebPage", "name": TITLE, "description": DESC, "url": "https://ragimoff.org/crosswalk/",
          "inLanguage": "en", "about": [{"@type": "Thing", "name": "ICD-11"}, {"@type": "Thing", "name": "ICD-10"}, {"@type": "Thing", "name": "DSM-5-TR"}],
          "isPartOf": {"@type": "Book", "name": "Clinical Psychiatry: Diagnostic and Treatment Standards",
                       "author": {"@type": "Person", "name": "Kenan Ragimoff", "honorificSuffix": "MD"}, "url": "https://www.amazon.com/dp/B0HSQ4FZ9Y"}}
nav = "".join('<a href="#ch-%s">%s</a>' % (a, html.escape(a if a == z else "%s–%s" % (a, z))) for a, z, _ in order)

page = """<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>%(TITLE)s</title>
<meta name="description" content="%(DESC)s">
<link rel="canonical" href="https://ragimoff.org/crosswalk/">
<meta property="og:type" content="website">
<meta property="og:title" content="ICD-11 ↔ ICD-10 ↔ DSM-5-TR crosswalk for mental disorders">
<meta property="og:description" content="%(DESC)s">
<meta property="og:url" content="https://ragimoff.org/crosswalk/">
<meta property="og:image" content="https://ragimoff.org/assets/img/books/covers/klinik-en.jpg?v=1130">
<link rel="icon" href="/favicon.ico">
<script type="application/ld+json">%(LD)s</script>
<script>/* просмотр страницы — счётчик без личных данных (метка xwalk, источник ?s=) */
(function(){try{var s=(new URLSearchParams(location.search).get('s')||'direct').replace(/[^\\w-]/g,'').slice(0,24);var u='https://go.45-67-216-36.sslip.io/hit?k=xwalk&s='+encodeURIComponent(s);if(!(navigator.sendBeacon&&navigator.sendBeacon(u)))new Image().src=u;}catch(e){}})();</script>
<!-- Собрано _tools/build_crosswalk.py из закреплённой карты DX_MAP.tsv (sha256 %(SHA)s). Не править вручную. -->
<style>
:root{--bg:#f7f5f0;--ink:#1d2430;--mut:#5b6573;--line:#ddd7cb;--acc:#1f4e8c;--accbg:#e8eef7;--card:#fff;--hl:#fff2b8}
@media (prefers-color-scheme:dark){:root{--bg:#10161f;--ink:#e6e9ee;--mut:#9aa4b2;--line:#2a3442;--acc:#8fb6ff;--accbg:#182436;--card:#151d29;--hl:#4a3d0c}}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%%;scroll-padding-top:86px}
body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif}
a{color:var(--acc)}
.wrap{max-width:1080px;margin:0 auto;padding:0 16px}
header.top{border-bottom:1px solid var(--line);font-size:14px}
header.top .wrap{display:flex;justify-content:space-between;align-items:center;gap:12px;padding-top:12px;padding-bottom:12px}
header.top a{text-decoration:none;color:var(--ink);font-weight:600;letter-spacing:.04em}
.intro{display:grid;grid-template-columns:1fr 250px;gap:32px;padding:32px 0 20px;align-items:start}
h1{font:700 32px/1.15 Georgia,"Times New Roman",serif;margin:0 0 12px}
.lead{margin:0 0 10px;font-size:16px}.small{color:var(--mut);font-size:13px;margin:0 0 6px}
.book{background:var(--accbg);border-radius:10px;padding:16px;display:grid;grid-template-columns:72px 1fr;gap:12px;align-items:center}
.book img{width:72px;height:auto;border-radius:3px;box-shadow:0 4px 14px rgba(0,0,0,.25)}
.book b{display:block;font:700 16px/1.2 Georgia,serif}.book span{display:block;font-size:12px;color:var(--mut);margin:2px 0 8px}
.btn{display:inline-block;background:var(--acc);color:#fff;text-decoration:none;font-weight:600;font-size:14px;padding:9px 14px;border-radius:6px}
@media (prefers-color-scheme:dark){.btn{color:#0d1420}}
.bar{position:sticky;top:0;z-index:5;background:var(--bg);padding:12px 0 10px;border-bottom:1px solid var(--line)}
.bar input{width:100%%;font:16px system-ui,sans-serif;padding:11px 14px;border:1px solid var(--line);border-radius:8px;background:var(--card);color:var(--ink)}
.bar input:focus{outline:2px solid var(--acc);outline-offset:1px}
.meta{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:8px;font-size:12px;color:var(--mut)}
.jump{display:flex;gap:6px;flex-wrap:wrap}.jump a{text-decoration:none;font-size:12px;padding:2px 7px;border:1px solid var(--line);border-radius:12px;color:var(--mut)}
table{width:100%%;border-collapse:collapse;margin:14px 0 8px;background:var(--card)}
thead th{text-align:left;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--mut);padding:10px;border-bottom:2px solid var(--line);width:33.3%%}
tr.gh th{text-align:left;padding:18px 10px 8px;font:700 16px/1.3 Georgia,serif;background:var(--bg);border-bottom:1px solid var(--line)}
tr.gh th span{font:600 12px/1 system-ui,sans-serif;color:var(--acc);letter-spacing:.06em;margin-right:6px}
td{padding:9px 10px;border-bottom:1px solid var(--line);vertical-align:top}
td .c{display:block;font:600 13px/1.3 ui-monospace,Consolas,monospace;color:var(--acc)}
td .n{display:block;font-size:14px}
tr:target td,tr.hit td{background:var(--hl)}
.none{display:none;padding:24px 0;color:var(--mut)}
.notes{border-top:1px solid var(--line);margin-top:20px;padding:22px 0 10px;font-size:13px;color:var(--mut)}
.notes h2{font:700 18px/1.3 Georgia,serif;color:var(--ink);margin:0 0 10px}.notes p{margin:0 0 8px}
.end{background:var(--accbg);border-radius:10px;padding:20px;margin:18px 0}
.end p{margin:0 0 12px;font-size:15px}
footer{border-top:1px solid var(--line);font-size:13px;color:var(--mut);padding:18px 0 40px}
@media (max-width:760px){.jump{display:none}.intro{grid-template-columns:1fr;gap:18px;padding:22px 0 12px}h1{font-size:25px}
 thead{display:none}table,tbody,tr,td{display:block;width:100%%}tr.gh th{display:block}
 tr:not(.gh){border-bottom:1px solid var(--line);padding:6px 0}td{border:0;padding:3px 8px;display:grid;grid-template-columns:78px 1fr;gap:8px}
 td:before{font-size:11px;color:var(--mut);text-transform:uppercase;letter-spacing:.05em;padding-top:2px}
 td:nth-child(1):before{content:"ICD-11"}td:nth-child(2):before{content:"ICD-10"}td:nth-child(3):before{content:"DSM-5-TR"}
 td .c{display:inline}td .n{display:block;grid-column:2}}
</style>
</head>
<body>
<header class="top"><div class="wrap"><a href="/en/">RAGIMOFF.ORG</a><a href="%(AMZ)s">Clinical Psychiatry on Amazon ↗</a></div></header>
<main class="wrap">
<div class="intro">
<div>
<h1>ICD-11 to DSM-5-TR and ICD-10 crosswalk for mental disorders</h1>
<p class="lead">A free, searchable code table for clinicians: %(N)d mental, behavioural and neurodevelopmental disorders of ICD-11 Chapter 6 (with related sleep-wake and sexual health conditions), each matched to its ICD-10 category and its DSM-5-TR diagnosis with the ICD-10-CM code.</p>
<p class="small">Search by any code (6A70, F32, F41.1) or by name (depression, PTSD, insomnia). DSM-5-TR is shown with its ICD-10-CM codes.</p>
</div>
<aside class="book">
<img src="/assets/img/books/covers/klinik-en.jpg?v=1130" alt="Clinical Psychiatry — cover" width="640" height="960">
<div><b>Clinical Psychiatry</b><span>Diagnostic and Treatment Standards · Kenan Ragimoff, MD</span><a class="btn" href="%(AMZ)s">Get the book on Amazon</a></div>
</aside>
</div>
<div class="bar">
<input id="q" type="search" placeholder="Search a code or a diagnosis — e.g. 6A70, F41.1, bipolar" aria-label="Search the crosswalk" autocomplete="off">
<div class="meta"><span id="cnt">%(N)d disorders</span><nav class="jump" aria-label="ICD-11 blocks">%(NAV)s</nav></div>
</div>
<table id="t">
<thead><tr><th>ICD-11 (WHO)</th><th>ICD-10 (WHO)</th><th>DSM-5-TR (APA)</th></tr></thead>
%(BODY)s
</table>
<p class="none" id="none">Nothing found. Try a shorter code (F32) or another name.</p>
<div class="end">
<p><strong>Codes are where diagnosis starts.</strong> For each of these disorders <em>Clinical Psychiatry</em> gives diagnostic criteria under ICD-11 and DSM-5-TR, differential diagnosis, assessment scales, treatment standards and prognosis.</p>
<a class="btn" href="%(AMZ)s">Get the book on Amazon</a> &nbsp; <a href="/cp/read/?s=xwalk">or read a free chapter</a>
</div>
<section class="notes">
<h2>Sources and how the table was built</h2>
<p><b>ICD-11</b> — WHO ICD-11 for Mortality and Morbidity Statistics (MMS), English titles.</p>
<p><b>ICD-10</b> — WHO ICD-10 (2019). The category is the one ICD-10 itself names in its inclusion terms; otherwise the category given by the official WHO ICD-11 → ICD-10 mapping tables (release 2025-01).</p>
<p><b>DSM-5-TR</b> — American Psychiatric Association, DSM-5-TR (2022) diagnosis names; codes are ICD-10-CM (CMS, FY2026) with APA coding updates 2022–2025.</p>
<p>One row = one disorder as described in the textbook; a dash means the classification has no separate category. The table is for orientation and education; always confirm a code for clinical records and billing in the current official classification.</p>
</section>
</main>
<footer><div class="wrap">© 2026 Kenan Ragimoff · <a href="/en/">ragimoff.org</a> · <a href="/cp/read/">Free chapter: Mood disorders</a></div></footer>
<script>
(function(){
  var q=document.getElementById('q'),rows=[].slice.call(document.querySelectorAll('#t tbody tr:not(.gh)')),groups=[].slice.call(document.querySelectorAll('#t tbody.g')),cnt=document.getElementById('cnt'),none=document.getElementById('none'),N=rows.length;
  var norm=function(s){return s.toLowerCase().replace(/[.\\s–—-]+/g,'');};
  rows.forEach(function(r){r._t=(r.textContent+' '+(r.getAttribute('data-k')||'')).toLowerCase();r._c=norm(r.textContent);});
  function run(){
    var v=q.value.trim().toLowerCase(),c=norm(v),shown=0;
    rows.forEach(function(r){var ok=!v||r._t.indexOf(v)>=0||(c.length>1&&r._c.indexOf(c)>=0);r.style.display=ok?'':'none';r.classList.toggle('hit',!!v&&ok);if(ok)shown++;});
    groups.forEach(function(g){var any=[].some.call(g.querySelectorAll('tr:not(.gh)'),function(r){return r.style.display!=='none';});g.style.display=any?'':'none';});
    cnt.textContent=v?(shown+' of '+N+' disorders'):(N+' disorders');none.style.display=shown?'none':'block';
    try{history.replaceState(null,'',v?('?q='+encodeURIComponent(q.value.trim())):location.pathname);}catch(e){}
  }
  q.addEventListener('input',run);
  try{var p=new URLSearchParams(location.search).get('q');if(p){q.value=p;run();}}catch(e){}
})();
</script>
</body>
</html>
""" % {"TITLE": html.escape(TITLE), "DESC": html.escape(DESC), "LD": json.dumps(jsonld, ensure_ascii=False), "SHA": sha[:16],
       "AMZ": AMZ, "N": n, "NAV": nav, "BODY": "\n".join(body)}

os.makedirs(os.path.dirname(OUT), exist_ok=True)
old = open(OUT, encoding="utf-8").read() if os.path.exists(OUT) else None
if old != page:
    open(OUT, "w", encoding="utf-8", newline="\n").write(page)
print(OUT, "| строк:", n, "| глав:", len(order), "| изменён:", old != page)
for a, z, nm in order:
    print("  %s–%s %s: %d" % (a, z, nm, len(groups[(a, z, nm)])))
