/** 普通十进制定点工具；不经浮点数，长度边界同时限制BigInt资源。 */
export function isDecimal(value: unknown): value is string {
  return typeof value === 'string' && value.length <= 1000 && /^-?\d+(?:\.\d+)?$/.test(value);
}

function parts(value: string) {
  const [whole, fraction = ''] = value.replace(/^-/, '').split('.');
  return { units: BigInt((value.startsWith('-') ? '-' : '') + whole! + fraction), scale: fraction.length };
}
function align(values: string[]) {
  const items = values.map(parts), scale = Math.max(...items.map(item => item.scale));
  return { scale, units: items.map(item => item.units * 10n ** BigInt(scale - item.scale)) };
}
function text(units: bigint, scale: number) {
  const sign = units < 0n ? '-' : '', digits = (units < 0n ? -units : units).toString().padStart(scale + 1, '0');
  const result = scale ? digits.slice(0, -scale) + '.' + digits.slice(-scale) : digits;
  return sign + (scale ? result.replace(/\.?0+$/, '') : result);
}
function floorDiv(a: bigint, b: bigint) { return a / b - (a < 0n && a % b !== 0n ? 1n : 0n); }
function ceilDiv(a: bigint, b: bigint) { return -floorDiv(-a, b); }

export function compareDecimal(a: string, b: string) {
  const { units: [left, right] } = align([a, b]);
  return left! < right! ? -1 : left! > right! ? 1 : 0;
}

/** undefined为非法草稿；null为用户明确清空。 */
export function parseDecimalDraft(draft: string): string | null | undefined {
  const trimmed = draft.trim();
  if (!trimmed) return null;
  if (trimmed.length > 1000 || !/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(trimmed)) return undefined;
  const negative = trimmed.startsWith('-'), unsigned = trimmed.replace(/^[+-]/, '');
  const [whole, fraction] = unsigned.split('.');
  const normalized = (negative ? '-' : '') + (whole!.replace(/^0+(?=\d)/, '') || '0') + (fraction ? '.' + fraction : '');
  return isDecimal(normalized) ? normalized : undefined;
}

export type DecimalIssue = 'required' | 'min' | 'max' | 'step';
export function decimalIssue(value: string | null, min?: string, max?: string, step?: string, required = false): DecimalIssue | undefined {
  if (value === null) return required ? 'required' : undefined;
  if (min !== undefined && compareDecimal(value, min) < 0) return 'min';
  if (max !== undefined && compareDecimal(value, max) > 0) return 'max';
  if (step !== undefined) {
    const { units: [current, base, increment] } = align([value, min ?? '0', step]);
    if ((current! - base!) % increment! !== 0n) return 'step';
  }
  return undefined;
}

/** 移动到方向上的下一格；空值选择范围内最接近0的格点。 */
export function stepDecimal(value: string | null, direction: 1 | -1, min?: string, max?: string, step = '1'): string | null {
  const { scale, units: [current, base, increment, lower, upper] } = align([value ?? '0', min ?? '0', step, min ?? '0', max ?? '0']);
  const low = min === undefined ? undefined : ceilDiv(lower! - base!, increment!);
  const high = max === undefined ? undefined : floorDiv(upper! - base!, increment!);
  let index: bigint;
  if (value === null) {
    const before = floorDiv(-base!, increment!), after = before + 1n;
    const a = base! + before * increment!, b = base! + after * increment!;
    index = -a < b ? before : -a > b ? after : direction === 1 ? after : before;
  } else index = direction === 1 ? floorDiv(current! - base!, increment!) + 1n : ceilDiv(current! - base!, increment!) - 1n;
  if (low !== undefined && index < low && (value === null || direction === 1)) index = low;
  if (high !== undefined && index > high && (value === null || direction === -1)) index = high;
  if ((low !== undefined && index < low) || (high !== undefined && index > high)) return null;
  const result = text(base! + index * increment!, scale);
  return isDecimal(result) ? result : null;
}

/** 只用于显示；半数远离0，原始业务字符串不变。 */
export function formatDecimal(value: string | null, grouping = false, fractionDigits?: number): string {
  if (value === null) return '';
  let formatted = value;
  if (fractionDigits !== undefined) {
    const { units, scale } = parts(value), absolute = units < 0n ? -units : units;
    const divisor = 10n ** BigInt(Math.max(0, scale - fractionDigits));
    const rounded = scale > fractionDigits ? absolute / divisor + (absolute % divisor * 2n >= divisor ? 1n : 0n) : absolute * 10n ** BigInt(fractionDigits - scale);
    const digits = rounded.toString().padStart(fractionDigits + 1, '0');
    formatted = (units < 0n && rounded !== 0n ? '-' : '') + (fractionDigits ? digits.slice(0, -fractionDigits) + '.' + digits.slice(-fractionDigits) : digits);
  }
  if (!grouping) return formatted;
  const [whole, fraction] = formatted.split('.');
  return whole!.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (fraction === undefined ? '' : '.' + fraction);
}
