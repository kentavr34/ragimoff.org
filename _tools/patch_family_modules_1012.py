"""Семейная терапия: оба модуля на странице и в записи, фон — фото без текста (слово Кенана 10.12.2026:
«удалил 1 модуль и оставил только 2 — надо чтобы были обе программы на этой странице и в процессе регистрации,
а фоновый рисунок тот что без текста надо было использовать»).
Правит только блок family в assets/js/programs.js. Копия до правки — D:/Projects/_tmp/bak_family_1012/programs.js."""
import pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
F = ROOT / 'assets/js/programs.js'
s = F.read_text(encoding='utf-8')

# 1) заголовки пунктов программы → пункт с номером модуля (m), без афиши с текстом
REP = [
    # RU
    ("{ t: 'Модуль 2 — Отношения ребёнка и родителей · февраль–апрель 2027. Первый месяц: диагностика и развитие',", "{ m: 2, t: 'Первый месяц: диагностика и развитие',"),
    ("{ t: 'Модуль 2. Второй месяц: невротизм, травма, идентификация личности',", "{ m: 2, t: 'Второй месяц: невротизм, травма, идентификация личности',"),
    ("{ t: 'Модуль 2. Третий месяц: практические методы',", "{ m: 2, t: 'Третий месяц: практические методы',"),
    ("{ t: 'Модуль 1 — Терапия пары (отношения мужчины и женщины) · июль–сентябрь 2027',", "{ m: 1, t: 'Темы модуля (16 занятий-тем)',"),
    (", poster: 'assets/img/programs/family-modul2.jpg', posterCap: 'Модуль 2 — афиша' }", " }"),
    # AZ
    ("{ t: 'Modul 2 — Övlad-valideyn münasibətləri · fevral–aprel 2027. Birinci ay: diaqnostika və inkişaf',", "{ m: 2, t: 'Birinci ay: diaqnostika və inkişaf',"),
    ("{ t: 'Modul 2. İkinci ay: nevrotizm, travma, şəxsiyyət identifikasiyası',", "{ m: 2, t: 'İkinci ay: nevrotizm, travma, şəxsiyyət identifikasiyası',"),
    ("{ t: 'Modul 2. Üçüncü ay: praktik metodlar',", "{ m: 2, t: 'Üçüncü ay: praktik metodlar',"),
    ("{ t: 'Modul 1 — Cütlük terapiyası (kişi-qadın münasibətləri) · iyul–sentyabr 2027',", "{ m: 1, t: 'Modulun mövzuları (16 mövzu)',"),
    (", poster: 'assets/img/programs/family-modul2.jpg', posterCap: 'Modul 2 — afişa' }", " }"),
    # EN
    ("{ t: 'Module 2 — Child-Parent Relationships · February–April 2027. Month one: assessment and development',", "{ m: 2, t: 'Month one: assessment and development',"),
    ("{ t: 'Module 2. Month two: neuroticism, trauma, identity',", "{ m: 2, t: 'Month two: neuroticism, trauma, identity',"),
    ("{ t: 'Module 2. Month three: practical methods',", "{ m: 2, t: 'Month three: practical methods',"),
    ("{ t: 'Module 1 — Couple Therapy (man-woman relationships) · July–September 2027',", "{ m: 1, t: 'Module topics (16 topics)',"),
    (", poster: 'assets/img/programs/family-modul2.jpg', posterCap: 'Module 2 — poster' }", " }"),
]
for a, b in REP:
    n = s.count(a)
    assert n == 1, (n, a[:60])
    s = s.replace(a, b)

# 2) сведения о модулях (карточки на странице и выбор в форме записи); порядок — по дате начала
MODS = {
    'ru': "modules: [{ n: 2, k: 'Модуль 2', t: 'Отношения ребёнка и родителей', when: 'февраль–апрель 2027', d: 'Основной модуль 2027 года, новая программа: 24 темы за три месяца — развитие ребёнка, страхи и травма, границы, школа, цифровая среда.' }, { n: 1, k: 'Модуль 1', t: 'Терапия пары', when: 'июль–сентябрь 2027', d: 'Отношения мужчины и женщины: диагностика пары, конфликт, роли и границы, кризисы — измена, насилие, порог развода, зависимость.' }],\n        modMeta: '3 месяца обучения + 6 месяцев супервизии · 48 часов · отдельный сертификат IPAS',\n",
    'az': "modules: [{ n: 2, k: 'Modul 2', t: 'Övlad-valideyn münasibətləri', when: 'fevral–aprel 2027', d: '2027-ci ilin əsas modulu, yeni proqram: üç ayda 24 mövzu — uşağın inkişafı, qorxular və travma, sərhədlər, məktəb, rəqəmsal mühit.' }, { n: 1, k: 'Modul 1', t: 'Cütlük terapiyası', when: 'iyul–sentyabr 2027', d: 'Kişi-qadın münasibətləri: cütlüyün diaqnostikası, münaqişə, rollar və sərhədlər, böhranlar — xəyanət, təcavüz, boşanma ərəfəsi, asılılıq.' }],\n        modMeta: '3 ay təlim + 6 ay superviziya · 48 saat · ayrıca IPAS sertifikatı',\n",
    'en': "modules: [{ n: 2, k: 'Module 2', t: 'Child-Parent Relationships', when: 'February–April 2027', d: 'The main module of 2027, a new programme: 24 topics over three months — child development, fears and trauma, boundaries, school, the digital environment.' }, { n: 1, k: 'Module 1', t: 'Couple Therapy', when: 'July–September 2027', d: 'Relationships between a man and a woman: assessing the couple, conflict, roles and boundaries, crises — infidelity, abuse, the verge of divorce, addiction.' }],\n        modMeta: '3 months of training + 6 months of supervision · 48 hours · a separate IPAS certificate',\n",
}
fam = s.index('/* ===================================================== 7. СЕМЕЙНАЯ ТЕРАПИЯ */')
head, tail = s[:fam], s[fam:]
assert '        modules: [' not in tail
tail = tail.replace("      sample: 'cert-family',\n", "      sample: 'cert-family',\n      bg: 'assets/img/programs/family-bg.jpg',   /* фон шапки — семейное фото без текста (10.12.2026) */\n", 1)
for l in ('ru', 'az', 'en'):
    i = tail.index(f'      {l}: {{\n')
    j = tail.index('        program: [', i)
    tail = tail[:j] + '        ' + MODS[l] + tail[j:]
s = head + tail
F.write_text(s, encoding='utf-8')
print('ok')
