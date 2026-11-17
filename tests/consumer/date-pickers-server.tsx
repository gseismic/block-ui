import {renderToString} from 'react-dom/server';
import {DatePicker,type DatePickerProps} from 'block-ui/date-picker';
import {DateRangePicker,type DateRangePickerProps} from 'block-ui/date-range-picker';
const rendered=renderToString(<DatePicker label="日期" locale="en-GB" name="date" defaultValue="2024-02-29" referenceDate="2024-02-29" />);
if(!rendered.includes('value="29/02/2024"') || !rendered.includes('name="date" value="2024-02-29"')) throw new Error('DatePicker 丢失地区显示与标准提交值的区别。');
const range=renderToString(<DateRangePicker label="范围" locale="zh-CN" nameStart="start" nameEnd="end" defaultValue={{start:'2026-11-17',end:null}} referenceDate="2026-11-17"/>);
if(!range.includes('name="start" value="2026-11-17"') || !range.includes('name="end" value=""')) throw new Error('DateRangePicker 伪造未完成范围。');
for(const [locale,date,expected] of [['en-US','2021-02-01',[5,6,7,8,9]],['en-GB','2021-02-01',[5,6,7,8]]] as const){
  const calendar=renderToString(<DatePicker label="周数" locale={locale} referenceDate={date} showWeekNumbers/>);
  const weeks=[...calendar.matchAll(/<th scope="row">(\d+)<\/th>/g)].map(match=>Number(match[1]));
  if(JSON.stringify(weeks)!==JSON.stringify(expected))throw new Error(`${locale} 的 ISO 周行号不符：${weeks}`);
}
const invalid=[
 ()=> <DatePicker {...{label:'日期',locale:'zh-CN',value:'2026-11-17'} as unknown as DatePickerProps}/>,
 ()=> <DatePicker label="日期" locale="zh-CN" defaultValue="2026-02-29"/>,
 ()=> <DatePicker label="日期" locale="zh-CN" min="2026-11-18" max="2026-11-17"/>,
 ()=> <DatePicker label="日期" locale="zh-CN" weekStartsOn={7}/>,
 ()=> <DatePicker label="日期" locale="zh-CN" disabledDates={['2026-02-30']}/>,
 ()=> <DateRangePicker label="范围" locale="zh-CN" defaultValue={{start:'2026-11-18',end:'2026-11-17'}}/>,
 ()=> <DateRangePicker {...{label:'范围',locale:'zh-CN',defaultValue:{start:null}} as unknown as DateRangePickerProps}/>,
];
for(const render of invalid){let rejected=false;try{renderToString(render());}catch(error){if(!(error instanceof TypeError || error instanceof RangeError))throw error;rejected=true;}if(!rejected)throw new Error('日期选择未拒绝非法接口。');}
// @ts-expect-error 受控日期缺少回调。
const missing:DatePickerProps={label:'日期',locale:'zh-CN',value:null};
// @ts-expect-error 范围缺少结束端点。
const partial:DateRangePickerProps={label:'范围',locale:'zh-CN',defaultValue:{start:null}};
void missing;void partial;
console.log('日期选择：2 项 SSR、7 项非法接口和受控类型检查通过。');
