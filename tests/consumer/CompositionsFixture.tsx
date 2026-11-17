import { useRef, useState } from 'react';
import { FilterBar } from 'block-ui/filter-bar';
import { DataListPanel } from 'block-ui/data-list-panel';
import { DetailPanel } from 'block-ui/detail-panel';
import { EditFormPanel } from 'block-ui/edit-form-panel';
import { FilterBarReviewFixture } from './FilterBarReviewFixture.js';

/** 专用于真实包 SSR/hydration、宿主焦点和页大小/原生 ref 集成。 */
export function CompositionsFixture() {
  const [query, setQuery] = useState(''), [filters, setFilters] = useState([{ key: 'active', label: '状态', displayValue: '生效' }]);
  const [pageSize, setPageSize] = useState(1), [result, setResult] = useState('尚未保存');
  const sink = useRef<HTMLParagraphElement>(null), form = useRef<HTMLFormElement>(null);
  return <section data-testid="composition-fixture">
    <FilterBar label="接续筛选" query={query} onQueryChange={setQuery} onSearch={() => {}} activeFilters={filters}
      onRemoveFilter={() => { setFilters([]); sink.current?.focus(); }} />
    <p ref={sink} tabIndex={-1} data-testid="composition-focus">宿主定位的结果</p>
    <DataListPanel title="接续列表" rows={[{ key: 'zero', count: 0 }]} columns={[{ key: 'count', title: '条数', field: 'count' }]}
      page={1} pageSize={pageSize} total={1} onPageChange={() => {}} pageSizeOptions={[1, 2]} onPageSizeChange={setPageSize} />
    <DetailPanel title="接续详情" sections={[{ key: 'basic', title: '摘要', items: [{ key: 'zero', label: '数量', value: 0 }] }]} />
    <EditFormPanel title="接续编辑" formRef={form} submitButtonProps={{ name: 'intent', value: 'save' }} onValuesSubmit={values => setResult(String(values.get('title')))}>
      <label>接续名称<input name="title" defaultValue="SSR 草稿" /></label>
    </EditFormPanel>
    <button type="button" onClick={() => form.current?.requestSubmit()}>通过表单 ref 提交</button>
    <output data-testid="composition-form-result">{result}</output>
    <FilterBarReviewFixture />
  </section>;
}
