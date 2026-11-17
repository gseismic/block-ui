import { renderToString } from 'react-dom/server';
import type { ReactNode } from 'react';
import { FilterBar } from 'block-ui/filter-bar';
import { DataListPanel } from 'block-ui/data-list-panel';
import { DetailPanel } from 'block-ui/detail-panel';
import { EditFormPanel } from 'block-ui/edit-form-panel';

let assertions = 0;
function check(condition: boolean, message: string) { assertions++; if (!condition) throw new Error(message); }
function reject(render: () => ReactNode, message: string) {
  let threw = false; try { renderToString(render()); } catch { threw = true; } check(threw, message);
}
const filter = renderToString(<FilterBar query="月报" onQueryChange={() => {}} onSearch={() => {}} activeFilters={[{ key: 'status', label: '状态', displayValue: '就绪' }]} />);
check(filter.includes('type="search"') && filter.includes('状态') && !filter.includes('<form') && !filter.includes('bu-tag__remove'), 'FilterBar 语义或默认动作错误。');
reject(() => <FilterBar query="" onQueryChange={() => {}} onSearch={() => {}} activeFilters={[{ key: 'a', label: '甲', displayValue: '' }, { key: 'a', label: '乙', displayValue: '' }]} />, 'FilterBar 未拒绝重复条件。');
const rows = [{ key: 'a', title: '唯一旧行', count: 0 }], columns = [{ key: 'count', title: '数量', field: 'count', sortable: true }] as const;
const base = { title: '数据区域', rows, columns, page: 2, pageSize: 2, total: 4, onPageChange: () => {} };
const content = renderToString(<DataListPanel {...base} tableProps={{ caption: '当前页数据' }} />);
check(content.includes('当前页数据') && content.includes('>0</td>'), 'DataListPanel 二次切片或丢失零值。');
const refreshed = renderToString(<DataListPanel {...base} isRefreshing />);
check(refreshed.includes('>0</td>') && refreshed.includes('aria-busy="true"') && refreshed.includes('正在刷新'), '刷新没有保留旧数据。');
const failed = renderToString(<DataListPanel {...base} loadState="error" onRetry={() => {}} />);
check(!failed.includes('>0</td>') && failed.includes('载入失败') && failed.includes('重试'), '错误状态泄漏旧行或隐藏重试。');
const loading = renderToString(<DataListPanel {...base} loadState="loading" />);
check(!loading.includes('>0</td>') && loading.includes('正在载入记录'), '首次载入泄漏旧行。');
const emptyPage = renderToString(<DataListPanel {...base} rows={[]} total={1} />).replaceAll('<!-- -->', '');
check(emptyPage.includes('超出范围') && emptyPage.includes('上一页') && emptyPage.includes('暂无结果'), '空页没有保留恢复入口。');
reject(() => <DataListPanel {...base} page={0} />, 'DataListPanel 未拒绝非法页码。');
const sections = [{ key: 'basic', title: '基本信息', items: [{ key: 'zero', label: '数量', value: 0 }] }, { key: 'empty', title: '隐藏空节', items: [] }];
const detail = renderToString(<DetailPanel title="详情" sections={sections} emptySections="hide" />);
check(detail.includes('>0</dd>') && !detail.includes('隐藏空节') && !detail.includes('编辑'), '详情零值、空节或默认动作错误。');
const custom = renderToString(<DetailPanel title="详情" sections={[sections[1]!]} emptySections="hide" renderSection={() => <p>特殊内容</p>} />);
check(custom.includes('特殊内容') && custom.includes('隐藏空节'), '自定义空字段节被错误隐藏。');
const nullContent = renderToString(<DetailPanel title="详情" sections={[sections[0]!]} renderSection={() => null} />);
check(!nullContent.includes('数量'), 'null renderer 被错误替换成默认字段。');
check(!renderToString(<DetailPanel title="详情" sections={sections} loadState="error" />).includes('基本信息'), '详情失败仍显示旧内容。');
reject(() => <DetailPanel title="详情" sections={[sections[0]!, sections[0]!]} />, 'DetailPanel 未拒绝重复节。');
reject(() => <DetailPanel title="详情" sections={[]} sectionGap={-1} />, 'DetailPanel 未拒绝非法间距。');
const edit = renderToString(<EditFormPanel title="编辑" submitting errorSummary={[{ fieldId: 'report:name', message: '请修正名称' }]} formProps={{ method: 'post', encType: 'multipart/form-data' }} submitButtonProps={{ name: 'intent', value: 'save' }}><input id="report:name" name="title" defaultValue="月报" /></EditFormPanel>);
check((edit.match(/<form\b/g) ?? []).length === 1 && edit.includes('multipart/form-data') && edit.includes('name="intent"') && edit.includes('value="save"'), '编辑表单或原生提交属性错误。');
check(edit.includes('href="#report%3Aname"') && edit.includes('aria-busy="true"') && !edit.includes('取消'), '错误定位、忙碌或默认取消动作错误。');
check(!/<input[^>]*disabled/.test(edit), '提交期间错误禁用字段将丢失 FormData。');
reject(() => <EditFormPanel title="编辑" contentWidth={0}><input /></EditFormPanel>, 'EditFormPanel 未拒绝非法宽度。');
console.log(`通用场景 SSR：${assertions} 项状态、原生语义与非法输入断言通过。`);
