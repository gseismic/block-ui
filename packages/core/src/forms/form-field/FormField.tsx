import { forwardRef, type FieldsetHTMLAttributes, type HTMLAttributes, type Ref } from 'react';
import { classNames } from '../../internal/utils/class-names.js';
import type { FormFieldControlProps, FormFieldProps } from './types.js';

/** 关联属性由调用者应用到实际控件，不克隆未知节点。 */
export const FormField = forwardRef<HTMLDivElement | HTMLFieldSetElement, FormFieldProps>(function FormField(
  { as: Tag = 'div', label, controlId, description, error, invalid, required, describedBy,
    labelPosition = 'top', children, className, style, partClassNames, partStyles, ...native }, ref,
) {
  if (Tag !== 'div' && Tag !== 'fieldset') throw new TypeError('FormField: as必须是div或fieldset');
  if (typeof label !== 'string' || !label.trim()) throw new TypeError('FormField: label必须是非空字符串');
  if (typeof controlId !== 'string' || !controlId || /\s/.test(controlId)) throw new TypeError('FormField: controlId必须非空且不能含空白');
  if (typeof children !== 'function') throw new TypeError('FormField: children必须是接收关联属性的函数');
  if (labelPosition !== 'top' && labelPosition !== 'start') throw new TypeError('FormField: labelPosition必须是top或start');
  const descriptionId = description ? controlId + '-description' : undefined, errorId = error ? controlId + '-error' : undefined;
  const ids = [...new Set([...(describedBy?.split(/\s+/) ?? []), descriptionId, errorId].filter(Boolean))].join(' ') || undefined;
  const isInvalid = Boolean(error) || invalid || undefined;
  const props: FormFieldControlProps = { id: controlId, 'aria-describedby': ids, 'aria-invalid': isInvalid };
  if (Tag === 'fieldset') props['aria-labelledby'] = controlId + '-label';
  else props.required = required;
  const labelClass = classNames('bu-form-field__label', partClassNames?.label);
  const labelContent = <>{label}{required && <span aria-hidden="true"> *</span>}</>;
  const content = <>
    {Tag === 'fieldset'
      ? <legend id={controlId + '-label'} className={labelClass} style={partStyles?.label}>{labelContent}</legend>
      : <label htmlFor={controlId} className={labelClass} style={partStyles?.label}>{labelContent}</label>}
    <div className={classNames('bu-form-field__control', partClassNames?.control)} style={partStyles?.control}>
      {children(props)}
      {description && <p id={descriptionId} className={classNames('bu-form-field__description', partClassNames?.description)} style={partStyles?.description}>{description}</p>}
      {error && <p id={errorId} className={classNames('bu-form-field__error', partClassNames?.error)} style={partStyles?.error}>{error}</p>}
    </div>
  </>;
  const root = { className: classNames('bu-form-field', className), style, 'data-label-position': labelPosition, 'data-invalid': isInvalid };
  // 解构rest后TS不能保留as与原生事件目标的关联；仅在已判定的分支恢复目标类型。
  return Tag === 'fieldset'
    ? <fieldset {...native as FieldsetHTMLAttributes<HTMLFieldSetElement>} {...root} ref={ref as Ref<HTMLFieldSetElement>}>{content}</fieldset>
    : <div {...native as HTMLAttributes<HTMLDivElement>} {...root} ref={ref as Ref<HTMLDivElement>}>{content}</div>;
});
