# 实施结果：Card 独立内容容器

- 创建时间：2026-11-15 23:26（Asia/Shanghai）。
- 实际执行模型：Codex，基于 GPT-6，完整模型 ID 未提供。
- 对应计划：`docs/plans/PLAN-20261115-014-model-unknown-card.md`。
- 分析范围：WORKTREE，基准 `776887464203d522b16412c340aa02805fe028a8`；`packages/core/src/content/card/`、exports、Card 例子、消费/浏览器验证、目录脚本及相关说明/设计/索引。本功能与计划/结果同批提交，实际 commit 从 Git 查询。

## 实施结果

新增独立 Card 子路径与 types/CSS/meta。原生 section 及 ref、标题层级与命名、说明关联、显式 aria 覆盖、条件 header/footer、三种变体、padding 与三部位定制均按设计完成；无 Button/Input 静态依赖。Card 不注入点击或键盘激活。

独立 `examples/basic/003-card.tsx` 提供五组代码/UI 对照：详情与操作、变体、无标题/长内容、部位定制、主题/嵌套隔离；首页、服务器与离线构建增加入口，例子只用公开 API，不读取其他例子。主设计继续保留完整 92 项目录。本功能无实质计划偏差。

## Review 与验证

第一轮覆盖组件、类型、样式和交付链路：检查标题与原生属性冲突、SSR ID、空/0 内容、变量重置、style 优先级、命名与 ref、示例目录硬编码。两组件目录说明已改为明确映射并对缺失说明报错，避免新 Card 被错误标成 Input。没有引入多余交互层。

`pnpm verify` 全通过：严格类型、3 组件实际依赖图、92 目录/92 API/117 设计边、12 项工具测试、构建、真实 tgz 外部安装/类型、SSR/hydration、24 项系统 Chrome 测试。新增四项 Card 测试及一项离线测试，首页同时验证新入口；全部五组在 1280px/390px 检查代码/UI 位置、长文本无页面溢出。通过按钮/键盘、链接、root ref、显式名称、空区域、0、嵌套样式和非法 padding 回退验证。

实际测量（React peer 外置，JS/CSS 各 minify + gzip level 9）：

| 入口 | gzip bytes | 结论 |
| --- | --- | --- |
| Card | 1,243 | 小于 3,072，闭包不含 Button/Input |
| Button | 1,727 | 与前一功能相同 |
| Input | 1,103 | 与前一功能相同 |
| 三件组合 | 3,099 | classNames 与每组件 CSS 输入唯一 |

playwright-cli 实际打开 Card 并查看桌面/窄屏截图 `.artifacts/card-desktop.png`、`.artifacts/card-mobile.png`，布局正常；截图为忽略的本地生成物。

最终复审重新覆盖完整差异、实际消费闭包和五组示例，未发现待修复逻辑问题；该轮未再修改实现。文档/结果/索引另外执行链接和 diff 检查。

## 遗留与边界

Card 本功能无遗留缺陷。TD-20261115-2154-001 已追加 Card 验证事件，状态仍为进行中，等待 SearchField 与专项组合验证。本次只验证系统 Chrome/当前 React 19.3.1，不宣称其他浏览器、读屏器或完整 WCAG 认证。全库主要功能尚未完成，继续按设计扩展。
