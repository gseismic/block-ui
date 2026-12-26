// 演示用虚构房源。坐标为示意图百分比，价格单位为万元，面积为平方米，通勤为分钟。
import type { Home } from './house-types.js';
import sunny from './photos/1600210492486-724fe5c67fb0.webp';
import loft from './photos/1600566753086-00f18fb6b3ea.webp';
import garden from './photos/1600607687939-ce8a6c25118c.webp';
import balcony from './photos/1600573472591-ee6b68d14c68.webp';
import dining from './photos/1600607687920-4e2a09cf159d.webp';

export const homes: readonly Home[] = [
  { key: 'pine', name: '松庭里', area: 98, rooms: '三室两厅', price: 420, commute: 32, environment: 92,
    nearby: '社区花园 · 近小学', x: 24, y: 26, photo: sunny, alt: '斜阳照进摆放绿植和棕色沙发的客厅' },
  { key: 'river', name: '滨河公馆', area: 108, rooms: '三室两厅', price: 485, commute: 21, environment: 86,
    nearby: '滨水步道 · 地铁口', x: 70, y: 18, photo: loft, alt: '挑高客厅，蓝灰抱枕与木楼梯' },
  { key: 'maple', name: '枫桥新苑', area: 86, rooms: '两室一厅', price: 365, commute: 43, environment: 80,
    nearby: '生活超市 · 社区诊所', x: 46, y: 50, photo: garden, alt: '浅灰沙发与木饰面电视墙' },
  { key: 'lake', name: '湖畔云栖', area: 126, rooms: '四室两厅', price: 558, commute: 38, environment: 98,
    nearby: '湖景公园 · 低密社区', x: 21, y: 76, photo: balcony, alt: '安静卧室与通向露台的落地窗' },
  { key: 'park', name: '青禾里', area: 92, rooms: '两室两厅', price: 448, commute: 16, environment: 74,
    nearby: '商业中心 · 双线地铁', x: 76, y: 71, photo: dining, alt: '黑色餐桌、花艺和通透的开放式餐厅' },
];
export type { Home };
