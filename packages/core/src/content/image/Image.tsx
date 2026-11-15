import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { classNames } from '../../internal/utils/class-names.js';
import type { ImageProps } from './types.js';

const positive = (value: number | undefined) => value !== undefined && Number.isFinite(value) && value > 0 ? value : undefined;

const ImageFrame = forwardRef<HTMLImageElement, ImageProps>(function ImageFrame(
  { src, alt, srcSet, sizes, width, height, aspectRatio, fit = 'cover', loading = 'lazy', fallback,
    className, style, imageStyle, onLoad, onError, ...native }, ref,
) {
  const image = useRef<HTMLImageElement>(null);
  const [failed, setFailed] = useState(false);
  const source = src.trim() ? src : undefined;
  const candidates = srcSet?.trim() ? srcSet : undefined;
  const broken = (!source && !candidates) || failed;
  const frameWidth = positive(width), frameHeight = positive(height);
  useImperativeHandle(ref, () => image.current!, []);
  useEffect(() => {
    // 缓存或SSR图片可能在React接管前完成，读取同一个原生节点，不另发请求。
    if (image.current?.complete && (source || candidates)) setFailed(image.current.naturalWidth === 0);
  }, []);
  return <span className={classNames('bu-image', className)} data-error={broken ? '' : undefined}
    role={broken && alt !== '' ? native.role ?? 'img' : undefined}
    aria-hidden={broken ? native['aria-hidden'] ?? (alt === '' ? true : undefined) : undefined}
    aria-label={broken && alt !== '' ? native['aria-label'] ?? alt : undefined}
    aria-labelledby={broken ? native['aria-labelledby'] : undefined}
    aria-describedby={broken ? native['aria-describedby'] : undefined}
    style={{ width: frameWidth, height: frameHeight, aspectRatio: positive(aspectRatio), ...style }}>
    <img {...native} ref={image} src={source} alt={alt} srcSet={candidates} sizes={sizes}
      width={frameWidth} height={frameHeight} loading={loading} className="bu-image__content"
      aria-hidden={broken ? true : native['aria-hidden']} style={{ objectFit: fit, ...imageStyle }}
      onLoad={event => { setFailed(false); onLoad?.(event); }}
      onError={event => { setFailed(true); onError?.(event); }} />
    {broken && <span className="bu-image__fallback" aria-hidden="true">{fallback === undefined ? alt : fallback}</span>}
  </span>;
});

/** 资源变化建立新的图片生命周期，旧节点的完成事件不会修改新图片状态。 */
export const Image = forwardRef<HTMLImageElement, ImageProps>(function Image(props, ref) {
  return <ImageFrame {...props} ref={ref} key={JSON.stringify([props.src, props.srcSet, props.sizes])} />;
});
