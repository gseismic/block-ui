# FileUpload API

- 创建：2026-11-17 07:09（Asia/Shanghai）；Codex，基于 GPT-6，完整模型 ID 未提供。
- 范围：WORKTREE；基准提交 `d77b25adcbc9e9cc38b27930dd4a858f256d784c`，0.0.59，56/92 组件。已全文读取 GOAL.md。

高频任务是选择附件、查看进度、移除与失败重试，拖放为鼠标入口补充。files 是由宿主持有的 key/name/sizeBytes/status/progress/error 元数据，onFilesSelect(File[]) 报告真实浏览器文件；onFilesReject(rejections) 补充拒绝事件，界面始终展示原因。onRemove/onRetry 仅报告 key。组件不会联网、创建 URL 或把元数据伪造成 FileList。

accept 支持扩展名、完整 MIME 与类型通配，大小写不敏感；File.type 缺失时只能由明确扩展名匹配。multiple 默认 false，多文件单选整体拒绝；否则类型和大小逐项过滤，允许部分接受。maxSizeBytes 为非负安全整数，包含等于上限的文件与0字节。选择和拖放复用同一工具，输入处理后清空原生 value，便于重选同一文件。规则依据 [HTML file input](https://html.spec.whatwg.org/multipage/input.html#file-upload-state-(type=file))；此层只检查提供的名称/MIME/大小，不检测文件内容。

variant=button/dropzone，默认 button；showSize 默认 true。原生文件输入由有名称的 Button 触发，dropzone 保留同一键盘按钮。列表支持 queued/uploading/done/error，未知进度用 Progress null，0 保留；重试/移除入口只有存在回调时才出现。disabled 同时禁止选择、拖放和文件操作；列表由宿主确定，不因 reset 自动删除外部队列。

沿用主题和两栏/窄屏单栏示例布局；两个例子分别覆盖本地选择与受控上传结果。复核：原生 File 生命周期归宿主、选择约束一致、错误明确、无额外 peer/网络/对象 URL 清理负担。界面继续待用户确认。
