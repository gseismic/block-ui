import { useEffect, useLayoutEffect, useRef } from 'react';

/** duration=0 为持续；依赖重渲染不丢失剩余时间，超时意图只发一次。 */
export function usePausedTimeout(duration: number, paused: boolean, resetKey: string, onTimeout: () => void) {
  const remaining = useRef(duration), fired = useRef(false), latest = useRef(onTimeout);
  useLayoutEffect(() => { latest.current = onTimeout; });
  useEffect(() => { remaining.current = duration; fired.current = false; }, [duration, resetKey]);
  useEffect(() => {
    if (duration === 0 || paused || fired.current) return;
    const started = performance.now(), timer = setTimeout(() => { fired.current = true; remaining.current = 0; latest.current(); }, remaining.current);
    return () => { clearTimeout(timer); remaining.current = Math.max(0, remaining.current - (performance.now() - started)); };
  }, [duration, paused, resetKey]);
}
