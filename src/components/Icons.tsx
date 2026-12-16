/** 手绘风格的小图标（不使用 emoji） */
const P = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
export const IconMap = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path {...P} d="M3.5 6.5 9 4.2l6 2.3 5.5-2.2v13.2L15 19.8l-6-2.3-5.5 2.2Z" /><path {...P} d="M9 4.2v13.3M15 6.5v13.3" /><path {...P} d="M5.8 10.5c1.2-.8 2-.2 2.3.6M17 9.8l1.4 1.4m0-1.4L17 11.2" strokeWidth={1.4} /></svg>
)
export const IconLetter = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><rect {...P} x="3" y="6" width="18" height="13" rx="2" /><path {...P} d="m3.6 7 8.4 6.4L20.4 7" /><circle cx="12" cy="13.2" r="2.2" fill="#c96360" stroke="none" /></svg>
)
export const IconMusic = ({ off }: { off?: boolean }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path {...P} d="M9 17.5V6.2l10-2v11.3" /><ellipse {...P} cx="6.6" cy="17.6" rx="2.6" ry="2" /><ellipse {...P} cx="16.6" cy="15.6" rx="2.6" ry="2" />{off && <path {...P} d="M3.5 3.5l17 17" stroke="#c96360" strokeWidth={2.2} />}</svg>
)
export const IconSnowflake = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path {...P} d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9" /><path {...P} d="m9.6 4.6 2.4 2 2.4-2M9.6 19.4l2.4-2 2.4 2M4.8 11l2.9-.9-.6-3M19.2 13l-2.9.9.6 3M4.8 13l2.9.9-.6 3M19.2 11l-2.9-.9.6-3" strokeWidth={1.4} /></svg>
)
export const IconPrev = () => (<svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20"><path {...P} d="M14.5 5.5 8 12l6.5 6.5" /></svg>)
export const IconNext = () => (<svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20"><path {...P} d="M9.5 5.5 16 12l-6.5 6.5" /></svg>)
export const IconClose = () => (<svg viewBox="0 0 24 24" aria-hidden="true"><path {...P} d="M6 6l12 12M18 6 6 18" strokeWidth={2} /></svg>)
export const IconDownload = () => (<svg viewBox="0 0 24 24" aria-hidden="true"><path {...P} d="M12 4v11m-4.5-4.5L12 15l4.5-4.5M5 19.5h14" /></svg>)
