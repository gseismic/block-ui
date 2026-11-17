import { useEffect, useRef, useState } from 'react';
import { FilterBar } from 'block-ui/filter-bar';

/** 模拟先显示 loading、期间多次渲染、最后才确认删除的宿主。 */
export function FilterBarReviewFixture() {
  const [query, setQuery] = useState(''), [filters, setFilters] = useState([
    { key: 'department', label: '部门', displayValue: '财务部' }, { key: 'status', label: '状态', displayValue: '已就绪' },
  ]);
  const [loading, setLoading] = useState(false), [revision, setRevision] = useState(0), [moveFocus, setMoveFocus] = useState(false);
  const sink = useRef<HTMLInputElement>(null), timers = useRef(new Set<ReturnType<typeof setTimeout>>());
  useEffect(() => () => { timers.current.forEach(clearTimeout); }, []);
  function later(callback: () => void, delay: number) {
    const timer = setTimeout(() => { timers.current.delete(timer); callback(); }, delay);
    timers.current.add(timer);
  }
  return <section data-testid="filter-bar-review-fixture">
    <FilterBar label="异步生效条件" searchLabel="异步条件搜索" query={query} onQueryChange={setQuery} onSearch={() => {}} activeFilters={filters} loading={loading}
      onBlurCapture={event => { event.currentTarget.dataset.hostBlurs = String(Number(event.currentTarget.dataset.hostBlurs ?? 0) + 1); }}
      onRemoveFilter={key => {
        if (loading) return;
        setLoading(true);
        later(() => setRevision(value => value + 1), 100);
        later(() => setRevision(value => value + 1), 250);
        later(() => { setFilters(items => items.filter(item => item.key !== key)); setLoading(false); }, 500);
        if (moveFocus) sink.current?.focus();
      }} />
    <label><input type="checkbox" checked={moveFocus} onChange={event => setMoveFocus(event.currentTarget.checked)} />宿主主动定位其他字段</label>
    <input ref={sink} aria-label="异步流程其他字段" />
    <output data-testid="filter-review-revision">{revision}</output>
  </section>;
}
