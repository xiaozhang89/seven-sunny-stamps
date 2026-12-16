import { createContext, useContext } from 'react'

/** 统一的色彩系统 */
export const C = {
  pine: '#315C49',
  forest: '#203B32',
  cream: '#FFF8EB',
  snow: '#F5F7F4',
  snowShade: '#D9E4EA',
  berry: '#C96360',
  berryDark: '#A94C4A',
  honey: '#E9BD70',
  honeyDeep: '#D99A45',
  ice: '#DDEBF1',
  night: '#263B50',
  wood: '#947052',
  woodDark: '#6E5038',
  woodLight: '#B48A63',
  fur: '#C99A6B',
  furDark: '#A97B50',
  furLight: '#E6C9A0',
  tennis: '#D7E15A',
  court: '#3E7A57',
  courtOut: '#2F5F47',
}
/** 手绘线条用的暖墨色 */
export const INK = '#4A3428'

export type Theme = 'night' | 'dusk' | 'morning'
export const ThemeCtx = createContext<Theme>('night')
export const useTheme = () => useContext(ThemeCtx)

/** 全局共享的渐变定义：所有场景的 svg 都引用这里，避免重复创建 */
export function SharedDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute', width: 0, height: 0 }} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="sky-night" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#141f2c" />
          <stop offset="0.45" stopColor="#1f3044" />
          <stop offset="0.8" stopColor="#2f4860" />
          <stop offset="1" stopColor="#465f76" />
        </linearGradient>
        <linearGradient id="sky-dusk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#25304d" />
          <stop offset="0.45" stopColor="#4d4a6c" />
          <stop offset="0.75" stopColor="#a87482" />
          <stop offset="1" stopColor="#f0b98c" />
        </linearGradient>
        <linearGradient id="sky-morning" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8fb3cc" />
          <stop offset="0.5" stopColor="#bcd5e3" />
          <stop offset="0.85" stopColor="#e3ecef" />
          <stop offset="1" stopColor="#fbe7d2" />
        </linearGradient>
        <linearGradient id="ground-snow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c9d6df" />
          <stop offset="0.25" stopColor="#e4ebef" />
          <stop offset="1" stopColor="#f5f7f4" />
        </linearGradient>
        <linearGradient id="ground-snow-night" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8fa3b5" />
          <stop offset="0.3" stopColor="#bccad6" />
          <stop offset="1" stopColor="#e6ecef" />
        </linearGradient>
        <radialGradient id="glow-warm">
          <stop offset="0" stopColor="#ffd890" stopOpacity="0.75" />
          <stop offset="0.4" stopColor="#f2b765" stopOpacity="0.3" />
          <stop offset="1" stopColor="#e9a650" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="glow-soft">
          <stop offset="0" stopColor="#fff3d6" stopOpacity="0.9" />
          <stop offset="0.5" stopColor="#ffe2a3" stopOpacity="0.25" />
          <stop offset="1" stopColor="#ffe2a3" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="glow-cool">
          <stop offset="0" stopColor="#eaf4fb" stopOpacity="0.8" />
          <stop offset="1" stopColor="#dDEBF1" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="glow-berry">
          <stop offset="0" stopColor="#ffb3a6" stopOpacity="0.8" />
          <stop offset="1" stopColor="#c96360" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="glow-ice">
          <stop offset="0" stopColor="#d8f0ff" stopOpacity="0.85" />
          <stop offset="1" stopColor="#9ccbe6" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="win-light" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe3a1" />
          <stop offset="1" stopColor="#f0ac5a" />
        </linearGradient>
        <linearGradient id="win-dim" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7c8c99" />
          <stop offset="1" stopColor="#5b6b78" />
        </linearGradient>
        <radialGradient id="tennis-ball" cx="0.38" cy="0.35" r="0.75">
          <stop offset="0" stopColor="#f0f59a" />
          <stop offset="0.55" stopColor="#d7e15a" />
          <stop offset="1" stopColor="#a9b53c" />
        </radialGradient>
        <radialGradient id="pp-ball" cx="0.38" cy="0.35" r="0.75">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.6" stopColor="#f7f3ea" />
          <stop offset="1" stopColor="#d9d2c4" />
        </radialGradient>
        <radialGradient id="ornament-shine" cx="0.35" cy="0.3" r="0.7">
          <stop offset="0" stopColor="#fff" stopOpacity="0.7" />
          <stop offset="0.35" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="fire-glow">
          <stop offset="0" stopColor="#ffcf70" stopOpacity="0.85" />
          <stop offset="0.45" stopColor="#f08a3c" stopOpacity="0.3" />
          <stop offset="1" stopColor="#d9612f" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="flame-outer" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#e2582f" />
          <stop offset="0.6" stopColor="#f39a3d" />
          <stop offset="1" stopColor="#ffd37a" />
        </linearGradient>
        <linearGradient id="flame-inner" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#ffb348" />
          <stop offset="1" stopColor="#fff1c4" />
        </linearGradient>
        <linearGradient id="wood-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8a6447" />
          <stop offset="1" stopColor="#b48a63" />
        </linearGradient>
        <linearGradient id="wall-warm" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f3e3c8" />
          <stop offset="1" stopColor="#ead3ae" />
        </linearGradient>
        <linearGradient id="fog" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#eef3f5" stopOpacity="0.86" />
          <stop offset="1" stopColor="#dfe8ec" stopOpacity="0.92" />
        </linearGradient>
        <linearGradient id="gift-paper" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3a6b55" />
          <stop offset="1" stopColor="#2b5444" />
        </linearGradient>
        <pattern id="gift-dots" width="34" height="34" patternUnits="userSpaceOnUse">
          <circle cx="8" cy="8" r="2.2" fill="#FFF8EB" opacity="0.5" />
          <path d="M25 22 l1.6 3.4 3.4 1.6 -3.4 1.6 -1.6 3.4 -1.6-3.4 -3.4-1.6 3.4-1.6z" fill="#E9BD70" opacity="0.55" />
        </pattern>
        <pattern id="net-mesh" width="7" height="7" patternUnits="userSpaceOnUse">
          <path d="M0 0 L7 7 M7 0 L0 7" stroke="#f4f1ea" strokeWidth="0.7" opacity="0.6" />
        </pattern>
        <pattern id="pp-net" width="5" height="5" patternUnits="userSpaceOnUse">
          <path d="M0 0 H5 M0 0 V5" stroke="#f4f1ea" strokeWidth="0.6" opacity="0.7" />
        </pattern>
        <radialGradient id="vignette" cx="0.5" cy="0.5" r="0.75">
          <stop offset="0.6" stopColor="#0d1620" stopOpacity="0" />
          <stop offset="1" stopColor="#0d1620" stopOpacity="0.5" />
        </radialGradient>
      </defs>
    </svg>
  )
}
