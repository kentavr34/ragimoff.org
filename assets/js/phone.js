/* phone.js — проверка мобильного номера в формах записи и заказа книг (слово Кенана 25.12.2026: неполный номер не принимать).
   Азербайджан: 994 + 2 цифры оператора + 7 цифр. Другие страны: код страны, всего 10–15 цифр.
   Те же правила на сервере: /opt/ragimoff-api/phone_az.py — менять вместе. */
export const PHONE_HINT = {
  az: 'Mobil nömrə natamamdır. Nümunə: +994 50 123 45 67.',
  ru: 'Номер телефона неполный. Пример: +994 50 123 45 67.',
  en: 'The phone number is incomplete. Example: +994 50 123 45 67.',
};
/* полный номер для записи («+994 50 123 45 67») или пустая строка */
export function phoneFull(raw) {
  const s = String(raw || '').trim(); let d = s.replace(/\D/g, '');
  const plus = s[0] === '+' || d.startsWith('00');
  if (d.startsWith('00')) d = d.slice(2);
  const az = r => /^[1-9]\d{8}$/.test(r) ? '+994 ' + r.replace(/^(\d\d)(\d{3})(\d\d)(\d\d)$/, '$1 $2 $3 $4') : '';
  if (d.startsWith('994')) {
    let r = d.slice(3);
    if (r.length === 12 && r.startsWith('994')) r = r.slice(3);   /* код набрали поверх готового «+994» */
    if (r.length === 10 && r[0] === '0') r = r.slice(1);          /* +994 050… */
    return az(r);
  }
  if (!plus) {
    if (/^0[1-9]\d{8}$/.test(d)) return az(d.slice(1));
    if (/^[1-9]\d{8}$/.test(d)) return az(d);
    if (/^8\d{10}$/.test(d)) return '+7' + d.slice(1);
  }
  return (plus ? /^[1-9]\d{9,14}$/ : /^[1-9]\d{10,14}$/).test(d) ? '+' + d : '';
}
