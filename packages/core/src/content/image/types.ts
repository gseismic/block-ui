import type { CSSProperties, ImgHTMLAttributes, ReactNode } from 'react';

export type ImageStyle = CSSProperties & Partial<Record<`--bu-image-${'radius' | 'bg' | 'fg'}`, string>>;
/** className/style 属于尺寸框架；其余原生属性、事件及ref属于img。 */
export type ImageProps = Omit<ImgHTMLAttributes<HTMLImageElement>,
  'src' | 'alt' | 'width' | 'height' | 'style' | 'children' | 'dangerouslySetInnerHTML'> & {
  src: string;
  alt: string;
  width?: number | undefined;
  height?: number | undefined;
  aspectRatio?: number | undefined;
  fit?: 'cover' | 'contain' | 'fill' | 'none' | 'scale-down' | undefined;
  fallback?: ReactNode;
  style?: ImageStyle | undefined;
  imageStyle?: CSSProperties | undefined;
};
