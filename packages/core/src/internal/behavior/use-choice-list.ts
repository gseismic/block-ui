import { useLayoutEffect, useState, type RefObject } from 'react';
import { collectionKeys, keyId } from '../utils/collection-keys.js';
import type { ChoiceItem } from './choice-types.js';

export function useChoiceList(items: readonly ChoiceItem[], query: string, filter: 'contains' | 'none', open: boolean, id: string,
  input: RefObject<HTMLInputElement | null>, preferred: string | null) {
  collectionKeys(items, undefined, '选择列表 items');
  if (!['contains', 'none'].includes(filter) || typeof query !== 'string' || items.some(item => typeof item.label !== 'string' || !item.label.trim())) throw new TypeError('选择列表需要合法 filter、搜索词和非空 label。');
  const visible = filter === 'none' ? items : items.filter(item => item.label.toLowerCase().includes(query.toLowerCase()));
  const enabled = visible.filter(item => !item.disabled).map(item => item.key), [activeKey, setActive] = useState<string | null>(null);
  const active = activeKey !== null && enabled.includes(activeKey) ? activeKey : preferred !== null && enabled.includes(preferred) ? preferred : enabled[0] ?? null;
  const optionId = (key: string) => `${id}-option-${keyId(key)}`;
  useLayoutEffect(() => { if (open && active !== null) input.current?.ownerDocument.getElementById(optionId(active))?.scrollIntoView({ block: 'nearest' }); }, [open, active, id, input]);
  return { visible, active, setActive, optionId, move: (direction: 1 | -1, opening: boolean) => {
    const current = active === null ? -1 : enabled.indexOf(active);
    setActive(opening ? direction === 1 ? enabled[0] ?? null : enabled.at(-1) ?? null : enabled[(current + direction + enabled.length) % enabled.length] ?? null);
  } };
}
