/** 稳定业务key编码为ID片段，支持空串与未配对代理字符。 */
export function keyId(key: string) {
  return Array.from(key, character => character.codePointAt(0)!.toString(16)).join('-') || 'empty';
}
export function assertStringKeys(value: unknown, name: string): asserts value is readonly string[] {
  if (!Array.isArray(value) || Array.from(value).some(key => typeof key !== 'string') || new Set(value).size !== value.length) throw new TypeError(`${name} 需要不重复的字符串数组。`);
}
