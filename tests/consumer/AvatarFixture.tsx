import { useRef, useState } from 'react';
import { Avatar } from 'block-ui/avatar';
import { Button } from 'block-ui/button';

const photo = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" fill="#dbeafe"/><circle cx="32" cy="23" r="13" fill="#1d4ed8"/><path d="M8 64a24 24 0 0 1 48 0" fill="#1d4ed8"/></svg>');
const bad = 'data:image/png;base64,AA==';
export function AvatarFixture() {
  const ref = useRef<HTMLImageElement>(null);
  const [source, setSource] = useState(bad);
  const [message, setMessage] = useState('');
  return <section aria-label="头像测试">
    <Avatar name=" Ada Lovelace " data-testid="avatar-default" />
    <Avatar name="张小明" data-testid="avatar-chinese" /><Avatar name="éclair" data-testid="avatar-combining" />
    <Avatar name="👩‍💻 Alex" data-testid="avatar-emoji" /><Avatar name="🇨🇳" data-testid="avatar-flag" /><Avatar name="ß bar" data-testid="avatar-uppercase" />
    <Avatar name="重复姓名" decorative data-testid="avatar-decorative" />
    <Avatar name="照片装饰" decorative src={photo} loading="eager" data-testid="avatar-decorative-photo" />
    <Avatar name="Grace Hopper" src={source} loading="eager" data-testid="avatar-changing" ref={ref} id="avatar-current" className="consumer-avatar"
      onLoad={event => setMessage(`load:${event.currentTarget.tagName}`)} onError={event => setMessage(`error:${event.currentTarget.tagName}`)} />
    <button onClick={() => setSource(photo)}>恢复成员照片</button><button onClick={() => setSource(bad)}>破坏成员照片</button>
    <button onClick={() => setMessage(`${ref.current?.tagName}:${ref.current?.alt}`)}>读取头像节点</button><output data-testid="avatar-event">{message}</output>
    {[24, 32, 40, 48].map(size => <Avatar key={size} name="尺寸成员" size={size} data-testid={`avatar-size-${size}`} />)}
    {[0, -1, NaN, Infinity].map((size, index) => <Avatar key={index} name="非法尺寸" size={size} data-testid={`avatar-invalid-${index}`} />)}
    <Avatar name="方形成员" shape="square" data-testid="avatar-square" />
    <Avatar name="局部成员" size={48} style={{ '--bu-avatar-bg': '#6d28d9', '--bu-avatar-fg': '#ffffff', borderRadius: 12, fontSize: 18 }} data-testid="avatar-custom" />
    <div style={{ '--bu-avatar-bg': 'red', '--bu-avatar-fg': 'red' } as import('react').CSSProperties}><Avatar name="实例重置" data-testid="avatar-reset" /></div>
    <div data-bu-theme="dark"><Avatar name="深色成员" data-testid="avatar-dark" /></div>
    <Button icon={<Avatar name="按钮成员" decorative size={24} />} onClick={() => setMessage('已打开成员')}>打开成员</Button>
  </section>;
}
