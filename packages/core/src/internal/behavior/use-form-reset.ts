import {useEffect,useLayoutEffect,useRef,type RefObject} from 'react';

/** reset 事件结束后使用最新回调；普通渲染不取消已经排入的重置。 */
export function useFormReset(input:RefObject<HTMLInputElement|null>,onReset:()=>void,formId?:string){
  const latest=useRef(onReset);
  useLayoutEffect(()=>{latest.current=onReset;});
  useEffect(()=>{
    const element=input.current,owner=element?.form;
    if(!element||!owner)return;
    const pending=new Set<ReturnType<typeof setTimeout>>();
    const listener=(event:Event)=>{const task=setTimeout(()=>{
      pending.delete(task);
      if(!event.defaultPrevented&&element.isConnected)latest.current();
    },0);pending.add(task);};
    owner.addEventListener('reset',listener);
    return()=>{owner.removeEventListener('reset',listener);pending.forEach(clearTimeout);};
  },[input,formId]);
}
