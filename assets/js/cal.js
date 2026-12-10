/* Страница «Обучение» (education.html; до 10.12.2026 — на главной): расписание 2027 года — какие месяцы идёт каждая программа, начало, конец, документ
   (слово Кенана 09.12.2026). Порядок ссылок — как PROGRAMS.order: general, clinical, practicum, psychodiagnostics, cbt, psychoanalysis, family. */
const ROWS = [   /* [ключ ссылки, первый месяц, последний месяц, вид: long — ДПО и практикум, short — отдельный сертификат] */
  ['general', 1, 12, 'long'], ['clinical', 1, 12, 'long'], ['practicum', 1, 12, 'long'],
  ['psychodiagnostics', 1, 3, 'short'], ['family2', 2, 4, 'short'], ['cbt', 4, 6, 'short'], ['family1', 7, 9, 'short'], ['psychoanalysis', 10, 12, 'short'],
];
const IDX = { general: 0, clinical: 1, practicum: 2, psychodiagnostics: 3, cbt: 4, psychoanalysis: 5, family1: 6, family2: 6 };
const TX = {
  az: {
    h: '2027-ci ilin təqvimi', sub: 'Hansı ayda hansı təlim keçirilir: başlanğıc, son və alınan sənəd.',
    head: ['Proqram', 'Başlanğıc', 'Son', 'Sənəd'], long: 'Əlavə təhsil (DPO) və praktikum — 1\u00A0il', short: 'Qısamüddətli təlimlər — 3 ay, hər biri ayrıca',
    m: ['Yan', 'Fev', 'Mar', 'Apr', 'May', 'İyn', 'İyl', 'Avq', 'Sen', 'Okt', 'Noy', 'Dek'],
    mf: ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avqust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr'],
    t: { general: 'Ümumi psixologiya (DPO)', clinical: 'Klinik psixologiya (DPO)', practicum: 'Psixoterapiya praktikumu', psychodiagnostics: 'Psixodiaqnostika', family2: 'Ailə terapiyası · Modul 2: övlad-valideyn münasibətləri', cbt: 'Koqnitiv-davranış terapiyası', family1: 'Ailə terapiyası · Modul 1: cütlük terapiyası', psychoanalysis: 'Psixoanaliz' },
    d: { general: 'Əlavə təhsil diplomu', clinical: 'Əlavə təhsil diplomu + IPAS sertifikatı', practicum: 'IPAS/BPA sertifikatı', short: 'Ayrıca sertifikat' },
    note: 'Hər qısamüddətli təlimdən sonra 6 ay qrupda superviziya; hər təlim üçün ayrıca sertifikat verilir. Praktikum 2027-ci ildə bu dörd modulla keçir: psixodiaqnostika, KDT, ailə (cütlük) terapiyası, psixoanaliz.'
  },
  ru: {
    h: 'Расписание на 2027 год', sub: 'В какие месяцы идёт каждое обучение: начало, конец и документ.',
    head: ['Программа', 'Начало', 'Конец', 'Документ'], long: 'ДПО и практикум — 1\u00A0год', short: 'Краткосрочные тренинги — по 3 месяца, каждый отдельно',
    m: ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'],
    mf: ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'],
    t: { general: 'Общая психология (ДПО)', clinical: 'Клиническая психология (ДПО)', practicum: 'Практикум по психотерапии', psychodiagnostics: 'Психодиагностика', family2: 'Семейная терапия · модуль 2: отношения ребёнка и родителей', cbt: 'Когнитивно-поведенческая терапия', family1: 'Семейная терапия · модуль 1: терапия пары', psychoanalysis: 'Психоанализ' },
    d: { general: 'Диплом ДПО', clinical: 'Диплом ДПО + сертификат IPAS', practicum: 'Сертификат IPAS/BPA', short: 'Отдельный сертификат' },
    note: 'После каждого краткосрочного тренинга — 6 месяцев групповой супервизии; на каждый тренинг выдаётся отдельный сертификат. Практикум 2027 года идёт этими четырьмя модулями: психодиагностика, КПТ, семейная терапия (терапия пары), психоанализ.'
  },
  en: {
    h: '2027 schedule', sub: 'Which months each programme runs: start, end and the document you receive.',
    head: ['Programme', 'Start', 'End', 'Document'], long: 'CPD and practicum — 1\u00A0year', short: 'Short trainings — 3 months each, taken separately',
    m: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    mf: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    t: { general: 'General Psychology (CPD)', clinical: 'Clinical Psychology (CPD)', practicum: 'Psychotherapy Practicum', psychodiagnostics: 'Psychodiagnostics', family2: 'Family therapy · Module 2: child-parent relationships', cbt: 'Cognitive Behavioural Therapy', family1: 'Family therapy · Module 1: couple therapy', psychoanalysis: 'Psychoanalysis' },
    d: { general: 'CPD diploma', clinical: 'CPD diploma + IPAS certificate', practicum: 'IPAS/BPA certificate', short: 'Separate certificate' },
    note: 'Each short training is followed by 6 months of group supervision; every training comes with its own certificate. In 2027 the practicum runs as these four modules: psychodiagnostics, CBT, family (couple) therapy, psychoanalysis.'
  },
};
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* страница «Обучение» (education.html, слово Кенана 10.12.2026): подписи страницы и ссылка на неё с главной */
export const EDU = {
  az: { kind: 'Psixologiya Məktəbi', h: 'Təhsil', lead: 'Psixoloqlar üçün yeddi proqram: bir illik əlavə təhsil (DPO) və praktikum, həmçinin üç aylıq qısamüddətli təlimlər — hər biri ayrıca sertifikatla. 2027-ci ilin təqvimi və bütün proqramlar bir səhifədə.',
        go: 'Bütün proqramlar', progH: 'Bütün proqramlar', progS: 'Proqramı seçin: müddət, başlanğıc, sənəd və qiymət. Ətraflı — proqramın səhifəsində.', more: 'Ətraflı', back: 'Ana səhifə', toPage: '2027-ci ilin təqvimi və bütün proqramlar', title: 'Təhsil — 2027-ci ilin təqvimi və proqramlar' },
  ru: { kind: 'Школа психологии', h: 'Обучение', lead: 'Семь программ для психологов: годичные ДПО и практикум, а также трёхмесячные тренинги — каждый с отдельным сертификатом. Расписание на 2027 год и все программы — на одной странице.',
        go: 'Все программы', progH: 'Все программы', progS: 'Выберите программу: длительность, начало, документ и стоимость. Подробно — на странице программы.', more: 'Подробнее', back: 'Главная', toPage: 'Расписание 2027 года и все программы', title: 'Обучение — расписание на 2027 год и программы' },
  en: { kind: 'School of Psychology', h: 'Education', lead: 'Seven programmes for psychologists: one-year CPD and practicum, plus three-month trainings, each with its own certificate. The 2027 schedule and every programme on one page.',
        go: 'All programmes', progH: 'All programmes', progS: 'Choose a programme: duration, start, document and price. Full details are on each programme’s page.', more: 'Learn more', back: 'Home', toPage: '2027 schedule and all programmes', title: 'Education — 2027 schedule and programmes' },
};
export const calGroups = lang => { const x = TX[lang] || TX.az; return { long: x.long, short: x.short }; };

export function renderCal(el, lang, progLinks, tag = 'h3') {
  if (!el) return;
  const x = TX[lang] || TX.az;
  const row = r => {
    const [k, a, b, kind] = r, href = progLinks[IDX[k]] || '#';
    const cells = x.m.map((_, i) => `<i class="${i + 1 >= a && i + 1 <= b ? 'on' : ''}${i + 1 === a ? ' a' : ''}${i + 1 === b ? ' b' : ''}"></i>`).join('');
    return `<tr><th scope="row"><a href="${esc(href)}">${esc(x.t[k])}</a></th><td class="cal__bar" aria-hidden="true"><span class="cal__g">${cells}</span></td><td data-l="${esc(x.head[1])}">${esc(x.mf[a - 1])} 2027</td><td data-l="${esc(x.head[2])}">${esc(x.mf[b - 1])} 2027</td><td data-l="${esc(x.head[3])}">${esc(kind === 'long' ? x.d[k] : x.d.short)}</td></tr>`;
  };
  const grp = (kind, cap) => `<tbody><tr class="cal__grp"><td colspan="5">${esc(cap)}</td></tr>${ROWS.filter(r => r[3] === kind).map(row).join('')}</tbody>`;
  el.innerHTML = `<${tag} class="cal__h">${esc(x.h)}</${tag}><p class="cal__s">${esc(x.sub)}</p>
  <div class="cal__w"><table class="cal__t"><thead><tr><th scope="col">${esc(x.head[0])}</th><th scope="col" class="cal__bar"><span class="cal__g cal__g--m">${x.m.map(m => `<b>${esc(m)}</b>`).join('')}</span></th><th scope="col">${esc(x.head[1])}</th><th scope="col">${esc(x.head[2])}</th><th scope="col">${esc(x.head[3])}</th></tr></thead>
  ${grp('long', x.long)}${grp('short', x.short)}</table></div><p class="cal__n">${esc(x.note)}</p>`;
}
