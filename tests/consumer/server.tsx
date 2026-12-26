import './gallery-server.js';
import "./chart-server.js";
import './date-pickers-server.js';
import './application-navigation-server.js';
import './compositions-server.js';
import './toast-server.js';
import './file-upload-server.js';
import './modal-server.js';
import './choice-server.js';
import './data-table-server.js';
import './overlay-server.js';
import './numeric-server.js';
import './data-server.js';
import './feedback-server.js';
import './structure-server.js';
import './navigation-server.js';
import { renderToString } from 'react-dom/server';
import { Fixture } from './Fixture.js';
import { Heading, type HeadingProps } from 'block-ui/heading';
import { Grid, type GridProps } from 'block-ui/grid';
import { Avatar } from 'block-ui/avatar';
import { Badge, type BadgeProps } from 'block-ui/badge';
import { Tag, type TagProps } from 'block-ui/tag';
import { Textarea } from 'block-ui/textarea';
import { Checkbox } from 'block-ui/checkbox';
import { RadioGroup, type RadioGroupProps } from 'block-ui/radio-group';
import { Switch } from 'block-ui/switch';
import { Select, type SelectProps } from 'block-ui/select';
import { PasswordInput, type PasswordInputProps } from 'block-ui/password-input';
import { DateInput, type DateInputProps } from 'block-ui/date-input';

// 真实安装包的 SSR 单元边界：非法 JS 输入不能变成 h7 或静默猜测层级。
for (const invalid of [undefined, null, 0, 7, -1, 1.5, NaN, Infinity, '2']) {
  let rejected = false;
  try { renderToString(<Heading level={invalid as HeadingProps['level']}>无效标题</Heading>); }
  catch (error) { if (!(error instanceof RangeError) || !error.message.includes('Heading.level')) throw error; rejected = true; }
  if (!rejected) throw new Error(`Heading 未拒绝非法层级：${String(invalid)}`);
}
for (const props of [{ columns: 2, minItemWidth: 180 }, { columns: {}, minItemWidth: 0 }, { columns: 0, minItemWidth: NaN }]) {
  let rejected = false;
  try { renderToString(<Grid {...props as unknown as GridProps} />); }
  catch (error) { if (!(error instanceof TypeError) || !error.message.includes('Grid.columns')) throw error; rejected = true; }
  if (!rejected) throw new Error('Grid 未拒绝同时提供两种列模式。');
}
for (const name of [undefined, null, '', '  ']) {
  let rejected = false;
  try { renderToString(<Avatar name={name as unknown as string} />); }
  catch (error) { if (!(error instanceof TypeError) || !error.message.includes('Avatar.name')) throw error; rejected = true; }
  if (!rejected) throw new Error('Avatar未拒绝缺失或空白姓名。');
}
for (const props of [{ text: '就绪', count: 1 }, { text: 0, count: 0 }, { text: null, count: 1 }]) {
  let rejected = false;
  try { renderToString(<Badge {...props as unknown as BadgeProps} />); }
  catch (error) { if (!(error instanceof TypeError) || !error.message.includes('Badge.text')) throw error; rejected = true; }
  if (!rejected) throw new Error('Badge未拒绝同时指定两种内容。');
}
for (const count of [-1, 1.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1, 0]) {
  if (renderToString(<Badge count={count} />) !== '') throw new Error('Badge未省略无效或默认零计数。');
}
for (const props of [{ selected: false }, { selected: true }, { removable: true }, { selected: false, removable: true }]) {
  let rejected = false;
  try { renderToString(<Tag {...props as unknown as TagProps}>缺少回调</Tag>); }
  catch (error) { if (!(error instanceof TypeError) || !error.message.includes('Tag')) throw error; rejected = true; }
  if (!rejected) throw new Error('Tag未拒绝缺少必要回调的可编辑能力。');
}
const nativeTextarea = renderToString(<Textarea name="report" defaultValue={'一\n二'} />);
if (!nativeTextarea.includes('rows="3"') || !nativeTextarea.includes('一\n二') || nativeTextarea.includes('height:')) throw new Error('Textarea SSR应保留原生值/默认行数，不读取DOM尺寸。');
const autoTextarea = renderToString(<Textarea autosize minRows={2} defaultValue="摘要" />);
if (!autoTextarea.includes('rows="2"') || !autoTextarea.includes('data-autosize=""') || autoTextarea.includes('height:')) throw new Error('Textarea自动模式SSR应以minRows预留，不创建测量布局。');
for (const label of [undefined, null, '', '  ']) {
  let rejected = false;
  try { renderToString(<Checkbox label={label as unknown as string} />); }
  catch (error) { if (!(error instanceof TypeError) || !error.message.includes('Checkbox.label')) throw error; rejected = true; }
  if (!rejected) throw new Error('Checkbox未拒绝缺失或空白可见标签。');
}
for (const props of [
  { label: undefined }, { label: '  ' }, { items: null }, { items: [{ key: 0, label: '数字键' }] },
  { items: [{ key: 'a', label: '甲' }, { key: 'a', label: '乙' }] }, { items: [{ key: 'a', label: '' }] },
  { value: 0 }, { value: 'a' }, { value: 'a', defaultValue: 'a', onValueChange: () => {} }, { name: '' },
]) {
  let rejected = false;
  try { renderToString(<RadioGroup {...{ label: '单选边界', items: [{ key: 'a', label: '甲' }], ...props } as unknown as RadioGroupProps} />); }
  catch (error) { if (!(error instanceof TypeError) || !error.message.includes('RadioGroup')) throw error; rejected = true; }
  if (!rejected) throw new Error('RadioGroup未拒绝非法接口边界。');
}
const radioMarkup = renderToString(<RadioGroup label="原生单选" name="export" items={[{ key: '', label: '空键' }, { key: '0', label: '零键' }]} defaultValue="" required />);
if (!radioMarkup.startsWith('<fieldset') || !radioMarkup.includes('>原生单选</legend>') || (radioMarkup.match(/checked=""/g) ?? []).length !== 1 || !radioMarkup.includes('value=""')) throw new Error('RadioGroup SSR未保留原生字段组、空字符串键与初始选择。');
for (const label of [undefined, null, '', '  ']) {
  let rejected = false;
  try { renderToString(<Switch label={label as unknown as string} />); }
  catch (error) { if (!(error instanceof TypeError) || !error.message.includes('Switch.label')) throw error; rejected = true; }
  if (!rejected) throw new Error('Switch未拒绝缺失或空白可见标签。');
}
const switchMarkup = renderToString(<Switch label="原生开关" name="notice" defaultChecked showStateText />);
if (!switchMarkup.includes('type="checkbox"') || !switchMarkup.includes('role="switch"') || !switchMarkup.includes('checked=""') || !switchMarkup.includes('aria-hidden="true"') || switchMarkup.includes('aria-checked=')) throw new Error('Switch SSR必须保留原生checkbox与checked，不重复ARIA状态。');
const invalidSelectProps = [
  { items: null }, { items: [{ key: 0, label: '数字键' }] }, { items: [{ key: '', label: '占用空键' }] },
  { items: [{ key: 'csv', label: '甲' }, { key: 'csv', label: '乙' }] }, { items: [{ key: 'csv', label: '  ' }] },
  { placeholder: '' }, { placeholder: null }, { value: null }, { defaultValue: 0 },
  { value: 'csv' }, { value: 'csv', defaultValue: 'csv', onChange: () => {} }, { multiple: true },
];
for (const props of invalidSelectProps) {
  let rejected = false;
  try { renderToString(<Select {...{ items: [{ key: 'csv', label: 'CSV' }], ...props } as unknown as SelectProps} />); }
  catch (error) { if (!(error instanceof TypeError) || !error.message.includes('Select')) throw error; rejected = true; }
  if (!rejected) throw new Error('Select未拒绝非法接口边界。');
}
const selectMarkup = renderToString(<Select name="format" defaultValue="0" required items={[{ key: '0', label: '零值' }]} />);
if (!selectMarkup.startsWith('<select') || !selectMarkup.includes('<option value="0" selected="">零值</option>') || !selectMarkup.includes('<option value="">请选择</option>')) throw new Error('Select SSR未保留空项与字符串零默认值。');
const missingSelectMarkup = renderToString(<Select value="missing" onChange={() => {}} items={[{ key: 'csv', label: 'CSV' }]} />);
if (!missingSelectMarkup.includes('<option value="" selected="">请选择</option>') || missingSelectMarkup.includes('value="csv" selected')) throw new Error('Select缺失受控键不得暗选其他业务项。');
const listSelectMarkup = renderToString(<Select size={4} controlSize="sm" defaultValue="csv" items={[{ key: 'csv', label: 'CSV' }]} />);
if (!listSelectMarkup.includes('size="4"') || !listSelectMarkup.includes('data-control-size="sm"') || listSelectMarkup.includes('multiple=')) throw new Error('Select原生size和单选语义未保留。');
console.log(`Select SSR边界通过：${invalidSelectProps.length + 3}项。`);
const invalidPasswordProps = [
  { visible: false, defaultVisible: true, onVisibleChange: () => {} }, { visible: false },
  { visible: 'yes' }, { defaultVisible: null }, { revealLabel: '' }, { revealLabel: null }, { revealPlacement: 'left' },
];
for (const props of invalidPasswordProps) {
  let rejected = false;
  try { renderToString(<PasswordInput aria-label="测试口令" {...props as unknown as PasswordInputProps} />); }
  catch (error) { if (!(error instanceof TypeError) || !error.message.includes('PasswordInput')) throw error; rejected = true; }
  if (!rejected) throw new Error('PasswordInput 未拒绝非法显隐接口。');
}
const passwordMarkup = renderToString(<PasswordInput name="credential" defaultValue="ssr-demo" autoComplete="current-password" aria-label="测试口令" />);
if (!passwordMarkup.includes('type="password"') || !passwordMarkup.includes('type="button"') || !passwordMarkup.includes('aria-pressed="false"') || !passwordMarkup.includes('autoComplete="current-password"') || !passwordMarkup.includes('aria-controls=')) throw new Error('PasswordInput SSR 丢失原生输入/显隐语义。');
const visiblePasswordMarkup = renderToString(<PasswordInput defaultVisible aria-label="默认显示口令" />);
if (!visiblePasswordMarkup.includes('type="text"') || !visiblePasswordMarkup.includes('aria-pressed="true"')) throw new Error('PasswordInput SSR 未保留默认显示。');
renderToString(<PasswordInput visible disabled aria-label="禁用受控口令" />);
const invalidDateProps = [
  ...['2023-02-29', '1900-02-29', '2026-04-31', '2026-13-01', '2026-00-01', '2026-01-00', '0000-01-01', '10000-01-01', '2026-1-01', '2026-11-16T00:00:00Z', null, 0].map(value => ({ defaultValue: value })),
  { value: '2024-02-29', defaultValue: '2024-02-29', readOnly: true },
  { min: '' }, { max: '2026-02-30' }, { min: '2026-12-01', max: '2026-11-01' },
  ...[0, -1, NaN, Infinity, '2'].map(step => ({ step })),
];
for (const props of invalidDateProps) {
  let rejected = false;
  try { renderToString(<DateInput {...props as unknown as DateInputProps} />); }
  catch (error) { if (!(error instanceof TypeError) || !error.message.includes('DateInput')) throw error; rejected = true; }
  if (!rejected) throw new Error('DateInput 未拒绝非法日期或约束。');
}
for (const value of ['0001-01-01', '2000-02-29', '2024-02-29', '9999-12-31', ''] as const) {
  const html = renderToString(<DateInput name="date" defaultValue={value} />);
  if (!html.includes('type="date"') || !html.includes(`value="${value}"`)) throw new Error('DateInput SSR 未保留日期原值。');
}
const outOfRange = renderToString(<DateInput value="2026-11-16" min="2026-12-01" readOnly step="any" />);
if (!outOfRange.includes('value="2026-11-16"') || !outOfRange.includes('min="2026-12-01"')) throw new Error('DateInput 不得裁剪合法越界值。');
console.log(`PasswordInput SSR边界通过：${invalidPasswordProps.length + 3}项；DateInput SSR边界通过：${invalidDateProps.length + 6}项。`);
export const markup = renderToString(<Fixture />);

// 表单基础批次：实际安装包的接口拒绝与SSR语义。
const foundations = await Promise.all([import('block-ui/number-input'), import('block-ui/time-input'), import('block-ui/form-field'), import('block-ui/form')]);
const [{NumberInput}, {TimeInput}, {FormField}, {Form}] = foundations;
import type { ReactNode } from 'react';
import type { NumberInputProps } from 'block-ui/number-input';
import type { TimeInputProps } from 'block-ui/time-input';
import type { FormFieldProps, FormFieldControlProps } from 'block-ui/form-field';
import type { FormProps } from 'block-ui/form';
const invalidFoundations: [string, (props: object) => ReactNode, object[]][] = [
  ['NumberInput', props => <NumberInput {...props as NumberInputProps} />, [
    {defaultValue: 1}, {defaultValue: '1e3'}, {value: '1'}, {value: '1',defaultValue:'2',onValueChange(){}}, {min:'2',max:'1'}, {step:'0'}, {step:'-0.1'}, {max:Infinity}, {fractionDigits:-1}, {fractionDigits:21}, {fractionDigits:1.5}, {incrementLabel:''}, {defaultValue:'9'.repeat(1001)},
  ]],
  ['TimeInput', props => <TimeInput {...props as TimeInputProps} />, [
    {defaultValue:'24:00'}, {defaultValue:'23:59:60'}, {defaultValue:'9:30'}, {defaultValue:'09:30:00.1'}, {defaultValue:null}, {value:'09:30',defaultValue:'10:00',readOnly:true}, {min:'22:00',max:'06:00'}, {stepSeconds:0}, {stepSeconds:0.5}, {stepSeconds:86401}, {stepSeconds:'60'}, {min:''}, {allowOvernight:'yes'},
  ]],
  ['FormField', props => <FormField {...{label:'名称',controlId:'ssr-field',children:(control:FormFieldControlProps)=><input {...control} />,...props} as FormFieldProps} />, [{label:''},{controlId:'含 空白'},{controlId:''},{children:'节点'},{as:'section'},{labelPosition:'bottom'}]],
  ['Form', props => <Form {...props as FormProps} />, [{errorSummary:[{fieldId:'x',message:''}]}, {errorSummary:[{fieldId:'x',message:'错'},{fieldId:'x',message:'错'}]}, {summaryTitle:''}, {layout:'unknown'}]],
];
let foundationRejected = 0;
for (const [name, render, invalid] of invalidFoundations) for (const props of invalid) {
  let rejected = false;
  try { renderToString(render(props)); } catch(error) { if (!(error instanceof TypeError) || !error.message.includes(name)) throw error; rejected = true; }
  if (!rejected) throw new Error(name+'没有拒绝非法接口'); foundationRejected++;
}
const numberSSR = renderToString(<NumberInput name="exact" defaultValue="9007199254740993.995" grouping fractionDigits={2} showSteppers />);
if (!numberSSR.includes('value="9,007,199,254,740,994.00"') || !numberSSR.includes('name="exact" value="9007199254740993.995"') || !numberSSR.includes('inputMode="decimal"')) throw new Error('NumberInput显示格式改变了提交精度或原生输入');
for (const time of ['00:00','23:59:59',''] as const) if (!renderToString(<TimeInput defaultValue={time} stepSeconds={1} />).includes(`value="${time}"`)) throw new Error('TimeInput SSR丢失值');
renderToString(<TimeInput min="22:00" max="06:00" allowOvernight defaultValue="23:00" />);
const fieldSSR = renderToString(<FormField label="名称" controlId="ssr-linked" required description="说明" error="错误">{control => <input {...control} />}</FormField>);
if (!fieldSSR.includes('for="ssr-linked"') || !fieldSSR.includes('aria-describedby="ssr-linked-description ssr-linked-error"') || !fieldSSR.includes('aria-invalid="true"')) throw new Error('FormField SSR关联丢失');
const groupSSR = renderToString(<FormField as="fieldset" label="组" controlId="ssr-group" disabled>{control => <div {...control} />}</FormField>);
if (!groupSSR.includes('<legend') || !groupSSR.includes('aria-labelledby="ssr-group-label"')) throw new Error('FormField组语义丢失');
const formSSR=renderToString(<Form submitting action="/native" method="post" errorSummary={[{fieldId:'名称:x',message:'修正名称'}]}><input name="name" /></Form>);
if (!formSSR.includes('aria-busy="true"') || !formSSR.includes('method="post"') || !formSSR.includes('href="#%E5%90%8D%E7%A7%B0%3Ax"')) throw new Error('Form SSR丢失原生属性或摘要');
console.log(`表单基础SSR：${foundationRejected}项非法接口拒绝及8项语义检查通过。`);
