import { createRef } from 'react';
import { Link, type LinkProps } from 'block-ui/link';
import { Icon, type IconProps } from 'block-ui/icon';
import { Text, type TextProps } from 'block-ui/text';
import { Heading, type HeadingProps } from 'block-ui/heading';
import { Stack, type StackProps, type ResponsiveValue } from 'block-ui/stack';
import { Button, type ButtonProps } from 'block-ui/button';
import { Input } from 'block-ui/input';
import { PasswordInput, type PasswordInputProps, type PasswordInputStyle } from 'block-ui/password-input';
import { DateInput, type DateInputStyle, type LocalDate } from 'block-ui/date-input';
import { Card, type CardProps } from 'block-ui/card';
import { SearchField, type SearchFieldProps } from 'block-ui/search-field';
import { IconButton, type IconButtonProps } from 'block-ui/icon-button';
import { ButtonGroup, type ButtonGroupProps, type ButtonGroupAction } from 'block-ui/button-group';

export const normal = <Button ref={createRef<HTMLButtonElement>()} type="submit" form="report" aria-label="保存" onClick={event => event.currentTarget.focus()}>保存</Button>;
export const appearance: ButtonProps = { variant: 'outline', style: { '--bu-button-radius': '14px', color: 'purple' } };
// @ts-expect-error 核心 API 不接受作者 envelope。
export const wrong = <Button data={{ label: '保存' }} />;
// @ts-expect-error 有限变体应提示拼写错误。
export const badVariant = <Button variant="outlined" />;
// @ts-expect-error 普通 button 的 ref 不能冒充 div。
export const badRef = <Button ref={createRef<HTMLDivElement>()} />;
// @ts-expect-error Button 的内部内容结构只支持 children，不能混用原生 HTML 注入。
export const badHtml = <Button dangerouslySetInnerHTML={{ __html: '保存' }} />;

export const controlled = <Input value="查询" onChange={event=>event.currentTarget.select()} ref={createRef<HTMLInputElement>()} />;
export const uncontrolled = <Input defaultValue="查询" size={10} controlSize="sm" />;
export const readonly = <Input value="查询" readOnly />;
export const disabled = <Input value="查询" disabled />;
// @ts-expect-error 值不能同时由两种模式提供。
export const duplicate = <Input value="甲" defaultValue="乙" onChange={()=>{}} />;
// @ts-expect-error 可编辑受控值需要原生 onChange。
export const missingHandler = <Input value="甲" />;
// @ts-expect-error 原生 size 保持数字含义。
export const wrongSize = <Input size="sm" />;
// @ts-expect-error Checkbox 是另一组件，Input 不伪装成 checkbox。
export const wrongType = <Input type="checkbox" />;

export const cardProps: CardProps = { title: '摘要', headingLevel: 2, partStyles: { body: { color: 'purple' } }, style: { '--bu-card-padding': '8px' } };
export const card = <Card {...cardProps} ref={createRef<HTMLElement>()} footer={0}>正文</Card>;
// @ts-expect-error 只公开明确部位，不接受内部 DOM 路径。
export const unknownPart = <Card partStyles={{ title: { color: 'red' } }} />;
// @ts-expect-error 标题层级必须是有效原生 heading。
export const wrongHeading = <Card headingLevel={7} />;
// @ts-expect-error 内部内容不能与原生 HTML 注入混用。
export const cardHtml = <Card dangerouslySetInnerHTML={{ __html: '内容' }} />;

export const searchProps: SearchFieldProps = { onSearch: query => query.trim(), value: '甲', onValueChange: query => query.trim(), partStyles: { input: { '--bu-input-border': 'purple' } } };
export const search = <SearchField {...searchProps} id="search" name="query" size={10} ref={createRef<HTMLDivElement>()} inputRef={createRef<HTMLInputElement>()} />;
export const readOnlySearch = <SearchField value="只读" readOnly onSearch={() => {}} />;
// @ts-expect-error 组合值必须来自同一种模式。
export const duplicateSearch = <SearchField value="甲" defaultValue="乙" onValueChange={() => {}} onSearch={() => {}} />;
// @ts-expect-error 可编辑受控值需要 onValueChange。
export const missingSearchChange = <SearchField value="甲" onSearch={() => {}} />;
// @ts-expect-error 搜索意图是必要的公开接口。
export const missingSearch = <SearchField />;
// @ts-expect-error 其他控件的 ref 不能传给布局根。
export const badSearchRef = <SearchField onSearch={() => {}} ref={createRef<HTMLButtonElement>()} />;

export const iconProps: IconButtonProps = { 'aria-label': '收藏', icon: <svg />, shape: 'circle', style: { '--bu-icon-button-size': '60px', '--bu-button-radius': '14px' } };
export const iconButton = <IconButton {...iconProps} type="button" ref={createRef<HTMLButtonElement>()} aria-pressed={false} onClick={event => event.currentTarget.focus()} />;
// @ts-expect-error 无文字按钮必须显式提供可访问名称。
export const unnamedIconButton = <IconButton icon={<svg />} />;
// @ts-expect-error 图形插槽必需。
export const missingIconButtonGraphic = <IconButton aria-label="操作" />;
// @ts-expect-error 不新增第二套 label 名称接口。
export const duplicateIconLabel = <IconButton aria-label="操作" label="操作" icon={<svg />} />;
// @ts-expect-error 图形按钮不接受可见文字 children。
export const iconText = <IconButton aria-label="操作" icon={<svg />}>文字</IconButton>;
// @ts-expect-error shape 是有限取值。
export const badIconShape = <IconButton aria-label="操作" icon={<svg />} shape="round" />;

export const groupActions: readonly ButtonGroupAction[] = [{ key: 0, label: '保存', type: 'submit', variant: 'outline' }];
export const groupProps: ButtonGroupProps = { label: '报告操作', actions: groupActions, pendingKey: 0, attached: true };
export const group = <ButtonGroup {...groupProps} ref={createRef<HTMLDivElement>()} onAction={(key, event) => { String(key); event.currentTarget.focus(); }} />;
// @ts-expect-error 普通组必须有名称。
export const unnamedGroup = <ButtonGroup actions={groupActions} />;
// @ts-expect-error 用 actions 而非 children 定义组内动作。
export const groupChildren = <ButtonGroup label="操作" actions={[]}>文字</ButtonGroup>;
// @ts-expect-error pending 必须使用相同键模型。
export const badPending = <ButtonGroup label="操作" actions={groupActions} pendingKey={false} />;
// @ts-expect-error 尺寸由组统一，单项不再增加一套尺寸。
export const itemSize: ButtonGroupAction = { key: 'a', label: '保存', size: 'sm' };

export const linkProps: LinkProps = { href: '#summary', children: '摘要', underline: 'always', style: { '--bu-link-hover-fg': 'purple', fontWeight: 600 } };
export const link = <Link {...linkProps} ref={createRef<HTMLAnchorElement>()} download="report.txt" aria-current="page" onClick={event => { event.preventDefault(); event.currentTarget.focus(); }} />;
// @ts-expect-error 必须明确链接目标。
export const missingLinkHref = <Link>摘要</Link>;
// @ts-expect-error 不提供伪 disabled 链接。
export const disabledLink = <Link href="#summary" disabled>摘要</Link>;
// @ts-expect-error ref 必须指向原生 anchor。
export const invalidLinkRef = <Link href="#summary" ref={createRef<HTMLButtonElement>()}>摘要</Link>;
// @ts-expect-error 下划线使用公开枚举。
export const invalidLinkUnderline = <Link href="#summary" underline="sometimes">摘要</Link>;
// @ts-expect-error 内容使用 children，不增加第二套 HTML 字符串入口。
export const unsafeLinkContent = <Link href="#summary" dangerouslySetInnerHTML={{ __html: '摘要' }} />;

export const iconGraphicProps: IconProps = { children: <svg />, label: '已完成', size: 24, strokeWidth: 0, color: 'currentColor', style: { '--bu-icon-size': '2em' } };
export const graphicIcon = <Icon {...iconGraphicProps} ref={createRef<HTMLSpanElement>()} title="原生说明" />;
// @ts-expect-error 图形内容必需。
export const missingGraphicIcon = <Icon />;
// @ts-expect-error 可访问名称使用 label，不增加第二套命名字段。
export const duplicateGraphicName = <Icon aria-label="状态"><svg /></Icon>;
// @ts-expect-error 不允许另一套标签引用绕过 label。
export const duplicateGraphicLabelledBy = <Icon aria-labelledby="status"><svg /></Icon>;
// @ts-expect-error 装饰语义由 label 是否为空确定。
export const overriddenGraphicHidden = <Icon label="状态" aria-hidden="true"><svg /></Icon>;
// @ts-expect-error Icon 本身为非交互图形，不进入 Tab 顺序。
export const focusableGraphic = <Icon tabIndex={0}><svg /></Icon>;
// @ts-expect-error 不允许把图形改成按钮语义。
export const interactiveGraphic = <Icon role="button"><svg /></Icon>;
// @ts-expect-error 尺寸是 px 数值，CSS 单位用 style 变量。
export const invalidGraphicSize = <Icon size="large"><svg /></Icon>;

export const textProps: TextProps = { as: 'p', children: <>本期<strong>重点</strong></>, lineClamp: 2, tone: 'muted', style: { '--bu-text-fg': 'purple', whiteSpace: 'pre-wrap' } };
export const text = <Text {...textProps} ref={createRef<HTMLElement>()} onCopy={event => event.currentTarget.focus()} />;
// @ts-expect-error 有限语义标签，不接受未承诺的交互标签。
export const textButton = <Text as="button">按钮</Text>;
// @ts-expect-error 文字尺寸使用明确的语义枚举。
export const invalidTextSize = <Text size="large">正文</Text>;
// @ts-expect-error 截行只接收数值。
export const invalidTextClamp = <Text lineClamp="2">正文</Text>;
// @ts-expect-error 不增加另一套 HTML 字符串入口。
export const rawTextHtml = <Text dangerouslySetInnerHTML={{ __html: '正文' }} />;

export const headingProps: HeadingProps = { level: 3, scale: 'page', children: <>收入<strong>概览</strong></>, align: 'end', style: { '--bu-heading-fg': 'purple' } };
export const heading = <Heading {...headingProps} ref={createRef<HTMLHeadingElement>()} />;
// @ts-expect-error 标题语义层级必须显式提供。
export const missingHeadingLevel = <Heading>标题</Heading>;
// @ts-expect-error HTML 只有六级原生标题。
export const invalidHeadingLevel = <Heading level={7}>标题</Heading>;
// @ts-expect-error 视觉大小不接受语义层级作为枚举。
export const invalidHeadingScale = <Heading level={2} scale="h1">标题</Heading>;
// @ts-expect-error 不提供重复的 as 语义入口。
export const headingAs = <Heading level={2} as="h1">标题</Heading>;

export const stackGap: ResponsiveValue<number> = { base: 0, md: 16 } as const;
export const stackProps: StackProps = { as: 'nav', direction: { md: 'row' }, gap: stackGap, align: { base: 'stretch', lg: 'center' }, wrap: { base: false, sm: true }, style: { gap: '1rem' } };
export const stack = <Stack {...stackProps} ref={createRef<HTMLElement>()} aria-label="报告导航"><a href="#report">报告</a></Stack>;
// @ts-expect-error 响应式值只使用承诺的命名断点。
export const unknownStackBreakpoint = <Stack direction={{ xl: 'row' }} />;
// @ts-expect-error gap 的CSS单位通过标准style设置。
export const stringStackGap = <Stack gap="1rem" />;
// @ts-expect-error 不提供视觉逆序来改变DOM阅读顺序。
export const reversedStack = <Stack direction="row-reverse" />;
// @ts-expect-error as 仅支持有限非交互原生布局语义。
export const buttonStack = <Stack as="button" />;


import { Grid, type GridProps, type ResponsiveValue as GridResponsiveValue } from 'block-ui/grid';
export const gridColumns: GridResponsiveValue<number> = { base: 1, md: 2 } as const;
export const gridProps: GridProps = { columns: gridColumns, gap: { base: 0, lg: 24 }, style: { gridTemplateColumns: '1fr 2fr' } };
export const grid = <Grid {...gridProps} ref={createRef<HTMLDivElement>()} onClick={event => event.currentTarget.focus()}>内容</Grid>;
export const automaticGrid = <Grid minItemWidth={180} gap={0}>目录</Grid>;
// @ts-expect-error 两种列布局必须互斥。
export const conflictingGrid = <Grid columns={2} minItemWidth={180} />;
// @ts-expect-error 不接受未约定的断点。
export const unknownGridBreakpoint = <Grid columns={{ xl: 3 }} />;
// @ts-expect-error 列数必须是数字，CSS列模板通过style传入。
export const stringGridColumns = <Grid columns="1fr 2fr" />;
// @ts-expect-error 不提供任意原生标签接口。
export const arbitraryGridTag = <Grid as="section" />;
// @ts-expect-error 根ref是div。
export const invalidGridRef = <Grid ref={createRef<HTMLButtonElement>()} />;
// @ts-expect-error 内容只使用children。
export const rawGridHtml = <Grid dangerouslySetInnerHTML={{ __html: '内容' }} />;


import { Divider, type DividerProps } from 'block-ui/divider';
export const dividerProps: DividerProps = { label: <>报告<strong>分段</strong></>, labelPosition: 'start', orientation: 'horizontal', inset: 12, style: { '--bu-divider-color': 'purple' } };
export const divider = <Divider {...dividerProps} ref={createRef<HTMLElement>()} aria-label="报告分段" />;
export const verticalDivider = <Divider orientation="vertical" style={{ height: 48 }} aria-hidden />;
// @ts-expect-error 静态分隔不提供Tab焦点。
export const focusedDivider = <Divider tabIndex={0} />;
// @ts-expect-error 不能改写静态角色。
export const buttonDivider = <Divider role="button" />;
// @ts-expect-error 方向由orientation单一入口确定。
export const conflictingDividerOrientation = <Divider orientation="vertical" aria-orientation="horizontal" />;
// @ts-expect-error 分隔文字通过label提供。
export const childDivider = <Divider>内容</Divider>;
// @ts-expect-error 位置使用逻辑方向，支持RTL。
export const physicalDividerPosition = <Divider labelPosition="left" />;
// @ts-expect-error 不接受原始HTML内容。
export const rawDividerHtml = <Divider dangerouslySetInnerHTML={{ __html: '内容' }} />;


import { Image, type ImageProps } from 'block-ui/image';
export const imageProps: ImageProps = { src: '/report.png', alt: '报告插图', width: 320, aspectRatio: 2, fit: 'contain', fallback: 0, style: { '--bu-image-radius': '12px' }, imageStyle: { objectPosition: 'left' } };
export const image = <Image {...imageProps} ref={createRef<HTMLImageElement>()} loading="eager" srcSet="/small.png 1x, /large.png 2x" onLoad={event => event.currentTarget.decode()} />;
export const decorativeImage = <Image src="/line.png" alt="" />;
// @ts-expect-error 替代文本必须显式提供，装饰图使用空串。
export const missingImageAlt = <Image src="/report.png" />;
// @ts-expect-error 必须提供主图片地址。
export const missingImageSource = <Image alt="报告" />;
// @ts-expect-error 宽高为px数值，百分比由框架style传入。
export const stringImageWidth = <Image src="/report.png" alt="报告" width="100%" />;
// @ts-expect-error ref指向原生img而不是框架。
export const frameImageRef = <Image src="/report.png" alt="报告" ref={createRef<HTMLSpanElement>()} />;
// @ts-expect-error 裁切使用标准object-fit枚举。
export const unknownImageFit = <Image src="/report.png" alt="报告" fit="stretch" />;
// @ts-expect-error 不接收原始HTML内容。
export const rawImageHtml = <Image src="/report.png" alt="报告" dangerouslySetInnerHTML={{ __html: '内容' }} />;


import { Avatar, type AvatarProps } from 'block-ui/avatar';
export const avatarProps: AvatarProps = { name: 'Ada Lovelace', size: 48, shape: 'square', style: { '--bu-avatar-bg': 'purple' }, imageStyle: { objectPosition: 'top' } };
export const avatar = <Avatar {...avatarProps} ref={createRef<HTMLImageElement>()} onLoad={event => event.currentTarget.decode()} />;
export const decorativeAvatar = <Avatar name="Ada Lovelace" decorative />;
// @ts-expect-error 完整姓名必填。
export const missingAvatarName = <Avatar src="/person.png" />;
// @ts-expect-error alt由name/decorative确定。
export const duplicateAvatarAlt = <Avatar name="Ada" alt="其他人" />;
// @ts-expect-error 可访问名称只有name入口。
export const duplicateAvatarName = <Avatar name="Ada" aria-label="其他人" />;
// @ts-expect-error 装饰模式使用decorative，不另改隐藏语义。
export const conflictingAvatarHidden = <Avatar name="Ada" aria-hidden />;
// @ts-expect-error 不增加另一套引用名称。
export const conflictingAvatarLabelledBy = <Avatar name="Ada" aria-labelledby="member" />;
// @ts-expect-error 姓名缩写是固定回退能力，不提供另一套fallback。
export const arbitraryAvatarFallback = <Avatar name="Ada" fallback="其他" />;
// @ts-expect-error 尺寸单一入口为size。
export const arbitraryAvatarWidth = <Avatar name="Ada" width={48} />;


import { Badge, type BadgeProps } from 'block-ui/badge';
export const badgeProps: BadgeProps = { count: 123, maxCount: 99, size: 'sm', tone: 'primary', variant: 'outline', style: { '--bu-badge-radius': '4px' } };
export const badge = <Badge {...badgeProps} ref={createRef<HTMLSpanElement>()} title="完整计数" />;
export const richBadge = <Badge text={<>测试<strong>版</strong></>} />;
export const optionalBadge = <Badge count={undefined} />;
// @ts-expect-error text与count互斥。
export const conflictingBadge = <Badge text="就绪" count={1} />;
// @ts-expect-error 内容通过text或count，不增加第三套children入口。
export const childBadge = <Badge>就绪</Badge>;
// @ts-expect-error 计数使用数值。
export const stringBadgeCount = <Badge count="123" />;
// @ts-expect-error 删除不属于Badge能力。
export const clickableBadge = <Badge text="就绪" removable />;
// @ts-expect-error ref指向HTML span，不能是SVG节点。
export const wrongBadgeRef = <Badge text="就绪" ref={createRef<SVGSVGElement>()} />;
// @ts-expect-error 不接收原始HTML。
export const rawBadgeHtml = <Badge dangerouslySetInnerHTML={{ __html: '就绪' }} />;


import { Tag, type TagProps } from 'block-ui/tag';
export const tagProps: TagProps = { children: '已发布', itemKey: 0, selected: false, onClick: event => event.currentTarget.focus(), removable: true, onRemove: (key, event) => { void key; event.currentTarget.focus(); }, style: { '--bu-tag-radius': '4px' } };
export const tag = <Tag {...tagProps} ref={createRef<HTMLSpanElement>()} />;
export const readonlyTag = <Tag disabled selected removable>已发布</Tag>;
// @ts-expect-error 可编辑选中状态必须有onClick。
export const missingTagClick = <Tag selected>已发布</Tag>;
// @ts-expect-error 可移除标签必须有onRemove。
export const missingTagRemove = <Tag removable>已发布</Tag>;
// @ts-expect-error 不从私有React key取得回调身份。
export const objectTagKey = <Tag itemKey={{ id: 1 }}>已发布</Tag>;
// @ts-expect-error 选中语义由selected控制。
export const duplicateTagPressed = <Tag aria-pressed>已发布</Tag>;
// @ts-expect-error 禁用由disabled控制，不能仅改ARIA。
export const duplicateTagDisabled = <Tag aria-disabled>已发布</Tag>;
// @ts-expect-error 框架不额外进入Tab顺序。
export const focusableTagRoot = <Tag tabIndex={0}>已发布</Tag>;
// @ts-expect-error 框架ref不能是SVG。
export const svgTagRef = <Tag ref={createRef<SVGSVGElement>()}>已发布</Tag>;
import { Textarea, type TextareaProps } from 'block-ui/textarea';
export const textareaProps: TextareaProps = { defaultValue: '报告\n说明', autosize: true, minRows: 2, maxRows: 8, resize: 'none', style: { '--bu-textarea-radius': '4px' } };
export const textarea = <Textarea {...textareaProps} ref={createRef<HTMLTextAreaElement>()} onChange={event => event.currentTarget.setSelectionRange(0, 1)} />;
export const readOnlyTextarea = <Textarea value="归档" readOnly />;
export const disabledTextarea = <Textarea value="锁定" disabled />;
// @ts-expect-error 受控可编辑值必须提供onChange。
export const missingTextareaChange = <Textarea value="报告" />;
// @ts-expect-error value与defaultValue互斥。
export const duplicateTextareaValue = <Textarea value="报告" defaultValue="说明" onChange={() => {}} />;
// @ts-expect-error 原生textarea使用字符串值。
export const numericTextarea = <Textarea defaultValue={0} />;
// @ts-expect-error 无水平单向resize选项。
export const horizontalTextarea = <Textarea resize="horizontal" />;
// @ts-expect-error 原生ref指向textarea。
export const wrongTextareaRef = <Textarea ref={createRef<SVGSVGElement>()} />;
// @ts-expect-error 内容只能通过value/defaultValue传入。
export const childrenTextarea = <Textarea>内容</Textarea>;
// @ts-expect-error 不接收原始HTML。
export const htmlTextarea = <Textarea dangerouslySetInnerHTML={{ __html: '内容' }} />;
import { Checkbox, type CheckboxProps } from 'block-ui/checkbox';
export const checkboxProps: CheckboxProps = { label: '订阅', defaultChecked: true, value: 'weekly', indeterminate: true, controlSize: 'sm', labelPosition: 'start', style: { '--bu-checkbox-accent': 'purple' }, inputStyle: { width: 24 } };
export const checkbox = <Checkbox {...checkboxProps} ref={createRef<HTMLInputElement>()} onChange={event => event.currentTarget.checkValidity()} />;
export const disabledCheckbox = <Checkbox label="锁定" checked disabled />;
// @ts-expect-error 必须有可见文本label。
export const missingCheckboxLabel = <Checkbox />;
// @ts-expect-error label不接收交互富文本。
export const richCheckboxLabel = <Checkbox label={<a href="#">订阅</a>} />;
// @ts-expect-error 可编辑受控checked要求onChange。
export const missingCheckboxChange = <Checkbox label="订阅" checked />;
// @ts-expect-error checked与defaultChecked互斥。
export const duplicateCheckboxChecked = <Checkbox label="订阅" checked defaultChecked onChange={() => {}} />;
// @ts-expect-error checkbox不支持原生readOnly。
export const readonlyCheckbox = <Checkbox label="订阅" checked readOnly />;
// @ts-expect-error 不能覆盖真实input类型。
export const otherCheckboxType = <Checkbox label="订阅" type="radio" />;
// @ts-expect-error 半选使用indeterminate，不覆盖原生checked的ARIA。
export const customCheckboxAria = <Checkbox label="订阅" aria-checked="mixed" />;
// @ts-expect-error ref指向真实input。
export const wrongCheckboxRef = <Checkbox label="订阅" ref={createRef<HTMLTextAreaElement>()} />;
// @ts-expect-error checkbox值只接受字符串。
export const numericCheckboxValue = <Checkbox label="订阅" value={0} />;
// @ts-expect-error checkbox不接受编辑式defaultValue。
export const editingCheckboxValue = <Checkbox label="订阅" defaultValue="weekly" />;
import { RadioGroup, type RadioGroupProps, type RadioGroupItem } from 'block-ui/radio-group';
export const radioItems: readonly RadioGroupItem[] = [{ key: '', label: '空键' }, { key: '0', label: '零键' }];
export const radioProps: RadioGroupProps = { label: '导出格式', items: radioItems, defaultValue: '', orientation: 'horizontal', variant: 'cards', controlSize: 'sm', gap: 0, style: { '--bu-radio-group-accent': 'purple' } };
export const radioGroup = <RadioGroup {...radioProps} ref={createRef<HTMLFieldSetElement>()} onChange={event => event.currentTarget.checkValidity()} />;
export const clearedRadioGroup = <RadioGroup label="空选" items={radioItems} value={null} onValueChange={key => key.toUpperCase()} />;
export const disabledRadioGroup = <RadioGroup label="锁定" items={radioItems} value="0" disabled />;
// @ts-expect-error 可编辑受控value要求业务回调。
export const missingRadioCallback = <RadioGroup label="导出" items={radioItems} value="0" />;
// @ts-expect-error value与defaultValue互斥。
export const duplicateRadioValue = <RadioGroup label="导出" items={radioItems} value="0" defaultValue="" onValueChange={() => {}} />;
// @ts-expect-error 选项key使用字符串业务ID。
export const numericRadioKey = <RadioGroup label="导出" items={[{ key: 0, label: '零' }]} />;
// @ts-expect-error root ref指向fieldset。
export const wrongRadioRef = <RadioGroup label="导出" items={radioItems} ref={createRef<HTMLInputElement>()} />;
// @ts-expect-error 组名必须使用字符串可见legend。
export const richRadioLabel = <RadioGroup label={<b>导出</b>} items={radioItems} />;
// @ts-expect-error 不接受任意children作为选项。
export const radioChildren = <RadioGroup label="导出" items={radioItems}><input /></RadioGroup>;
import { Switch, type SwitchProps } from 'block-ui/switch';
export const switchProps: SwitchProps = { label: '报告通知', defaultChecked: true, controlSize: 'sm', tone: 'success', showStateText: true, stateText: { on: 'ON', off: 'OFF' }, style: { '--bu-switch-on-bg': 'purple' } };
export const switchControl = <Switch {...switchProps} ref={createRef<HTMLInputElement>()} onChange={event => event.currentTarget.checkValidity()} />;
export const lockedSwitch = <Switch label="锁定" checked disabled />;
// @ts-expect-error 受控可编辑checked需要onChange。
export const missingSwitchChange = <Switch label="通知" checked />;
// @ts-expect-error checked/defaultChecked互斥。
export const duplicateSwitchChecked = <Switch label="通知" checked defaultChecked onChange={() => {}} />;
// @ts-expect-error 原生checkbox不支持readOnly。
export const readonlySwitch = <Switch label="通知" checked readOnly />;
// @ts-expect-error Switch只有二态。
export const mixedSwitch = <Switch label="通知" indeterminate />;
// @ts-expect-error 角色固定为switch。
export const otherSwitchRole = <Switch label="通知" role="checkbox" />;
// @ts-expect-error 使用原生checked，不另提供aria-checked。
export const customSwitchChecked = <Switch label="通知" aria-checked="mixed" />;
// @ts-expect-error ref指向input。
export const wrongSwitchRef = <Switch label="通知" ref={createRef<HTMLSpanElement>()} />;
// @ts-expect-error 状态文案需同时包含两态。
export const incompleteSwitchText = <Switch label="通知" stateText={{ on: 'ON' }} />;

import { Select, type SelectItem, type SelectProps } from 'block-ui/select';
export const selectItems: readonly SelectItem[] = [{ key: '0', label: '零值' }, { key: 'csv', label: 'CSV', disabled: false }];
export const selectProps: SelectProps = { items: selectItems, defaultValue: '0', placeholder: '全部格式', controlSize: 'sm', style: { '--bu-select-radius': '6px' } };
export const select = <Select {...selectProps} name="format" size={4} ref={createRef<HTMLSelectElement>()} onChange={event => event.currentTarget.checkValidity()} />;
export const controlledSelect = <Select items={selectItems} value="csv" onChange={event => event.currentTarget.focus()} />;
export const disabledSelect = <Select items={selectItems} value="csv" disabled />;
// @ts-expect-error 编辑受控选择必须有原生onChange。
export const missingSelectChange = <Select items={selectItems} value="csv" />;
// @ts-expect-error 值来源互斥。
export const duplicateSelectValue = <Select items={selectItems} value="csv" defaultValue="0" onChange={() => {}} />;
// @ts-expect-error 单选业务值为字符串。
export const numericSelectValue = <Select items={selectItems} defaultValue={0} />;
// @ts-expect-error 数字key不隐式转换。
export const numericSelectKey = <Select items={[{ key: 0, label: '零' }]} />;
// @ts-expect-error size是原生可见行数。
export const visualSelectSize = <Select items={selectItems} size="sm" />;
// @ts-expect-error 多选属于独立组件。
export const multipleSelect = <Select items={selectItems} multiple />;
// @ts-expect-error 不混用items与children。
export const selectChildren = <Select items={selectItems}><option>其他</option></Select>;
// @ts-expect-error 不接受原始HTML注入。
export const selectHtml = <Select items={selectItems} dangerouslySetInnerHTML={{ __html: '<option>其他</option>' }} />;
// @ts-expect-error ref指向select。
export const badSelectRef = <Select items={selectItems} ref={createRef<HTMLInputElement>()} />;
// @ts-expect-error 原生select没有readOnly。
export const readonlySelect = <Select items={selectItems} readOnly />;

export const passwordNative = <PasswordInput ref={createRef<HTMLDivElement>()} inputRef={createRef<HTMLInputElement>()} name="password" autoComplete="new-password" value="demo" onChange={event => event.currentTarget.select()} />;
export const passwordDisabled = <PasswordInput value="demo" disabled visible />;
export const passwordReadonly = <PasswordInput value="demo" readOnly />;
export const passwordVisible = <PasswordInput visible={false} onVisibleChange={() => {}} defaultValue="demo" />;
export const passwordStyle: PasswordInputStyle = { '--bu-password-input-gap': '12px', width: 300 };
export const passwordParts: PasswordInputProps = { partStyles: { input: { '--bu-input-radius': '4px' }, reveal: { '--bu-button-fg': 'purple' } } };
// @ts-expect-error 受控值仍需原生回调，不能在组合 Omit 中丢掉约束。
export const passwordNoChange = <PasswordInput value="demo" />;
// @ts-expect-error 值不能同时受控与非受控。
export const passwordDuplicate = <PasswordInput value="demo" defaultValue="other" onChange={() => {}} />;
// @ts-expect-error 显隐受控需要对应回调。
export const passwordNoVisibleChange = <PasswordInput visible={false} />;
// @ts-expect-error 只读输入不等于禁用显隐按钮。
export const passwordReadonlyVisible = <PasswordInput readOnly visible={false} />;
// @ts-expect-error 两种显隐来源互斥。
export const passwordVisibleDuplicate = <PasswordInput visible={false} defaultVisible onVisibleChange={() => {}} />;
// @ts-expect-error 根 ref 不是输入引用。
export const passwordWrongRef = <PasswordInput ref={createRef<HTMLButtonElement>()} />;
// @ts-expect-error inputRef 指实际输入。
export const passwordWrongInputRef = <PasswordInput inputRef={createRef<HTMLDivElement>()} />;
// @ts-expect-error type 由显隐管理。
export const passwordWrongType = <PasswordInput type="email" />;
// @ts-expect-error 不能注入 void 输入内容。
export const passwordHtml = <PasswordInput dangerouslySetInnerHTML={{ __html: '内容' }} />;
// @ts-expect-error 密码字符串不接受数值。
export const passwordNumber = <PasswordInput defaultValue={123} />;
// @ts-expect-error 原生 change 不替代显隐回调。
export const passwordWrongCallback = <PasswordInput visible={false} onVisibleChange={(_value: string) => {}} />;
// @ts-expect-error 输入部位不能接收按钮变量。
export const passwordWrongPart = <PasswordInput partStyles={{ input: { '--bu-button-fg': 'red' } }} />;

export const localDate: LocalDate = '2024-02-29';
export const dateControlled = <DateInput value={localDate} onChange={event => event.currentTarget.focus()} ref={createRef<HTMLInputElement>()} />;
export const dateUncontrolled = <DateInput defaultValue="2000-02-29" min="0001-01-01" max="9999-12-31" step="any" size={12} controlSize="sm" />;
export const dateReadonly = <DateInput value="2026-11-16" readOnly />;
export const dateDisabled = <DateInput value="2026-11-16" disabled />;
export const dateStyle: DateInputStyle = { '--bu-date-input-hover-bg': 'purple', borderRadius: 8 };
// @ts-expect-error 受控编辑需要回调。
export const dateNoChange = <DateInput value="2026-11-16" />;
// @ts-expect-error 值来源互斥。
export const dateDuplicate = <DateInput value="2026-11-16" defaultValue="2026-11-16" onChange={() => {}} />;
// @ts-expect-error 数字日期被拒绝。
export const dateNumber = <DateInput defaultValue={20261116} />;
// @ts-expect-error 不接受 Date 对象和隐式时区。
export const dateObject = <DateInput defaultValue={new Date()} />;
// @ts-expect-error 格式提示排除任意文本。
export const dateFormat = <DateInput defaultValue="tomorrow" />;
// @ts-expect-error 不接管原生类型。
export const dateType = <DateInput type="text" />;
// @ts-expect-error min 不能为时间戳。
export const dateMin = <DateInput min={123} />;
// @ts-expect-error step 数字或 any，数字字符串不作为第二种写法。
export const dateStep = <DateInput step="2" />;
// @ts-expect-error 原生 size 是数值。
export const dateSize = <DateInput size="sm" />;
// @ts-expect-error 引用指实际输入。
export const dateRef = <DateInput ref={createRef<HTMLDivElement>()} />;
// @ts-expect-error 不能注入 HTML。
export const dateHtml = <DateInput dangerouslySetInnerHTML={{ __html: '内容' }} />;
// @ts-expect-error 独立变量前缀限制实例覆盖。
export const dateWrongStyle: DateInputStyle = { '--bu-input-fg': 'red' };

import { NumberInput, type NumberInputStyle } from 'block-ui/number-input';
import { TimeInput, type TimeInputStyle } from 'block-ui/time-input';
import { FormField, type FormFieldControlProps } from 'block-ui/form-field';
import { Form } from 'block-ui/form';
export const numberControlled = <NumberInput value="9007199254740993.1" onValueChange={value => value?.trim()} inputRef={createRef<HTMLInputElement>()} ref={createRef<HTMLDivElement>()} min="0" step="0.01" />;
export const numberReadonly = <NumberInput value={null} readOnly />;
export const numberStyle: NumberInputStyle = { '--bu-number-input-gap': '16px', width: 300 };
// @ts-expect-error 精确数值不接受JS number。
export const numberNumeric = <NumberInput defaultValue={0.1} />;
// @ts-expect-error 受控编辑必须提供业务值回调。
export const numberNoCallback = <NumberInput value="1" />;
// @ts-expect-error 值来源互斥。
export const numberDuplicate = <NumberInput value="1" defaultValue="2" onValueChange={() => {}} />;
// @ts-expect-error 精确约束也是字符串。
export const numberBadStep = <NumberInput step={0.1} />;
// @ts-expect-error 不暴露会误解为已提交的原生change。
export const numberNativeChange = <NumberInput onChange={() => {}} />;
// @ts-expect-error type由组件负责。
export const numberBadType = <NumberInput type="number" />;
// @ts-expect-error 组合根与输入ref分开。
export const numberBadRef = <NumberInput ref={createRef<HTMLButtonElement>()} />;
// @ts-expect-error inputRef指实际输入。
export const numberBadInputRef = <NumberInput inputRef={createRef<HTMLDivElement>()} />;
// @ts-expect-error Input部位不接收Button变量。
export const numberBadPart = <NumberInput partStyles={{ input: { '--bu-button-fg': 'red' } }} />;
export const timeControlled = <TimeInput value="23:59:59" onChange={event => event.currentTarget.focus()} stepSeconds={1} ref={createRef<HTMLInputElement>()} />;
export const timeOvernight = <TimeInput defaultValue="23:30" min="22:00" max="06:00" allowOvernight />;
export const timeStyle: TimeInputStyle = { '--bu-time-input-hover-bg': 'purple' };
// @ts-expect-error 受控编辑必须有回调。
export const timeNoCallback = <TimeInput value="09:30" />;
// @ts-expect-error 不能有两个值来源。
export const timeDuplicate = <TimeInput value="09:30" defaultValue="09:30" onChange={() => {}} />;
// @ts-expect-error 秒为数字，不接受字符串。
export const timeStringStep = <TimeInput stepSeconds="60" />;
// @ts-expect-error 格式提示排除没有分隔符的字符串。
export const timeBadFormat = <TimeInput defaultValue="tomorrow" />;
// @ts-expect-error step由明确的秒数映射。
export const timeNativeStep = <TimeInput step={1} />;
// @ts-expect-error 引用指实际输入。
export const timeBadRef = <TimeInput ref={createRef<HTMLDivElement>()} />;
export const field = <FormField label="名称" controlId="typed-field">{control => <Input {...control} />}</FormField>;
export const fieldset = <FormField as="fieldset" label="组" controlId="typed-group" disabled ref={createRef<HTMLFieldSetElement>()}>{control => <div {...control} role="group" />}</FormField>;
export const fieldControl: FormFieldControlProps = { id: 'test', 'aria-invalid': true };
// @ts-expect-error 禁止克隆任意children。
export const fieldNode = <FormField label="名称" controlId="typed-node"><input /></FormField>;
// @ts-expect-error controlId用于明确关联。
export const fieldNoId = <FormField label="名称">{control => <Input {...control} />}</FormField>;
// @ts-expect-error 只有fieldset支持原生disabled。
export const fieldDisabledDiv = <FormField label="名称" controlId="disabled-div" disabled>{control => <Input {...control} />}</FormField>;
export const typedForm = <Form ref={createRef<HTMLFormElement>()} summaryRef={createRef<HTMLDivElement>()} onValuesSubmit={(data, event) => { data.getAll('name'); event.currentTarget.reset(); }} />;
// @ts-expect-error 不能把FormData回调伪装成原生change。
export const formBadCallback = <Form onValuesSubmit={(_value: string) => {}} />;
// @ts-expect-error 摘要必须有明确字段目标。
export const formBadSummary = <Form errorSummary={[{ message: '无目标' }]} />;
// @ts-expect-error ref不是div。
export const formBadRef = <Form ref={createRef<HTMLDivElement>()} />;
