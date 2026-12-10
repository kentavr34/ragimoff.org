"""Отчёт критика визуала, круг 2 (10.12.2026, «Да, доделай»): плашка приложения внизу, своё поле файла на языке страницы,
фильтры блога и «Другие программы» без вылета за край, картинка консультации на телефоне. Повторный запуск безопасен."""
import re, sys
ROOT = 'D:/Projects/Ragimoff/site/'


def sub(path, old, new, cnt=1):
    p = ROOT + path
    s = open(p, encoding='utf-8').read()
    if new in s:
        print('уже', path); return
    if s.count(old) != cnt:
        sys.exit('не найдено (%d) в %s: %s' % (s.count(old), path, old[:80]))
    open(p, 'w', encoding='utf-8', newline='').write(s.replace(old, new))
    print('правка', path)


# 1. Поле файла: своя кнопка с подписью на языке страницы, имя выбранного файла рядом
sub('assets/js/reg.js',
    "function files() { const r = T.reg; return `<div class=\"reg__files\"><label class=\"fld fld--file\"><span>${esc(r.f.id)}</span><input class=\"inp\" name=\"idcard\" type=\"file\" accept=\"image/*,.pdf\"></label><label class=\"fld fld--file\"><span>${esc(r.f.dip)}</span><input class=\"inp\" name=\"diploma\" type=\"file\" accept=\"image/*,.pdf\"></label></div>`; }",
    "const FPICK = { az: ['Fayl seçin', 'Fayl seçilməyib'], ru: ['Выбрать файл', 'Файл не выбран'], en: ['Choose file', 'No file chosen'] };   /* своя кнопка: подпись браузера была на его языке (критик 10.12.2026) */\n"
    "function fileFld(lab, name) { const P = FPICK[lang] || FPICK.az; return `<label class=\"fld fld--file\"><span>${esc(lab)}</span><span class=\"fpk\"><input class=\"inp fpk__in\" name=\"${name}\" type=\"file\" accept=\"image/*,.pdf\"><b class=\"fpk__b\">${esc(P[0])}</b><i class=\"fpk__n\">${esc(P[1])}</i></span></label>`; }\n"
    "function files() { const r = T.reg; return `<div class=\"reg__files\">${fileFld(r.f.id, 'idcard')}${fileFld(r.f.dip, 'diploma')}</div>`; }")

# имя файла после выбора
sub('assets/js/reg.js',
    "export function regRender(t, l) {",
    "document.addEventListener('change', e => { const i = e.target; if (!i.classList || !i.classList.contains('fpk__in')) return; const n = i.closest('.fpk').querySelector('.fpk__n'); n.textContent = i.files[0] ? i.files[0].name : (FPICK[lang] || FPICK.az)[1]; i.classList.remove('is-bad'); });\n"
    "export function regRender(t, l) {")

CSS = r"""
/* ===== Отчёт критика, круг 2 (10.12.2026) ===== */
/* плашка приложения — внизу экрана, не закрывает заголовки */
.app-bar { top: auto; bottom: calc(.75rem + env(safe-area-inset-bottom, 0px)); transform: translate(-50%, 140%); }
.app-bar.is-in { transform: translate(-50%, 0); }
/* своё поле выбора файла */
.fpk { position: relative; display: flex; align-items: center; gap: var(--p12); min-height: var(--tap); padding: var(--p6); border: 1px dashed color-mix(in srgb, var(--gold) 45%, transparent); border-radius: var(--rad, 12px); cursor: pointer; }
.fpk__in { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; }
.fpk__b { flex: 0 0 auto; display: inline-flex; align-items: center; min-height: var(--btn-h-sm); padding: 0 var(--p14); border-radius: 99px; background: color-mix(in srgb, var(--gold) 16%, transparent); color: var(--milk); font: 500 15px/1.2 var(--f-sub); }
.fpk__n { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font: 400 15px/1.3 var(--f-read); font-style: normal; color: var(--smoke); }
.fpk:hover .fpk__b, .fpk:focus-within .fpk__b { background: var(--gold); color: var(--on-gold); }
.fpk:focus-within { outline: 2px solid var(--gold); outline-offset: 2px; }
.fpk:has(.is-bad) { border-color: var(--red, #e06060); border-style: solid; }
/* «Другие программы» — ровная сетка вместо переносящихся ссылок */
.pp__other { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--p8) var(--r1); align-items: end; }
.pp__other span { grid-column: 1 / -1; }
.pp__other a { justify-self: start; }
@media (max-width: 900px) { .pp__other { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 560px) { .pp__other { grid-template-columns: 1fr; } }
/* фильтры блога на телефоне — переносом, без ухода за край */
@media (max-width: 760px) { .pg__cats { flex-wrap: wrap; overflow: visible; margin: 0; padding: 0; } .pg__cats .chip { flex: 0 1 auto; } }
"""
p = ROOT + 'assets/css/site.css'
s = open(p, encoding='utf-8').read()
if 'Отчёт критика, круг 2' not in s:
    open(p, 'w', encoding='utf-8', newline='').write(s.rstrip('\n') + '\n' + CSS)
    print('правка site.css')
else:
    print('уже site.css')
