import { useRef, useState } from 'react';
import { Textarea } from 'block-ui/textarea';

export function TextareaFixture() {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [draft, setDraft] = useState('初稿');
  const [result, setResult] = useState('');
  const [cancel, setCancel] = useState(false);
  const [narrow, setNarrow] = useState(false);
  const [mounted, setMounted] = useState(true);
  const [auto, setAuto] = useState(true);
  const [manual, setManual] = useState(false);
  const [autoDraft, setAutoDraft] = useState('短文');
  return <section aria-label="多行输入测试">
    <form id="textarea-form" onSubmit={event => { event.preventDefault(); setResult(String(new FormData(event.currentTarget).get('report'))); }}
      onReset={event => { if (cancel) event.preventDefault(); }}>
      <label htmlFor="textarea-native">报告原文</label><Textarea ref={ref} id="textarea-native" name="report" defaultValue={'第一行\n第二行'} required minLength={3} maxLength={12} />
      <button type="submit">提交多行表单</button><button type="reset">重置多行表单</button>
    </form>
    <label><input type="checkbox" checked={cancel} onChange={event => setCancel(event.currentTarget.checked)} />取消多行重置</label>
    <button onClick={() => { ref.current?.focus(); ref.current?.setSelectionRange(1, 3); setResult(ref.current?.tagName ?? ''); }}>读取多行引用与选区</button>
    <output data-testid="textarea-result">{result}</output>
    <Textarea aria-label="受控原文" value={draft} onChange={event => setDraft(event.currentTarget.value)} onCompositionStart={() => setResult('composition-start')} onCompositionEnd={() => setResult('composition-end')} />
    <output data-testid="textarea-draft">{draft}</output><button onClick={() => setDraft('宿主更新\n新行')}>更新受控原文</button>
    <Textarea aria-label="只读原文" value="只读" readOnly /><Textarea aria-label="禁用原文" value="禁用" disabled />
    <fieldset disabled><Textarea aria-label="字段组原文" defaultValue="字段组" /></fieldset>
    <div style={{ width: narrow ? 180 : 360 }} data-testid="textarea-width">
      <Textarea aria-label="自动原文" autosize minRows={2} maxRows={5} value={autoDraft} onChange={event => setAutoDraft(event.currentTarget.value)} style={{ fontSize: 16, lineHeight: '24px' }} />
    </div>
    <button onClick={() => setNarrow(value => !value)}>切换多行容器宽度</button><button onClick={() => setAutoDraft('宿主更新\n第二行\n第三行\n第四行')}>程序更新自动原文</button>
    <Textarea aria-label="外部表单原文" form="textarea-form" autosize minRows={2} maxRows={5} defaultValue="默认" style={{ fontSize: 16, lineHeight: '24px' }} />
    <Textarea aria-label="占位自动原文" placeholder={'占位一\n占位二\n占位三\n占位四'} autosize minRows={2} maxRows={5} style={{ fontSize: 16, lineHeight: '24px' }} />
    <Textarea aria-label="自然行高原文" autosize minRows={2} maxRows={5} defaultValue={'一\n二\n三'} style={{ fontSize: 16, lineHeight: 'normal' }} />
    <Textarea aria-label="内容盒原文" autosize minRows={2} maxRows={5} defaultValue={'一\n二\n三'} style={{ boxSizing: 'content-box', width: 200, fontSize: 16, lineHeight: '24px', padding: 10, borderWidth: 2 }} />
    <Textarea aria-label="反向行数原文" autosize minRows={4} maxRows={2} defaultValue="一" style={{ fontSize: 16, lineHeight: '24px' }} />
    <Textarea aria-label="非法行数原文" rows={0} minRows={NaN} maxRows={-1} autosize defaultValue="一" style={{ fontSize: 16, lineHeight: '24px' }} />
    <button onClick={() => setMounted(value => !value)}>装卸自动原文</button><button onClick={() => setAuto(value => !value)}>开关自动高度</button><button onClick={() => setManual(value => !value)}>开关手动高度</button>
    {mounted && <Textarea aria-label="可卸载原文" autosize={auto} minRows={2} maxRows={5} defaultValue={'一\n二\n三\n四'} style={{ height: manual ? 90 : undefined, fontSize: 16, lineHeight: '24px' }} />}
    <Textarea aria-label="手动缩放原文" autosize style={{ resize: 'both', height: 100 }} />
    <Textarea aria-label="错误原文" invalid aria-describedby="textarea-error" /><span id="textarea-error">请核对说明</span>
    <Textarea aria-label="显式有效原文" invalid={false} aria-invalid="true" />
    <Textarea aria-label="填充原文" variant="filled" controlSize="sm" /><Textarea aria-label="无框原文" variant="unstyled" controlSize="lg" resize="none" />
    <Textarea aria-label="局部原文" style={{ '--bu-textarea-bg': '#6d28d9', '--bu-textarea-fg': '#fff', '--bu-textarea-radius': '6px' }} />
    <div style={{ '--bu-textarea-bg': 'red' } as import('react').CSSProperties}><Textarea aria-label="独立原文" /></div>
    <Textarea aria-label="标准样式原文" style={{ color: 'purple', borderRadius: 2 }} />
    <div data-bu-theme="dark"><Textarea aria-label="深色原文" /></div><Textarea aria-label="反向原文" dir="rtl" defaultValue="方向" />
  </section>;
}
