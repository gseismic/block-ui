# Image 图片与失败恢复计划（v0.0.14）

- 创建时间：2026-11-16 03:46（Asia/Shanghai）。
- 模型：Codex，基于GPT-6；完整模型ID未提供。
- 范围：WORKTREE，基准完整提交 `5649d466f99aec03dca14a52078a83f3a522966d`；C012五文件、导出/消费/四组独立例子/验证/文档与包版本0.0.14。保留用户AGENTS.md/GOAL.md和Markdown文档/TODO。

## 目标和边界

原生img、必填src/alt、原生srcSet/sizes/loading/onLoad/onError与HTMLImageElement ref；loading默认lazy。框架span承载尺寸/比例/圆角和失败占位，className/style作用框架，imageStyle单独覆盖原生img。width/height是正有限px，aspectRatio为正有限比例，fit默认cover；错误显示fallback或alt，装饰alt空串不产生可访问图片。src/srcSet/sizes变化重新开始资源生命周期；使用有key的内部帧隔离旧资源事件，不自行下载或重试。缓存/水合前已经完成的图片通过实际img.complete/naturalWidth确认。空地址不发页面请求，失败名称保持alt及调用方ARIA，默认占位非交互。

不包含Avatar、预览弹层、手势、下载、远程图片代理或可选Markdown适配。具体场景/取舍见 `docs/design/image-20261116-api.md`。

## 实施步骤与验收

1. 实施前复核六场景：普通内容图、指定比例裁切、完整展示、失败占位、切换资源恢复、装饰图/原生事件ref；明确span与img样式/属性边界。
2. 实现独立入口/CSS/元数据，按资源identity隔离错误状态，原生事件及ref保持语义，无全局监听或预加载。
3. 四组独立TSX：内容图和宿主操作、比例/fit、失败/切换恢复、装饰与主题/局部覆盖；使用本地内联SVG数据，离线可操作，宽屏代码左UI右/窄屏上下。
4. 类型正反例、SSR/hydration、真实安装版本/闭包/预算；浏览器验证加载与ref、错误及缓存先完成、src和srcSet/sizes恢复/事件、空地址、fallback=0、装饰/ARIA、比例/尺寸/fit、样式隔离、四组宽窄屏及离线。全部必要检查通过，自动回归与手工截图串行。
5. review修复再review，最后全范围无实现修改且检查通过；保存OUTCOME/索引，单独v0.0.14中文提交，下一Avatar从v0.0.15开始。

## 风险与回滚

固定资源key避免旧请求事件改变新资源状态；图片节点随资源identity变化替换，ref指向当前img，不承诺跨资源保留DOM节点。保持失败img布局、视觉隐藏并切换可访问名称到框架，避免重复读出；比例/宽高需真实浏览器验证，不能仅凭CSS推测。原生响应式候选仍交浏览器，窗口变化成功加载可恢复失败状态。根重置实例变量，标准style优先。完整JS+CSS gzip≤3KiB、全量验证通过才提交；回滚仅本feature/版本/接线。

已完成实施前自查：六类场景与边界、生命周期清理、SSR和类型路径无未决范围问题。

## 完成记录（2026-11-16 04:09）

完成v0.0.14，无实质范围偏差。首轮候选测试前提不成立，原生对照证实同样选择较大dataURL；更换为受控本地URI后验证currentSrc与恢复行为，未修改Image实现以迎合测试。四组离线例子仍为内联SVG。最终完整107浏览器/15工具等门槛通过，全范围复审无实现修改，详见[结果](PLAN-20261116-009-model-unknown-image-OUTCOME.md)。
