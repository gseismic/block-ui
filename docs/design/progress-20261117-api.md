# Progress 接口设计

- 创建：2026-11-17 03:45（Asia/Shanghai）；Codex，基于GPT-6，完整模型ID未提供。
- 范围：WORKTREE，基准 `b0db1d1b2ed6a85087a95c7e03805681a2c6217d`，C046及037例子，尚未固定为提交。

任务为有界进度、等待未知总量和紧凑环形显示。最短 `<Progress label="导出进度" value={25} />`；value必填为有限number或null，max默认100且为有限正数，数值必须在0至max内，0不当空值。variant=linear/circular默认linear，size=sm/md/lg默认md，tone继承既有五色词汇，showValue默认false。

统一role=progressbar支持两种外观；名称来自label，数值保留原始单位，未知值省略aria-valuenow，不虚构百分比。valueText可提供业务文字替代及可见内容；默认可见数值为百分比，未知为“进行中”。环形只用本地SVG，未知动效遵从减少动效；不自动推进或发完成事件。语义依据：[WAI-ARIA progressbar](https://www.w3.org/TR/wai-aria-1.2/#progressbar)；动效依据：[MDN prefers-reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion)。

根div/ref、className/style及--bu-progress-color/track/radius开放，实例变量重置，语义aria值由组件维护。已复核未知/零/范围、环形零值和无视觉依赖。三组例子均由宿主按钮推进或确认，界面待确认；只做review和基本必要检查。
