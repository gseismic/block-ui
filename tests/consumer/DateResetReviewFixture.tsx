import {useState} from 'react';
import {flushSync} from 'react-dom';
import {DatePicker,type LocalDate} from 'block-ui/date-picker';
import {DateRangePicker} from 'block-ui/date-range-picker';

/** reset 回调同步刷新宿主状态；日期任务必须在渲染后继续尊重事件结果。 */
export function DateResetReviewFixture(){
  const [resets,setResets]=useState(0),[cancel,setCancel]=useState(false),[initial,setInitial]=useState<LocalDate>('2026-11-01');
  return <section data-testid="date-reset-review"><h2>日期重置的宿主更新</h2>
    <form aria-label="同步更新范围宿主" onReset={event=>{if(cancel)event.preventDefault();flushSync(()=>setResets(value=>value+1));}}>
      <DateRangePicker label="复核日期范围" locale="zh-CN" displayFormat="iso" defaultValue={{start:'2026-11-01',end:'2026-11-03'}} referenceDate="2026-11-17" nameStart="review-start" nameEnd="review-end"/>
      <button type="reset">恢复默认范围</button><label><input type="checkbox" checked={cancel} onChange={event=>setCancel(event.currentTarget.checked)}/>取消复核重置</label>
    </form>
    <form aria-label="同步更新单日期默认值" onReset={()=>flushSync(()=>setInitial('2026-11-02'))}>
      <DatePicker label="复核单日期" locale="zh-CN" displayFormat="iso" defaultValue={initial} referenceDate="2026-11-17" name="review-date"/>
      <button type="reset">更新并恢复默认日期</button>
    </form>
    <p data-testid="review-resets">{resets}</p>
  </section>;
}
