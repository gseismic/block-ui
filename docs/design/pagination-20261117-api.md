# Pagination 接口设计

- 创建：2026-11-17 03:02（Asia/Shanghai）；Codex，基于 GPT-6，完整模型 ID 未提供。
- 范围：WORKTREE，基准 `bf6ffceaa179ace6233d895ed704dc68801ddcc8`；C037、031 例子及验证，尚未固定为提交。

场景从常见到进阶为翻阅结果、紧凑前后翻页、每页数量选择、数据减少、零条和多语言。最短 `<Pagination page={page} pageSize={20} total={120} onPageChange={setPage} />`。仅表达页码意图，不请求数据、不镜像业务页码，不自动回调。page 从1开始，page/pageSize 为正安全整数，total 为非负安全整数；页数通过整数运算避免边界舍入。零条时 pageCount=0，稳定展示空状态和禁用前后按钮，不伪造第1页结果。

variant=numbered/prev-next；siblingCount 默认1、允许0至5，首末页和当前位置有限窗口，单缺页直接显示页码，较大空隙显示辅助技术隐藏的省略号，复杂度与 total 无关。page 超范围时显示明确文案、没有 aria-current，保留返回有效页操作；上一页从越界页恢复至末页，下一页禁用，不在 render/effect 里发“纠正”事件。合法当前页按钮带 aria-current=page。

showTotal 默认true，size 继承 Button，disabled 禁止意图。onPageChange 必须提供，disabled 静态场景可省略。pageSizeOptions 是非空、不重复的正安全整数数组；开启时必须有 onPageSizeChange 或 disabled。使用原生 select，当前 pageSize 不在 options 时额外保留该选项，不自动选首项；更改只发大小意图，不重置 page。labels 可局部覆盖上一页/下一页/页码名称/总数范围/空状态/越界状态/每页数量，label 默认“分页”；无隐藏 locale 或网络依赖。

nav/ref 指向 HTMLElement，内部列表和 Button 均为原生语义，按钮 type=button 不提交外层表单；aria-labelledby 和根原生属性保留。style/className 及 --bu-pagination-gap/fg/active-bg/active-fg 为实例出口，主题可选。按钮保留禁用和焦点，触屏44px；窄容器允许局部页码滚动但不使页面横向溢出，总数和大小选择换行。

直接依赖 Button，无 Select 视觉依赖；原生 select 只有当前显式选择能力需要时渲染。已比较全量页码数组与有限窗口，选择后者；整数边界、重复页、空结果、受控拒绝、越界恢复、外层 form、长语言、RTL 和主题纳入复核及测试。该批为新 API，不改变现有公开接口。

## 2026-11-17 04:36 焦点体验更新

Codex，基于GPT-6，完整模型ID未提供；WORKTREE基准 `7c3e181cf2c318586d507676c0713f7f62e00831`。根据用户图3，大小选择使用单线边框/浅晕；指针选定不同大小后结束该select焦点，键盘来源保留。更新仅影响焦点体验，不自动改变page、丢失回调或重置宿主数据；[设计](field-focus-20261117-reference.md)、[结果](../plans/PLAN-20261117-005-model-unknown-field-focus-OUTCOME.md)。
