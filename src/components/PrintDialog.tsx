import {useLayoutEffect,useRef,type ReactNode} from 'react'
import {createPortal} from 'react-dom'
import {IconClose} from './Icons'

// Native modality keeps keyboard and screen-reader focus on the object being held.
export function PrintDialog({name,kind,onClose,children}:{
  name:string;kind:string;onClose:()=>void;children:ReactNode
}){
 const ref=useRef<HTMLDialogElement>(null)
 useLayoutEffect(()=>{
   const box=ref.current!
   box.showModal()
   return ()=>box.close()
 },[])
 return createPortal(<dialog ref={ref} className={'print-dialog '+kind} aria-label={name}
    onCancel={e=>{e.preventDefault();onClose()}}
    onClick={e=>{if(e.target===e.currentTarget)onClose()}}>
    <button type="button" className="paper-btn icon-btn modal-close" aria-label={'关闭'+name} onClick={onClose}><IconClose/></button>
    {children}
 </dialog>, document.body)
}
