import type { DataTableDataRow } from '../../internal/utils/data-table-data.js';

export type Point = { key: string; label: string; value: number | null };

/** 缺失值是断点。拒绝隐式字符串转换，避免把空串或 false 画成零。 */
export function readPoints(rows: readonly DataTableDataRow[], labelField: string, valueField: string): Point[] {
  return rows.map((row, index) => {
    const label = Object.hasOwn(row, labelField) ? row[labelField] : undefined;
    const value = Object.hasOwn(row, valueField) ? row[valueField] : undefined;
    if (value != null && (typeof value !== 'number' || !Number.isFinite(value))) {
      throw new TypeError(`rows[${index}].${valueField} 必须是有限数值或 null。`);
    }
    return { key: row.key, label: String(label ?? row.key), value: value ?? null };
  });
}

/** 先缩放再求跨度及占比，避免两个大数直接相加溢出。 */
export function project(points: readonly Point[]) {
  let min = 0, max = 0, count = 0;
  for (const { value } of points) {
    if (value === null) continue;
    count++;
    min = Math.min(min, value);
    max = Math.max(max, value);
  }
  const scale = Math.max(-min, max) || 1;
  const span = max / scale - min / scale || 1;
  const y = (value: number) => 100 * (1 - (value / scale - min / scale) / span);
  const total = points.reduce((sum, item) => sum + (item.value ?? 0) / scale, 0);
  const ratio = (value: number) => total > 0 ? value / scale / total : 0;
  return { min, max, count, y, ratio };
}

export function sector(start: number, fraction: number) {
  const at = (turn: number) => {
    const angle = turn * 2 * Math.PI;
    return `${Math.sin(angle) * 100} ${-Math.cos(angle) * 100}`;
  };
  return `M0 0 L${at(start)} A100 100 0 ${fraction > .5 ? 1 : 0} 1 ${at(start + fraction)} Z`;
}
