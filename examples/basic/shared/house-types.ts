/** 一批房源内 key 唯一。位置是 0–100 的相对坐标，左上角为原点。 */
export type Home = {
  key: string;
  name: string;
  rooms: string;
  /** 总价，单位为万元。 */
  price: number;
  /** 建筑面积，单位为平方米。 */
  area: number;
  /** 通勤分钟数。 */
  commute: number;
  /** 环境分，范围为 0 到 100。 */
  environment: number;
  nearby: string;
  x: number;
  y: number;
  photo: string;
  alt: string;
};
