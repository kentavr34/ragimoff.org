/* Единая форма записи: сначала «на что», дальше поля меняются. Всё, что можно, выбирается нажатием и уже выбрано по умолчанию.
   Отправка: заявка на api.ragimoff.org/api/training-reg, затем оплата ePoint на ту сумму и тем способом, что выбраны в форме.
   Слово Кенана 10.12.2026: опция, которая сформирована на форме, она же и уходит на оплату; цифры сайта и ePoint совпадают;
   два модуля семейной терапии — отдельные программы; корпоративный тренинг — у каждой программы свои часы (минимум 6), цена видна. */
import { phoneFull, PHONE_HINT } from './phone.js?v=12251557';
const API = 'https://api.ragimoff.org';
const WA = 'https://wa.me/994702200376';
const RATE = { one: { online: 100, offline: 150 }, both: { online: 150, offline: 200 } };          /* AZN за час, слово владельца 08.11 */
const PKG = { online: 400, offline: 600 };                                                            /* пакет на месяц: 4 сессии + WhatsApp, один специалист */
const ENU = 3, ENU_P = { first: 50, course: 500 };                                                    /* ночной энурез (тема № 4): слово владельца 11.11 */
const EP_MAX = 2000;                                                                                  /* предел одной операции ePoint (проверено 10.12.2026 и для рассрочки) */
/* коды сервера оплаты; семейная терапия (6) — два модуля отдельными кодами */
const PROG = ['Общая психология', 'Клиническая психология', 'Практикум по психотерапии', 'short-psixodiaqnostika', 'short-kdt', 'short-psixoanaliz', 'short-aile'];
const FAM_I = 6, FAM_CODE = { 1: 'short-aile-m1', 2: 'short-aile-m2' };
/* [цена при оплате сразу, цена в рассрочку], AZN — как на сервере оплаты */
const PRICE_P = [[3800, 4200], [6000, 6600], [3000, 3600], [800, 900], [800, 900], [800, 900], [800, 900]], LONG_M = 24;
const CORP_RATE = { online: 100, offline: 150 }, CORP_MIN = 6, CORP_H = [6, 12, 18, 24, 30];       /* корпоративный тренинг: за час, не за человека */
/* СВОЯ РАССРОЧКА (слово Кенана 23–24.12.2026): клиент сам выбирает срок, первый взнос платит сразу через ePoint любой картой, дальше раз в месяц
   по личной ссылке; напоминает сервер (/opt/ragimoff-api, taksit_core.py). Цена: предоплата +10 % за каждый год срока, вверх до сотни.
   Решает сервер (/api/taksit/options): закрыта или программы в ответе нет — остаётся прежняя рассрочка банка. «Практикум» — цены Кенана 24.12.2026: 3300 / 3600 / 3800 / 3900. */
const TK_BASE = { 0: 3800, 1: 6000 }, TK_TERMS = [6, 12, 18, 24], TK_SHORT = { months: 3, total: 900, first: 300, monthly: 300 }, TK_PRAK = [[6, 3300], [12, 3600], [18, 3800], [24, 3900]].map(([m, t]) => { const x = Math.floor(t / m); return { months: m, total: t, first: x + t - x * m, monthly: x }; });
const tkOpt = (b, m) => { const t = Math.ceil(b * (120 + m) / 12000) * 100, x = Math.floor(t / m); return { months: m, total: t, first: x + t - x * m, monthly: x }; };
const tkSrv = {};                                                                                     /* ответ сервера по коду программы: список сроков или null */
const L3 = {
  ru: { payL: 'Способ оплаты', now: 'Сразу', inst: 'В рассрочку через банк', nowSub: 'оплата сразу, скидка {d} AZN', instLong: 'в рассрочку до {m} месяцев — от {x} AZN в месяц', instShort: 'в рассрочку через банк — например, {x} AZN × 3 месяца',
    note: 'После регистрации откроется страница оплаты ePoint на выбранную сумму. При рассрочке срок (до 24 месяцев) выбираете на странице банка, его одобряет банк.',
    parts: 'Банк проводит не больше 2 000 AZN за одну операцию, поэтому оплата пройдёт {n} платежами: {l} AZN. После каждого платежа страница сама откроет следующий.', partsInst: ' Каждый платёж оформляется в рассрочку отдельно.',
    pk: { l: 'Что оплачиваете', o: [[0, 'Одна встреча, 1 час'], [1, 'Пакет на месяц: 4 сессии + поддержка в WhatsApp']] }, pkSub: '4 сессии + поддержка в WhatsApp (до 100 минут)',
    mods: ['Семейная терапия · Модуль 1 · Терапия пары', 'Семейная терапия · Модуль 2 · Ребёнок и родители'],
    b: { rowL: 'Тренинг {n}', prog: 'Программа', hours: 'Часов', own: 'своё', add: '+ Добавить ещё тренинг', del: 'Убрать', rate: '{r} AZN за час (за час, а не за человека), минимум {m} часов', otherF: 'Ваша тема', sum: 'Ориентировочная стоимость', hint: 'Одна программа — одна строка: для каждой своё число часов.' },
    tk: { inst: 'В рассрочку', from: 'от {x} AZN в месяц', fix: '{x} AZN × {m} мес.', term: 'Срок', opt: '{m} мес. — {t} AZN', same: 'Платежей: {m}, по {x} AZN. Первый — сегодня.', diff: 'Первый платёж сегодня — {f} AZN, затем {n} по {x} AZN.',
      now: 'После регистрации откроется страница оплаты ePoint на выбранную сумму.', note: 'Одобрение банка не нужно, подойдёт любая карта. После регистрации откроется страница ePoint для первого платежа, дальше платите раз в месяц по личной ссылке. За 2 дня до даты напомним.',
      ok: 'Согласен получать напоминания о датах оплаты в WhatsApp и Telegram.', need: 'Чтобы оформить рассрочку, отметьте согласие на напоминания.' } },
  az: { payL: 'Ödəniş üsulu', now: 'Birdəfəlik', inst: 'Bank vasitəsilə hissə-hissə', nowSub: 'birdəfəlik ödəniş, endirim {d} AZN', instLong: '{m} ayadək hissə-hissə — ayda {x} AZN-dən', instShort: 'bank vasitəsilə hissə-hissə — məsələn, {x} AZN × 3 ay',
    note: 'Qeydiyyatdan sonra seçdiyiniz məbləğ üçün ePoint ödəniş səhifəsi açılacaq. Hissə-hissə ödənişdə müddəti (24 aya qədər) bank səhifəsində seçirsiniz, onu bank təsdiqləyir.',
    parts: 'Bank bir əməliyyatda 2 000 AZN-dən çox keçirmir, ona görə ödəniş {n} hissədə olacaq: {l} AZN. Hər ödənişdən sonra səhifə növbətisini özü açacaq.', partsInst: ' Hər ödəniş ayrıca hissə-hissə rəsmiləşdirilir.',
    pk: { l: 'Nəyi ödəyirsiniz', o: [[0, 'Bir görüş, 1 saat'], [1, 'Aylıq paket: 4 seans + WhatsApp dəstəyi']] }, pkSub: '4 seans + WhatsApp dəstəyi (100 dəqiqəyədək)',
    mods: ['Ailə terapiyası · Modul 1 · Cütlük terapiyası', 'Ailə terapiyası · Modul 2 · Övlad-valideyn münasibətləri'],
    b: { rowL: 'Təlim {n}', prog: 'Proqram', hours: 'Saat', own: 'başqa', add: '+ Daha bir təlim əlavə edin', del: 'Silin', rate: 'saatı {r} AZN (iştirakçıya görə yox, saata görə), ən azı {m} saat', otherF: 'Sizin mövzu', sum: 'Təxmini qiymət', hint: 'Bir proqram — bir sətir: hər biri üçün öz saat sayı.' },
    tk: { inst: 'Hissə-hissə', from: 'ayda {x} AZN-dən', fix: '{x} AZN × {m} ay', term: 'Müddət', opt: '{m} ay — {t} AZN', same: 'Ödəniş sayı: {m}, hər biri {x} AZN. Birincisi — bu gün.', diff: 'İlk ödəniş bu gün — {f} AZN, sonra hər biri {x} AZN olmaqla {n} ödəniş.',
      now: 'Qeydiyyatdan sonra seçdiyiniz məbləğ üçün ePoint ödəniş səhifəsi açılacaq.', note: 'Bankın təsdiqi lazım deyil, istənilən kartla ödəmək olar. Qeydiyyatdan sonra ilk ödəniş üçün ePoint səhifəsi açılacaq, sonra ayda bir dəfə şəxsi keçidinizlə ödəyəcəksiniz. Ödəniş tarixindən 2 gün əvvəl xatırladacağıq.',
      ok: 'Ödəniş tarixləri barədə WhatsApp və Telegram vasitəsilə xatırlatma almağa razıyam.', need: 'Hissə-hissə ödəniş üçün xatırlatmalara razılığınızı qeyd edin.' } },
  en: { payL: 'Payment', now: 'At once', inst: 'In instalments via the bank', nowSub: 'paid at once, you save {d} AZN', instLong: 'in instalments for up to {m} months — from {x} AZN a month', instShort: 'in instalments via the bank — e.g. {x} AZN × 3 months',
    note: 'After you register, the ePoint payment page opens for the amount you chose. For instalments you choose the term (up to 24 months) on the bank page; the bank approves it.',
    parts: 'The bank processes no more than 2,000 AZN per operation, so the payment will go in {n} parts: {l} AZN. After each payment the page opens the next one by itself.', partsInst: ' Each part is set up as instalments separately.',
    pk: { l: 'What you pay for', o: [[0, 'One session, 1 hour'], [1, 'Monthly package: 4 sessions + WhatsApp support']] }, pkSub: '4 sessions + WhatsApp support (up to 100 minutes)',
    mods: ['Family therapy · Module 1 · Couple therapy', 'Family therapy · Module 2 · Child and parents'],
    b: { rowL: 'Training {n}', prog: 'Programme', hours: 'Hours', own: 'other', add: '+ Add another training', del: 'Remove', rate: '{r} AZN per hour (per hour, not per person), at least {m} hours', otherF: 'Your topic', sum: 'Estimated cost', hint: 'One programme per line, each with its own number of hours.' },
    tk: { inst: 'In instalments', from: 'from {x} AZN a month', fix: '{x} AZN × {m} months', term: 'Term', opt: '{m} months — {t} AZN', same: '{m} payments of {x} AZN. The first one is today.', diff: 'The first payment today is {f} AZN, then {n} payments of {x} AZN.',
      now: 'After you register, the ePoint payment page opens for the amount you chose.', note: 'No bank approval is needed and any card will do. After you register, the ePoint page opens for the first payment; after that you pay once a month using your personal link. We will remind you 2 days before each date.',
      ok: 'I agree to receive payment date reminders in WhatsApp and Telegram.', need: 'To pay in instalments, please tick your consent to reminders.' } },
};
/* ДОГОВОР И ПЕРЕВОД НА КАРТУ ИЛИ СЧЁТ — у всех клиентов на всех языках (слово Кенана 26.12.2026, вечер). Две галочки, договор в PDF с данными клиента,
   выбор «ePoint» или перевод. Всё решает сервер (/api/sened/options, sened_routes.py): режим не live или нет ответа — форма прежняя. */
/* ПОЛЯ ЗАЯВКИ (слово Кенана 26.12.2026): ДПО (общая и клиническая) — диплом о высшем образовании и удостоверение обязательны; практикум, курсы и
   индивидуальные занятия — только удостоверение; консультация — только имя, фамилия, телефон. E-mail можно не писать. */
const FT = {
  ru: { email: 'E-mail (необязательно)', dip: 'Диплом о высшем образовании — фото или скан', asId: 'Имя и фамилию пишите как в удостоверении личности.', bad: 'Напишите настоящие имя и фамилию.', badMail: 'Проверьте адрес e-mail или оставьте поле пустым.', files: 'Приложите отмеченные документы.' },
  az: { email: 'E-poçt (istəyə görə)', dip: 'Ali təhsil haqqında diplom — foto və ya skan', asId: 'Ad və soyadı şəxsiyyət vəsiqəsindəki kimi yazın.', bad: 'Əsl adınızı və soyadınızı yazın.', badMail: 'E-poçt ünvanını yoxlayın və ya xananı boş saxlayın.', files: 'İşarələnmiş sənədləri əlavə edin.' },
  en: { email: 'E-mail (optional)', dip: 'Higher-education diploma — photo or scan', asId: 'Write your first and last name as in your identity document.', bad: 'Please write your real first and last name.', badMail: 'Check the e-mail address or leave the field empty.', files: 'Please attach the marked documents.' },
};
const ft = () => FT[lang] || FT.az;
const needId = () => st.kind === 'edu' || st.kind === 'ind', needDip = () => st.kind === 'edu' && st.prog < 2;
/* имя — буквы любого языка, без цифр; явная брань не проходит (сверяем слово целиком, чтобы не задеть настоящие имена) */
const RUDE = /^(бля|блять|блядь|сука|суки|хуй|хуи|хуйня|пизда|пиздец|ебать|ебал|ебан|мудак|гандон|пидор|пидорас|шлюха|sik|sikim|sikdir|sikdirin|siktir|peysər|qəhbə|qehbe|gijdillaq|gicdillaq|dalbayob|fuck|fucker|fuckyou|shit|bitch|asshole|cunt|dick|blya|blyat|suka|pidor|pidaras|xuy|huy|pizdec)$/i;
const nameOk = v => { const t = String(v || '').trim(); return /^\p{L}[\p{L}\p{M}'’. -]*$/u.test(t) && (t.match(/\p{L}/gu) || []).length > 1 && !/^(\p{L})\1+$/iu.test(t) && !t.split(/[ .'’-]+/).some(w => RUDE.test(w)); };
const mailOk = v => { const t = String(v || '').trim(); return !t || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(t); };
const docs = {};                                                                                      /* выбранные файлы: раньше терялись при любом нажатии в форме */
const SNT = {
  az: { d: 'Fərdi məlumatlarımın işlənməsinə razıyam.', dl: 'Razılığın mətni', c: 'Müqavilənin şərtlərini oxudum və qəbul edirəm.', cl: 'Müqaviləni aç (PDF)', need: 'Davam etmək üçün hər iki razılığı qeyd edin.', wait: 'Yuxarıdakı xanaları doldurun: müqavilə sizin adınıza hazırlanacaq.', back: 'Ödəniş səhifənizə qayıt',
    fill: 'Müqavilə sizin adınıza hazırlanır: əvvəlcə adınızı, soyadınızı və telefonunuzu yazın.', ml: 'Necə ödəyirsiniz', o: [['epoint', 'Kartla saytda (ePoint)'], ['card', 'Karta və ya hesaba köçürmə']],
    note: 'Qeydiyyatdan sonra “RAGİMOFF” MMC-nin köçürmə rekvizitləri olan səhifə açılacaq. Köçürmə edin və çeki göndərin.',
    noteI: 'Qeydiyyatdan sonra birinci ödəniş üçün “RAGİMOFF” MMC-nin köçürmə rekvizitləri olan səhifə açılacaq. Köçürmə edin və çeki göndərin. Sonra ayda bir dəfə şəxsi keçidinizlə ödəyəcəksiniz.' },
  ru: { d: 'Согласен(на) на обработку моих персональных данных.', dl: 'Текст согласия (на азербайджанском)', c: 'Прочитал(а) условия договора и принимаю их.', cl: 'Открыть договор (PDF, на азербайджанском)', need: 'Чтобы продолжить, отметьте оба согласия.', wait: 'Заполните поля выше: договор будет составлен на ваше имя.', back: 'Вернуться на вашу страницу оплаты',
    fill: 'Договор составляется на ваше имя: сначала напишите имя, фамилию и телефон.', ml: 'Как вы платите', o: [['epoint', 'Картой на сайте (ePoint)'], ['card', 'Переводом на карту или счёт']],
    note: 'После записи откроется страница с реквизитами RAGİMOFF MMC для перевода в манатах. Переведите сумму и отправьте чек.',
    noteI: 'После записи откроется страница с реквизитами RAGİMOFF MMC для первого платежа в манатах. Переведите сумму и отправьте чек. Дальше платите раз в месяц по личной ссылке.' },
  en: { d: 'I agree to the processing of my personal data.', dl: 'Consent text (in Azerbaijani)', c: 'I have read the contract terms and accept them.', cl: 'Open the contract (PDF, in Azerbaijani)', need: 'To continue, tick both boxes.', wait: 'Fill in the fields above: the contract will be made out in your name.', back: 'Back to your payment page',
    fill: 'The contract is made out in your name: first enter your first name, last name and phone.', ml: 'How you pay', o: [['epoint', 'By card on the site (ePoint)'], ['card', 'By transfer to our card or account']],
    note: 'After you register, a page opens with the RAGİMOFF MMC details for a transfer in manats. Transfer the amount and send the receipt.',
    noteI: 'After you register, a page opens with the RAGİMOFF MMC details for the first payment in manats. Transfer the amount and send the receipt. After that you pay once a month using your personal link.' },
};
const sn = () => SNT[lang] || SNT.az;
const snNo = Array.from(crypto.getRandomValues(new Uint8Array(3)), x => x.toString(16).padStart(2, '0')).join('').toUpperCase();   /* один номер у скачанного и у принятого договора */
let snSrv = null;                                                                                     /* ответ сервера: { mode, card } */
let snAsked = false;
function snAsk() { if (snAsked) return; snAsked = true; fetch(API + '/api/sened/options').then(x => x.json()).then(d => { if (d && d.ok && d.mode === 'live') { snSrv = d; if (box) draw(keep()); } }, () => { snAsked = false; }); }
const snOn = () => !!snSrv && st.kind !== 'b2b';
const snCard = () => snOn() && snSrv.card && !(st.kind === 'edu' && st.pay === 'installment' && !tk());   /* своя рассрочка — тоже переводом; рассрочка банка — нет */
/* всё ли вписано: до этого договор и согласия не показываем (слово Кенана 26.12.2026) */
function ready() { const g = n => { const i = box && box.querySelector(`[name="${n}"]`); return i ? i.value : ''; };
  return nameOk(g('fname')) && nameOk(g('lname')) && !!phoneFull(g('phone')) && (!needId() || !!docs.idcard) && (!needDip() || !!docs.diploma); }
let wasReady = false;
function snSync() { if (!snOn()) return; const r = ready(); if (r !== wasReady) sideOnly(); }
const snPay = () => snCard() && st.pm === 'card' ? 'card' : 'epoint';
const money = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const fill = (t, o) => t.replace(/\{(\w)\}/g, (m, k) => o[k]);
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const parts = t => { const n = Math.max(1, Math.ceil(t / EP_MAX)), b = Math.floor(t / n), a = Array(n).fill(b); a[n - 1] += t - b * n; return a; };   /* как _training_parts на сервере */
const st = { kind: 'consult', who: 'kenan', fmt: 'online', topic: 0, prog: 0, hours: 20, enu: 'first', pk: 0, pay: 'prepay', months: 12, ok: false, pm: 'epoint', okD: false, okC: false, goal: 0, count: 1, blang: 0, place: 0, fmod: 2,
  rows: [{ t: 0, h: 6 }] };
let T = null, lang = 'ru', box = null;
const LL = () => L3[lang] || L3.ru;

const chips = (name, opts, cur, multi) => `<div class="chips" role="group">${opts.map((o, i) => { const v = Array.isArray(o) ? o[0] : i, l = Array.isArray(o) ? o[1] : o; const on = multi ? cur.includes(v) : cur === v;
  return `<button type="button" class="chip${on ? ' is-on' : ''}" data-set="${name}" data-v="${esc(v)}" aria-pressed="${on}">${esc(l)}</button>`; }).join('')}</div>`;
const field = (name, label, type, extra) => `<label class="fld"><span>${esc(label)}</span><input class="inp" name="${name}" type="${type || 'text'}" ${extra || ''}></label>`;
const row = (label, html) => `<div class="frow"><span class="frow__l">${esc(label)}</span>${html}</div>`;

/* программы обучения в форме: семейная терапия — двумя отдельными пунктами (значение «6.1» / «6.2») */
function progOpts() { const o = []; T.edu.p.forEach((p, i) => { if (i === FAM_I) LL().mods.forEach((m, j) => o.push([i + '.' + (j + 1), m])); else o.push([String(i), p.t]); }); return o; }
const progCur = () => st.prog === FAM_I ? FAM_I + '.' + st.fmod : String(st.prog);
const progCode = () => st.prog === FAM_I ? FAM_CODE[st.fmod] : PROG[st.prog];
const progName = () => st.prog === FAM_I ? LL().mods[st.fmod - 1] : T.edu.p[st.prog].t;
const corpPlace = () => st.place === 1 ? 'online' : 'offline';     /* «Где»: 0 — офис, 1 — онлайн, 2 — выезд */
const corpTopics = () => T.corp.t.concat([T.reg.b2b.other]);

/* сроки своей рассрочки для выбранной программы; null — её нет, работает рассрочка банка */
function tk() { const c = progCode(); if (c in tkSrv) return tkSrv[c]; if (st.prog === 2) return TK_PRAK; return TK_BASE[st.prog] ? TK_TERMS.map(m => tkOpt(TK_BASE[st.prog], m)) : [TK_SHORT]; }
const tkCur = o => o.find(x => x.months === st.months) || o[0];
function tkAsk() { const c = progCode(); return c in tkSrv ? Promise.resolve() : fetch(API + '/api/taksit/options?program=' + encodeURIComponent(c)).then(x => x.json()).then(d => { tkSrv[c] = d && d.ok && d.open && (d.options || []).length ? d.options : null; }, () => { tkSrv[c] = null; }); }
function tkLoad() { if (st.kind !== 'edu' || progCode() in tkSrv) return; const c = progCode(), was = JSON.stringify(tk()); tkAsk().then(() => { if (box && st.kind === 'edu' && progCode() === c && JSON.stringify(tk()) !== was) draw(keep()); }); }

/* что именно будет оплачено: сумма, подписи, части платежа */
function price() {
  const r = T.reg, L = LL(), who = st.who === 'both' ? 'both' : 'one';
  if (st.kind === 'consult' && st.topic === ENU) return { total: ENU_P[st.enu], sub: r.enu.sub[st.enu] };
  if (st.kind === 'consult' && st.pk === 1 && who === 'one') return { total: PKG[st.fmt], sub: L.pkSub };
  if (st.kind === 'consult') return { total: RATE[who][st.fmt], sub: r.perHour };
  if (st.kind === 'ind') return { total: RATE[who][st.fmt] * st.hours, sub: st.hours + ' × ' + RATE[who][st.fmt] + ' AZN' };
  if (st.kind === 'edu') { const [a, b] = PRICE_P[st.prog], long = st.prog < 3, own = tk();
    if (own && st.pay === 'installment') { const o = tkCur(own); return { total: o.total, own: o, sub: fill(o.first === o.monthly ? L.tk.same : L.tk.diff, { m: o.months, n: o.months - 1, x: money(o.monthly), f: money(o.first) }), note: L.tk.note }; }
    if (own) return { total: a, sub: fill(L.nowSub, { d: money(tkCur(own).total - a) }), note: L.tk.now };
    if (st.pay === 'installment') return { total: b, inst: true, sub: long ? fill(L.instLong, { m: LONG_M, x: money(Math.round(b / LONG_M)) }) : fill(L.instShort, { x: money(Math.round(b / 3)) }), note: L.note };
    return { total: a, sub: fill(L.nowSub, { d: money(b - a) }), note: L.note }; }
  if (st.kind === 'b2b') { const rt = CORP_RATE[corpPlace()]; return { total: st.rows.reduce((s, x) => s + Math.max(CORP_MIN, x.h) * rt, 0), sub: fill(L.b.rate, { r: rt, m: CORP_MIN }), b2b: true }; }
  return { total: 0, sub: '' };
}

function b2bRows() {
  const r = T.reg, B = LL().b, all = corpTopics();
  return st.rows.map((x, i) => `<div class="frow brow" data-row="${i}"><span class="frow__l">${esc(fill(B.rowL, { n: i + 1 }))}${st.rows.length > 1 ? ` <button type="button" class="brow__x" data-del="${i}">${esc(B.del)}</button>` : ''}</span>`
    + chips('rt' + i, all, x.t) + (x.t === all.length - 1 ? field('bother' + i, B.otherF, 'text', 'maxlength="120"') : '')
    + `<span class="frow__l">${esc(B.hours)}</span><div class="chips" role="group">${CORP_H.map(h => `<button type="button" class="chip${x.h === h ? ' is-on' : ''}" data-set="rh${i}" data-v="${h}" aria-pressed="${x.h === h}">${h}</button>`).join('')}`
    + `<label class="chip chip--in${CORP_H.includes(x.h) ? '' : ' is-on'}"><input class="inp brow__h" data-hrow="${i}" type="number" min="${CORP_MIN}" max="400" step="1" inputmode="numeric" placeholder="${esc(B.own)}" value="${CORP_H.includes(x.h) ? '' : x.h}" aria-label="${esc(B.hours)}"></label></div></div>`).join('')
    + `<p class="brow__hint">${esc(B.hint)}</p><button type="button" class="btn btn--line brow__add" data-add="1">${esc(B.add)}</button>`;
}

function html() {
  const r = T.reg, k = st.kind, L = LL(), pr = price();
  const topics = T.cons.t.map(x => x[0]).concat([r.topicOther]);
  const head = `<div class="reg__kinds" role="tablist">${r.kinds.map(x => `<button type="button" role="tab" class="reg__kind${x[0] === k ? ' is-on' : ''}" data-set="kind" data-v="${x[0]}" aria-selected="${x[0] === k}">${esc(x[1])}</button>`).join('')}</div>`;
  const who = row(r.who.l, chips('who', r.who.o, st.who)), fmt = row(r.fmt.l, chips('fmt', r.fmt.o, st.fmt));
  let body = '';
  if (k === 'consult') body = row(r.topic, chips('topic', topics, st.topic)) + (st.topic === ENU ? row(r.enu.l, chips('enu', r.enu.o, st.enu)) : who + fmt + (st.who === 'both' ? '' : row(L.pk.l, chips('pk', L.pk.o, st.pk)))) + (st.topic === topics.length - 1 ? field('other', r.f.other, 'text', 'maxlength="160"') : '');
  if (k === 'edu') { const [a, b] = PRICE_P[st.prog], own = tk(), low = own && own[own.length - 1];
    const inst = own ? L.tk.inst + ' — ' + fill(own.length > 1 ? L.tk.from : L.tk.fix, { x: money(low.monthly), m: low.months }) : L.inst + ' — ' + money(b) + ' AZN';
    const terms = own && st.pay === 'installment' ? row(L.tk.term, chips('months', own.map(o => [o.months, fill(L.tk.opt, { m: o.months, t: money(o.total) })]), tkCur(own).months))
      + `<label class="reg__ok"><input type="checkbox" data-tkok${st.ok ? ' checked' : ''}><span>${esc(L.tk.ok)}</span></label>` : '';
    body = row(r.prog, chips('prog', progOpts(), progCur())) + row(L.payL, chips('pay', [['prepay', L.now + ' — ' + money(a) + ' AZN'], ['installment', inst]], st.pay)) + terms + files(); }
  if (k === 'ind') body = who + fmt + row(r.hours.l, `<div class="step"><button type="button" class="step__b" data-step="-5" aria-label="−5">−</button><output class="step__v">${st.hours}</output><button type="button" class="step__b" data-step="5" aria-label="+5">+</button><span class="step__h">${esc(r.hours.min)}</span></div>`) + files();
  if (k === 'b2b') body = field('company', r.f.company, 'text', 'autocomplete="organization" maxlength="120"') + b2bRows()
    + row(r.b2b.place.l, chips('place', r.b2b.place.o, st.place)) + row(r.b2b.goal.l, chips('goal', r.b2b.goal.o, st.goal)) + row(r.b2b.count.l, chips('count', r.b2b.count.o, st.count)) + row(r.b2b.lang.l, chips('blang', r.b2b.lang.o, st.blang));
  const who3 = `<div class="reg__me">${needId() ? `<p class="reg__hint">${esc(ft().asId)}</p>` : ''}${field('fname', r.f.fname, 'text', 'autocomplete="given-name" maxlength="60"')}${field('lname', r.f.lname, 'text', 'autocomplete="family-name" maxlength="60"')}${field('phone', r.f.phone, 'tel', 'autocomplete="tel" inputmode="tel" value="+994 " maxlength="24"')}${k === 'b2b' ? '' : field('email', ft().email, 'email', 'autocomplete="email" inputmode="email" maxlength="120"')}</div>`;
  const pp = parts(pr.total), split = !pr.b2b && !pr.own && pp.length > 1 ? `<p class="reg__parts">${esc(fill(L.parts, { n: pp.length, l: pp.map(money).join(' + ') }) + (pr.inst ? L.partsInst : ''))}</p>` : '';
  const side = `<aside class="reg__side"><p class="reg__pl">${esc(pr.b2b ? L.b.sum : r.price)}</p><p class="reg__p">${esc(money(pr.total) + ' AZN')}</p><p class="reg__ps">${esc(pr.sub)}</p>${split}${pr.b2b ? `<p class="reg__pl">${esc(r.b2b.free)}</p>` : ''}
    ${snCard() ? row(sn().ml, chips('pm', sn().o, st.pm)) : ''}<p class="reg__note">${esc(k === 'b2b' ? r.noteB2b : snPay() === 'card' ? (pr.own ? sn().noteI : sn().note) : (pr.note || T.cons.note))}</p>${snOn() ? snBoxes() : ''}<button type="submit" class="btn reg__go">${esc(r.send[k])}</button><p class="reg__msg" role="status" hidden></p></aside>`;
  let kart = ''; try { kart = snOn() && localStorage.getItem('rgm_kart') || ''; } catch (e) {}
  const back = /^\/kart\/[\w-]{20,40}$/.test(kart) ? `<p class="reg__back"><a href="${API + kart}">${esc(sn().back)}</a></p>` : '';
  return `${head}${back}<form class="reg__f" novalidate><div class="reg__main">${body}${who3}</div>${side}</form>`;
}
const snBoxes = () => (wasReady = ready()) ? `<div class="reg__sn"><label class="reg__ok"><input type="checkbox" data-sn="okD"${st.okD ? ' checked' : ''}><span>${esc(sn().d)}</span></label><a href="${API}/sened/ferdi-melumatlar" target="_blank" rel="noopener">${esc(sn().dl)}</a>
    <label class="reg__ok"><input type="checkbox" data-sn="okC"${st.okC ? ' checked' : ''}><span>${esc(sn().c)}</span></label><button type="button" data-snpdf="1">${esc(sn().cl)}</button></div>` : `<p class="reg__wait">${esc(sn().wait)}</p>`;
/* код услуги для сервера — тот же, что уходит в заявку */
function svc() { const k = st.kind; if (k === 'edu') return progCode(); if (k === 'ind') return `individual|${st.who}|${st.fmt}|${st.hours}`;
  return st.topic === ENU ? 'consult|kenan|enurez-' + st.enu : `consult|${st.who}|${st.fmt}` + (st.pk === 1 && st.who !== 'both' ? '|paket' : ''); }
function snBody() { const inst = st.kind === 'edu' && st.pay === 'installment', o = inst && tk(); return { program: svc(), mode: inst ? 'installment' : 'prepay', months: o ? tkCur(o).months : 0, n: snNo }; }
/* договор открывается обычной отправкой формы в новую вкладку: так он открывается и внутри Instagram */
function snPdf() {
  const v = keep(), bad = [['fname', !nameOk(v.fname)], ['lname', !nameOk(v.lname)], ['phone', !phoneFull(v.phone || '')]].filter(x => x[1]);
  bad.forEach(x => box.querySelector(`[name="${x[0]}"]`).classList.add('is-bad'));
  if (bad.length) { say(sn().fill, true); return; }
  const f = document.createElement('form'); f.method = 'post'; f.action = API + '/api/sened/pdf'; f.target = '_blank'; f.hidden = true;
  Object.entries(Object.assign({ fname: v.fname.trim(), lname: v.lname.trim(), phone: phoneFull(v.phone) }, snBody())).forEach(([n, x]) => { const i = document.createElement('input'); i.type = 'hidden'; i.name = n; i.value = x; f.appendChild(i); });
  document.body.appendChild(f); f.submit(); f.remove();
}
const FPICK = { az: ['Fayl seçin', 'Fayl seçilməyib'], ru: ['Выбрать файл', 'Файл не выбран'], en: ['Choose file', 'No file chosen'] };   /* своя кнопка: подпись браузера была на его языке (критик 10.12.2026) */
function fileFld(lab, name) { const P = FPICK[lang] || FPICK.az; return `<label class="fld fld--file"><span>${esc(lab)}</span><span class="fpk"><input class="inp fpk__in" name="${name}" type="file" accept="image/*,.pdf"><b class="fpk__b">${esc(P[0])}</b><i class="fpk__n">${esc(P[1])}</i></span></label>`; }
function files() { const r = T.reg; return `<div class="reg__files">${fileFld(r.f.id, 'idcard')}${needDip() ? fileFld(ft().dip, 'diploma') : ''}</div>`; }
/* вернуть выбранные файлы в перерисованную форму */
function putDocs() { Object.keys(docs).forEach(n => { const i = box.querySelector(`[name="${n}"]`); if (!i || !docs[n]) return; try { const t = new DataTransfer(); t.items.add(docs[n]); i.files = t.files; i.closest('.fpk').querySelector('.fpk__n').textContent = docs[n].name; } catch (e) { docs[n] = null; } }); }

function keep() { const o = {}; box.querySelectorAll('input[name]:not([type=file])').forEach(i => { o[i.name] = i.value; }); return o; }
function draw(vals) { tkLoad(); snAsk(); box.innerHTML = html(); if (vals) Object.keys(vals).forEach(n => { const i = box.querySelector(`input[name="${n}"]`); if (i && vals[n]) i.value = vals[n]; }); putDocs(); snSync(); }
function sideOnly() { const f = box.querySelector('form'); if (!f) return; const tmp = document.createElement('div'); tmp.innerHTML = html(); const ns = tmp.querySelector('.reg__side'), os = f.querySelector('.reg__side'); if (ns && os) os.replaceWith(ns); }

document.addEventListener('change', e => { const i = e.target; if (!i.classList || !i.classList.contains('fpk__in')) return; const n = i.closest('.fpk').querySelector('.fpk__n'); n.textContent = i.files[0] ? i.files[0].name : (FPICK[lang] || FPICK.az)[1]; i.classList.remove('is-bad'); docs[i.name] = i.files[0] || null; snSync(); });
export function regRender(t, l) { T = t; lang = l; box = document.getElementById('regBox'); if (!box || !t.reg) return; draw(box.querySelector('form') ? keep() : null); }
export function regOpen(kind, topic, prog, who, fmod) { if (!box) return; const v = keep(); if (kind) st.kind = kind; if (topic != null) st.topic = topic; if (prog != null) st.prog = prog; if (who) st.who = who; if (fmod) st.fmod = fmod; if (st.who === 'both') st.pk = 0; draw(v); }

const b64 = f => new Promise(res => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1] || ''); r.onerror = () => res(''); r.readAsDataURL(f); });
function say(text, bad, wa) { const m = box.querySelector('.reg__msg'); m.hidden = false; m.className = 'reg__msg' + (bad ? ' is-err' : ''); m.innerHTML = esc(text) + (wa ? ` <a href="${WA}" target="_blank" rel="noopener">WhatsApp</a>` : ''); }

async function submit(form) {
  const r = T.reg, k = st.kind, g = n => (form.querySelector(`[name="${n}"]`) || {}).value || '';
  const all = corpTopics();
  const need = ['fname', 'lname', 'phone'].concat(k === 'b2b' ? ['company'] : []).concat(k === 'consult' && st.topic === T.cons.t.length ? ['other'] : [])
    .concat(k === 'b2b' ? st.rows.map((x, i) => x.t === all.length - 1 ? 'bother' + i : null).filter(Boolean) : []);
  let ok = true;
  need.forEach(n => { const el = form.querySelector(`[name="${n}"]`); const bad = !el || (n === 'phone' ? !phoneFull(el.value) : n === 'fname' || n === 'lname' ? !nameOk(el.value) : el.value.trim().length < 2); if (el) el.classList.toggle('is-bad', bad); if (bad) ok = false; });
  form.querySelectorAll('.fpk__in').forEach(i => { i.classList.toggle('is-bad', !i.files[0]); if (!i.files[0]) ok = false; });          /* показанные документы обязательны все */
  const ml = form.querySelector('[name="email"]'); if (ml) { ml.classList.toggle('is-bad', !mailOk(ml.value)); if (!mailOk(ml.value)) ok = false; }
  const okBox = form.querySelector('[data-tkok]'), noOk = okBox && !okBox.checked; if (okBox) okBox.closest('.reg__ok').classList.toggle('is-bad', noOk);
  const badF = [...form.querySelectorAll('.is-bad')], badPh = badF.some(x => x.name === 'phone'), hint = PHONE_HINT[lang] || PHONE_HINT.az;   /* неполный номер: говорим, как надо (слово Кенана 25.12.2026) */
  if (!ok) { const is = n => badF.some(x => x.name === n), rude = ['fname', 'lname'].some(n => is(n) && g(n).trim().length > 1), t = [];
    if (rude) t.push(ft().bad); if (badPh) t.push(hint); if (is('email')) t.push(ft().badMail); if (is('idcard') || is('diploma')) t.push(ft().files);
    if (!t.length || badF.some(x => !['phone', 'email', 'idcard', 'diploma'].includes(x.name) && !(rude && /name$/.test(x.name)))) t.unshift(r.req); say(t.join(' '), true); badF[0].scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
  if (noOk) { say(LL().tk.need, true); return; }
  if (snOn() && !(st.okD && st.okC)) { form.querySelectorAll('[data-sn]').forEach(i => i.closest('.reg__ok').classList.toggle('is-bad', !i.checked)); say(sn().need, true); return; }
  const lab = (o, v) => { const x = o.find(a => a[0] === v); return x ? x[1] : ''; };
  if (k === 'edu' && st.pay === 'installment') { const was = price().total, go = form.querySelector('.reg__go'); go.disabled = true; await tkAsk(); go.disabled = false; if (price().total !== was) { draw(keep()); say(r.err, true, true); return; } }   /* условия сервера главнее показанных */
  const pr = price();
  let service = '', note = '', extra = {};
  if (k === 'consult') { const en = st.topic === ENU, pk = !en && st.pk === 1 && st.who !== 'both'; service = en ? 'consult|kenan|enurez-' + st.enu : `consult|${st.who}|${st.fmt}` + (pk ? '|paket' : ''); const tp = st.topic < T.cons.t.length ? T.cons.t[st.topic][0] : r.topicOther + ': ' + g('other');
    note = (en ? [lab(r.who.o, 'kenan'), tp, lab(r.enu.o, st.enu)] : [lab(r.who.o, st.who), lab(r.fmt.o, st.fmt), tp].concat(pk ? [lab(LL().pk.o, 1)] : [])).concat([pr.total + ' AZN']).join(' · '); }
  if (k === 'edu') { service = progCode(); note = [progName(), (pr.own ? LL().tk.inst + ', ' + fill(LL().tk.opt, { m: pr.own.months, t: pr.total }) + ', ' + pr.sub : (st.pay === 'installment' ? LL().inst : LL().now) + ' — ' + pr.total + ' AZN')].join(' · '); }
  if (k === 'ind') { const rate = RATE[st.who === 'both' ? 'both' : 'one'][st.fmt]; service = `individual|${st.who}|${st.fmt}|${st.hours}`; note = [lab(r.who.o, st.who), lab(r.fmt.o, st.fmt), `${st.hours} × ${rate} = ${st.hours * rate} AZN`].join(' · '); }
  if (k === 'b2b') { service = 'b2b|' + corpPlace();
    const items = st.rows.map((x, i) => ({ title: x.t === all.length - 1 ? all[x.t] + ': ' + g('bother' + i).trim() : all[x.t], hours: Math.max(CORP_MIN, x.h) }));
    extra = { b2b_items: items, b2b_fmt: corpPlace() };
    note = [g('company'), items.map(x => x.title + ' — ' + x.hours + ' h').join('; '), r.b2b.place.l + ': ' + r.b2b.place.o[st.place], r.b2b.goal.l + ': ' + r.b2b.goal.o[st.goal], r.b2b.count.l + ': ' + r.b2b.count.o[st.count], r.b2b.lang.l + ': ' + r.b2b.lang.o[st.blang], LL().b.sum + ': ' + pr.total + ' AZN'].join(' · '); }
  const btn = form.querySelector('.reg__go'), lbl = btn.textContent; btn.disabled = true; btn.textContent = r.sending;
  const att = [];
  for (const fn of ['idcard', 'diploma']) { const fe = form.querySelector(`[name="${fn}"]`), f = fe && fe.files[0]; if (f && f.size < 10 * 1024 * 1024) att.push({ field: fn === 'idcard' ? 'shexsiyyet' : 'diplom', filename: f.name, mime: f.type || 'application/octet-stream', data: await b64(f) }); }
  const payload = Object.assign({ type: 'registration', fname: g('fname').trim(), lname: g('lname').trim(), phone: phoneFull(g('phone')), email: g('email').trim(), address: '', service, lang, note, source: location.pathname.replace(/^\//, ''), attachments: att }, extra);
  const reg = await fetch(API + '/api/training-reg', { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload) })
    .then(x => x.ok ? x.json().catch(() => ({ ok: true })) : null, () => null);
  if (reg) dispatchEvent(new CustomEvent('rgm:stat', { detail: { t: 'reg', x: 'reg:' + (payload.service || k || '') } }));   /* статистика 13.11 */
  btn.textContent = lbl; btn.disabled = false;
  if (!reg) { say(r.err, true, true); return; }
  if (k === 'b2b' || !reg.prices) { say(r.ok); return; }
  /* сумма выбрана в форме; сервер считает её сам по коду — расхождение значит устаревшую страницу: не платить вслепую */
  if (snOn()) {   /* договор и согласия сохраняются в папке заявки до оплаты; при переводе сервер отдаёт личную страницу с реквизитами */
    btn.disabled = true;
    const a = await fetch(API + '/api/sened/accept', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign(snBody(), { lang, folder: reg.folder || '', pay: snPay(), contract: st.okC, data: st.okD })) }).then(x => x.json(), () => null).catch(() => null);
    btn.disabled = false;
    if (!a || !a.ok) { say(r.err, true, true); return; }
    if (a.url) { dispatchEvent(new CustomEvent('rgm:stat', { detail: { t: 'pay', x: 'pay:card' } })); try { localStorage.setItem('rgm_kart', a.url); } catch (e) {} location.href = API + a.url; return; }
  }
  if (pr.own) {
    btn.disabled = true;
    fetch(API + '/api/taksit/create', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ folder: reg.folder || '', program: service, months: pr.own.months, lang, consent: true }) }).then(x => x.json())
      .then(d => { if (d && d.ok && d.redirect_url) { dispatchEvent(new CustomEvent('rgm:stat', { detail: { t: 'pay', x: 'pay:training' } })); location.href = d.redirect_url; return; } if (d && d.plan) { location.href = d.plan; return; } throw new Error('taksit'); })   /* план есть, ePoint не ответил: на личной странице та же кнопка оплаты */
      .catch(() => { btn.disabled = false; say(r.err, true, true); });
    return;
  }
  const mode = k === 'edu' ? st.pay : 'prepay', srv = mode === 'installment' ? reg.prices.full : reg.prices.prepay;
  if (+srv !== +pr.total) { say(r.err, true, true); return; }
  try { localStorage.setItem('rgm_pay_lang', lang); } catch (e) {}
  btn.disabled = true;
  const data = { name: payload.fname + ' ' + payload.lname, phone: payload.phone, program: service, folder: reg.folder || '', lang, mode };
  fetch(API + '/api/billing/epoint/training', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).then(x => x.json())
    .then(d => { if (d && d.ok && d.redirect_url) { dispatchEvent(new CustomEvent('rgm:stat', { detail: { t: 'pay', x: 'pay:training' } })); location.href = d.redirect_url; return; } throw new Error('pay'); })
    .catch(() => { btn.disabled = false; say(r.err, true, true); });
}

document.addEventListener('click', e => {
  if (!box) return;
  if (e.target.closest('#regBox [data-snpdf]')) { snPdf(); return; }
  const c = e.target.closest('#regBox [data-set]');
  if (c) { const n = c.dataset.set, raw = c.dataset.v, vals = keep();
    if (n === 'prog') { const [p, m] = raw.split('.'); st.prog = +p; if (m) st.fmod = +m; }
    else if (/^rt\d+$/.test(n)) st.rows[+n.slice(2)].t = +raw;
    else if (/^rh\d+$/.test(n)) st.rows[+n.slice(2)].h = +raw;
    else { st[n] = /^\d+$/.test(raw) ? +raw : raw; if (n === 'who' && raw === 'both') st.pk = 0; }
    draw(vals); const f = box.querySelector(`[data-set="${n}"][data-v="${raw}"]`); if (f) f.focus({ preventScroll: true }); return; }
  const s = e.target.closest('#regBox [data-step]'); if (s) { const vals = keep(); st.hours = Math.max(20, Math.min(200, st.hours + (+s.dataset.step))); draw(vals); return; }
  const a = e.target.closest('#regBox [data-add]'); if (a) { const vals = keep(); if (st.rows.length < 10) st.rows.push({ t: 0, h: CORP_MIN }); draw(vals); return; }
  const d = e.target.closest('#regBox [data-del]'); if (d) { const vals = keep(); st.rows.splice(+d.dataset.del, 1); draw(vals); }
});
document.addEventListener('submit', e => { const f = e.target.closest('#regBox form'); if (f) { e.preventDefault(); submit(f); } });
document.addEventListener('input', e => {
  if (!e.target.closest || !e.target.closest('#regBox')) return;
  if (e.target.classList) e.target.classList.remove('is-bad');
  if (/^(fname|lname|phone)$/.test(e.target.name || '')) snSync();
  if (e.target.matches('[data-sn]')) { st[e.target.dataset.sn] = e.target.checked; e.target.closest('.reg__ok').classList.remove('is-bad'); return; }
  if (e.target.matches('[data-tkok]')) { st.ok = e.target.checked; e.target.closest('.reg__ok').classList.remove('is-bad'); const m = box.querySelector('.reg__msg'); if (m) m.hidden = true; return; }
  const h = e.target.closest('[data-hrow]'); if (h) { const v = parseInt(h.value, 10); if (v >= 1) { st.rows[+h.dataset.hrow].h = Math.min(400, v); sideOnly(); } }
});
document.addEventListener('focusout', e => { const h = e.target.closest && e.target.closest('#regBox [data-hrow]'); if (!h) return; const i = +h.dataset.hrow; if (st.rows[i] && st.rows[i].h < CORP_MIN) { st.rows[i].h = CORP_MIN; draw(keep()); } });
