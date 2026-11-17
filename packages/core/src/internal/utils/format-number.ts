import { formatDecimal, isDecimal } from './decimal.js';

export type NumberSignDisplay = 'auto' | 'always' | 'exceptZero' | 'never';
export type CurrencyFormat = { currency: string; display?: 'symbol' | 'code' | undefined };
export type NumericOptions = {
  locale: string; fractionDigits?: number | undefined; grouping?: boolean | undefined;
  notation?: 'standard' | 'compact' | undefined; signDisplay?: NumberSignDisplay | undefined;
  currencyFormat?: CurrencyFormat | undefined;
};

export function checkLocale(locale: string) {
  if (typeof locale !== 'string' || !locale.trim() || !Intl.NumberFormat.supportedLocalesOf(locale).length) throw new RangeError('需要运行环境支持的明确locale。');
}
export function checkPrecision(value: number | undefined) {
  if (value !== undefined && (!Number.isInteger(value) || value < 0 || value > 20)) throw new RangeError('小数位必须是0至20的整数。');
}
function ordinary(value: unknown): string | undefined {
  if (typeof value === 'string') return isDecimal(value) ? value : undefined;
  if (typeof value !== 'number' || !Number.isFinite(value) || (Number.isInteger(value) && !Number.isSafeInteger(value))) return undefined;
  if (Object.is(value, -0)) return '-0';
  const [coefficient, exponentText] = String(value).split('e');
  if (!exponentText) return coefficient;
  const negative = coefficient!.startsWith('-'), [whole, fraction = ''] = coefficient!.replace('-', '').split('.');
  const digits = whole! + fraction, point = whole!.length + Number(exponentText);
  return (negative ? '-' : '') + (point <= 0 ? '0.' + '0'.repeat(-point) + digits : point >= digits.length ? digits + '0'.repeat(point - digits.length) : digits.slice(0, point) + '.' + digits.slice(point));
}
function currencyOptions(value: CurrencyFormat | undefined): Intl.NumberFormatOptions {
  if (value === undefined) return {};
  if (!value || typeof value.currency !== 'string' || !/^[A-Za-z]{3}$/.test(value.currency) || (value.display !== undefined && !['symbol', 'code'].includes(value.display))) throw new TypeError('币种需要三字母code和symbol/code显示方式。');
  return { style: 'currency', currency: value.currency.toUpperCase(), currencyDisplay: value.display ?? 'symbol' };
}

/** 整数只交给Intl的BigInt入口；小数和显示舍入不经过浮点数。 */
function standard(value: string, options: NumericOptions): string {
  const text = formatDecimal(value, false, options.fractionDigits), negative = text.startsWith('-');
  const [whole, fraction = ''] = text.replace(/^-/, '').split('.'), integer = BigInt(whole!);
  const nonzero = integer !== 0n || /[1-9]/.test(fraction), probe = negative ? nonzero ? -1 : -0 : nonzero ? 1 : 0;
  const common = { ...currencyOptions(options.currencyFormat), useGrouping: options.grouping ?? true };
  const integers = new Intl.NumberFormat(options.locale, { ...common, minimumFractionDigits: 0, maximumFractionDigits: 0, signDisplay: 'never' });
  const grouped = integers.formatToParts(integer).filter(part => part.type === 'integer' || part.type === 'group').map(part => part.value).join('');
  const pattern = new Intl.NumberFormat(options.locale, { ...common, signDisplay: options.signDisplay ?? 'auto', minimumFractionDigits: fraction ? 1 : 0, maximumFractionDigits: fraction ? 1 : 0 });
  let localized = fraction;
  if (fraction && pattern.resolvedOptions().numberingSystem !== 'latn') {
    const digits = new Intl.NumberFormat(options.locale, { useGrouping: false, maximumFractionDigits: 0 });
    const map = Array.from({ length: 10 }, (_, digit) => digits.formatToParts(digit).filter(part => part.type === 'integer').map(part => part.value).join(''));
    localized = fraction.replace(/\d/g, digit => map[Number(digit)]!);
  }
  let inserted = false;
  return pattern.formatToParts(probe).map(part => {
    if (part.type === 'integer' || part.type === 'group') { if (inserted) return ''; inserted = true; return grouped; }
    return part.type === 'fraction' ? localized : part.value;
  }).join('');
}

export function numericPresentation(value: unknown, options: NumericOptions): { kind: 'value' | 'empty' | 'invalid'; text: string; fullText: string } {
  checkLocale(options.locale); checkPrecision(options.fractionDigits); currencyOptions(options.currencyFormat);
  if (options.notation !== undefined && !['standard', 'compact'].includes(options.notation)) throw new TypeError('数值notation无效。');
  if (options.signDisplay !== undefined && !['auto', 'always', 'exceptZero', 'never'].includes(options.signDisplay)) throw new TypeError('数值signDisplay无效。');
  if (value === null) return { kind: 'empty', text: '', fullText: '' };
  const source = ordinary(value);
  if (source === undefined) return { kind: 'invalid', text: '', fullText: '' };
  const fullText = standard(source, { ...options, fractionDigits: undefined });
  let text = standard(source, options);
  if (options.notation === 'compact') {
    const magnitude = BigInt(source.split('.')[0]!);
    // 小值不制造“0”摘要；大值缩写只作绘制，完整精确值另行保留。
    if (magnitude >= 1000n || magnitude <= -1000n) {
      const formatter = new Intl.NumberFormat(options.locale, {
      ...currencyOptions(options.currencyFormat), notation: 'compact', useGrouping: options.grouping ?? true, signDisplay: options.signDisplay ?? 'auto',
      ...(options.fractionDigits === undefined ? {} : { minimumFractionDigits: options.fractionDigits, maximumFractionDigits: options.fractionDigits }),
      }) as Intl.NumberFormat & { formatToParts(value: string): Intl.NumberFormatPart[] };
      // Intl 接收原始十进制字符串，避免整数预舍入和 Number 的精度损失。
      const fraction = source.split('.')[1];
      const compact = fraction && /[1-9]/.test(fraction) ? formatter.formatToParts(source) : formatter.formatToParts(magnitude);
      // 超出运行时字符串范围时保留精确标准值，不用 Infinity 摘要。
      if (compact.some(part => part.type === 'compact') && !compact.some(part => part.type === 'infinity')) text = compact.map(part => part.value).join('');
    }
  }
  return { kind: 'value', text, fullText };
}
