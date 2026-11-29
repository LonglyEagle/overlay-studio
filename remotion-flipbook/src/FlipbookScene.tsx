// 插画翻页书 · 立体纸书 / 六幅网点插画 / 快翻-前翻-回翻。
// 纯 SVG + CSS 渲染，时间由外部以秒传入（0..BOOK_SECONDS），同一函数驱动预览与导出。
// 说明：本文件为安装包的缺失组件补齐实现，接口与 src/FlipbookCard.tsx 的调用保持一致。
import type { CSSProperties, ReactNode } from 'react'

export type FlipbookSceneProps = {
  imagePadding: number
  imageRadius: number
  spineShadow: number
  bookWidth: number
  background: 'transparent' | '#171817' | '#f1ece1'
  time: number
  viewportWidth: number
  instanceId: string
}

const INK = '#23231f'
const PAPER = '#eee8d8'
const SPINE = '#847b65'
const SCENES = 6

// 六幅网点插画：用确定性的几何图形 + 网点填充构成，避免外部图片/字体依赖。
function Illustration({ index, unique }: { index: number; unique: string }) {
  const dots = `fb-dots-${unique}`
  const soft = `fb-soft-${unique}`
  const base: ReactNode = (
    <>
      <defs>
        <pattern id={dots} width="3" height="3" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="0.7" fill={INK} />
        </pattern>
        <pattern id={soft} width="2.4" height="2.4" patternUnits="userSpaceOnUse">
          <circle cx="0.8" cy="0.8" r="0.5" fill={SPINE} />
        </pattern>
      </defs>
      <rect x="0" y="0" width="100" height="100" fill={PAPER} />
    </>
  )
  let art: ReactNode
  switch (index % SCENES) {
    case 0: // 太阳与山
      art = (
        <>
          <circle cx="68" cy="30" r="16" fill={`url(#${dots})`} />
          <path d="M0 100 L34 46 L58 82 L74 60 L100 95 L100 100 Z" fill={`url(#${soft})`} />
          <path d="M0 100 L34 46 L58 82 L74 60 L100 95" fill="none" stroke={INK} strokeWidth="1" />
        </>
      )
      break
    case 1: // 波浪
      art = (
        <>
          <circle cx="26" cy="26" r="11" fill={`url(#${dots})`} />
          {[0, 1, 2, 3].map(i => (
            <path key={i} d={`M-5 ${45 + i * 15} Q 25 ${32 + i * 15} 55 ${45 + i * 15} T 115 ${45 + i * 15}`} fill="none" stroke={INK} strokeWidth="1.6" />
          ))}
        </>
      )
      break
    case 2: // 树与地面
      art = (
        <>
          <rect x="0" y="78" width="100" height="22" fill={`url(#${soft})`} />
          <rect x="47" y="52" width="6" height="30" fill={INK} />
          <circle cx="50" cy="42" r="20" fill={`url(#${dots})`} />
          <circle cx="36" cy="52" r="12" fill={`url(#${soft})`} />
          <circle cx="64" cy="52" r="12" fill={`url(#${soft})`} />
        </>
      )
      break
    case 3: // 城市天际线
      art = (
        <>
          {[10, 28, 46, 64, 82].map((x, i) => (
            <rect key={x} x={x} y={40 + (i % 3) * 12} width="14" height={60 - (i % 3) * 12} fill={i % 2 ? `url(#${dots})` : `url(#${soft})`} stroke={INK} strokeWidth="0.6" />
          ))}
          <circle cx="78" cy="20" r="9" fill={INK} />
        </>
      )
      break
    case 4: // 气球
      art = (
        <>
          {[[30, 34, 14], [62, 26, 11], [50, 60, 9]].map(([cx, cy, r], i) => (
            <g key={i}>
              <circle cx={cx} cy={cy} r={r} fill={i === 1 ? `url(#${soft})` : `url(#${dots})`} stroke={INK} strokeWidth="0.8" />
              <path d={`M${cx} ${cy + r} l-3 8 l6 0 Z`} fill={INK} />
            </g>
          ))}
        </>
      )
      break
    default: // 花与叶
      art = (
        <>
          <path d="M50 90 Q50 60 50 34" stroke={INK} strokeWidth="1.6" fill="none" />
          {[0, 60, 120, 180, 240, 300].map(a => (
            <ellipse key={a} cx="50" cy="30" rx="7" ry="13" fill={`url(#${dots})`} stroke={INK} strokeWidth="0.5" transform={`rotate(${a} 50 30)`} />
          ))}
          <circle cx="50" cy="30" r="5" fill={INK} />
          <path d="M50 70 Q30 60 24 76 Q40 80 50 70" fill={`url(#${soft})`} stroke={INK} strokeWidth="0.6" />
        </>
      )
      break
  }
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      {base}
      {art}
    </svg>
  )
}

type PageProps = { index: number; unique: string; style: CSSProperties; imagePadding: number; imageRadius: number }

function Page({ index, unique, style, imagePadding, imageRadius }: PageProps) {
  return (
    <div
      data-part-id={`flipbook-page-${index}`}
      style={{
        position: 'absolute', inset: 0, backfaceVisibility: 'hidden',
        background: PAPER, borderRadius: 3,
        boxShadow: 'inset 0 0 0 1px rgba(0,0,0,.08)',
        overflow: 'hidden', ...style,
      }}
    >
      <div style={{ position: 'absolute', inset: imagePadding, borderRadius: imageRadius, overflow: 'hidden' }}>
        <Illustration index={index} unique={`${unique}-${index}`} />
      </div>
    </div>
  )
}

/** 由 time 计算翻页进度：开头快翻建立、中段逐页前翻、末段回翻并停留。 */
function pageStates(time: number) {
  const T = 7.6
  const t = Math.max(0, Math.min(T, time))
  const phases = [
    { start: 1.0, end: 1.9 }, { start: 1.9, end: 2.8 }, { start: 2.8, end: 3.7 },
    { start: 3.7, end: 4.6 }, { start: 4.6, end: 5.5 },
  ]
  const pages = phases.map(p => Math.max(0, Math.min(1, (t - p.start) / (p.end - p.start))))
  // 末段 6.2..7.2 回翻前面几页，最后停留在打开状态
  const rewind = Math.max(0, Math.min(1, (t - 6.2) / 1.0))
  const final = pages.map((v, i) => (i >= 3 ? v * (1 - rewind) : v))
  const opening = Math.max(0, Math.min(1, (t - 0.2) / 0.8))
  return { final, opening }
}

export function FlipbookScene({
  imagePadding, imageRadius, spineShadow, bookWidth, background,
  time, viewportWidth, instanceId,
}: FlipbookSceneProps) {
  const unique = instanceId || 'fb'
  const scale = Math.min(1, (viewportWidth || 640) / 640)
  const w = Math.max(160, Math.min(440, bookWidth)) * scale
  const h = w * 0.62
  const { final, opening } = pageStates(time)
  const pageW = w / 2
  const flip = (i: number) => `rotateY(${-180 * final[i]}deg)`

  const coverTransform = 'rotateY(-180deg)'

  return (
    <div style={{ position: 'relative', width: 640, height: 360, background: background === 'transparent' ? 'transparent' : background, display: 'flex', alignItems: 'center', justifyContent: 'center', perspective: 1600 }}>
      <div
        data-part-id="book-body"
        style={{
          position: 'relative', width: w, height: h,
          transformStyle: 'preserve-3d',
          transform: `rotateX(8deg) rotateY(-6deg) scale(${0.86 + 0.14 * opening})`,
          boxShadow: `0 18px 30px rgba(0,0,0,.35), 0 2px 0 ${SPINE}`,
          borderRadius: 4,
        }}
      >
        {/* 书脊阴影 */}
        <div style={{ position: 'absolute', left: '50%', top: 0, bottom: 0, width: 26, transform: 'translateX(-50%)', background: `linear-gradient(90deg, transparent, rgba(0,0,0,${spineShadow}) 45%, rgba(0,0,0,${spineShadow}) 55%, transparent)`, zIndex: 20, pointerEvents: 'none' }} />
        {/* 中性底页 */}
        <div style={{ position: 'absolute', inset: 0, background: PAPER, borderRadius: 4 }} />
        {/* 右半：依次翻入的内页 */}
        <div style={{ position: 'absolute', left: pageW, top: 0, width: pageW, height: '100%', transformStyle: 'preserve-3d' }}>
          {final.map((v, i) => (
            <div key={i} style={{ position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: flip(i), transformOrigin: 'left center', backfaceVisibility: 'hidden', zIndex: 5 - i }}>
              <Page index={i + 1} unique={unique} imagePadding={imagePadding} imageRadius={imageRadius} style={{ left: 0, width: pageW }} />
            </div>
          ))}
        </div>
        {/* 左半：已翻过的页面背面 */}
        <div style={{ position: 'absolute', left: 0, top: 0, width: pageW, height: '100%', transformStyle: 'preserve-3d' }}>
          {final.map((v, i) => (
            <div key={i} style={{ position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: `rotateY(${180 * v}deg)`, transformOrigin: 'right center', backfaceVisibility: 'hidden', zIndex: i }}>
              <Page index={i} unique={unique + '-b'} imagePadding={imagePadding} imageRadius={imageRadius} style={{ width: pageW }} />
            </div>
          ))}
        </div>
        {/* 封面：最先翻开 */}
        <div style={{ position: 'absolute', left: pageW, top: 0, width: pageW, height: '100%', transformStyle: 'preserve-3d' }}>
          <div style={{ position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: coverTransform, transformOrigin: 'left center', backfaceVisibility: 'hidden', zIndex: 10 }}>
            <Page index={0} unique={unique + '-cover'} imagePadding={imagePadding} imageRadius={imageRadius} style={{ left: 0, width: pageW }} />
          </div>
        </div>
      </div>
    </div>
  )
}

export default FlipbookScene
