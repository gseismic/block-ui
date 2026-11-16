# PasswordInput 接口与状态

- 创建：2026-11-16 19:38（Asia/Shanghai）；Codex，基于 GPT-6，完整模型 ID 未提供。
- 范围：WORKTREE，基准 `08c770e0e4254bcc6e3fccf0ac97cc36e9b60cf8`，C019 新组件，实施前设计。

高频任务是登录/确认密码、显示后核对、选择后继续编辑；低频是宿主控制显隐、只读凭据和部位外观。使用 `<PasswordInput name="password" autoComplete="current-password" aria-label="密码" />` 即可，默认遮盖。复用 Input 和 IconButton，保留已有原生行为，避免自绘文本编辑器和第二份密码状态。

值沿用 Input 的字符串联合；受控可编辑需要 onChange，value/defaultValue 互斥。visible/defaultVisible 互斥，受控 visible 需要 onVisibleChange（disabled:true 除外）；readOnly 只限制值编辑，仍可显示。切换不发送 onChange、不提交表单。显隐按钮固定 revealLabel（默认“显示密码”），aria-pressed 表示是否显示，aria-controls 指向输入，不随状态换名称。

原生 id/name/form/aria/事件给输入；className/style/ref 给 div，inputRef 给实际 input。partStyles/partClassNames 的 input/reveal 分别使用 InputStyle/IconButtonStyle。revealPlacement=start/end 表达逻辑方向，默认 end；controlSize 传给两控件。fullWidth 默认 true，最小宽度为零；沿用现有 tokens、44px 触控和焦点环，组合 gap 可单实例覆盖并在根重置。

指针按按钮时，已聚焦输入保持焦点和选区；键盘切换时按钮保留焦点。切换 type 前快照选区，提交显隐后恢复选区，不写密码 value。外部显隐更新也保留已记录选区；监听原生 select，并在失焦前更新快照，覆盖 React onSelect 未报告的程序选区变化，卸载时移除监听。受控拒绝必须不改变 type；不能仅凭通知回调假定宿主接受。浏览器 reset 重置非受控值，显隐保留；需要同时遮盖时由宿主控制 visible 并在 onReset 更新。组件不记录、持久化、发送或展示密码值；宿主可自行处理原生表单。

复核：没有把输入 readonly 与按钮 disabled 混淆；外部 form 关联也传给按钮，两个控件通过实际 DOM 祖先继承 disabled fieldset；按钮 type 固定 button。原生属性不覆盖显隐 type；不允许 children/HTML 注入。引用计划 `docs/plans/PLAN-20261116-020-model-unknown-password-date-input.md`；实施后的准确行号和验证记录见对应 OUTCOME。

浏览器实测补充（2026-11-16 19:59）：Chrome 在失焦原生输入由 text 改为 password 后，会在同步 setSelectionRange 之后再次清除选区；同样现象已在纯 DOM 对照复现。显隐提交时同步恢复，失焦情况下再安排一次 requestAnimationFrame 恢复，取消旧任务/卸载时清理；若输入已经重新聚焦则跳过补偿，避免覆盖新选择。测试等待最终渲染状态并验证外部按钮仍保有焦点，不通过重聚焦输入规避问题。

实施与验收（2026-11-16 20:24）：状态和原生组合在 `packages/core/src/forms/password-input/PasswordInput.tsx:8`、`:57`、`:62`，原生事件/清理与选区补偿在同文件 `:31`、`:37`、`:48`。严格值/显隐联合在 `packages/core/src/forms/password-input/types.ts:5`、`:6`、`:17`。原生表单/焦点与受控拒绝见 `tests/browser/password-input.spec.ts:6`、`:18`、`:29`、`:37`；四视口逐组见 `:76`。完整安装/SSR/体积及批次结果在 `docs/plans/PLAN-20261116-020-model-unknown-password-date-input-OUTCOME.md`。
