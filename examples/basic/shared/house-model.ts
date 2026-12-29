import type { Home } from './house-types.js';

export const defaultWeights = { price: 40, transit: 35, environment: 25 };
export type Weights = typeof defaultWeights;
export type Filters = { budget: number; area: number; commute: number };

// 初始条件包含整批房源。替换演示数据后，滑杆的可调范围随之扩展。
export function defaultFilters(homes: readonly Home[]): Filters {
  return {
    budget: Math.max(600, ...homes.map(home => Math.ceil(home.price))),
    area: Math.min(60, ...homes.map(home => Math.floor(home.area))),
    commute: Math.max(60, ...homes.map(home => Math.ceil(home.commute))),
  };
}

export function effectiveWeights(weights: Weights) {
  return weights.price + weights.transit + weights.environment ? weights : { price: 1, transit: 1, environment: 1 };
}

export function rankHomes(homes: readonly Home[], filters = defaultFilters(homes), weights = defaultWeights) {
  const lowest = Math.min(...homes.map(home => home.price));
  const factors = effectiveWeights(weights);
  const total = factors.price + factors.transit + factors.environment;

  return homes.filter(home =>
    home.price <= filters.budget && home.area >= filters.area && home.commute <= filters.commute
  ).map(home => {
    const priceScore = home.price === lowest ? 100 : 100 * lowest / home.price;
    const transitScore = Math.max(0, 100 - home.commute);
    const average = (priceScore * factors.price + transitScore * factors.transit
      + home.environment * factors.environment) / total;
    return {
      ...home, priceScore, transitScore, score: Math.round(average * 10) / 10,
      summary: `${home.rooms} · ${home.area} ㎡ · 通勤 ${home.commute} 分钟`,
    };
  }).sort((a, b) => b.score - a.score || a.price - b.price)
    .map((row, index) => ({ ...row, rank: index + 1 }));
}

export type RankedHome = ReturnType<typeof rankHomes>[number];
