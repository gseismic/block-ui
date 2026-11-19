# Button 机械键帽外观

- 创建于 2026-11-20 04:45（Asia/Shanghai）。
- 执行模型为 Codex，基于 GPT-6，完整模型 ID 未提供。
- 分析范围为 WORKTREE，基准提交 `be5d7ae6c2d5032417b185c9a8c32b6d8216ebe2`，包含用户提供的 `docs/ui-design/button/jixie/jixie.md` 和同目录三张交互参考图。
- 视角和实例样式说明更新于 2026-11-20 05:14（Asia/Shanghai），WORKTREE 基准为 `835fb4ecb05026a8d615b233ee52369902b2ea87`。[视角调整计划](../plans/PLAN-20261120-002-model-unknown-keycap-angle.md)

## 调用方式

在 `Button` 或 `IconButton` 上设置下表的 `variant`。导入 `block-ui/button/keycap.css` 会同时引入 Button 基础样式。使用 `IconButton` 时也导入 `block-ui/icon-button/style.css` 以获得图标按钮的尺寸规则。

| variant | 风格 | 主色、次色和图标强调色 |
| --- | --- | --- |
| `keycap-classic` | 经典双色 | 米白、深灰、浅蓝 |
| `keycap-retro` | 复古米灰 | 奶油米色、暖灰、橙色 |
| `keycap-rounded` | 圆润球帽 | 珊瑚粉、薄荷绿、奶油黄 |
| `keycap-transparent` | 透明键帽 | 浅蓝、浅灰蓝、青色半透明键面 |
| `keycap-rgb` | RGB 边光 | 深色键面配彩色底光，随操作角色变化 |
| `keycap-industrial` | 工业深灰 | 深灰配橙色底边、哑光深灰、橙色 |

`Button` 默认 `tone="primary"` 使用主色，次操作传 `tone="neutral"`。`IconButton` 沿用默认的次色，传 `tone="primary"` 获得图标强调色。成功、警告和危险按主题语义色生成浅色键面和深色文字，保证光泽下的文字清晰度。`size`、`fullWidth`、按钮形状、原生属性、`ref` 和实例样式变量继续可用。

## 实例外观设置

`Button` 和 `IconButton` 的 `style` 都接受以下设置。

| 设置 | 效果 |
| --- | --- |
| `--bu-button-fg`、`--bu-button-bg`、`--bu-button-border` | 文字与图标、键面底色、键面边框。键面底色支持带 alpha 的颜色 |
| `--bu-button-shadow` | 覆盖键面的整组阴影，包含模拟侧壁的短投影和内阴影 |
| `opacity` | 整个按钮的透明度，包括文字、图标和边光 |

悬停、按下和禁用可分别设置 `--bu-button-hover-*`、`--bu-button-active-*`、`--bu-button-disabled-*`，例如 `--bu-button-active-shadow`。材质高光、侧壁颜色和 RGB 边光由变体预设绘制。

```tsx
<Button variant="keycap-transparent" style={{
  '--bu-button-bg': 'rgb(165 208 255 / 65%)',
  '--bu-button-fg': '#11203a',
  '--bu-button-shadow': '0 2px 5px rgb(15 23 42 / 22%)',
}}>保存</Button>
```

## 交互和兼容性

键帽从正上方朝使用者偏 15°，键面和文字沿纵向投影，只露出前侧薄边。悬停保持键面高度并提亮，高亮以指针设备支持悬停为条件。按下时键面、文字和图标一起下沉，侧壁和投影缩短。按钮布局框和焦点轮廓固定。抬起后的外观由指针位置决定，触屏保留原来的最小点击目标，系统减少动态效果时即刻切换状态。

加载保留抬起的键帽外观，使用点状转圈。带图标的文本按钮用相同位置的转圈替代原图标，同时保留文字与图标占位。纯文本按钮沿用原有的居中转圈或 `loadingLabel` 提示。加载继续走原生禁用与 `aria-busy`，普通禁用单独降低视觉强调。高对比度模式交由系统按钮颜色显示。

## 接口复核

使用已有 `variant` 能让现有的两种按钮和转发该属性的组合组件直接选择键帽。另增外观属性会与 `variant` 产生两套优先级；另增组件会重复公开按钮职责。样式可选导入将六套材质的体积限制在使用键帽的页面，调用方增加一次样式选择。

示例把六套风格放入同一组报告操作，宽屏并排展示代码与预览，窄屏上下排列。示例复用包的公开导出，在线和离线从同一份 TSX 生成。
