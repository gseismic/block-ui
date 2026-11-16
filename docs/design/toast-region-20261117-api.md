# ToastRegion API

- 创建：2026-11-17 07:15（Asia/Shanghai）；Codex，基于 GPT-6，完整模型 ID 未提供。
- 范围：WORKTREE；基准提交 `f191e24fae06a3702cdb0c7ea0ebcfd953a68532`，0.0.60，57/92 组件。已全文读取 GOAL.md。

高频任务是报告保存成功和持续错误，低频任务为多条排队及自动关闭。items 是 key/message/severity/durationMs 的宿主队列；onDismiss(key,reason) 必需，reason=close/timeout，仅报告意图。maxVisible 默认3，按输入顺序显示，后续条目在可见后才开始计时。普通 info/success 默认5000ms，warning/error 默认0，durationMs=0 为持续；范围0至2147483647。普通重渲染保持剩余时间，消息/严重性/时长更新重启该项计时；超时只请求一次，宿主未移除时保留。

悬停、区域内部焦点、页面隐藏或窗口失焦时暂停，恢复后继续剩余时间；所有计时和监听在卸载时清理。默认不抢焦点，手动关闭当前焦点项时移至下一项关闭按钮，最后一项回到有名称的通知区域。宿主负责业务队列和持续错误区，没有全局 toast 单例或业务动作。

Alert 只作视觉呈现，announcement=off；固定的 polite/assertive live region 分别播报新显示或更新的普通/紧急消息，移除不会重播其他项目。默认不因通知抢焦点；依据 [WAI-ARIA Alert](https://www.w3.org/WAI/ARIA/apg/patterns/alert/) 的非打断式反馈与避免短暂关键错误原则。severity 沿用 Alert 四值，重要信息默认持续。

placement 支持 top/bottom 与 start/end，默认 bottom-end；position=fixed/inline，默认 fixed，例子用 inline 保持阅读代码时不遮挡。主体宽度限制在视口内，max-height 局部滚动，触摸关闭按钮复用 Alert。相比 Portal，原位置 fixed 不引入 react-dom peer，但 transformed 祖先可能形成局部包含块；宿主需在合适的页面/模态区域挂载。复核：可见队列计时、单次意图、按强度播报、暂停剩余时间与资源清理均有明确契约。界面和辅助技术扩展验收继续待确认。
