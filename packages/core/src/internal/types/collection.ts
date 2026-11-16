/** 数据必须有稳定业务身份；不以位置或显示文字推测key。 */
export type CollectionKeySource<Item> = [Item] extends [{ key: string }]
  ? { getKey?: ((item: Item) => string) | undefined }
  : { getKey: (item: Item) => string };
