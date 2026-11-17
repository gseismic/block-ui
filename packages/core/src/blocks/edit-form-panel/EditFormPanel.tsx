import { forwardRef } from 'react';
import { PageHeader } from '../../navigation/page-header/index.js';
import { Form } from '../../forms/form/index.js';
import { Button } from '../../actions/button/index.js';
import { classNames } from '../../internal/utils/class-names.js';
import type { EditFormPanelProps } from './types.js';

/** 编辑工作流容器，字段值、验证结果、确认和持久化均由宿主提供。 */
export const EditFormPanel = forwardRef<HTMLElement, EditFormPanelProps>(function EditFormPanel(
  { title, subtitle, headingLevel = 2, children, onValuesSubmit, onCancel, submitting = false, submitLabel = '保存', cancelLabel = '取消', errorSummary,
    summaryRef, formRef, formProps, submitButtonProps, contentWidth = 640, actionsAlign = 'end', stickyActions = false, submitVariant = 'solid',
    partStyles, partClassNames, className, style, ...native }, ref,
) {
  if ([submitLabel, cancelLabel].some(value => typeof value !== 'string' || !value.trim()) || !['start', 'center', 'end'].includes(actionsAlign)) throw new TypeError('EditFormPanel 的操作名称或对齐配置无效。');
  if (!Number.isFinite(contentWidth) || contentWidth <= 0) throw new RangeError('EditFormPanel.contentWidth 必须是正有限数。');
  return <section {...native} ref={ref} aria-label={native['aria-label'] ?? (native['aria-labelledby'] ? undefined : title)} aria-busy={submitting || native['aria-busy']}
    className={classNames('bu-edit-form-panel', className)} style={{ '--bu-edit-form-panel-content-width': `${contentWidth}px`, ...style }}>
    <PageHeader title={title} subtitle={subtitle} headingLevel={headingLevel} className={partClassNames?.header} style={partStyles?.header} />
    <Form {...formProps} ref={formRef} onValuesSubmit={onValuesSubmit} submitting={submitting} errorSummary={errorSummary} summaryRef={summaryRef}
      className={classNames('bu-edit-form-panel__form', formProps?.className, partClassNames?.form)} style={{ ...formProps?.style, ...partStyles?.form }}>
      <div className={classNames('bu-edit-form-panel__fields', partClassNames?.fields)} style={partStyles?.fields}>{children}</div>
      <div className={classNames('bu-edit-form-panel__actions', partClassNames?.actions)} style={partStyles?.actions} data-align={actionsAlign} data-sticky={stickyActions || undefined}>
        {onCancel && <Button type="button" variant="outline" disabled={submitting} onClick={onCancel}>{cancelLabel}</Button>}
        <Button {...submitButtonProps} type="submit" variant={submitVariant} disabled={submitting} loading={submitting} loadingLabel="正在保存">{submitLabel}</Button>
      </div>
    </Form>
  </section>;
});
