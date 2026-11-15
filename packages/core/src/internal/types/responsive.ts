export type Breakpoint = 'base' | 'sm' | 'md' | 'lg';

/** 缺省点沿用前一个有效点；对象只表达样式，不参与窗口状态。 */
export type ResponsiveValue<T> = T | Readonly<Partial<Record<Breakpoint, T | undefined>>>;
