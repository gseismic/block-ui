const breakpoints = ['base', 'sm', 'md', 'lg'] as const;

/** 只编码已知自有字段；序列化器负责当前属性的值域。 */
export function responsiveVariables(name: string, value: unknown, serialize: (value: unknown) => string | undefined): Record<string, string> {
  const result: Record<string, string> = {};
  if (Array.isArray(value)) return result;
  const values = typeof value === 'object' && value !== null ? value as Record<string, unknown> : { base: value };
  for (const breakpoint of breakpoints) {
    if (!Object.hasOwn(values, breakpoint)) continue;
    const encoded = serialize(values[breakpoint]);
    if (encoded !== undefined) result[`--_bu-${name}-${breakpoint}`] = encoded;
  }
  return result;
}
