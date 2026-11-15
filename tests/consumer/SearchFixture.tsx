import { useRef, useState } from 'react';
import { SearchField } from 'block-ui/search-field';
import { Button } from 'block-ui/button';

export function SearchFixture() {
  const [query, setQuery] = useState('受控默认');
  const [searches, setSearches] = useState(0);
  const [last, setLast] = useState('');
  const [changes, setChanges] = useState(0);
  const [submits, setSubmits] = useState(0);
  const [loading, setLoading] = useState(true);
  const [cancelReset, setCancelReset] = useState(false);
  const [defaultQuery, setDefaultQuery] = useState('默认查询');
  const [composition, setComposition] = useState('');
  const [refTags, setRefTags] = useState('');
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const search = (id: string) => (value: string) => {
    setLast(JSON.stringify({ id, value })); setSearches(n => n + 1);
  };
  return <section aria-label="搜索组件验证">
    <form id="search-form" onSubmit={event => { event.preventDefault(); setSubmits(n => n + 1); }}
      onReset={event => { if (cancelReset) event.preventDefault(); }}>
      <label htmlFor="free-search">非受控搜索</label>
      <SearchField id="free-search" name="searchTerm" defaultValue={defaultQuery} allowClear onSearch={search('free')}
        ref={rootRef} inputRef={inputRef} onValueChange={() => setChanges(n => n + 1)}
        onCompositionStart={() => setComposition(value => `${value}start;`)}
        onCompositionEnd={() => setComposition(value => `${value}end;`)} />
      <SearchField aria-label="受控搜索" name="controlled" value={query} onValueChange={setQuery} allowClear onSearch={search('controlled')} />
      <Button type="submit">外层真正提交</Button>
      <Button type="reset">重置搜索表单</Button>
    </form>
    <label><input type="checkbox" checked={cancelReset} onChange={event => setCancelReset(event.currentTarget.checked)} />取消搜索重置</label>
    <button onClick={() => setDefaultQuery('新默认词')}>更新默认词</button>
    <button onClick={() => {
      inputRef.current?.focus(); setRefTags(`${rootRef.current?.tagName}/${inputRef.current?.tagName}`);
    }}>聚焦搜索输入</button>
    <SearchField aria-label="加载搜索" defaultValue="加载默认" loading={loading} allowClear onSearch={search('loading')} />
    <button onClick={() => setLoading(value => !value)}>切换搜索加载</button>
    <SearchField aria-label="禁用搜索" defaultValue="禁用值" disabled allowClear onSearch={search('disabled')} />
    <SearchField aria-label="只读搜索" value="只读值" readOnly allowClear onSearch={search('readonly')} />
    <SearchField aria-label="约束搜索" required pattern="[A-Z]{2,}" onSearch={search('validity')} />
    <SearchField aria-label="取消键盘搜索" onKeyDown={event => event.preventDefault()} onSearch={search('cancelled')} />
    <fieldset disabled><legend>禁用字段组</legend><SearchField aria-label="字段组搜索" defaultValue="字段组" onSearch={search('fieldset')} /></fieldset>
    <form id="external-search-form" />
    <SearchField aria-label="外部关联搜索" form="external-search-form" defaultValue="外部默认" onSearch={search('external')} />
    <Button type="reset" form="external-search-form">重置外部搜索</Button>
    <span data-testid="search-count">{searches}</span>
    <span data-testid="search-last">{last}</span>
    <span data-testid="search-changes">{changes}</span>
    <span data-testid="search-submits">{submits}</span>
    <span data-testid="search-composition">{composition}</span>
    <span data-testid="search-ref-tags">{refTags}</span>
  </section>;
}
