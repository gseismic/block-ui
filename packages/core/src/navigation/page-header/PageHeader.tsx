import { forwardRef, useId } from 'react';
import { Heading } from '../../typography/heading/index.js';
import { Breadcrumb } from '../breadcrumb/index.js';
import { classNames } from '../../internal/utils/class-names.js';
import type { PageHeaderProps } from './types.js';

/** 页面标题和宿主操作分区，布局不隐式引入业务按钮或请求。 */
export const PageHeader = forwardRef<HTMLElement, PageHeaderProps>(function PageHeader(
  { title, subtitle, breadcrumbs, breadcrumbLabel = '页面路径', onNavigate, headingLevel = 1, actions, actionsLabel = '页面操作', status,
    align = 'start', sticky = false, separator = true, partStyles, partClassNames, className, ...native }, ref,
) {
  const titleId = useId();
  if (typeof title !== 'string' || !title.trim()) throw new TypeError('PageHeader.title 必须是非空字符串。');
  if (subtitle !== undefined && typeof subtitle !== 'string') throw new TypeError('PageHeader.subtitle 必须是字符串。');
  if (breadcrumbs !== undefined && !Array.isArray(breadcrumbs)) throw new TypeError('PageHeader.breadcrumbs 必须是数组。');
  if (typeof actionsLabel !== 'string' || !actionsLabel.trim() || !['start', 'center', 'end'].includes(align)) throw new TypeError('PageHeader 的操作名称或对齐配置无效。');
  return <header {...native} ref={ref} aria-labelledby={native['aria-labelledby'] ?? titleId}
    className={classNames('bu-page-header', className)} data-align={align} data-sticky={sticky ? '' : undefined} data-separator={separator ? '' : undefined}>
    {Boolean(breadcrumbs?.length) && <div className={classNames('bu-page-header__breadcrumbs',partClassNames?.breadcrumbs)} style={partStyles?.breadcrumbs}>
      <Breadcrumb label={breadcrumbLabel} items={breadcrumbs!} onNavigate={onNavigate} />
    </div>}
    <div className="bu-page-header__body"><div className="bu-page-header__text"><div className="bu-page-header__title-row">
      <Heading id={titleId} level={headingLevel} scale="page" align={align} className={partClassNames?.heading} style={partStyles?.heading}>{title}</Heading>
      {status !== undefined && status !== null && status !== false && <div className={classNames('bu-page-header__status',partClassNames?.status)} style={partStyles?.status}>{status}</div>}
    </div>{subtitle !== undefined && <p className={classNames('bu-page-header__subtitle',partClassNames?.subtitle)} style={partStyles?.subtitle}>{subtitle}</p>}</div>
      {actions !== undefined && actions !== null && actions !== false && <div role="group" aria-label={actionsLabel}
        className={classNames('bu-page-header__actions',partClassNames?.actions)} style={partStyles?.actions}>{actions}</div>}
    </div>
  </header>;
});
