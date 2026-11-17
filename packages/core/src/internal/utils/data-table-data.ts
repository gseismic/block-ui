import { collectionKeys } from './collection-keys.js';

export type DataTableValue = string | number | boolean | null;

export type DataTableDataRow = { readonly key: string; readonly [field: string]: DataTableValue | undefined };

export type DataTableDataColumn<Field extends string = string> = Readonly<{
  key: string;
  title: string;
  field: Field;
}>;

type DataFields<Row> = { readonly [Field in keyof Row]: DataTableValue | undefined };

export type DataTableData<Row extends { readonly key: string } = DataTableDataRow> = Readonly<{
  caption?: string | undefined;
  columns: readonly DataTableDataColumn<Extract<keyof Row, string>>[];
  rows: readonly (Row & DataFields<Row>)[];
}>;

function readRecord(input: unknown, path: string): Record<string, unknown> {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) {
    throw new TypeError(`${path} 必须是对象。`);
  }
  return input as Record<string, unknown>;
}

function readString(record: Record<string, unknown>, field: string, path: string): string {
  const value = record[field];
  if (!Object.hasOwn(record, field) || typeof value !== 'string') {
    throw new TypeError(`${path}.${field} 必须是字符串。`);
  }
  return value;
}

/** 校验外部输入并提取可传给各视图的行、列和标题。 */
export function parseDataTableData(input: unknown): DataTableData {
  const { caption, columns: rawColumns, rows: rawRows } = readRecord(input, 'DataTableData');
  if (caption !== undefined && typeof caption !== 'string') {
    throw new TypeError('DataTableData.caption 必须是字符串。');
  }
  if (!Array.isArray(rawColumns) || rawColumns.length === 0) {
    throw new TypeError('DataTableData.columns 必须是至少包含一列的数组。');
  }
  if (!Array.isArray(rawRows)) {
    throw new TypeError('DataTableData.rows 必须是数组。');
  }

  const columns = Array.from(rawColumns, (input: unknown, index) => {
    const path = `DataTableData.columns[${index}]`;
    const column = readRecord(input, path);
    const key = readString(column, 'key', path);
    const title = readString(column, 'title', path);
    const field = readString(column, 'field', path);
    if (key === '__bu_selection__') throw new TypeError(`${path}.key 为表格保留值。`);
    if (!title.trim()) throw new TypeError(`${path}.title 必须是非空文本。`);
    return { key, title, field };
  });
  collectionKeys(columns, undefined, 'DataTableData.columns');

  const rows = Array.from(rawRows, (input: unknown, index) => {
    const path = `DataTableData.rows[${index}]`;
    const source = readRecord(input, path);
    // 缺失字段直接得到 undefined，包含原型上的同名方法也是如此。
    const row: { key: string; [field: string]: DataTableValue } = Object.create(null);
    row.key = readString(source, 'key', path);
    for (const [field, value] of Object.entries(source)) {
      if (value === undefined) continue;
      if (value !== null && typeof value !== 'string' && typeof value !== 'boolean' &&
          (typeof value !== 'number' || !Number.isFinite(value))) {
        throw new TypeError(`${path}.${field} 必须是字符串、有限数值、布尔值或 null。`);
      }
      row[field] = value;
    }
    return row;
  });
  collectionKeys(rows, undefined, 'DataTableData.rows');
  return caption === undefined ? { columns, rows } : { caption, columns, rows };
}
