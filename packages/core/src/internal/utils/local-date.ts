/** 无时区 Gregorian 日期；Date 仅作为 UTC 日历计算载体。 */
export type LocalDate = `${number}-${number}-${number}`;
export function daysInMonth(year: number, month: number) {
  return [31, year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1] ?? 0;
}
export function isLocalDate(value: unknown): value is LocalDate {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number) as [number, number, number];
  return year >= 1 && month >= 1 && month <= 12 && day >= 1 && day <= daysInMonth(year, month);
}
export function assertLocalDate(value: unknown, field: string): asserts value is LocalDate | null | undefined {
  if (value !== undefined && value !== null && !isLocalDate(value)) throw new TypeError(`${field} 需要真正的四位年 YYYY-MM-DD 或 null。`);
}
export function calendarDate(value: LocalDate) {
  const [year, month, day] = value.split('-').map(Number) as [number, number, number];
  const date = new Date(0); date.setUTCFullYear(year, month - 1, day); date.setUTCHours(0, 0, 0, 0); return date;
}
function fromDate(date: Date): LocalDate | null {
  const year = date.getUTCFullYear();
  return year < 1 || year > 9999 ? null : `${String(year).padStart(4, '0')}-${String(date.getUTCMonth() + 1).padStart(2, '0')}-${String(date.getUTCDate()).padStart(2, '0')}` as LocalDate;
}
export function addDateDays(value: LocalDate, amount: number): LocalDate | null {
  const date = calendarDate(value); date.setUTCDate(date.getUTCDate() + amount); return fromDate(date);
}
export function shiftDateMonth(value: LocalDate, amount: number): LocalDate | null {
  const [year, month, day] = value.split('-').map(Number) as [number, number, number];
  const index = (year - 1) * 12 + month - 1 + amount;
  if (index < 0 || index >= 9999 * 12) return null;
  const nextYear = Math.floor(index / 12) + 1, nextMonth = index % 12 + 1;
  return `${String(nextYear).padStart(4, '0')}-${String(nextMonth).padStart(2, '0')}-${String(Math.min(day, daysInMonth(nextYear, nextMonth))).padStart(2, '0')}` as LocalDate;
}
export function localToday(): LocalDate {
  const date = new Date(); return `${String(date.getFullYear()).padStart(4, '0')}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}` as LocalDate;
}
export function dateFormatter(locale: string, options: Intl.DateTimeFormatOptions = {}) {
  return new Intl.DateTimeFormat(locale, { year: 'numeric', month: '2-digit', day: '2-digit', ...options, calendar: 'gregory', numberingSystem: 'latn', timeZone: 'UTC' });
}
export function formatLocalDate(value: LocalDate | null, locale: string, mode: 'locale' | 'iso' = 'locale') {
  return value === null ? '' : mode === 'iso' ? value : dateFormatter(locale).format(calendarDate(value));
}
export function parseLocalDate(text: string, locale: string, mode: 'locale' | 'iso' = 'locale'): LocalDate | null | undefined {
  const draft = text.trim().replace(/\p{Cf}/gu, '');
  if (!draft) return null;
  if (isLocalDate(draft)) return draft;
  if (mode === 'iso') return undefined;
  const parts = dateFormatter(locale).formatToParts(calendarDate('2006-11-22'));
  const fields: string[] = [];
  const pattern = parts.map(part => {
    if (['year', 'month', 'day'].includes(part.type)) { fields.push(part.type); return part.type === 'year' ? '(\\d{1,4})' : '(\\d{1,2})'; }
    return part.value.replace(/\p{Cf}/gu, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }).join('');
  const match = new RegExp(`^${pattern}$`).exec(draft);
  if (!match) return undefined;
  const values = Object.fromEntries(fields.map((field, index) => [field, match[index + 1]]));
  const value = `${values.year?.padStart(4, '0')}-${values.month?.padStart(2, '0')}-${values.day?.padStart(2, '0')}`;
  return isLocalDate(value) ? value : undefined;
}
export function localeWeekStart(locale: string) {
  const language = new Intl.Locale(locale) as Intl.Locale & { weekInfo?: {firstDay: number}; getWeekInfo?: () => {firstDay: number} };
  return (language.getWeekInfo?.() ?? language.weekInfo)?.firstDay! % 7 || 0;
}
export function isoWeek(value: LocalDate) {
  const date = calendarDate(value); date.setUTCDate(date.getUTCDate() + 4 - (date.getUTCDay() || 7));
  const first = new Date(0); first.setUTCFullYear(date.getUTCFullYear(), 0, 1); first.setUTCHours(0, 0, 0, 0);
  return Math.ceil(((date.getTime() - first.getTime()) / 86400000 + 1) / 7);
}
