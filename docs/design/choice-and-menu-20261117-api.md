# 搜索选择与 Menu API

- 创建：2026-11-17 06:56（Asia/Shanghai）；Codex，基于 GPT-6，完整模型 ID 未提供。
- 范围：WORKTREE；基准提交 `54efdfc7d6976ad060c564582574ce434cc92b55`，0.0.54，51/92 组件。已全文读取 GOAL.md。

## 场景、接口与边界

高频路径是 label/items，加 Combobox 的 value/onValueChange 或 MultiSelect 的 selectedKeys/onSelectionChange。items 为唯一 string key、非空 label、可选 disabled/description。query/defaultQuery/onQueryChange 独立；filter 默认 contains，none 将筛选完全交宿主。选择数组允许保留当前 items 外的业务 key，已选值缺少 label 时显示 key，不偷偷删除。对外渐进提供 placeholder、required、name/form、allowClear、loadState 和 maxMenuHeight。

Combobox 输入展开时编辑 query，收起时展示选中 label；选项提交后清空 query，回调业务 key，清空则 null。MultiSelect 输入始终是 query，多选项选中后保持列表，Tag 单独移除并回焦；maxVisibleTags 默认 3，余项按计数显示。两者的受控值/搜索词必须有回调或 disabled；open 复用浮层契约。name 产生隐藏业务 key，单选空值为空串，多选重复字段；required 按实际选择校验，原生 reset 仅恢复非受控默认值且尊重取消事件。

列表采用输入持焦、aria-activedescendant 和 role=option；上下键跳过禁用项，Enter 仅确认当前候选，Esc/Tab 关闭；输入法 composing/229 不触发快捷选择。普通文字编辑键保留原生语义。多选列表 aria-multiselectable=true。参考 [WAI-ARIA Combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/)、[WAI-ARIA Listbox](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/)。

Menu 的 label 是触发按钮，items 是 key/label/disabled/href/group/shortcut；onAction(key,event) 保留链接默认导航的控制权。方向/Home/End、首字定位跳过禁用项；Tab 关闭并正常前进，Esc/动作关闭回焦。普通页面导航仍使用 NavList。参考 [WAI-ARIA Menu Button](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/)。不默认引入复杂分组/子菜单。

## 方案取舍与视觉复核

搜索/活动项是 L1；两种选择分别组合 Input/Popover 与 Input/Popover/Tag。相比复用 Combobox 视觉实现，多选保留明确集合模型，避免交互与依赖混乱。Menu 只依赖 Popover/Button。沿用现有 tokens、单列触摸选项和 Select 示例布局，六组分别覆盖本地任务与宿主数据/表单。空/加载/错误明确说明，无数据请求。复核：选择与搜索解耦、IME 不执行动作、业务 key 稳定、用户可恢复错误有说明、无全局状态或新 peer。界面继续待用户确认。
