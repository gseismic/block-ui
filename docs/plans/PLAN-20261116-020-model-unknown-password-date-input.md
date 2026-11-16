# PasswordInput、DateInput 批次计划

- 创建：2026-11-16 19:38（Asia/Shanghai）。模型：Codex，基于 GPT-6，完整模型 ID 未提供。
- 分析范围：WORKTREE；基准提交 `08c770e0e4254bcc6e3fccf0ac97cc36e9b60cf8`。计划新增两个组件、独立例子及消费/浏览器验证，更新包导出和相关索引。用户 GOAL.md、AGENTS.md、Markdown TODO/备忘录改动不属于本批次。

## 目标、当前状态与范围

已先全文读取 GOAL.md。当前 22 个组件，持续核心目标尚未完成。用户允许一次实现多个组件后统一写测试，并要求后续例子沿用 Select 的任务分组、宽屏左代码右 UI、窄屏上下风格。本计划明确记录下面两个功能的实施与验收；两者分别计一次版本，统一完成测试、分别记录结果后按本计划单独提交一次。

不实现 NumberInput、日历浮层、Markdown adapter 或其他组件的设备外框；后者继续由 TD-20261116-1657-001 跟踪。不修改 GOAL.md，不引入运行时依赖、Provider 或密码存储。

## 功能一：C019 PasswordInput，v0.0.24 → v0.0.25

1. 复用 Input、IconButton，输入值仍使用原生 onChange/value/defaultValue；组合根 ref 与 inputRef 分开，原生属性指实际输入。
2. visible/defaultVisible/onVisibleChange 管理显隐；固定可访问名称加 aria-pressed，切换保留选区、值和 autocomplete；鼠标触摸切换不夺取已有输入焦点，键盘按钮保持焦点。
3. disabled/fieldset、readOnly、表单提交/reset/外部 form、主题/部位样式和 RTL 行为明确。普通 reset 重置输入值，显隐是独立 UI 状态，由宿主按需一起重置。
4. 四组独立例子：原生凭据表单、受控确认、选择后继续编辑、外观与禁用。使用演示值，只输出提交状态或长度，不显示输入密码。

## 功能二：C027 DateInput，v0.0.25 → v0.0.26

1. 原生 input type=date，无额外值状态；LocalDate 是四位年 YYYY-MM-DD，无时区转换。
2. value/defaultValue 互斥，受控可编辑要求 onChange；拒绝非法日期、非法 min/max 及倒置范围，不静默归零或把越界合法值裁剪到边界；原生 validity 负责 required/range/step。
3. 保留原生 ref/name/form/reset/disabled/readOnly 与日历入口；controlSize 与原生 size 分离，状态外观延续 Input/Select 约定，但不增加组件依赖。
4. 四组独立例子：报告日期表单、受控区间约束、出生日期/闰日、外观与状态。

## 共同实施步骤和验证

先建立两份 API 设计并自查，再写两组件及四组例子，之后统一编写严格类型反例、SSR、浏览器夹具及逐组交互测试。同步实际 tgz 消费、目录/路由、离线 HTML 和版本。最后执行 review → 修复 → 验证 → 再 review，保存对应 OUTCOME、索引和交接。

完成标准：`pnpm check`、`pnpm verify:consumer`、相关及全量浏览器通过；每组例子在 PC 1280×900、移动 390×844、PAD 820×1180/1180×820 可操作，无页面横向溢出，触控至少 44px。实际安装包类型/SSR/CSS/依赖隔离和组合去重通过，PasswordInput 完整闭包 gzip ≤8192 bytes（L3），DateInput ≤3072 bytes（L2）。最终复核无本批次待修复逻辑问题，不能据此标记全部 92 项完成。

## 风险、回滚与实施前自查

原生日期 UI 由系统/浏览器决定；Chrome 触屏模拟不等同真实 iPad/Safari。密码显隐的受控拒绝和选区恢复须实测，不以改变 type 便自动保证光标作假设。日期验证不得通过 Date 解析引入时区或滚动归一化；超出本 API 四位年范围明确拒绝。

自查已比较 PasswordInput 原生组合与自绘编辑器、DateInput 原生日期与日历引擎：选最小符合原设计的方案。两个组件没有相互依赖，批次测试可以共享回归成本；每功能版本仍分别递增并在 OUTCOME 分别验收。回滚仅移除本批次新增入口/文件和对应集成，恢复版本；不回滚用户文件、既有组件或无关服务。
