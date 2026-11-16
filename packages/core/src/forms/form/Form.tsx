import { forwardRef, useId } from 'react';
import { classNames } from '../../internal/utils/class-names.js';
import type { FormProps } from './types.js';

/** 保留原生验证、字段和提交来源；不持有业务值或执行网络请求。 */
export const Form = forwardRef<HTMLFormElement, FormProps>(function Form(
  { onSubmit, onValuesSubmit, submitting = false, errorSummary = [], summaryTitle = '请检查以下字段',
    summaryRef, layout = 'vertical', className, children, partClassNames, partStyles, ...native }, ref,
) {
  if (!Array.isArray(errorSummary) || errorSummary.some(item => !item || typeof item.fieldId !== 'string' || !item.fieldId || /\s/.test(item.fieldId) || typeof item.message !== 'string' || !item.message.trim()) || new Set(errorSummary.map(item => item.fieldId)).size !== errorSummary.length) throw new TypeError('Form: 错误摘要需要唯一fieldId和非空message');
  if (typeof summaryTitle !== 'string' || !summaryTitle.trim()) throw new TypeError('Form: summaryTitle必须非空');
  if (layout !== 'vertical' && layout !== 'inline') throw new TypeError('Form: layout必须是vertical或inline');
  const titleId = useId();
  return <form {...native} ref={ref} className={classNames('bu-form', className)} aria-busy={submitting || native['aria-busy']}
    onSubmit={event => {
      if (submitting) { event.preventDefault(); return; }
      onSubmit?.(event);
      if (event.defaultPrevented || !onValuesSubmit) return;
      event.preventDefault();
      const form = event.currentTarget;
      const Constructor = form.ownerDocument.defaultView?.FormData ?? FormData;
      const submitter = (event.nativeEvent as SubmitEvent).submitter;
      onValuesSubmit(new Constructor(form, submitter), event);
    }}>
    {errorSummary.length > 0 && <div ref={summaryRef} tabIndex={-1} role="alert" aria-labelledby={titleId}
      className={classNames('bu-form__summary', partClassNames?.summary)} style={partStyles?.summary}>
      <p id={titleId}>{summaryTitle}</p>
      <ul>{errorSummary.map(item => <li key={item.fieldId}><a href={'#' + encodeURIComponent(item.fieldId)} onClick={event => {
        const field = event.currentTarget.ownerDocument.getElementById(item.fieldId);
        if (field) { event.preventDefault(); field.focus(); field.scrollIntoView({ block: 'nearest' }); }
      }}>{item.message}</a></li>)}</ul>
    </div>}
    <div className={classNames('bu-form__fields', partClassNames?.fields)} style={partStyles?.fields} data-layout={layout}>{children}</div>
  </form>;
});
