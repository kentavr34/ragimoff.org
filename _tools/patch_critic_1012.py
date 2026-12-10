"""Правки по отчёту критика визуального оформления (10.12.2026): поля карточек «Обучения» на одной высоте,
неразрывное «1 il», ссылки «назад» консультаций и блога, мелкие подписи, полоса сведений программ, преподаватели, списки."""
import pathlib, re
R = pathlib.Path(__file__).resolve().parent.parent

def sub(path, old, new, count=1):
    f = R / path; s = f.read_text(encoding='utf-8')
    assert s.count(old) == count, (path, s.count(old), old[:70])
    f.write_text(s.replace(old, new), encoding='utf-8')

# 1) карточка программы на «Обучении»: каждое сведение — отдельная строка подсетки (поля ряда на одной высоте)
sub('assets/js/page-education.js', "  const facts = FACT.map(i => d.facts[i]).filter(f => f && f[1]);\n",
    "  const facts = FACT.map(i => d.facts[i] || ['', '']);   /* всегда три строки — подсетка ряда (поля на одной высоте) */\n")
sub('assets/js/page-education.js',
    "    <dl class=\"edc__f\">${facts.map(f => `<div><dt>${esc(f[0])}</dt><dd>${esc(f[1])}</dd></div>`).join('')}</dl>\n",
    "    ${facts.map(f => `<dl class=\"edc__f\"><div><dt>${esc(f[0])}</dt><dd>${esc(f[1])}</dd></div></dl>`).join('')}\n")

# 2) «— 1 il» без переноса одного «1 il» на новую строку
for a in ("— 1 il'", "— 1 год'", "— 1 year'"):
    sub('assets/js/cal.js', a, a.replace('1 ', '1\\u00A0'))

# 3) ссылки «назад»: консультация → общая страница консультаций; блог → главная
sub('assets/js/page.js', "const backHref = { spec: 'index.html#spec', cons: 'index.html#cons', page: 'index.html', blog: 'index.html#blog', post: 'blog.html' }[kind];",
    "const backHref = { spec: 'index.html#spec', cons: 'consult.html?c=index', page: 'index.html', blog: 'index.html', post: 'blog.html' }[kind];")
sub('assets/js/page.js', "hero(d, u, hub ? u.home : u.back[kind], hub ? 'index.html' : backHref, cta);",
    "hero(d, u, hub || kind === 'blog' ? u.home : u.back[kind], hub ? 'index.html' : backHref, cta);")
print('ok')
