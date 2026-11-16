# Select：原生单选与明确空业务值

- 创建时间：2026-11-16 18:01（Asia/Shanghai）。
- 模型：Codex，基于 GPT-6；完整模型 ID 未提供。
- 分析范围：WORKTREE，基准 `e0d676f1062e4845341dccc00ab6c9b9b6853b26`；新增C023，未固定为提交。
- 依据：`docs/design/component-system-20261115-detailed-design.md` C023/7.12；使用api-design-zh，普通React优先。

## 场景与公开接口

[假设] 常用顺序：报告导出格式 → 过滤周期 → 异步可用选项 → 表单/外观例外。第一种只需items和原生name/defaultValue，复杂场景渐进增加value/onChange、disabled、aria关联与style。

```tsx
<label htmlFor="format">导出格式</label>
<Select id="format" name="format" defaultValue="csv" required
  items={[{ key: 'csv', label: 'CSV表格' }, { key: 'json', label: 'JSON数据' }]} />
```

`SelectItem={key:string,label:string,disabled?:boolean}`，items只读数组，key唯一且不得为''，label非空字符串，不自动trim业务值。字符串'0'有效，数字key不隐式转换。没有children/renderOption/optgroup/远程请求/多选能力；复杂选项由后续Combobox承接。

value/defaultValue为字符串，互斥；编辑受控必须原生onChange，disabled受控可省回调。ref直接指HTMLSelectElement；id/name/form/required/disabled/size/aria及原生事件透传。没有readOnly或第二套onValueChange。

## 空值、动态项及表单

始终提供首个value=''的可选空项，placeholder默认“请选择”，可改为“全部周期”等业务文案，须非空。''表示空业务值，允许用户重新选择；不是禁用/隐藏选项，不虚构一个业务key。默认未指定值时展示空项。

受控值暂时不在items中时，将DOM值映射为''，宿主业务key不变，不触发onChange；同key回来即可显示，期间不会显示/提交其他业务项。初始defaultValue不存在时从空项开始，非受控后续增删/reset按浏览器处理，不承诺记忆已删除key；需保留业务选择时用受控模式。

单行required将首个空项视为缺值。size>1是原生单选列表框，空option属于实际选择，required并非业务字符串非空校验；本组件保留该规则，业务非空约束由宿主表达。FormData包含可用已选option字符串；禁用select/option遵循原生提交规则。非受控reset恢复原生默认标记，可取消；受控表单应由宿主onReset同步value。原生change不会因为调用preventDefault自动成为可取消的值请求，不加私有事件模型。

这些边界参考[React原生select文档](https://react.dev/reference/react-dom/components/select)与[HTML select规范](https://html.spec.whatwg.org/multipage/form-elements.html#the-select-element)，实现后以实际浏览器与安装消费验证为准。

## 方案取舍与兼容

原生select符合基础L2定位并具平台菜单/键盘/移动选择器。自定义listbox需要焦点、弹层、定位等常驻代码，与后续Combobox重叠；隐藏真实值/额外state会使表单、reset与UI脱节。因此不新增hooks或视觉组件依赖，只有现有classNames与视觉类型。

JS调用明确拒绝items非数组、重复/空/非字符串key、空label、非法placeholder/值类型、value/defaultValue混用、可编辑受控缺回调与multiple。不会把错误业务数据悄悄变成可提交的第一项。新增可选字段可渐进演进；本轮不修改其他组件API。

## 外观与例子结构

variant=outlined/filled，controlSize=sm/md/lg继承主题，fullWidth默认true；原生size继续表示可见行数。invalid与aria-invalid复用Input优先级。SelectStyle使用`--bu-select-*`的fg/bg/border/radius/shadow及hover/active/disabled/focus变量，根重置实例变量、语义token继承。保留原生appearance/箭头和逻辑方向，粗指针最小44px；不嵌入SVG箭头或全局样式。

沿用当前例子tokens（system-ui16、间距8/16/24、圆角8/12、表面/边线/焦点语义色），四组按任务排列，每组宽屏左代码右UI、窄屏上下；加载/空列表/无匹配由宿主场景表达。标签和错误关联清楚，默认场景可直接完成表单任务。这里只新增既有结构中的独立例子，不增加其他组件的三端设备预览外框。

## 定稿复核

已复核调用者/内部契约、空值/原生size差异、受控缺项/重置、禁用提交、命名和依赖边界。简单路径不需要额外状态容器，高级原生语义如实说明；四组例子与类型/SSR/浏览器检查将逐项验证。
