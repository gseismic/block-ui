// 仅供示例宿主模拟回复。宿主用同一条消息的原始记录解释房源 ID。
import type { HouseAnalysisRequest } from './HouseComparison.js';
import { effectiveWeights, rankHomes, type RankedHome, type Weights } from './house-model.js';
import type { Home } from './house-types.js';

function differences(home: Home, reference: Home) {
  const fields = [
    ['总价', home.price - reference.price, '高', '低', '万'],
    ['面积', home.area - reference.area, '大', '小', '㎡'],
    ['通勤', home.commute - reference.commute, '多', '少', '分钟'],
    ['环境评分', home.environment - reference.environment, '高', '低', '分'],
  ] as const;
  const changes = fields.filter(([, delta]) => delta !== 0)
    .map(([label, delta, more, less, unit]) =>
      `${label}${delta > 0 ? more : less} ${Math.abs(delta)} ${unit}`);
  return changes.length ? changes.join('，') : '四项指标相同';
}

function explainLead(first: RankedHome, second: RankedHome, weights: Weights) {
  // 三项共用同一分母，直接比较加权分差即可。零权重时与排名一起按等权处理。
  const { price, transit, environment } = effectiveWeights(weights);
  const gains = [
    ['价格', (first.priceScore - second.priceScore) * price],
    ['交通', (first.transitScore - second.transitScore) * transit],
    ['环境', (first.environment - second.environment) * environment],
  ] as const;
  const largest = Math.max(...gains.map(([, gain]) => gain));
  const reasons = gains.filter(([, gain]) => gain === largest).map(([name]) => name);
  return `${first.name}领先${second.name} ${(first.score - second.score).toFixed(1)} 分，优势主要来自${reasons.join('和')}。`;
}

export function analyzeHomes(homes: readonly Home[], request: HouseAnalysisRequest) {
  const { homeIds, filters, weights } = request;
  // 从整批房源计算价格分，再提取本次选择，保持与组件相同的评分基准。
  const rows = rankHomes(homes, filters, weights).filter(row => homeIds.includes(row.key));
  const [first, second] = rows;
  if (!first || !second || rows.length !== homeIds.length) {
    throw new Error('房源选择已失效');
  }

  const leaders = rows.filter(row => row.score === first.score);
  const lead = leaders.length > 1
    ? `${leaders.map(row => row.name).join('、')}同为最高分 ${first.score.toFixed(1)} 分，同分时低价优先`
    : `${first.name}得分最高，${first.score.toFixed(1)} 分`;
  return {
    request,
    names: rows.map(row => row.name),
    conclusion: (weights.price + weights.transit + weights.environment ? '按本轮权重' : '三项等权计算') + '，' + lead + '。',
    explanation: leaders.length === 1 ? explainLead(first, second, weights) : null,
    reference: first.name,
    alternatives: rows.slice(1).map(row => ({
      key: row.key, name: row.name, score: row.score, difference: differences(row, first),
    })),
  };
}
