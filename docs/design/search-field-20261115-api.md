# SearchField：输入值与搜索意图

- 创建时间：2026-11-15 23:31（Asia/Shanghai）。
- 模型：Codex，基于 GPT-6，完整模型 ID 未提供。
- 范围：WORKTREE，基准 `d33c3ba30fe1e577b5454718a435cd6aa4185681`；主设计 C034 的实施接口。

## 场景与公开 API

| 任务（定性频次顺序） | 接口 |
| --- | --- |
| 输入并查询记录 | `<SearchField aria-label="搜索报告" onSearch={search} />` |
| 把查询词同步到页面 | value/onValueChange，与 defaultValue 互斥 |
| 快速改查其他内容 | allowClear，clearLabel 默认“清空搜索”，清空后回到输入焦点 |
| 请求进行中阻止重复搜索 | loading；输入仍可编辑，宿主负责请求与竞态 |
| 嵌入已有表单 | id/name/required/pattern/form 等原生属性进入 input，根始终 div |
| 调整外观与布局 | controlSize、variant、buttonVariant、fullWidth、partStyles/partClassNames |
| 获取焦点或接入外部表单 | inputRef 指 input，forwarded ref 指 div |

SearchFieldProps 扩展原生 input 属性，移除 value/defaultValue/onChange/type/children/style/dangerouslySetInnerHTML，原生 size 仍为数字；业务值变化只通过 onValueChange。可编辑受控值要求 onValueChange，readOnly/disabled 可无处理器。onSearch 必需，接收原样 query，不 trim、不联网；默认无 required 时空串可搜索。

submitLabel 默认“搜索”；清空按钮可访问名称使用 clearLabel，视觉文字为“清空”。根 className/style 用于布局；partStyles/partClassNames 只允许 input/submit/clear，分别使用 InputStyle/ButtonStyle。root style 支持 --bu-search-field-gap；input CSS 变量应放对应 partStyles，避免被 Input 的实例隔离重置。标签与 aria 等 native props 指向 input，根只负责布局和 busy 状态。

## 状态与事件契约

受控值来自 value，不维护第二份可见状态；非受控值由 SearchField 唯一持有并以 value 渲染 Input。更改与清空先更新内部非受控状态，再调用 onValueChange；清空不自动搜索。defaultValue 更新不覆盖已编辑草稿，原生表单 reset 使用最新 defaultValue，且不触发 onValueChange；取消 reset 则保留草稿。受控 reset 由宿主 onReset 更新 value。

搜索按钮 type=button；Enter 在调用宿主 onKeyDown 后处理，preventDefault 可取消组件意图。非组合 Enter 阻止外层隐式提交，无修饰键时调用 onSearch；重复或带修饰键的 keydown 不搜索也不提交外层。composition 标记、native isComposing 和 keyCode=229 均阻止该次搜索，不能阻止输入法自身默认确认动作。搜索前调用原生 reportValidity，非法输入不发意图。

disabled 阻止输入/搜索/清空；loading 阻止搜索（包括 Enter）但保留编辑与清空；readOnly 保留原生只读并禁用清空，仍能搜索已有值。宿主自行管理异步结果与 loading，不在组件里猜请求是否成功。Effect 仅同步非受控表单 reset，卸载或关联 form 改变时清理监听。

## 方案取舍与复核

| 方案 | 判断 |
| --- | --- |
| 内部 form 处理 submit | 不采用，会破坏嵌入外层表单的合法结构 |
| 直接复制 Input/Button 代码与 CSS | 不采用，静态复用两条依赖与 CSS @import，真实打包验证去重 |
| 同时暴露两套 onChange 值协议 | 不采用，保留组合 onValueChange；其他原生事件透传 |
| 默认只做受控 | 不采用，日常搜索只需 onSearch；内部值模式降低初次接入成本 |
| 立即抽取通用状态/键盘工厂 | 暂不采用，当前只有一个真实组合使用点 |

复核：简单调用只需可访问标签和搜索回调，清空/样式/原生约束逐步开启；状态所有权、ref、事件默认动作与副作用边界明确。与 Input 的原生 size、Button 的变体命名保持一致。没有改变现有组件 API；独立 adapter 将来只单向映射。

示例延续已确认的左代码右 UI，常用搜索优先，后续为受控清空/状态、尺寸外观、表单重置、主题与部位定制。只复用现有 tokens，不新增视觉系统。真实平台输入法与跨浏览器输入行为另作验收，合成事件测试不代替它们。
