# 高优组件：浮层基础

- 创建：2026-11-17 06:42（Asia/Shanghai）；模型：Codex，基于 GPT-6，完整模型 ID 未提供，使用 model-unknown。
- 分析范围：WORKTREE；基准提交 `b54a164d9397fe0b60a9f62ae5750de383336670`。已全文读取 GOAL.md；原有 HANDOFF、TODO、Markdown 备忘录与未跟踪规范均保留。

## 目标与边界

用户已恢复并要求完成交接中所有高优组件。分批实现 11 件，本计划先交付 Popover、Dialog、Tooltip，版本从 0.0.50 依次增加至 0.0.53；随后 DataTable、Combobox/MultiSelect/Menu、Drawer/ConfirmDialog、FileUpload、ToastRegion 各有后续计划。每件均有独立 JS/CSS、元数据、API 说明与公开接口示例。

沿用既有任务分组与响应式两栏；界面仍待用户确认，只做 review 与基本必要验证，不执行完整设备矩阵、截图或全量回归。不改 GOAL、不使用 auto 系列 skill、不推送或发布。不接入未知 Markdown 宿主，不扩展金融组件。

## 实施与设计自查

1. Popover 以原生 manual popover 进入 top layer；保留原 DOM 和主题继承，替代早期草案中的 Portal/portalContainer，不增加 react-dom peer。公开 trigger render prop 的 ref、事件和 ARIA 关联；共享 L1 负责翻转/避让、滚动和缩放更新、最上层关闭、焦点离开及清理。
2. Dialog 用原生 showModal 提供模态焦点和背景 inert；实现可叠加滚动锁、初始焦点、关闭原因、受控拒绝关闭、回焦与卸载清理。面板、标题、正文、页脚和关闭按钮分别有明确语义；closeOnOutside 默认 false。
3. Tooltip 直接复用 L1，不依赖 Popover 视觉组件。仅说明文本，键盘焦点即时显示，鼠标延迟显示，指针可进入说明，Esc 关闭；不作为唯一信息入口。
4. 每件实现两组独立场景，集成真实 tgz 的类型/SSR/独立闭包预算和目录路由；新增必要浏览器用例操作实际例子。
5. 自查并修复后记录结果、索引和版本，独立中文提交；后续继续其余高优组件。

已复核：受控关闭不能先隐藏再等待宿主；外部点击保留目标焦点，Esc/内部关闭按需回焦；嵌套只处理最上层；SSR 不访问 document，原生 top layer 在 hydration 后打开；订阅与计时全部清理。原生方案需支持 dialog/showModal、Popover API 的现代浏览器；本批不承诺旧浏览器 polyfill。

## 验证、完成标准与风险

运行类型、架构/设计检查、构建和实际包安装消费；预算沿用每件闭包 gzip ≤8192 bytes。针对 Popover 位置/关闭/焦点、Dialog 模态/拒绝关闭/清理、Tooltip 焦点/延迟/Esc 进行少量真实浏览器检查，验证独立例子。以语义、受控状态、交互和资源清理达到上述契约为完成标准；界面最终确认和跨浏览器扩展仍在原 TODO 中。

风险是原生 top layer 的浏览器实现差异及嵌套事件；通过必要代表用例检查，不把 Chrome 证据描述为 Safari 认证。回滚仅移除本批入口、文件、版本及记录，保留用户已有改动。
