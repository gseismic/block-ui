import { renderToStaticMarkup as render } from 'react-dom/server';
import { DataTableGallery } from 'block-ui/data-table/gallery';

const rows = [{ key: 'x', title: '房间', img: null, detail: 0 }];
const columns = [{ key: 'title', title: '标题', field: 'title' }] as const;
for (const layout of ['album', 'list', 'masonry'] as const) {
  const html = render(<DataTableGallery rows={rows} columns={columns} layout={layout} titleField="title"
    imageField="img" descriptionField="detail" renderFooter={row => <em>{row.key}</em>} />);
  if (!html.includes('房间') || !html.includes('<p>0</p>') || !html.includes('<em>x</em>') ||
      !html.includes('data-error') || html.includes('src="null"')) throw Error('图文读取或无图处理失败');
}
