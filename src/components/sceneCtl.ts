import { createContext, useContext } from 'react'

export type SceneCtl = { setSnow: (level: number) => void; paused: boolean }
export const SceneCtx = createContext<SceneCtl>({ setSnow: () => {}, paused: false })
export const useSceneCtl = () => useContext(SceneCtx)
