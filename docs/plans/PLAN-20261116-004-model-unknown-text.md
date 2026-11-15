# 计划：Text 文本语义、换行与截行

- 创建时间：2026-11-16 02:04（Asia/Shanghai）。
- 模型：Codex，基于 GPT-6；完整模型 ID 未提供。
- 范围：`WORKTREE`，基准 `8d6f519ce49290640071f67d38a7eb5c6f2ce221`；本次 Text、导出、真实消费/示例/浏览器接线和说明。保留用户已有 Markdown 相关文档与 TODO。

## 目标、依据和边界

实现 C006 与 7.12 的普通 React Text：children 富文本、as=span/p、size=caption/body/lead、tone=default/muted/danger、weight、wrap 和 lineClamp。默认 span/body/default/regular/wrap。完整内容留在 DOM；普通样式可调整换行策略，宿主负责复制或展开动作。

不做 Markdown、富文本编辑器、HTML 字符串注入、自动 Tooltip、复制按钮或测量状态机。不顺带实现 Heading；它保持独立语义和计划。接口细节见 `docs/design/text-20261116-api.md`。

## 步骤

1. 复核富文本语义、ref、换行与截行优先级和异常数值，自查设计。
2. 实现 Text 五文件、独立入口/元数据，只依赖 React 与 L0。
3. 新增五组代码/UI 示例：富文本报告、文字层次、长文本/换行、可展开摘要、主题/覆盖；同步在线/离线目录。
4. 补打包后消费类型/SSR/hydration、真实样例和预算；浏览器覆盖语义/ref、完整内容/选择、截行边界、样式/主题、每组宽窄屏和交互。
5. 循环 review、修复、验证和全范围复审，最后一轮不再修改实现且必要检查通过。
6. 先保存 OUTCOME/索引，独立中文提交，继续 Heading 和后续核心组件。

## 完成标准、风险与回滚

- 类型、源码/设计图、工具测试、构建、仓库外真实 tgz 安装/示例编译/SSR/hydration、闭包隔离/去重、完整 gzip ≤3,072 bytes 全部通过。
- 全量浏览器回归、五组 1280/390px 代码/UI 和交互、离线无 HTTP 请求、视觉检查完成；默认测试端口占用时保留原服务，记录独立端口的实际命令。
- lineClamp 只接收正整数，其他值忽略；启用时强制可换行以便截行，标准 style 保持原生优先级。截行不删除 children，交互元素不应放在会截断其命中区的摘要里，由调用者展开或分离。
- 默认 wrap 保持 HTML 的空白合并，保留原始换行可用 style.whiteSpace=pre-wrap；wrap=false 不自动隐藏溢出，宿主用可滚动容器。
- 实施前已复核五类场景、空串/0/null、ref 随标签改变、CSS 变量隔离和可选择性；无须状态或全局主题 Provider。回滚只撤销本功能提交，不覆盖其他工作。

## 计划修订（2026-11-16 02:17，实施前确认）

对照主设计 5.2 的五档字号再次复核，首版 lead=18 不在既有字阶，且正文尚未响应紧凑密度。改为 lead=20；CSS 使用可继承的 --bu-font-size-body/caption/lead 和 --bu-font-line-height，正文 compact=14、comfortable=16。必要的 theme.css 两条密度声明纳入本计划，配色区域不重置这些变量。补紧凑深浅嵌套、显式舒适密度与区域自定义字阶验证；重新构建、真实消费和全量回归后再收口。
