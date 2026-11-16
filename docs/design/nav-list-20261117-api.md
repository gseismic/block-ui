# NavList 接口设计

- 创建：2026-11-17 03:21（Asia/Shanghai）；Codex，基于GPT-6，完整模型ID未提供。
- 范围：WORKTREE，基准 `eb3a887d3d00343f9336cae8fa321ca42670577f`；C039及032例子，尚未固定为提交。

按频次覆盖普通站点导航、当前页定位、展开分组、宿主路由、横向/窄区和主题。最短 `<NavList label="报告导航" items={[{key:'home',label:'首页',href:'/'}]} />`。NavListItem为唯一字符串key、非空label、href、可选children/target/rel；全树key唯一、拒绝引用环。currentKey只标记对应Link的aria-current=page，不推断路由或自动改变展开。

默认初始展开全部已有分组；defaultExpandedKeys或expandedKeys显式覆盖，互斥。受控展开需要onExpandedChange或readOnly；readOnly只限制展开按钮，链接仍可导航。回调接新的完整key数组；暂不存在的key惰性保留，不因数据变化自动回调。父链接和展开按钮并列，后者有展开名称及aria-controls/expanded。showGroupHeadings默认true，只强调父级链接，不隐藏父级或后代；orientation默认vertical，horizontal只改变顶层排列，子列表仍内联展示。indent默认16px，支持有限非负值。

根nav/ref、style/className及原生属性保留；label默认“导航”，onNavigate(key,event)保留原生链接事件，可取消。展开按钮为原生button，Tab/Enter/Space保留，无菜单/树控件角色或额外方向键协议。折叠已聚焦子列表时回到可见父按钮，嵌套关闭找最外层隐藏列表；主动移出后不抢焦点。长文本换行、触屏44px，深层超窄内容限制在本地滚动区。

只依赖Link；与菜单/浮层相比保持普通浏览器导航、无需定位或全局监听。公开NavList/NavListProps/NavListItem/NavListStyle；实例变量--bu-nav-list-fg/gap/indent/current-bg在根重置。已复核双值源、树循环、缺失key、折叠焦点及RTL；设计待用户确认，验证仅review和基本必要检查。参考：[WAI披露导航示例](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/)，本组件是内联手动展开列表，不采用示例的悬浮下拉行为。
