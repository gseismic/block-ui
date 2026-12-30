import { useId, useState, type ReactNode } from 'react';
import { Button } from 'block-ui/button';
import 'block-ui/button/style.css';
import { Checkbox } from 'block-ui/checkbox';
import 'block-ui/checkbox/style.css';
import { DataTable, type DataTableColumn } from 'block-ui/data-table';
import 'block-ui/data-table/style.css';
import { DataTableGallery } from 'block-ui/data-table/gallery';
import 'block-ui/data-table/gallery/style.css';
import { Dialog } from 'block-ui/dialog';
import 'block-ui/dialog/style.css';
import { EmptyState } from 'block-ui/empty-state';
import 'block-ui/empty-state/style.css';
import { Image } from 'block-ui/image';
import 'block-ui/image/style.css';
import type { Home } from './house-types.js';
import { defaultFilters, defaultWeights, rankHomes, type Filters, type RankedHome, type Weights } from './house-model.js';
import './house-comparison.css';

const views = [
  ['album', '图文', 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z'],
  ['table', '表格', 'M3 4h18v16H3z M3 9h18M3 14h18M10 9v11'],
  ['map', '地图', 'M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3z M9 3v15M15 6v15'],
  ['rank', '排名', 'M4 20v-8h4v8z M10 20V4h4v16z M16 20V8h4v12z'],
] as const;
type View = typeof views[number][0];

function symbol(path: string) {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d={path} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>;
}

function Range({ label, value, max, unit = '', onChange }: {
  label: string; value: number; max: number; unit?: string; onChange: (value: number) => void;
}) {
  return <label className="hc-range">
    <span>{label}</span>
    <input type="range" style={{ backgroundSize: value / max * 100 + '% 4px, 100% 4px' }} aria-label={label} min={0} max={max} step={1} value={value}
      aria-valuetext={value + unit} onChange={event => onChange(event.currentTarget.valueAsNumber)} />
    <b>{value}{unit}</b>
  </label>;
}

function Preferences({ homes, filters, weights, changeFilters, changeWeights }: {
  homes: readonly Home[]; filters: Filters; weights: Weights;
  changeFilters: (value: Partial<Filters>) => void; changeWeights: (value: Weights) => void;
}) {
  const limits = defaultFilters(homes);
  return <div className="hc-preferences">
    <div className="hc-ranges" role="group" aria-label="筛选条件">
      <strong>筛选条件</strong>
      <Range label="预算上限" value={filters.budget} unit=" 万" max={Math.max(limits.budget, filters.budget)}
        onChange={budget => changeFilters({ budget })} />
      <Range label="最小面积" value={filters.area} unit=" ㎡"
        max={Math.max(150, filters.area, ...homes.map(home => Math.ceil(home.area)))}
        onChange={area => changeFilters({ area })} />
      <Range label="最长通勤" value={filters.commute} unit=" 分钟" max={Math.max(limits.commute, filters.commute)}
        onChange={commute => changeFilters({ commute })} />
    </div>
    <div className="hc-ranges" role="group" aria-label="评分权重">
      <strong>评分权重</strong>
      <Range label="价格权重" value={weights.price} max={100} onChange={price => changeWeights({ ...weights, price })} />
      <Range label="交通权重" value={weights.transit} max={100} onChange={transit => changeWeights({ ...weights, transit })} />
      <Range label="环境权重" value={weights.environment} max={100}
        onChange={environment => changeWeights({ ...weights, environment })} />
    </div>
    <details className="hc-help hc-scoring">
      <summary>综合分如何计算？</summary>
      综合分为三项的加权平均分，权重合计不限。价格分为全部房源最低价 ÷ 总价 × 100，交通分从 100 分起每分钟减 1 分，最低 0 分。环境分取自房源资料。同分时低价优先。
    </details>
  </div>;
}

function Score({ row }: { row: RankedHome }) {
  return <span className="hc-score" data-first={row.rank === 1}>
    <span>第 {row.rank} 名</span> <strong>{row.score.toFixed(1)}</strong> 分
  </span>;
}

function tableColumns(preview: (key: string) => void): DataTableColumn<RankedHome>[] {
  return [
    { key: 'name', title: '房源', rowHeader: true, headerProps: { className: 'hc-name-head' }, renderCell: row =>
      <button type="button" className="hc-name" aria-label={'预览 ' + row.name} onClick={() => preview(row.key)}>
        {row.name}<small>{row.rooms}</small>
      </button> },
    { key: 'score', title: '综合排名', renderCell: row => <Score row={row} /> },
    { key: 'price', title: '总价', renderCell: row => <b>{row.price} 万</b> },
    { key: 'area', title: '面积', renderCell: row => row.area + ' ㎡' },
    { key: 'commute', title: '通勤', renderCell: row => row.commute + ' 分钟' },
    { key: 'environment', title: '环境', renderCell: row => row.environment + ' 分' },
    { key: 'nearby', title: '周边', renderCell: row => row.nearby },
  ];
}

type BrowserProps = {
  rows: RankedHome[];
  preview: (key: string) => void;
  choice: (row: RankedHome) => ReactNode;
};

function RankMetric({ label, value }: { label: string; value: number }) {
  return <span className="hc-metric">
    <span>{label}</span> <b>{value.toFixed(1)}</b>
    <span className="hc-meter" aria-hidden="true"><span style={{ width: value + '%' }} /></span>
  </span>;
}

function Ranking({ rows, preview, choice }: BrowserProps) {
  return <ol className="hc-ranking" aria-label="综合排名">
    {rows.map(row => <li key={row.key} data-first={row.rank === 1}>
      <span className="hc-position" aria-label={'第 ' + row.rank + ' 名'}>{row.rank}</span>
      <button className="hc-thumb" type="button" aria-label={'预览 ' + row.name} onClick={() => preview(row.key)}>
        <Image alt={row.alt} src={row.photo} aspectRatio={1} fit="cover" style={{ width: '100%' }} />
      </button>
      <div className="hc-rank-info">
        <strong>{row.name}</strong>
        <div className="hc-help">{row.price} 万 · {row.area} ㎡</div>
      </div>
      <div className="hc-metrics">
        <RankMetric label="价格" value={row.priceScore} />
        <RankMetric label="交通" value={row.transitScore} />
        <RankMetric label="环境" value={row.environment} />
      </div>
      <span className="hc-total"><strong>{row.score.toFixed(1)}</strong> 分</span>
      {choice(row)}
    </li>)}
  </ol>;
}

// 地图底图是离线绘制的虚构街区。道路、绿地和车站仅辅助阅读相对方位。
function District() {
  const pattern = useId();
  return <svg className="hc-district" viewBox="0 0 600 360" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <pattern id={pattern} width="94" height="66" patternTransform="rotate(-12)" patternUnits="userSpaceOnUse">
        <rect width="94" height="66" fill="#fdfdf8" />
        <rect width="89" height="61" rx="5" fill="#e9e9e1" />
        <path d="M8 12h50m6 0h16M9 24h35m6 0h30M7 43h20m8 0h45" stroke="#dfdfd6" strokeWidth="7" />
      </pattern>
    </defs>
    <rect width="600" height="360" fill={'url(#' + pattern + ')'} />
    <path d="M-10 -4H180L193 66L104 85L50 158L-10 146Z M0 270L194 228L277 365H0Z M480 110L610 74V149L523 164Z" fill="#c1dfbf" />
    <path d="M-10 300Q40 271 62 310T171 306T230 370H-10Z" fill="#9bd9df" />
    <path d="M346 -10Q352 90 436 134S505 222 610 220" fill="none" stroke="#c8e5cc" strokeWidth="57" />
    <path d="M346 -10Q352 90 436 134S505 222 610 220" fill="none" stroke="#9bd9df" strokeWidth="34" />
    <g fill="none" stroke="#fffefa" strokeWidth="10">
      <path d="M-10 223L620 86M10 372L210 124L274 -10M120 -10L200 364M344 374L288 156L344 73L545 31" />
      <path d="M-10 135L146 101L206 123L392 83L602 318M500 -5L601 328M204 306L608 221" />
      <path d="M-5 253L610 120" strokeWidth="14" />
      <path d="M-5 253L610 120" stroke="#f1d9a8" strokeWidth="7" />
      <path d="M280 -4L439 78L497 278L620 342" stroke="#5f96bd" strokeWidth="4" />
      <path d="M50 373L262 218L522 310L610 294" stroke="#c28e7d" strokeWidth="4" />
    </g>
    {[[439, 78], [497, 278], [262, 218]].map(([x, y]) =>
      <circle key={x} cx={x} cy={y} r="6" fill="white" stroke="#547e9f" strokeWidth="3" />)}
    {[[23, 43], [34, 32], [80, 64], [158, 28], [49, 271], [36, 276], [190, 317], [552, 127]].map(([x, y]) =>
      <circle key={x} cx={x} cy={y} r="9" fill="#90c59a" />)}
  </svg>;
}

function Neighborhood({ rows, preview, choice, active, locate }: BrowserProps & {
  active: RankedHome; locate: (key: string) => void;
}) {
  return <div className="hc-neighborhood">
    <div className="hc-map" role="group" aria-label="街区示意地图">
      <District />
      <span className="hc-poi" style={{ left: '17%', top: '8%' }}>社区花园</span>
      <span className="hc-poi" style={{ left: '77%', top: '38%' }}>滨河站</span>
      <span className="hc-poi" style={{ left: '20%', top: '91%' }}>湖景公园</span>
      <span className="hc-poi" style={{ left: '81%', top: '87%' }}>商业中心</span>
      <span className="hc-north" aria-hidden="true">▲<br />北</span>
      {rows.map(row => <button key={row.key} type="button" aria-label={'定位 ' + row.name}
        title={row.name + ' · ' + row.nearby} className="hc-pin" aria-pressed={row.key === active.key}
        style={{ left: 'clamp(32px, ' + row.x + '%, 100% - 32px)', top: 'clamp(26px, ' + row.y + '%, 100% - 26px)' }}
        onClick={() => locate(row.key)}><span>{row.price}万</span></button>)}
    </div>
    <div className="hc-place">
      <button className="hc-thumb" type="button" aria-label={'预览 ' + active.name} onClick={() => preview(active.key)}>
        <Image alt={active.alt} src={active.photo} fit="cover" aspectRatio={1.25} style={{ width: '100%' }} />
      </button>
      <div>
        <div className="hc-line"><b>{active.name}</b><Score row={active} /></div>
        <div className="hc-help">{active.summary}</div>
        <div>{active.nearby}</div>
      </div>
      <div className="hc-line"><strong className="hc-price">{active.price} 万</strong>{choice(active)}</div>
    </div>
    <small className="hc-help">街区与配套仅为示意。点选价格查看房源周边。</small>
  </div>;
}

const galleryColumns = [{ key: 'name', title: '小区', field: 'name' }, { key: 'summary', title: '概况', field: 'summary' }] as const;

/** 点击时符合条件的已选房源，按当时的综合排名排列。 */
export type HouseAnalysisRequest = {
  homeIds: string[];
  filters: Filters;
  weights: Weights;
};

type RequestAnalysis = (request: HouseAnalysisRequest) => void | Promise<void>;
type HouseComparisonProps = {
  homes: readonly Home[];
  onRequestAnalysis?: RequestAnalysis;
};

function AnalysisAction({ chosen, filters, weights, onRequestAnalysis }: {
  chosen: RankedHome[];
  filters: Filters;
  weights: Weights;
  onRequestAnalysis: RequestAnalysis;
}) {
  const hintId = useId();
  const [status, setStatus] = useState<'idle' | 'failed' | { submitting: string }>('idle');
  const pending = typeof status === 'object';
  const ready = chosen.length >= 2;
  const names = chosen.map(row => row.name).join('、');

  async function requestAnalysis() {
    if (!ready || pending) return;
    setStatus({ submitting: names });
    try {
      await onRequestAnalysis({
        homeIds: chosen.map(row => row.key),
        filters: { ...filters },
        weights: { ...weights },
      });
      setStatus('idle');
    } catch {
      setStatus('failed');
    }
  }

  return <div className="hc-analysis">
    <div className="hc-line">
      <div id={hintId} className="hc-selection">
        <strong>{pending ? status.submitting : ready ? names : '请勾选至少 2 套符合条件的房源'}</strong>
        <div className="hc-help">{pending ? '本轮已选定，后续调整用于下一轮' : '提交所选房源的 ID、筛选条件和权重'}</div>
      </div>
      <Button type="button" aria-describedby={hintId} disabled={!ready}
        loading={pending} loadingLabel="正在提交…" onClick={requestAnalysis}
        icon={symbol('M3 4l18 8-18 8 3-8-3-8z M6 12h15')}>让 Agent 进一步分析</Button>
    </div>
    {status === 'failed' && <div role="alert">上次分析未能完成，请核对当前选择后再试。</div>}
  </div>;
}

export function HouseComparison({ homes, onRequestAnalysis }: HouseComparisonProps) {
  const panelId = useId();
  const [expanded, expand] = useState(false);
  const [limits, changeLimits] = useState<Partial<Filters>>({});
  const [weights, changeWeights] = useState(defaultWeights);
  const [view, setView] = useState<View>('album');
  const [selected, select] = useState<string[]>([]);
  const [comparing, compare] = useState(false);
  const [location, locate] = useState<string | null>(null);
  const [photo, preview] = useState<string | null>(null);
  const defaults = defaultFilters(homes);
  const filters = { ...defaults, ...limits };
  const matches = rankHomes(homes, filters, weights);
  const chosen = matches.filter(row => selected.includes(row.key));
  const rows = comparing ? chosen : matches;
  const active = rows.find(row => row.key === location) ?? rows[0];
  const index = rows.findIndex(row => row.key === photo);
  const current = rows[index];
  const allZero = !weights.price && !weights.transit && !weights.environment;
  const filtered = filters.area !== defaults.area || filters.commute !== defaults.commute || filters.budget !== defaults.budget;

  // 数据替换时保留仍在列表中的选择，移除已消失的房源。筛选只改变可见性。
  const valid = selected.filter(key => homes.some(home => home.key === key));
  if (valid.length !== selected.length) select(valid);
  if (photo !== null && !current) preview(null);
  if (comparing && chosen.length < 2) compare(false);

  function reset() {
    changeLimits({});
    changeWeights(defaultWeights);
    select([]);
    compare(false);
    locate(null);
    preview(null);
    setView('album');
    expand(false);
  }

  function choice(row: RankedHome) {
    return <Checkbox label="对比" className="hc-choice" controlSize="sm" aria-label={'对比 ' + row.name}
      checked={selected.includes(row.key)} onChange={event => {
        const checked = event.currentTarget.checked;
        select(keys => checked ? [...keys, row.key] : keys.filter(key => key !== row.key));
      }} />;
  }

  const browse = { rows, choice, preview };
  return <section className="house-comparison" aria-label="房源对比">
    <div className="hc-line">
      <h2 className="hc-title">房源对比</h2>
      <div className="hc-tools">
        <Button type="button" size="sm" variant="outline" aria-expanded={expanded} aria-controls={panelId}
          icon={symbol('M3 7h3m5 0h10M3 17h10m5 0h3M6 4h5v6H6zM13 14h5v6h-5z')}
          onClick={() => expand(!expanded)}>筛选与权重</Button>
        <Button type="button" size="sm" variant="ghost" onClick={reset}>重置</Button>
      </div>
    </div>
    <div id={panelId} hidden={!expanded}>
      <Preferences homes={homes} filters={filters} weights={weights} changeWeights={changeWeights}
        changeFilters={patch => changeLimits(previous => ({ ...previous, ...patch }))} />
    </div>
    {!expanded && filtered && <div className="hc-help">
      预算 ≤ {filters.budget} 万 · 面积 ≥ {filters.area} ㎡ · 通勤 ≤ {filters.commute} 分钟
    </div>}
    {allZero && <div className="hc-help" role="status">权重全为零，按三项等权计算。</div>}

    <div className="hc-line hc-toolbar">
      <div className="hc-views" role="group" aria-label="房源视图">
        {views.map(([id, label, path]) => <Button key={id} type="button" size="sm" variant="ghost"
          icon={symbol(path)} aria-pressed={view === id} onClick={() => setView(id)}>{label}</Button>)}
      </div>
      <div className="hc-actions">
        <span className="hc-help" role="status">{comparing ? '仅看已选' : '符合条件'} {rows.length} 套</span>
        <Button type="button" size="sm" variant="soft" disabled={!comparing && chosen.length < 2}
          aria-label={comparing ? '返回全部' : '对比已选'}
          onClick={() => { if (!comparing) setView('table'); compare(!comparing); }}>
          {comparing ? '返回全部' : '对比已选 (' + chosen.length + ')'}
        </Button>
      </div>
    </div>
    {selected.length > chosen.length && <div className="hc-help">
      另有 {selected.length - chosen.length} 套已选房源不符合当前条件，清除筛选后可一起对比。
    </div>}
    {!active ? homes.length === 0
      ? <EmptyState title="暂无房源" description="收到房源资料后即可开始对比。" />
      : <EmptyState title="没有符合条件的房源" description="试试提高预算或放宽面积、通勤要求。"
          action={{ key: 'clear', label: '清除筛选' }} onAction={() => changeLimits({})} />
      : view === 'album' ? <DataTableGallery className="hc-album" columns={galleryColumns} rows={rows}
          layout="album" imageField="photo" titleField="name" descriptionField="summary" altField="alt"
          onPreview={row => preview(row.key)}
          renderFooter={row => <>
            <Score row={row} />
            <span className="hc-price">{row.price} <small>万</small></span>
            <div className="hc-foot">
              <span className="hc-help">{symbol('M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0z M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0z')}{row.nearby}</span>
              {choice(row)}
            </div>
          </>} />
      : view === 'table' ? <>
          <div className="hc-help hc-scroll-tip">左右滑动表格，查看更多指标 ↔</div>
          <div className="hc-table" tabIndex={0} role="region" aria-label="横向滚动查看各项指标">
            <DataTable className="hc-grid" rows={rows} columns={tableColumns(preview)} caption={comparing ? '已选房源对比' : '房源对比表'}
              scrollable={false} selectionMode="multiple" selectionScope="preserve"
              selectedKeys={selected} onSelectionChange={select} getRowLabel={row => row.name} />
          </div>
        </>
      : view === 'map' ? <Neighborhood {...browse} active={active} locate={locate} />
      : <Ranking {...browse} />}
    <div className="hc-line hc-note">
      <span>虚构房源 · 图片仅供示意</span>
      <span>价格 / 交通 / 环境权重　{weights.price} / {weights.transit} / {weights.environment}</span>
    </div>
    {onRequestAnalysis && <AnalysisAction chosen={chosen} filters={filters} weights={weights}
      onRequestAnalysis={onRequestAnalysis} />}

    <Dialog title={current?.name ?? '房源预览'} closeLabel="关闭预览" closeOnOutside size="lg"
      open={!!current} onOpenChange={open => { if (!open) preview(null); }}>
      {current && <div className="hc-preview">
        <Image src={current.photo} alt={current.alt} fit="contain" style={{ width: '100%', maxHeight: '58dvh' }} />
        <div className="hc-line">
          <strong className="hc-price">{current.price} 万</strong><span>{current.summary}</span>
          <Score row={current} />
        </div>
        <div>{current.nearby}</div>
        {rows.length > 1 && <div className="hc-line">
          <Button type="button" variant="outline" onClick={() => preview(rows[(index + rows.length - 1) % rows.length]!.key)}>上一套</Button>
          <span role="status">{index + 1} / {rows.length}</span>
          <Button type="button" variant="outline" onClick={() => preview(rows[(index + 1) % rows.length]!.key)}>下一套</Button>
        </div>}
      </div>}
    </Dialog>
  </section>;
}
