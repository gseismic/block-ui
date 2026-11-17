import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';

export type AppShellStyle = CSSProperties & Partial<Record<`--bu-app-shell-${'bg' | 'fg' | 'navigation-width' | 'header-height' | 'content-max-width'}`, string>>;
type NavigationState =
  | { navigationOpen?: undefined; defaultNavigationOpen?: boolean | undefined }
  | { navigationOpen: boolean; defaultNavigationOpen?: never; onNavigationChange: (open: boolean) => void };
export type AppShellProps = Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'style' | 'dangerouslySetInnerHTML'> & NavigationState & {
  children: ReactNode;
  header?: ReactNode;
  navigation?: ReactNode;
  footer?: ReactNode;
  mobileNavigation?: 'collapse' | 'slot' | undefined;
  mobileNavigationContent?: ReactNode;
  onNavigationChange?: ((open: boolean) => void) | undefined;
  navigationLabel?: string | undefined;
  navigationToggleLabel?: string | undefined;
  skipLabel?: string | undefined;
  mainId?: string | undefined;
  navigationWidth?: number | string | undefined;
  headerHeight?: number | string | undefined;
  contentMaxWidth?: number | string | undefined;
  style?: AppShellStyle | undefined;
};
