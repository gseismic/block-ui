# 计划：Icon 图形与可访问名称

- 创建时间：2026-11-16 01:46（Asia/Shanghai）。
- 模型：Codex，基于 GPT-6；完整模型 ID 未提供。
- 范围：`WORKTREE`，基准 `3fd29de5106c4b82b8e013670ffcb580aa428ee0`；本次 Icon、公开导出、消费/示例/浏览器接线和说明。保留用户已有 Markdown 文档与 TODO 改动。

## 目标、依据与边界

按 C005 与 7.12 的普通 React API 实现轻量 Icon：children 为 SVG/图形，默认 16px/currentColor；有非空 label 时为命名 img 语义，否则装饰性；size/color/strokeWidth 与标准 style。使用场景与取舍见 `docs/design/icon-20261116-api.md`。

不捆绑图标库、解析 SVG 字符串、加载远程 SVG 为代码，不提供独立按钮交互或图标 registry。图形由调用方提供，交互复用 Button/IconButton。

## 步骤

1. 复核语义、尺寸/描边边界和 SSR，建立设计并自查。
2. 实现五文件、独立 JS/types/CSS 入口与元数据；只依赖 React 和 L0。
3. 五组独立代码/UI 例子覆盖图文状态、独立名称、尺寸/描边、按钮组合、主题与覆盖；补在线/离线索引。
4. 补真实安装类型、SSR/hydration、体积隔离与浏览器语义/边界/布局及逐组实际操作。
5. 循环 review、修复、验证、全范围复审；最后一轮不改实现且必要检查通过。
6. 先保存匹配 OUTCOME 和索引，再独立中文提交，继续下一核心组件。

## 验证和完成标准

`pnpm verify` 完整通过：类型、源码/设计图、12 项工具、构建、打包后仓库外消费、SSR/hydration、所有浏览器回归。新增检查覆盖装饰/名称/内部图形名称隔离、ref、尺寸及无效数值回退、strokeWidth=0、显式图形属性与 CSS 尺寸、样式优先级/主题/实例隔离、与原生按钮组合。五组宽窄屏代码/UI 均验证，离线 HTML 交互无 HTTP 请求。完整 gzip 不超过 3,072 bytes。

## 风险、回滚和实施前自查

- 选择 span 包裹任意图形，内部 aria-hidden，避免子 SVG/title/img alt 重复播报；仅 label 负责根名称。图形必须为非交互内容，Icon 本身不进入 Tab 序列。
- size 必须为正有限数，异常回退 16；strokeWidth 允许 0，异常忽略。描边只覆盖直接 SVG 根的继承起点，路径显式描边保留 SVG 原生规则。
- CSS 限定自身及直接图形，不影响其他 SVG/img；根变量重置，标准 style 保留优先级。不为无真实复用需要的行为建框架。
- 自查已推演五类场景、空白 label、SVG 自带尺寸/标题、字形/图片、非法尺寸、按钮名称和 SSR。回滚撤销本计划提交的新增组件及接线，保留其他工作。
