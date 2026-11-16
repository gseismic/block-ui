import type { CSSProperties, HTMLAttributes, MouseEvent, ReactNode } from 'react';
import type { ControlSize, Tone } from '../../internal/types/appearance.js';
export type EmptyStateAction = {key:string; label:string; disabled?: boolean | undefined};
export type EmptyStateStyle = CSSProperties & Partial<Record<'--bu-empty-state-fg' | '--bu-empty-state-gap',string>>;
type ActionHandler = (key:string,event:MouseEvent<HTMLButtonElement>) => void;
type Part = 'title' | 'description' | 'illustration' | 'action';
export type EmptyStateProps = Omit<HTMLAttributes<HTMLElement>,'children' | 'title' | 'style' | 'dangerouslySetInnerHTML'> & {
  title: string;
  description?: string | undefined;
  illustration?: ReactNode;
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6 | undefined;
  size?: ControlSize | undefined;
  align?: 'start' | 'center' | 'end' | undefined;
  tone?: Tone | undefined;
  style?: EmptyStateStyle | undefined;
  partStyles?: Partial<Record<Part,CSSProperties>> | undefined;
  partClassNames?: Partial<Record<Part,string>> | undefined;
} & (
  | {action?: undefined; onAction?: ActionHandler | undefined}
  | {action: EmptyStateAction; onAction: ActionHandler}
);
