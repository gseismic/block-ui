import type { CSSProperties, FormEvent, FormHTMLAttributes, Ref } from 'react';
export type FormError = { fieldId: string; message: string };
export type FormStyle = CSSProperties & { '--bu-form-gap'?: string | undefined; '--bu-form-label-width'?: string | undefined };
export type FormProps = Omit<FormHTMLAttributes<HTMLFormElement>, 'style' | 'dangerouslySetInnerHTML'> & {
  onValuesSubmit?: ((values: FormData, event: FormEvent<HTMLFormElement>) => void) | undefined;
  submitting?: boolean | undefined;
  errorSummary?: readonly FormError[] | undefined;
  summaryTitle?: string | undefined;
  summaryRef?: Ref<HTMLDivElement> | undefined;
  layout?: 'vertical' | 'inline' | undefined;
  style?: FormStyle | undefined;
  partClassNames?: Partial<Record<'summary' | 'fields', string>> | undefined;
  partStyles?: Partial<Record<'summary' | 'fields', CSSProperties>> | undefined;
};
