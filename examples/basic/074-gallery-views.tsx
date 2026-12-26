// pnpm demo 后打开 /gallery-views。所有图片和数据也随离线 HTML 一并提供。
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { DataTableGallery } from 'block-ui/data-table/gallery';
import 'block-ui/data-table/gallery/style.css';
import { Dialog } from 'block-ui/dialog';
import 'block-ui/dialog/style.css';
import { Image } from 'block-ui/image';
import { homes } from './shared/homes.js';
import './shared/views.css';

const rows = homes.map(home => ({ ...home, summary: `${home.rooms} · ${home.area} ㎡ · ${home.price} 万` }));
const columns = [{ key: 'name', title: '小区', field: 'name' }, { key: 'summary', title: '概况', field: 'summary' }] as const;
const layouts = [['album', '相册'], ['masonry', '瀑布流'], ['list', '图文列表']] as const;

function Gallery() {
  const [layout, setLayout] = useState<typeof layouts[number][0]>('album');
  const [saved, setSaved] = useState<string[]>([]);
  const [onlySaved, filter] = useState(false);
  const [preview, show] = useState<typeof rows[number] | null>(null);
  const visible = onlySaved ? rows.filter(row => saved.includes(row.key)) : rows;
  return <main className="views-demo">
    <a href="./index.html">← 全部组件</a>
    <h1>房源照片</h1>
    <p>虚构房源 · 图片仅供示意</p>
    <header>
      <div role="group" aria-label="图文视图">
        {layouts.map(([id, label]) => <button type="button" key={id} aria-pressed={layout === id}
          onClick={() => setLayout(id)}>{label}</button>)}
      </div>
      <label className="gallery-filter"><input type="checkbox" checked={onlySaved}
        onChange={event => filter(event.currentTarget.checked)} />只看收藏（{saved.length}）</label>
    </header>
    <section aria-label="房源集合">
      <DataTableGallery rows={visible} columns={columns} imageField="photo" titleField="name"
        descriptionField="summary" altField="alt" layout={layout} onPreview={show}
        emptyContent="还没有收藏，取消“只看收藏”即可浏览全部房源。"
        renderFooter={row => {
          const active = saved.includes(row.key);
          return <button className="gallery-save" type="button" aria-label={`收藏 ${row.name}`} aria-pressed={active}
            onClick={() => setSaved(keys => keys.includes(row.key) ? keys.filter(k => k !== row.key) : [...keys, row.key])}>
            {active ? '★ 已收藏' : '☆ 收藏'}
          </button>;
        }} />
    </section>
    <Dialog title={preview?.name ?? '房源预览'} open={preview !== null} onOpenChange={open => { if (!open) show(null); }}
      description={preview?.summary} closeOnOutside size="lg">
      {preview && <Image src={preview.photo} alt={preview.alt} fit="contain" style={{ width: '100%', maxHeight: '64dvh' }} />}
    </Dialog>
  </main>;
}
createRoot(document.getElementById('root')!).render(<Gallery />);
