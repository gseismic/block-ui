/** 稳定业务key编码为ID片段，支持空串与未配对代理字符。 */
export function keyId(key: string) {
  return Array.from(key, character => character.codePointAt(0)!.toString(16)).join('-') || 'empty';
}
export function assertStringKeys(value: unknown, name: string): asserts value is readonly string[] {
  if (!Array.isArray(value) || Array.from(value).some(key => typeof key !== 'string') || new Set(value).size !== value.length) throw new TypeError(`${name} 需要不重复的字符串数组。`);
}

/** 只提取并验证身份，不重排、缓存或修改记录。 */
export function collectionKeys<Item>(items: readonly Item[], getKey: ((item: Item) => string) | undefined, name: string): readonly string[] {
  if (!Array.isArray(items) || (getKey !== undefined && typeof getKey !== 'function')) throw new TypeError(`${name} 需要数组和可选的getKey函数。`);
  const keys: unknown[] = Array.from(items, item => getKey ? getKey(item) : item !== null && typeof item === 'object' && 'key' in item ? item.key : undefined);
  assertStringKeys(keys, `${name}的key（没有字符串key时请提供getKey）`);
  return keys;
}
