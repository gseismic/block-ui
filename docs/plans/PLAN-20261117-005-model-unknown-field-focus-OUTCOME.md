# 输入类控件焦点调整结果

- 创建：2026-11-17 04:36（Asia/Shanghai）；执行模型：Codex，基于GPT-6，完整模型ID未提供。
- 范围：WORKTREE，基准 `7c3e181cf2c318586d507676c0713f7f62e00831`；本次焦点体验feature计0.0.42→0.0.43，仍40组件/165组例子。提交前快照，实际commit由提交后回复报告。
- [计划](PLAN-20261117-005-model-unknown-field-focus.md)；[图3对应设计](../design/field-focus-20261117-reference.md)。计划004仅调研和草案，未实施，不混入本提交；未来版本按实际基线重新确定。

## 完成与review

Input/Textarea/Select/DateInput/TimeInput以及Pagination的原生select统一改成1px焦点边框和5px贴边浅晕，普通模式移除分离outline；输入类浅色/深色token为#4779b5/#93b8e8。错误态保留danger色，系统强制颜色保留Highlight焦点。Input的既有组合依赖使Accordion、密码、数值、搜索输入同时生效。依据 `packages/core/src/forms/input/style.css:61`、`packages/core/src/theme/theme.css:29`、`:61`、`packages/core/src/navigation/pagination/style.css:23`。

Pagination用局部ref区分指针/键盘来源，指针改值回调后结束本select焦点；键盘来源不blur，宿主值和翻页意图不变。无全局监听、计时器或新依赖，见 `packages/core/src/navigation/pagination/Pagination.tsx:17`、`:70`、`:77`。末轮review覆盖状态来源、CSS优先级、invalid/深色/系统色、取消/同值和回调、资源边界，本范围无待修复逻辑问题，末轮未修改实现。

## 必要验证与实际边界

| 检查 | 结果 |
| --- | --- |
| pnpm build | 类型/实际依赖图/ESM/CSS/导出通过；`.artifacts/focus-build.log` |
| pnpm verify:consumer | 真实0.0.43离线安装、类型/SSR/隔离/预算通过；`.artifacts/focus-consumer.log`、`.artifacts/consumer-result.json` |
| 字段专项 | 五类字段单框/浅晕、深色、错误和系统色通过；`.artifacts/focus-fields-final.log` |
| 分页专项 | 指针提交结束焦点，键盘来源提交保留焦点，受控值及翻页意图保持，通过；`.artifacts/focus-pagination-final.log` |
| 必要旧断言 | Textarea焦点样式和Select forced-colors两项通过，见`.artifacts/focus-browser.log`；未扩跑全量 |
| 局部视觉 | 已实际查看`.artifacts/focus-accordion.png`和`.artifacts/focus-pagination.png`；两个用户反馈页面与本地新构建HTTP200、字节一致 |

初轮专项中仅分页键盘测试未通过：当前headless原生弹出菜单收到keydown但没有提交新值，不能把方向键立即改值当作跨平台前提。核对事件后使用标准selectOption提交选项，并以真实keydown验证来源标志；不是修改正确的产品行为来迁就断言。指针真实打开后提交已验证失焦。该检查证明组件的键盘来源分支，不宣称完整原生操作系统菜单或读屏认证。未扩跑设备矩阵/全量截图。

完整JS+CSS gzip（React peer外置）：Input1166、Textarea2611、Select1734、DateInput1654、TimeInput1648、Pagination3680 bytes，均在原预算内；40件组合33647，tgz73032 bytes。没有新增运行时依赖。

设计确认条目TD-20261117-0317-001已由待实施转为进行中，记录本次用户参考，整体界面尚未定稿；没有新增长期已知缺陷。TODO索引/交接仅暂存本轮更新，原有用户编辑保留，其他保护文件不变。53999任务服务关闭，4173用户预览未重启；只按计划独立中文提交，不推送/发布。
