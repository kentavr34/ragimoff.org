# -*- coding: utf-8 -*-
"""09.12.2026 — обучение, план 2027 (слово Кенана 09.12.2026):
- Семейная терапия: новая программа модуля 2 «Övlad-valideyn münasibətləri» (24 темы по трём месяцам) — февраль–апрель 2027
  (основной); модуль 1 «Cütlük terapiyası» повторно — июль–сентябрь 2027; цена и условия те же, ведёт Самира; афиша модуля 2.
- Психодиагностика — январь–март 2027; КПТ — апрель–июнь 2027; Психоанализ — октябрь–декабрь 2027.
- Практикум: модули 2027 по порядку — психодиагностика, КПТ, семейная терапия (терапия пар), психоанализ.
Правит только свои блоки programs.js; исходник берёт из копии D:/Projects/_tmp/bak_family_modul2_1209/programs.js."""
import shutil, pathlib
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
F = ROOT / 'assets/js/programs.js'
BAK = pathlib.Path('D:/Projects/_tmp/bak_family_modul2_1209/programs.js')
if not BAK.exists():
    BAK.parent.mkdir(parents=True, exist_ok=True); shutil.copy2(F, BAK)
src = BAK.read_text(encoding='utf-8')

def js(s): return "'" + s.replace('\\', '\\\\').replace("'", "\\'") + "'"

KEYS = ['general', 'clinical', 'practicum', 'psychodiagnostics', 'cbt', 'psychoanalysis', 'family']
def block_span(key):
    i = src.index('\n    ' + key + ': {')
    nxt = [src.index('\n    ' + k + ': {') for k in KEYS if src.index('\n    ' + k + ': {') > i]
    return i, (min(nxt) if nxt else len(src))
def lang_span(b, e, l):
    i = src.index('\n      ' + l + ': {', b, e)
    nxt = [src.index('\n      ' + x + ': {', b, e) for x in ('ru', 'az', 'en') if src.find('\n      ' + x + ': {', b, e) > i]
    return i, (min(nxt) if nxt else e)
def edit(key, l, fn):
    global src
    b, e = block_span(key); i, j = lang_span(b, e, l)
    part = src[i:j]; new = fn(part)
    assert new != part, (key, l)
    src = src[:i] + new + src[j:]
def rep(old, new):
    def f(p):
        assert p.count(old) == 1, old
        return p.replace(old, new)
    return f

START = {'ru': "['Начало', 'Запись открыта']", 'az': "['Başlanğıc', 'Qeydiyyat açıqdır']", 'en': "['Start', 'Enrolment is open']"}
WORD = {'ru': 'Начало', 'az': 'Başlanğıc', 'en': 'Start'}
OPEN = {'ru': 'запись открыта', 'az': 'qeydiyyat açıqdır', 'en': 'enrolment is open'}
DATES = {
 'psychodiagnostics': {'ru': 'январь–март 2027', 'az': 'yanvar–mart 2027', 'en': 'January–March 2027'},
 'cbt':               {'ru': 'апрель–июнь 2027', 'az': 'aprel–iyun 2027', 'en': 'April–June 2027'},
 'psychoanalysis':    {'ru': 'октябрь–декабрь 2027', 'az': 'oktyabr–dekabr 2027', 'en': 'October–December 2027'},
 'practicum':         {'ru': 'январь 2027 (январь–декабрь)', 'az': 'yanvar 2027 (yanvar–dekabr)', 'en': 'January 2027 (January–December)'},
 'family': {'ru': 'модуль 2 «Отношения ребёнка и родителей» — февраль–апрель 2027; модуль 1 «Терапия пары» — июль–сентябрь 2027',
            'az': 'Modul 2 «Övlad-valideyn münasibətləri» — fevral–aprel 2027; Modul 1 «Cütlük terapiyası» — iyul–sentyabr 2027',
            'en': 'Module 2 “Child-Parent Relationships” — February–April 2027; Module 1 “Couple Therapy” — July–September 2027'},
}
for key, d in DATES.items():
    for l, v in d.items():
        v = v[0].upper() + v[1:]
        edit(key, l, rep(START[l], '[' + js(WORD[l]) + ', ' + js(v + '; ' + OPEN[l]) + ']'))

# Практикум: модули 2027 — первым пунктом программы
PRAC = {
 'ru': ('Модули 2027 года (по 3 месяца)', ['Психодиагностика — январь–март 2027', 'Когнитивно-поведенческая терапия — апрель–июнь 2027', 'Семейная терапия: терапия пары — июль–сентябрь 2027', 'Психоанализ — октябрь–декабрь 2027']),
 'az': ('2027-ci ilin modulları (hər biri 3 ay)', ['Psixodiaqnostika — yanvar–mart 2027', 'Koqnitiv-davranış terapiyası — aprel–iyun 2027', 'Ailə terapiyası: cütlük terapiyası — iyul–sentyabr 2027', 'Psixoanaliz — oktyabr–dekabr 2027']),
 'en': ('2027 modules (3 months each)', ['Psychodiagnostics — January–March 2027', 'Cognitive Behavioural Therapy — April–June 2027', 'Family therapy: couple therapy — July–September 2027', 'Psychoanalysis — October–December 2027']),
}
for l, (t, items) in PRAC.items():
    edit('practicum', l, rep('program: [\n', 'program: [\n          { t: ' + js(t) + ', items: [' + ', '.join(js(x) for x in items) + '] },\n'))

# Семейная терапия: модуль 2 (новая программа, первым — по дате), затем модуль 1 с датами
M2 = {
 'az': [
  ('Modul 2 — Övlad-valideyn münasibətləri · fevral–aprel 2027. Birinci ay: diaqnostika və inkişaf', [
   'Uşağın psixofizioloji inkişaf mərhələləri', 'İnkişaf mərhələlərində kritik məqamlar',
   'Ailə terapiyasında əlamətlərə görə diaqnostika', 'Ailə daxilində funksional pozuntular',
   'Ailə əhvalatlarının sistemli təhlil prosesi', 'Uşaqla ünsiyyət modelinin qurulması',
   'Gərgin münasibətlərdən çıxış yolları, valideynlərin tərbiyə metodlarının korreksiyası',
   'Problemli ailələrdə uşaqların davranış modelləri']),
  ('Modul 2. İkinci ay: nevrotizm, travma, şəxsiyyət identifikasiyası', [
   'Uşaqlarda nevrotik və davranış pozuntuları', 'Uşaqlarda qorxular və praktiki çıxış yolları',
   'Uşaqlarda aqressiv davranışlar — cəza modeli', 'Uşaq psixikasında travma və itki ilə işləmə metodları',
   'Boşanma və ayrılıq prosesində uşağın psixoloji dəstəyi', 'Natamam ailədə uşaqların psixikasının tənzimlənməsi',
   'Uşaqlarda cins kimliyinin formalaşması və valideynlərin rolu', 'Ailədə cinsi tərbiyə metodları']),
  ('Modul 2. Üçüncü ay: praktik metodlar', [
   'Oyun terapiyası — davranış modelinin korreksiyası', 'Tədris və təhsildən geridə qalma problemləri',
   'Məktəb-valideyn-terapevt üçbucağı: təhsil problemlərində sistemli yanaşma',
   'Qardaş-bacı münasibətləri: rəqabət, qısqanclıq və ailə iyerarxiyası',
   'Valideyn-uşaq sərhədləri: hipernəzarət, laqeydlik və sağlam balans',
   'Rəqəmsal mühitdə uşaq-valideyn münasibətləri: ekran asılılığı və sərhədlər',
   'Valideynlərin emosional tükənməsi və özünə qayğı: resurs modeli',
   'Xüsusi xəstəlik və ya davranış məhdudiyyəti olan insanlarla ailə münasibətlərinin idarə olunması']),
 ],
 'ru': [
  ('Модуль 2 — Отношения ребёнка и родителей · февраль–апрель 2027. Первый месяц: диагностика и развитие', [
   'Этапы психофизиологического развития ребёнка', 'Критические моменты этапов развития',
   'Диагностика по признакам в семейной терапии', 'Функциональные нарушения внутри семьи',
   'Системный разбор семейных историй', 'Построение модели общения с ребёнком',
   'Выходы из напряжённых отношений, коррекция родительских методов воспитания',
   'Модели поведения детей в проблемных семьях']),
  ('Модуль 2. Второй месяц: невротизм, травма, идентификация личности', [
   'Невротические и поведенческие нарушения у детей', 'Детские страхи и практические выходы',
   'Агрессивное поведение у детей — модель наказания', 'Методы работы с травмой и утратой в детской психике',
   'Психологическая поддержка ребёнка при разводе и расставании', 'Регуляция психики детей в неполной семье',
   'Формирование половой идентичности у детей и роль родителей', 'Методы полового воспитания в семье']),
  ('Модуль 2. Третий месяц: практические методы', [
   'Игровая терапия — коррекция модели поведения', 'Проблемы отставания в учёбе и обучении',
   'Треугольник «школа — родитель — терапевт»: системный подход к проблемам в учёбе',
   'Отношения братьев и сестёр: соперничество, ревность и семейная иерархия',
   'Границы родителя и ребёнка: гиперконтроль, безразличие и здоровый баланс',
   'Отношения детей и родителей в цифровой среде: экранная зависимость и границы',
   'Эмоциональное выгорание родителей и забота о себе: ресурсная модель',
   'Управление семейными отношениями с человеком с особым заболеванием или ограничением поведения']),
 ],
 'en': [
  ('Module 2 — Child-Parent Relationships · February–April 2027. Month one: assessment and development', [
   'Stages of a child’s psychophysiological development', 'Critical points in the stages of development',
   'Symptom-based assessment in family therapy', 'Functional disorders within the family',
   'Systemic analysis of family stories', 'Building a model of communication with the child',
   'Ways out of strained relationships, correcting parental methods of upbringing',
   'Children’s behaviour patterns in troubled families']),
  ('Module 2. Month two: neuroticism, trauma, identity', [
   'Neurotic and behavioural disorders in children', 'Children’s fears and practical ways out',
   'Aggressive behaviour in children — the punishment model', 'Methods of working with trauma and loss in a child’s psyche',
   'Psychological support for a child through divorce and separation', 'Regulating a child’s psyche in a single-parent family',
   'The formation of gender identity in children and the role of parents', 'Methods of sex education in the family']),
  ('Module 2. Month three: practical methods', [
   'Play therapy — correcting the behaviour model', 'Falling behind in learning and schooling',
   'The school–parent–therapist triangle: a systemic approach to learning problems',
   'Sibling relationships: rivalry, jealousy and the family hierarchy',
   'Parent-child boundaries: overcontrol, neglect and a healthy balance',
   'Child-parent relationships in the digital environment: screen dependence and boundaries',
   'Parental emotional burnout and self-care: the resource model',
   'Managing family relationships with a person who has a specific illness or behavioural limitation']),
 ],
}
M1 = {'ru': ("Модуль 1 — Терапия пары (отношения мужчины и женщины)", "Модуль 1 — Терапия пары (отношения мужчины и женщины) · июль–сентябрь 2027"),
      'az': ("Modul 1 — Cütlük terapiyası (kişi-qadın münasibətləri)", "Modul 1 — Cütlük terapiyası (kişi-qadın münasibətləri) · iyul–sentyabr 2027"),
      'en': ("Module 1 — Couple Therapy (man-woman relationships)", "Module 1 — Couple Therapy (man-woman relationships) · July–September 2027")}
POSTER = {'az': 'Modul 2 — afişa', 'ru': 'Модуль 2 — афиша', 'en': 'Module 2 — poster'}
for l, blocks in M2.items():
    def f(p, l=l, blocks=blocks):
        a = p.index('program: [\n') + len('program: [\n'); z = p.index('\n        ],', a)
        lines = p[a:z].split('\n')
        assert len(lines) == 2, lines
        m1 = lines[0].rstrip(',').replace(js(M1[l][0]), js(M1[l][1]))
        assert M1[l][1] in m1
        new = []
        for k, (t, items) in enumerate(blocks):
            extra = (", poster: 'assets/img/programs/family-modul2.jpg', posterCap: " + js(POSTER[l])) if k == 0 else ''
            new.append('          { t: ' + js(t) + ', items: [' + ', '.join(js(x) for x in items) + ']' + extra + ' }')
        new.append(m1)
        return p[:a] + ',\n'.join(new) + p[z:]
    edit('family', l, f)
    edit('family', l, rep({'ru': "; 16 занятий в модуле']", 'az': "; modulda 16 dərs']", 'en': "; 16 lessons per module']"}[l], "']"))
F.write_text(src, encoding='utf-8')

im = Image.open('C:/Users/KENAN/.claude/uploads/8d7c4f06-cd5d-4f0e-8506-0e1dbbb58ba4/ffbff26f-image.jpg').convert('RGB')
im.save(ROOT / 'assets/img/programs/family-modul2.jpg', quality=86, optimize=True, progressive=True)
print('ok')
