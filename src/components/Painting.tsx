import { useEffect, useState } from 'react'
export function paint(name: string){
  const small=(name==='postage'||name==='outings')&&window.matchMedia('(max-width: 680px)').matches
  return import.meta.env.BASE_URL+'paint/'+name+(small?'-small':'')+'.webp'
}
const measure = () => ({w:window.innerWidth,h:window.innerHeight})
export function useWindowSize() {
  const [size, setSize] = useState(measure)
  useEffect(() => {
    const on = () => setSize(measure())
    window.addEventListener('resize',on)
    return () => window.removeEventListener('resize',on)
  }, [])
  return size
}
