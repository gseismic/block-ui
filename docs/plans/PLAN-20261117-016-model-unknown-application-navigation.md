# 应用布局、底部导航与操作面板

- 创建：2026-11-17 11:40（Asia/Shanghai）。模型：Codex，基于 GPT-6，完整模型 ID 未提供，使用 model-unknown。
- 分析范围：WORKTREE；基准提交 `1264ed815320a4e591d182b2fca5825266c1be9c`。开始时用户已有 HANDOFF、TODOS、Markdown TODO 的编辑，以及未跟踪 AGENTS、GOAL、memo 和旧 Review；均保留，不夹带提交。
- 来源：用户要求“实施全部，完成后 $review-fix-loop”。会话范围包含本计划三件组件与综合示例、随后 DatePicker/DateRangePicker、可选 Markdown 最小接入，最后统一循环复审。后两批分别建立计划；真实 Markdown 宿主尚待提供，独立适配可先推进。

## 目标与范围

完成 C042 AppShell、C077 BottomNav、C078 ActionSheet，提供独立 ESM/types/CSS、元数据、真实消费和 PC/移动/PAD 示例。新增三端报告工作台综合示例，复用已有组件，不改原报告流程。三件 feature 分别计 v0.0.66、v0.0.67、v0.0.68，本批最终 v0.0.68。

不在本批范围：后端、认证、路由框架、图表引擎、其余目录组件、全库设备外框推广、完整平台矩阵和发布。GOAL 不作修改。

## 现状、依据与约束

- GOAL 要求独立低依赖和三端自适应/例子。当前 62/92 组件、v0.0.65；报告 CRUD 示例已存在。
- 既定目录：`docs/design/component-system-20261115-detailed-design.md:296`、`:360`、`:361`。AppShell 无视觉组件依赖；BottomNav → Link/Badge；ActionSheet → Drawer/Button，依赖已实现。
- 沿用 React19、严格 TypeScript、pnpm、现有 tokens、Select 风格例子和实际 tgz 消费检查；不增加核心运行时依赖。参考 api-design-zh、ui-design-zh、library-examples-zh。
- 用户原文档和未知归属的服务保持。浏览器检查使用独立端口，完成后关闭本任务的服务。

## 实施步骤

1. 保存 API/界面结构、状态和兼容边界，实施前自查。
2. 实现三个组件、公开导出及元数据；AppShell 处理折叠与断点焦点，BottomNav 明确安全区和宿主留白，ActionSheet 复用模态并尊重宿主拒绝关闭。
3. 三件各提供独立场景例子；新增工作台流程，三端共享业务状态与公开接口。
4. 扩展目录、离线路由、消费类型/SSR 和必要浏览器用例，运行实际场景。
5. review → 修复 → 验证 → 重新 review；保存 OUTCOME 和索引，单独中文提交；整个会话末尾再对全部交付执行 review-fix-loop。

## 验证和完成标准

- pnpm check、pnpm verify:consumer 通过，实际安装的 v0.0.68 与导出一致，闭包隔离/组合去重/预算有效。
- 三件独立例子和综合示例在线/离线可运行；PC、390px 移动、PAD 横竖屏的主要操作/布局通过必要检查。
- 覆盖导航开关/外部关闭/断点变化焦点、跳转主内容、当前页、长标签/底部留白、ActionSheet 禁用/动作/取消/Esc/受控拒绝与回焦；相关 Drawer 回归通过。
- 完成后 65/92；界面待用户最终确认，记录真实验证边界，不声称完整跨平台认证。

## 实施前自查、风险与回滚

- 已复核：AppShell 不导入导航或 Drawer；固定导航的留白属于布局调用方，综合示例显式预留；日期与 Markdown 不侵入本批闭包。
- 风险：CSS 断点隐藏导航或触发器导致焦点丢失；将断点监听与外部折叠纳入检查。模态动作不由组件执行异步业务，关闭意图允许宿主拒绝。
- 回滚：按本批独立提交恢复新增组件及接线；不覆盖用户文件或重置整个工作区。
