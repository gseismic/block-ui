# 阶段五：可直接打开的 HTML 使用例子

- 创建时间：2026-11-15 22:02（Asia/Shanghai）。
- 模型：Codex，基于 GPT-6，具体模型 ID 未知。
- 范围：`WORKTREE`；基准 `d3efc08f69b233bec4e5c9c4137f11c9b42344e8`，用户 AGENTS.md/GOAL.md 未跟踪且保持原样。
- 来源：用户明确指定 library-examples-zh，并希望例子包含可直接点开的 HTML 或通过 pnpm 运行。
- 状态：已完成（2026-11-15 22:06）；见[结果](PLAN-20261115-008-model-unknown-offline-examples-OUTCOME.md)。

## 目标与范围

从已有两个独立 TSX 例子生成可双击的单文件 HTML，内嵌 React/组件代码与 CSS，离线无需服务器；保留 pnpm demo。生成到可见目录 examples/html（不提交构建产物），提供独立 pnpm examples:build 入口和本地索引，源码保持单一来源。普通库包和组件实现不变。

## 步骤与验收

1. 扩展现有真实包消费构建，用相同 TSX 再输出 IIFE 与内嵌 CSS HTML，生成相对链接索引；避免 ES module/file:// 跨源加载或外部字体/CDN。
2. 新增 pnpm examples:build，更新示例说明、README、扩展指南与交接。
3. Playwright 通过 file:// 在离线 context 下直接打开两个文件，执行按钮及表单交互，确认无 http(s) 请求和页面错误；已有 pnpm 路由仍通过。
4. 检查文档/格式及生成物不进入暂存，写结果/索引后独立提交。

风险为生成文件与源码漂移或“可直接打开”实际依赖服务器；通过只由 TSX 生成、离线 file:// 测试解决。回退只恢复生成脚本/文档/测试，不删除用户文件；HTML 可用命令重建。首个 clone 需先 pnpm install 再 examples:build，当前工作区会直接提供已生成文件。

2026-11-15 22:02 实施前自查：不另写一套 HTML 按钮实现，直接消费真实打包库；内嵌资源后不依赖现代浏览器对本地跨文件 module 的限制。产物用于示例，不改变单组件包预算或发布包内容。

2026-11-15 22:06：相同 TSX 已生成两种使用方式；pnpm examples:build 与 10 项浏览器测试通过，含断网 file:// 两例。生成物保持忽略，README/示例索引/扩展指南/交接同步，文档检查后独立提交。
