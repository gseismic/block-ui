# 高优组件：搜索选择与操作菜单

- 创建：2026-11-17 06:56（Asia/Shanghai）；Codex，基于 GPT-6，完整模型 ID 未提供。
- 范围：WORKTREE；基准提交 `54efdfc7d6976ad060c564582574ce434cc92b55`，0.0.54，51/92 组件。已全文读取 GOAL.md。

## 范围、依据与约束

实现 C024 Combobox、C025 MultiSelect、C038 Menu，依次计 0.0.55–0.0.57；独立例子 052–054。已有 Popover/Input/Tag/Button 已验证；底层只复用 L1 的列表和状态能力，不把单选状态当多选容器。保持用户已有编辑、界面待确认、只做基本必要检查、不推送等约束。无联网、虚拟化、全量回归或设备框推广。

## 步骤与设计自查

1. 保存 API 与键盘/表单契约；搜索词、业务选择、活动项与 open 分开。
2. 实现 L1 查询过滤、稳定活动 ID、受控状态和原生 reset 清理；Combobox 单值，MultiSelect 重复表单字段与独立 Tag 移除。
3. Menu 用 Popover、Button 与原生 action/link 语义，支持方向/Home/End/首字定位，关闭回焦且跳过 disabled。
4. 六组真实任务例子、严格类型和 SSR 边界，少量浏览器实际运行；review 与修复后保存结果并独立提交。

已复核：输入框持焦，aria-activedescendant 只指当前活动项；IME/229 不提交选择；远端筛选需显式 filter=none；隐藏已选项不因 items 翻页丢失；原生 FormData 只含业务 key；required 校验业务选择而非搜索草稿；受控 reset 不擅自改值。Menu 链接可由宿主 preventDefault，不做业务请求。

## 验证、完成标准和风险

类型、架构/设计、构建、真实 tgz 安装（类型/SSR/隔离/预算），四至五项基本浏览器检查覆盖实际选择、搜索、IME、表单、Tag 移除与菜单键盘。完成标准为上述契约可用、各闭包 gzip ≤8192bytes。风险为输入法及辅助技术差异，仅记录本次必要证据，不声称真实系统 IME 或跨浏览器已认证；回滚只针对本批新增文件/入口和版本。
