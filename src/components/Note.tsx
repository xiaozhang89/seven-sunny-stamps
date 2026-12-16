import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'

type NoteData = { id: number; text: string; sig?: string }
const Ctx = createContext<(text: string, sig?: string, ms?: number) => void>(() => {})
export const useNote = () => useContext(Ctx)

/** 场景里弹出的小便签：几秒后自己收起，点一下也能收起 */
export function NoteProvider({ children }: { children: ReactNode }) {
  const [note, setNote] = useState<NoteData | null>(null)
  const [out, setOut] = useState(false)
  const t = useRef(0)
  const close = useCallback(() => {
    setOut(true)
    clearTimeout(t.current)
    t.current = window.setTimeout(() => setNote(null), 450)
  }, [])
  const show = useCallback((text: string, sig?: string, ms = 5200) => {
    clearTimeout(t.current)
    if(!text.trim()){setNote(null);return}
    setOut(false)
    setNote({ id: Date.now(), text, sig })
    // Leave longer notes on screen long enough for an unhurried read.
    const duration=Math.max(ms,Math.min(11500,1600+Array.from(text).length*164))
    t.current = window.setTimeout(() => {
      setOut(true)
      t.current = window.setTimeout(() => setNote(null), 450)
    }, duration)
  }, [])
  useEffect(() => {
    const on = ()=>{clearTimeout(t.current);setNote(null)}
    const escape = (e:KeyboardEvent)=>{if(e.key==='Escape')on()}
    window.addEventListener('hashchange',on)
    window.addEventListener('keydown',escape)
    return ()=>{
      clearTimeout(t.current)
      window.removeEventListener('hashchange',on)
      window.removeEventListener('keydown',escape)
    }
  }, [])
  return (
    <Ctx.Provider value={show}>
      {children}
      {note && (
        <div key={note.id} className={`note-card ${out ? 'out' : ''}`} onClick={close} role="status" aria-live="polite">
          {note.text}
          {note.sig && <span className="sig">{note.sig}</span>}
        </div>
      )}
    </Ctx.Provider>
  )
}
