# EmptyState 接口设计

- 创建：2026-11-17 03:45（Asia/Shanghai）；Codex，基于GPT-6，完整模型ID未提供。
- 范围：WORKTREE，基准 `b0db1d1b2ed6a85087a95c7e03805681a2c6217d`，C053及039例子，尚未固定为提交。

两项核心任务为首次没有报告与筛选没有结果。最短 `<EmptyState title="尚无报告" description="创建第一份报告后会显示在这里" />`。title必填非空、description可选字符串；不推断加载状态或自动修改筛选。illustration为装饰ReactNode，不应包含交互控件。

action可选`{key:string,label:string,disabled?:boolean}`，提供时必须有onAction(key,event)，回调只表达业务意图。无action时没有按钮；内部Button为type=button，保留禁用。headingLevel默认3，size=sm/md/lg默认md，align=start/center/end默认center，tone默认neutral。根section/ref由标题命名，不自动变为live region。

style/className及--bu-empty-state-fg/gap开放，标题/说明/插图/操作可用partStyles/partClassNames定制；依赖仅Button。没有请求、路由或图片库。已复核动作来源、空值、原生表单和主题隔离；两个独立例子供用户后续确认界面，仅基本必要验证。
