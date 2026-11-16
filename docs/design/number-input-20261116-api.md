# NumberInput 接口与精确值

- 创建：2026-11-16 21:33（Asia/Shanghai）；Codex，基于GPT-6，完整模型ID未提供。
- 分析范围：WORKTREE，基准 `3c129ba3e5fceea4badf34e62eca3bd0dad00fb3`；对应C018与计划021，待实现文件 `packages/core/src/forms/number-input/`、`packages/core/src/internal/utils/decimal.ts`。

面向React业务开发者；常见场景按定性频率排列：数量表单、可空筛选、精确金额、受控核对、步长约束、只读/禁用、表单重置。简单路径为 `<NumberInput name="quantity" defaultValue="1" />`，无额外Provider。比较原生number、浮点格式化与字符串编辑器，选择Input/Button组合及纯BigInt定点运算，避免丢失负号草稿和超安全整数。

`DecimalString = string`，提交值和props必须是普通十进制 `-?数字(.数字)?`，最多1000字符；不接受指数、NaN/Infinity、空白或数值类型。`value/defaultValue`互斥，可空值为null，受控可编辑要求onValueChange；同一生命周期模式固定。输入草稿独立，允许空串、负号、小数点或尚不完整的粘贴；失焦/Enter校验、提交，Escape恢复已提交值。合法草稿去外围空白、正号和多余前导零，补齐`.5`与`1.`，保留小数尾零；清空提交null；非法保留草稿并调用`onInvalidDraft(text, reason)`，不回退成0。onDraftChange只报告用户编辑，onValueChange仅报告有效提交请求，宿主拒绝时恢复宿主值。IME期间不提交、不步进。

min/max/step为同样的DecimalString；min≤max，step>0，步长网格基于min或0；未给step时普通输入不校验步长，步进默认1。精确比较、求余、方向取整和加减不经JS number。步进从当前草稿（未编辑则已提交值）出发，移动到方向上的下一格；空值先选择范围内距离0最近的网格，超出边界不裁剪到非法格点。非法草稿的步进保持草稿并报告错误。按钮有固定可访问名称，readOnly/disabled/fieldset禁用均不更改值；输入保持textbox语义。

grouping默认false，失焦时可显示三位英文逗号；fractionDigits为0–20的显示位数，用十进制精确四舍五入、半数远离0，进入编辑时恢复全部原值。格式化不更改已提交值/表单值。name用于隐藏原生输入；inputRef指可见输入，根ref为div，其他原生输入属性透传可见Input。可见Input的required/customValidity承担表单校验，未确认的草稿阻止requestSubmit；直接new FormData只读取最后已提交值。外部form、取消reset与表单清理均支持，reset在事件分发后的任务恢复最新defaultValue，不发onValueChange；受控重置由宿主负责。

controlSize/variant/fullWidth沿用Input；parts为input/decrement/increment，局部输入和按钮样式保持各自变量类型。根gap变量重置，默认end对齐。复核：不使用数字ARIA值造成精度损失、不把显示值当业务值、不在输入途中格式化。验证覆盖大整数、负步长方向、半格、正负0、重复提交、组合输入、原生表单与三端例子。

实施复核（2026-11-16 22:54；Codex，基于GPT-6，完整模型ID未知；WORKTREE，基准同上）：入口`packages/core/src/forms/number-input/NumberInput.tsx:11`，提交在`:71`、隐藏表单值在`:131`。原生select触发focus期间不能立即改值，现于`:97`、`:102`等待微任务完成原生选择并在`:84`映射/恢复选区；输入、失焦和卸载会取消待处理焦点请求。IME迟到结束任务见`:114`，清理见`:59`。最终263项浏览器及23工具检查通过，本批次复审未发现待修复逻辑问题；[结果](../plans/PLAN-20261116-021-model-unknown-form-foundations-OUTCOME.md)保留失败尝试和限制。
