import type { CSSProperties, FieldsetHTMLAttributes, HTMLAttributes, ReactNode } from 'react';
export type FormFieldControlProps = {
  id: string;
  'aria-describedby'?: string | undefined;
  'aria-invalid'?: true | undefined;
  'aria-labelledby'?: string | undefined;
  required?: boolean | undefined;
};
export type FormFieldPart = 'label' | 'control' | 'description' | 'error';
export type FormFieldStyle = CSSProperties & {
  '--bu-form-field-gap'?: string | undefined;
  '--bu-form-field-label-width'?: string | undefined;
};
type NativeProps =
  | (Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'style' | 'dangerouslySetInnerHTML'> & { as?: 'div' | undefined; disabled?: never; form?: never; name?: never })
  | (Omit<FieldsetHTMLAttributes<HTMLFieldSetElement>, 'children' | 'style' | 'dangerouslySetInnerHTML'> & { as: 'fieldset' });
export type FormFieldProps = NativeProps & {
  label: string;
  controlId: string;
  description?: string | undefined;
  error?: string | undefined;
  invalid?: boolean | undefined;
  required?: boolean | undefined;
  describedBy?: string | undefined;
  labelPosition?: 'top' | 'start' | undefined;
  children: (controlProps: FormFieldControlProps) => ReactNode;
  style?: FormFieldStyle | undefined;
  partClassNames?: Partial<Record<FormFieldPart, string>> | undefined;
  partStyles?: Partial<Record<FormFieldPart, CSSProperties>> | undefined;
};
