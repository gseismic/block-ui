# 实施结果：IconButton 图标动作

- 创建时间：2026-11-16 00:01（Asia/Shanghai）。
- 实际执行模型：Codex，基于 GPT-6，完整模型 ID 未提供；结果文件沿用前一天建立的计划名称。
- 对应计划：`docs/plans/PLAN-20261115-016-model-unknown-icon-button.md`。
- 版本：WORKTREE，基准 `e19ac5247643cc43dd20bdefebb93cafb356e600`；IconButton 源码、子路径、示例、消费/浏览器与目录脚本及相关说明。结果与功能同批提交，最终提交从 Git 查询。

## 完成情况与 Review

新增 C002 IconButton，沿用主设计 7.12 的必填 aria-label 与 icon，不增加 label prop；Button 承担原生 button/ref/事件、disabled/loading 与装饰图形。默认 ghost/neutral、方形，可选 circle；圆形使用公开 Button 半径变量保持所有状态，独立尺寸变量支持主题/显式 size/局部覆盖与粗指针最小 44px。没有图标库、Tooltip、请求、Provider 或新状态层。

五组独立代码/UI 例子覆盖收藏开关、形状外观、尺寸、忙碌禁用、主题局部样式；在线/离线目录和服务入口完整。仅导入 IconButton CSS 会包含 Button。

第一轮检查接口与实现：核对目录作者 label 和真实 aria-label 的区别、图形装饰语义、Button 静态复用、形状跨状态和触屏逻辑/物理尺寸关系、实例变量重置、原生属性/ref 与体积。按计划使用公开变量与独立尺寸，未发现待修复逻辑缺陷。

测试后第二轮重新覆盖 types/实现/CSS/meta/exports、目录/消费链路及全部五组示例，核对真实闭包、实际尺寸/名称/行为和宽窄屏截图。该轮未发现待修复逻辑问题，且未再修改实现。

## 验证结果及环境偏差

- `pnpm check` 通过：严格类型、5 组件/23 模块/31 实际边、92 目录/92 API/117 设计边、12 项工具测试、ESM/types/CSS 构建。
- `pnpm verify:consumer` 通过：真实 tgz 外部安装、公开类型及名称/children/shape 反例、SSR/hydration 产物、闭包/预算、Button 实现与各 CSS 唯一；实际应用样例与目录同步为五件。
- 默认 `pnpm test:browser` 因 4173 已被现有服务占用而未启动，未停止或复用未知服务，也不将该命令报告为通过。随后以 `.artifacts/playwright-current.config.ts` 继承原配置，仅将 baseURL 改为本轮独立服务 53999 并取消重复启动服务，执行 `pnpm exec playwright test --config=.artifacts/playwright-current.config.ts`，**全量 40 项测试通过**。这三步覆盖 pnpm verify 的所有验证项，环境差异已回写计划。
- 新增五项浏览器场景与一项断网例子，覆盖默认名称/图形隐藏、原生键盘/表单/ref、忙碌尺寸/阻止激活、方圆形 hover/disabled、RTL spinner/reduced motion、尺寸/图形居中、主题/实例隔离、粗指针 44px，以及五组代码/UI 逐组 1280px/390px 布局与操作。
- 五个离线 HTML 断网 file:// 可交互，无 HTTP 请求。playwright-cli 实际查看 `.artifacts/icon-button-desktop.png`、`.artifacts/icon-button-mobile.png`；截图和临时配置不提交。

## 体积与依赖

React peer 外置，JS/CSS 分别 minify + gzip level 9：

| 入口 | JS minified/gzip | CSS minified/gzip | gzip 总和 |
| --- | --- | --- | --- |
| IconButton（含 Button） | 1,222 / 605 | 5,562 / 1,356 | 1,961 |

低于 3,072 bytes 预算，闭包仅 Button 与实际底层；Button/Input/Card/SearchField 仍为 1,727/1,103/1,243/3,263 bytes，没有反向引入 IconButton。五件组合 gzip 4,289 bytes，共享 Button/classNames 与每份 CSS 唯一；tgz 10,060 bytes。测量细节在可重建 `.artifacts/consumer-result.json`。

## 剩余范围

本功能无已确认遗留缺陷。验证为当前系统 Chrome/React 19.3.1，未扩大为读屏器、跨浏览器或实际触屏设备认证；粗指针使用浏览器仿真。原 TODO 的真实平台 IME 与 Markdown 宿主仍待后续。其余 87 项规格继续实施，本功能不代表主要组件整体完成。
