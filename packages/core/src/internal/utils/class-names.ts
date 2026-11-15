/** L0：只组合类名，不解析样式或引入第三方运行时。 */
export function classNames(...values: readonly (string | false | null | undefined)[]): string {
  return values.filter(Boolean).join(" ");
}
