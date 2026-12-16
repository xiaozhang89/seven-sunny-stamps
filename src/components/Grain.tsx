import { useMemo } from 'react'

/** 很轻的纸张颗粒（程序生成的小贴图，不影响文字清晰度） */
export function Grain() {
  const url = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 160
    const x = c.getContext('2d')!
    const img = x.createImageData(160, 160)
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.random() < 0.5 ? 255 : 60
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v
      img.data[i + 3] = Math.random() * 60
    }
    x.putImageData(img, 0, 0)
    return c.toDataURL()
  }, [])
  return <div className="grain" style={{ backgroundImage: `url(${url})` }} aria-hidden="true" />
}
