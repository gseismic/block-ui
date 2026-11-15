import { Children, forwardRef, useId, type ReactNode } from 'react';
import { classNames } from '../../internal/utils/class-names.js';
import type { CardProps } from './types.js';

function hasContent(content: ReactNode) {
  return Children.toArray(content).some(node => typeof node !== 'string' || node.length > 0);
}

/** 原生区域与标题关联；不把普通容器变成隐藏的按钮。 */
export const Card = forwardRef<HTMLElement, CardProps>(function Card(
  { title, description, actions, footer, children, headingLevel = 3, variant = 'outlined',
    padding, partStyles, partClassNames, className, style, ...native }, ref,
) {
  const id = useId();
  const titleId = `${id}-title`, descriptionId = `${id}-description`;
  const hasTitle = Boolean(title?.trim()), hasDescription = Boolean(description?.trim());
  const showActions = hasContent(actions), showFooter = hasContent(footer);
  const Heading = `h${headingLevel}` as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  const spacing = padding !== undefined && Number.isFinite(padding) && padding >= 0 ? `${padding}px` : undefined;
  return <section {...native} ref={ref}
    className={classNames('bu-card', className)} data-variant={variant}
    style={{ ...(spacing === undefined ? {} : { '--bu-card-padding': spacing }), ...style }}
    aria-labelledby={native['aria-labelledby'] ?? (native['aria-label'] === undefined && hasTitle ? titleId : undefined)}
    aria-describedby={native['aria-describedby'] ?? (hasDescription ? descriptionId : undefined)}>
    {(hasTitle || hasDescription || showActions) && <div className={classNames('bu-card__header', partClassNames?.header)} style={partStyles?.header}>
      {(hasTitle || hasDescription) && <div className="bu-card__intro">
        {hasTitle && <Heading id={titleId} className="bu-card__title">{title}</Heading>}
        {hasDescription && <p id={descriptionId} className="bu-card__description">{description}</p>}
      </div>}
      {showActions && <div className="bu-card__actions">{actions}</div>}
    </div>}
    <div className={classNames('bu-card__body', partClassNames?.body)} style={partStyles?.body}>{children}</div>
    {showFooter && <div className={classNames('bu-card__footer', partClassNames?.footer)} style={partStyles?.footer}>{footer}</div>}
  </section>;
});
