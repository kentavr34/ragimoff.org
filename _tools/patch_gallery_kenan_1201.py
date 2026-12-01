# -*- coding: utf-8 -*-
"""01.12.2026: галерея дипломов Кенана — порядок по слову Кенана (дипломы → вкладыши/удостоверения → сертификаты),
подписи сверены по самим изображениям (имена файлов исторически не совпадают с содержимым!).
Добавлен пропущенный сертификат «Врач-психиатр 2003» (файл ptsd-apa-2000.jpg)."""
import json, shutil, datetime

K = "/images/specialists/kenan/diplomas/"
# файл → (ru, az, en); содержимое проверено глазами 01.12.2026
ORDER = [
    ("ipas-ambassador-2022.jpg", "Диплом АГМУ 2000", "ADTU diplomu 2000", "ASMU Diploma 2000"),
    ("gtc-cert-team-2007.jpg", "Интернатура 2001 — врач-психиатр", "İnternatura 2001 — həkim-psixiatr", "Internship 2001 — psychiatrist"),
    ("nlp-diploma-1999.jpg", "Ординатура, Институт Бехтерева 2003", "Ordinatura, Bexterev İnstitutu 2003", "Residency, Bekhterev Institute 2003"),
    ("ptsd-apa-2000.jpg", "Сертификат «Врач-психиатр» 2003", "«Həkim-psixiatr» sertifikatı 2003", "Psychiatrist certificate 2003"),
    ("sert-psychotherapy-2003.jpg", "Сертификат «Врач-психотерапевт» 2003", "«Həkim-psixoterapevt» sertifikatı 2003", "Psychotherapist certificate 2003"),
    ("adtu-diplom-2000.jpg", "Амбассадор IPAS 2022", "IPAS Ambasadoru 2022", "IPAS Ambassador 2022"),
    ("internatura-2001.jpg", "Психология травмы и ПТСР, APA 2000", "Travma psixologiyası və PTSD, APA 2000", "Trauma Psychology and PTSD, APA 2000"),
    ("bekhterev-udost-2.jpg", "Диплом НЛП 1999", "NLP diplomu 1999", "NLP Diploma 1999"),
    ("sert-a2139286.jpg", "GTC: Эффективная коммуникация 2007", "GTC: Effektiv ünsiyyət 2007", "GTC: Effective Communication 2007"),
    ("sert-a2139298.jpg", "GTC: Стратегическое планирование 2008", "GTC: Strateji planlama 2008", "GTC: Strategic Planning 2008"),
]
LI = {"ru": 1, "az": 2, "en": 3}
stamp = datetime.date.today().strftime("%Y%m%d")
for lang, i in LI.items():
    fn = "data/spec/kenan.%s.json" % lang
    shutil.copy(fn, fn + ".bak_gallery_" + stamp)
    d = json.load(open(fn, encoding="utf-8"))
    g = [b for b in d["blocks"] if b.get("type") == "gallery"][0]
    g["items"] = [{"src": K + row[0], "cap": row[i]} for row in ORDER]
    d["edited"] = "01.12.2026: галерея дипломов — порядок и подписи сверены по документам"
    json.dump(d, open(fn, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(lang, len(g["items"]))
