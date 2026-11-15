# block-ui

独立导入的 React 组件库样板。普通网页使用传统 React API；Markdown 声明适配另行交付。完整设计覆盖 92 项组件，当前正在建立 Button、Input 两件实现样板。

目前已实现 Button。普通用法：

```tsx
import { Button } from 'block-ui/button';
import 'block-ui/button/style.css';

<Button onClick={refreshReport}>刷新报告</Button>
<Button variant="outline" style={{ color: '#6d28d9', borderRadius: 14 }}
  onClick={refreshReport}>刷新报告</Button>
```

`pnpm demo` 会构建、打包并在外部临时项目安装本库，然后在 `http://127.0.0.1:4173/button` 展示独立示例。`pnpm verify` 包含源码检查、真实安装/类型/SSR/体积和 Playwright 浏览器回归。当前浏览器测试使用系统 Google Chrome；需已安装 Chrome，运行环境实测为 macOS 12/Chrome 150。没有公开发布 npm；接入其他网页时先 `pnpm build`、`pnpm --dir packages/core pack --pack-destination ../../.artifacts`，在网页项目用 pnpm 安装生成的 tgz。

## 开发

使用 Node.js 22+ 和 pnpm 12.3.4；当前验证机 Node.js 24.14.1。执行：

```sh
pnpm install
pnpm check
```

`packages/core` 是发布包，`scripts` 是开发期构建与依赖检查，`tests` 保存有价值的回归场景。TypeScript 保留 ESM 模块边界，CSS 独立交付；只有 React 是 peer，开发工具不进入运行时包。当前包名 block-ui 仅用于本地 pack 消费，未发布。

## 主题与架构

组件 CSS 自带默认值；可选 `block-ui/theme.css` 在 `[data-bu-theme="light"]` / `[data-bu-theme="dark"]` 作用域下统一 tokens。主题影响区域，组件变量只影响实例；无需 ThemeProvider。compact/comfortable 密度和 soft 风格使用独立 data 属性。

层级、功能域与包边界分别管理。组件以 `component.meta.json` 声明 ID、层级、直接视觉依赖和预算；依赖检查解析实际 TS/TSX（含类型引用和静态动态 import）与 CSS @import，拒绝向上、循环、未声明依赖和跨组件私有路径。全目录不进入浏览器。

详细说明：[设计](docs/design/component-system-20261115-detailed-design.md)、[Markdown 协议](docs/design/markdown-components-20261115-protocol.md)、[交接](docs/HANDOFF.md)、[阶段索引](docs/plans/INDEX.md)。
