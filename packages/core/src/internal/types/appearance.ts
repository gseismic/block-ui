/** L0：只共享稳定的视觉词汇，不携带 React 或声明协议类型。 */
export type ControlSize = "sm" | "md" | "lg";
export type Tone = "neutral" | "primary" | "success" | "warning" | "danger";
export type SurfaceProperty = "fg" | "bg" | "border" | "radius" | "shadow";
export type SurfaceState = "" | "hover-" | "active-" | "disabled-";
export type SurfaceVariables<Name extends string> = Partial<Record<
  `--bu-${Name}-${SurfaceState}${SurfaceProperty}` | `--bu-${Name}-focus`,
  string
>>;
