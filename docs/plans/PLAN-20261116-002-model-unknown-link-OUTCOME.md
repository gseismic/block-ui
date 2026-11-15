# 实施结果：Link 原生链接

- 创建时间：2026-11-16 01:42（Asia/Shanghai）。
- 执行模型：Codex，基于 GPT-6；完整模型 ID 未提供。
- 对应计划：`docs/plans/PLAN-20261116-002-model-unknown-link.md`。
- 版本：`WORKTREE`，基准 `edae7f307aa6e34b7d10728abbb35e8b73d9f262`；本计划新增 Link 五文件、公开入口、示例和消费/浏览器接线及相关说明。用户既有 Markdown 备忘录与 TODO 更新保留，不纳入本提交。最终提交 hash 从 Git 查询。

## 完成情况与计划偏差

C004 Link 已按普通 React 接口实现：原生 a、必填 href、children、原生事件/属性/ref；underline 三种模式、五种 tone、可选装饰箭头。显式 `_blank` 大小写不敏感合并安全 rel、去重并移除 opener；其他 target/rel 原样透传。实际实现见 `packages/core/src/actions/link/Link.tsx:5`、`:19`，类型见同目录 `types.ts:9`，实例重置与主题规则见 `style.css:2`。没有路由器、状态副本、图标库或新运行时依赖。

五组独立代码/UI 示例覆盖文档导航、宿主取消、新窗口、下载/富内容、主题/局部外观，入口为 `examples/basic/007-link.tsx:45`；在线目录和离线 HTML 同步。范围没有实质偏离；复审发现的示例背景修复属于原验收范围。

## Review 与修复

1. 实施前复核 HTML 原生处理模型：区分 `_blank` 与命名窗口，明确 noreferrer 会抑制来源信息；不额外改写 href 或接管激活。
2. 首轮 `pnpm check`、真实消费与 55 项浏览器通过。继续复审样式时发现示例深色区域用了不存在的 --bu-bg/--bu-fg，浏览器实测背景为 rgba(0,0,0,0)；这说明只查文字颜色不足。
3. 将该区域改用现有 --bu-surface/--bu-text，并增加实际背景色断言。重建后浏览器确认背景 rgb(30,41,59)，宽窄屏截图可读、无页面溢出。
4. 再执行完整 `pnpm verify`，55 项浏览器和其他必要检查全部通过。最终一轮覆盖类型、实现、rel 边界、原生事件/ref、CSS、安装闭包、所有示例和接线，没有待修复逻辑问题，该轮未再修改实现。

## 最终验证与测量

- **`pnpm verify` 完整通过**：7 组件/31 模块/43 条源码依赖，92 目录/92 API/117 条设计边，12 项工具测试，严格类型和 ESM/types/CSS 构建。
- 真实 tgz 在仓库外安装，公开类型正反例、独立示例编译、SSR/hydration、单入口隔离、组合去重与实际应用测量通过。
- 55 项 Chrome 测试通过，新增 Link 六项和一项离线测试；实际 Enter/片段导航、ref、preventDefault、下载文件名及内容、新窗口 opener=null/referrer 空串、rel 合并/大小写/保留、主题/hover/active/focus、原生 a 不受污染均已验证。
- 五组各在 1280/390px 验证代码/UI 布局及操作，七件离线 file:// 例子可操作且无 HTTP 请求。通过 playwright-cli 查看桌面/窄屏并保存 `.artifacts/link-final-{desktop,mobile}.png`；截图和 HTML 属忽略产物。
- React peer 外置，JS minified/gzip 为 741/480 bytes，CSS 为 1,121/431 bytes，完整 **911 bytes**，低于 3,072 门槛；其余六件单入口体积不变，七件组合 5,434 bytes，tgz 12,927 bytes。

本功能没有已确认遗留缺陷；仍仅实测当前 React19/Chrome 环境，原真实 IME 与 Markdown 宿主 TODO 继续跟踪。当前七件实现、40 组示例，其余 85 项为规格，持续目标尚未完成。本地提交后继续核心工作，不恢复旧暂停状态。
