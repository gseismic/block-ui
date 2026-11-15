import { createRef } from 'react';
import { Button, type ButtonProps } from 'block-ui/button';

export const normal = <Button ref={createRef<HTMLButtonElement>()} type="submit" form="report" aria-label="保存" onClick={event => event.currentTarget.focus()}>保存</Button>;
export const appearance: ButtonProps = { variant: 'outline', style: { '--bu-button-radius': '14px', color: 'purple' } };
// @ts-expect-error 核心 API 不接受作者 envelope。
export const wrong = <Button data={{ label: '保存' }} />;
// @ts-expect-error 有限变体应提示拼写错误。
export const badVariant = <Button variant="outlined" />;
// @ts-expect-error 普通 button 的 ref 不能冒充 div。
export const badRef = <Button ref={createRef<HTMLDivElement>()} />;
