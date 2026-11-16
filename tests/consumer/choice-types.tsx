import { createRef } from 'react';
import { Combobox } from 'block-ui/combobox';
import { MultiSelect } from 'block-ui/multi-select';
import { Menu } from 'block-ui/menu';
const items = [{ key: 'a', label: '报告' }];
<Combobox label="报告" items={items} ref={createRef<HTMLInputElement>()} value={null} onValueChange={() => {}} />;
<MultiSelect label="报告" items={items} name="reports" selectedKeys={[]} onSelectionChange={() => {}} />;
<Menu label="操作" items={[{ key: 'help', label: '帮助', href: '#help' }]} onAction={(_, event) => event.preventDefault()} />;
// @ts-expect-error 受控值需要回调
<Combobox label="报告" items={items} value="a" />;
// @ts-expect-error 查询与默认查询不能混合
<MultiSelect label="报告" items={items} query="" defaultQuery="" onQueryChange={() => {}} />;
// @ts-expect-error 业务身份必须是字符串
<MultiSelect label="报告" items={items} defaultSelectedKeys={[1]} />;
