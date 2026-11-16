# TimeInput 原生时间接口

- 创建：2026-11-16 21:33（Asia/Shanghai）；Codex，基于GPT-6，完整模型ID未提供。
- 分析范围：WORKTREE，基准 `3c129ba3e5fceea4badf34e62eca3bd0dad00fb3`；C030，待实现 `packages/core/src/forms/time-input/`。

场景为发送时间、营业窗口、秒级计划、跨午夜值、可空设置和原生表单。采用原生input type=time，不增加日期/时区或自绘菜单引擎。`LocalTime`为HH:mm或HH:mm:ss，真实时分秒运行时校验；value/defaultValue互斥，受控可编辑需要原生onChange，可只读/禁用，空串明确表示未选择。保留ref/name/form/required/reset/原生事件和数值size；视觉使用controlSize。

stepSeconds默认60，为1–86400的整数，映射原生step；设置1可编辑秒。min/max为同格式时间，以一天内秒数比较；min>max须显式allowOvernight=true，否则抛TypeError。组件不调整合法但越界/步长不符的值，原生validity负责约束。与DateInput沿用同一视觉tokens、实例变量重置、原生appearance及粗指针44px。

[浏览器文档](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/time)说明原生time的规范值为24小时字符串、界面受系统影响，并允许跨午夜边界；本API增加显式授权跨午夜的约束。复核覆盖时间边界00:00/23:59:59、非法日期/24:00/闰秒、步长基准、取消reset和原生方向对照；不宣称触屏模拟等同实际Safari。
