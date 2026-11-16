# Checkbox：原生选择与独立半选属性

- 创建时间：2026-11-16 06:30（Asia/Shanghai）；模型：Codex，基于GPT-6，完整模型ID未提供。
- 来源：WORKTREE，基准完整提交 `3726a222e7e159db045bca20c7a205d92d93ed24`；计划 `docs/plans/PLAN-20261116-014-model-unknown-checkbox.md`，版本v0.0.19，目录ID C020。

| 场景（定性高频优先） | 接口与所有权 |
| --- | --- |
| 订阅表单 | label/name/value/defaultChecked，浏览器保存选择并构建FormData |
| 受控设置 | checked/onChange，宿主更新checked |
| 列表全选/部分选择 | indeterminate布尔prop同步真实DOM，列表数据由宿主管理 |
| 校验与禁用 | required/disabled/fieldset，原生focus/validation |
| 外部表单与引用 | form/id/ref直达input；原生reset恢复默认checked |
| 展示与触屏 | tone/controlSize/labelPosition、style/inputStyle、44pxlabel目标 |

CheckboxProps以原生input属性为基础，移除type/children/dangerouslySetInnerHTML、checked/defaultChecked、value/defaultValue、size/style、readOnly/aria-checked后明确补齐，并显式用never禁止aria-checked（JSX会容许未声明的连字符属性）。label为非空字符串，缺失/空白抛TypeError；checked/defaultChecked互斥，可编辑受控checked要求onChange，disabled=true允许省略。value只接受字符串，未传保留原生on。ref指HTMLInputElement；className/style指嵌套label，inputStyle指input，其余原生属性/事件保留input归属。dir同时用于label/input，使labelPosition=start/end遵循方向。

采用原生appearance与accent-color而非隐藏input另画勾：保留浏览器键盘、表单、半选、高对比绘制。tone五色默认primary；controlSize sm/md/lg=16/20/24px，缺省md；labelPosition=end/start默认end。CheckboxStyle允许--bu-checkbox-accent/label/focus三实例变量，根上重置以免同名变量泄漏；其他标准style/inputStyle按原生CSS生效。disabled包含fieldset，通过原生:disabled派生文案/指针；触屏整个label最小44px且原生input保留可见焦点。

indeterminate与checked独立，由prop拥有：每次布局设置DOM属性，change回调后恢复最新已提交的prop，宿主render可立即给新值（包含flushSync），避免旧闭包覆盖新DOM属性。不能把半选自动当作已选业务值；提交只看原生checked。reset按[HTML标准](https://html.spec.whatwg.org/multipage/input.html#dom-input-indeterminate)恢复checked，indeterminate保持prop，无额外监听。SSR输出label与原生checked，DOM半选属性只能在水合布局后应用，不伪造indeterminate或aria-checked属性。

六场景已复核；选择简单native而非checkbox通用状态机；不复用没有语义关系的Button/Input，不向上依赖Markdown或Provider。控制/非控制、半选/原生事件与表单、根/输入引用和样式边界无冲突。
