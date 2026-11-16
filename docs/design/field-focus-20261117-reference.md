# 输入类控件焦点参考

- 创建：2026-11-17 04:23（Asia/Shanghai）；Codex，基于GPT-6，完整模型ID未提供。
- 范围：WORKTREE，基准 `7c3e181cf2c318586d507676c0713f7f62e00831`。来源为用户本轮图1/图2问题反馈与图3设计稿；本地参考副本 `.artifacts/input-focus-reference.png`，不提交截图。

现状：Input及原生选择框原本在自身1px边框外绘制2px描边，并留2px间隔；用户认为形成过强双框。已明确采用图3的单线蓝边和贴边浅晕，不重做结构或其他视觉状态。

实现规格：边框宽度保持1px；普通模式outline:none、offset:0，focus边框颜色来自实例focus变量，默认主题字段色为#4779b5，深色#93b8e8；浅晕为同一颜色32%与透明混合的5px模糊阴影，无分离的外圈。错误态继续使用现有danger色；系统强制颜色使用Highlight描边和无阴影。默认态、尺寸、圆角和文字不变。

新增区域token --bu-field-focus只影响输入类字段，普通按钮/勾选/导航继续沿用--bu-focus；既有--bu-input-focus等实例出口仍优先。焦点使用自己的浅晕状态，普通style中的直接boxShadow仍按CSS优先级覆盖。颜色透明混合使用标准[color-mix](https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/color-mix)，没有运行时样式依赖。

分页选择：鼠标/触摸指针选定新页大小后结束该select的焦点；键盘事件清除指针标志，连续方向键改变仍保持焦点。程序更新只改值，不主动抢焦点；同值或取消原生菜单不制造onPageSizeChange。父级回调和受控值来源保留。

范围包含Input/Textarea/Select/DateInput/TimeInput及分页大小select，组合控件通过已有CSS依赖自动继承。该调整只是本次明确的焦点规范，其他界面仍待用户逐项确认。
