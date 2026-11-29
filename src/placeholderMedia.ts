export type PlaceholderOptions = {
  width?: number
  height?: number
  background?: string
  foreground?: string
  accent?: string
  variant?: number
}

const XML_ENTITIES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&apos;',
}

/** Escape text before placing it in SVG markup; never interpolate raw labels. */
export function escapeXml(value: string): string {
  return String(value).replace(/[&<>"']/g, character => XML_ENTITIES[character])
}

/** Encode a complete SVG document for use in img, image and download hrefs. */
export function svgDataUri(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

const paint = (value: string | undefined, fallback: string) => /^#[0-9a-f]{3,8}$/i.test(value ?? '') ? value! : fallback
const dimension = (value: number | undefined, fallback: number) => Number.isFinite(value) && value! > 0 ? Math.round(value!) : fallback
const hash = (value: string) => Array.from(value).reduce((result, character) => (result * 31 + character.charCodeAt(0)) >>> 0, 2166136261)
const shortLabel = (value: string) => Array.from(value.trim()).slice(0, 32).join('')
export const softwareNames=['Anthropic','Claude Code','Claude','Cursor','DeepSeek','ElevenLabs','Fish Audio','GitHub Copilot','Google Gemini','Hugging Face','Kimi','LM Studio','Mistral AI','Notion AI','Perplexity','Suno','Windsurf','Local AI','即梦AI','可灵AI','文心一言','智谱清言','海螺AI','秘塔AI搜索','纳米AI搜索','腾讯元宝','讯飞星火','豆包','通义千问']

/** Neutral, deterministic artwork shipped as source rather than private media. */
export function placeholderSvg(label: string, options: PlaceholderOptions = {}): string {
  const width = dimension(options.width, 1920)
  const height = dimension(options.height, 1080)
  const background = paint(options.background, '#EEF3FF')
  const foreground = paint(options.foreground, '#17243D')
  const accent = paint(options.accent, '#5577D9')
  const variant = Math.abs(Math.trunc(options.variant ?? hash(label))) % 6
  const title = escapeXml(shortLabel(label) || '素材占位')
  const fontSize = Math.max(14, Math.min(38, width / Math.max(8, title.length * .72)))
  const radius = Math.min(width, height) * .18
  const cx = width * (.7 + (variant % 3 - 1) * .04)
  const cy = height * (.31 + Math.floor(variant / 3) * .035)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img"><title>${title}</title><defs><linearGradient id="placeholder-bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${background}"/><stop offset="1" stop-color="${accent}" stop-opacity=".22"/></linearGradient></defs><rect width="${width}" height="${height}" fill="url(#placeholder-bg)"/><circle cx="${cx}" cy="${cy}" r="${radius}" fill="${accent}" opacity=".18"/><circle cx="${cx}" cy="${cy}" r="${radius * .58}" fill="none" stroke="${accent}" stroke-width="${Math.max(2, width / 480)}" opacity=".55"/><path d="M${width * .08} ${height * .2}H${width * .42}M${width * .08} ${height * .27}H${width * .31}" stroke="${foreground}" stroke-opacity=".16" stroke-width="${Math.max(2, height / 180)}" stroke-linecap="round"/><rect x="${width * .08}" y="${height * .61}" width="${width * .84}" height="${Math.max(2, height / 270)}" rx="${height / 540}" fill="${accent}" opacity=".65"/><text x="${width / 2}" y="${height * .82}" fill="${foreground}" font-family="Arial, sans-serif" font-size="${fontSize}" font-weight="700" text-anchor="middle">${title}</text></svg>`
}

export function placeholderImage(label: string, options: PlaceholderOptions = {}): string {
  return svgDataUri(placeholderSvg(label, options))
}

const monogram = (name: string) => Array.from(name.trim())
  .filter(character => /[\p{L}\p{N}]/u.test(character))
  .slice(0, 2)
  .join('')
  .toUpperCase() || 'AI'

/** A generic app tile, deliberately not an official or imitated brand icon. */
export function softwarePlaceholder(name: string): string {
  const safeName = name
  const colors = ['#5878D8', '#3E9C87', '#8B6BC7', '#C7785D', '#4C91B8', '#A27B3E']
  const accent = colors[hash(safeName) % colors.length]
  const text = escapeXml(monogram(safeName))
  return svgDataUri(`<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128" role="img"><title>${escapeXml(safeName)}</title><rect x="5" y="5" width="118" height="118" rx="29" fill="#FFFFFF" stroke="#DCE4F3" stroke-width="3"/><circle cx="99" cy="29" r="18" fill="${accent}" opacity=".16"/><path d="M24 99H104" stroke="${accent}" stroke-width="7" stroke-linecap="round" opacity=".65"/><text x="64" y="76" fill="${accent}" font-family="Arial, sans-serif" font-size="39" font-weight="800" text-anchor="middle">${text}</text></svg>`)
}

/** Standalone neutral vector badge used by the SVG download action. */
export function iconBadgeSvg(label: string, color: string): string {
  const accent = paint(color, '#5577D9')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100" role="img"><title>${escapeXml(label)}</title><rect x="5" y="5" width="90" height="90" rx="24" fill="${accent}"/><rect x="23" y="25" width="54" height="43" rx="6" fill="none" stroke="#FFFFFF" stroke-width="4"/><path d="M41 36L61 47L41 58Z" fill="#FFFFFF"/><path d="M27 77H73" stroke="#FFFFFF" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/></svg>`
}

const instructorBody = `<path d="M70 345V286Q72 244 108 226L153 226Q191 240 193 286V345Z" fill="#3478E5"/><path d="M108 226L130 251L153 226L164 239L130 272L97 239Z" fill="#FFFFFF"/><path d="M130 272V345" stroke="#245DBB" stroke-width="4"/><path d="M77 282Q58 296 55 330L69 345H91L91 287" fill="#2864B8"/><circle cx="130" cy="303" r="5" fill="#FFCA43"/>`
const instructorArm = `<path d="M164 242Q185 237 196 252L218 277Q226 287 217 296Q209 304 199 294L177 272L160 266Z" fill="#3478E5"/><path d="M211 277Q225 279 232 290Q239 302 230 310Q221 318 211 306L199 294Z" fill="#F3B99A"/><path d="M219 294L231 301" stroke="#D38973" stroke-width="3" stroke-linecap="round"/>`
const instructorHead = `<path d="M116 207V237Q130 252 148 234V207" fill="#E8A989"/><ellipse cx="145" cy="166" rx="65" ry="80" fill="#F3B99A"/><ellipse cx="80" cy="174" rx="12" ry="18" fill="#F3B99A"/><ellipse cx="210" cy="174" rx="12" ry="18" fill="#F3B99A"/><path d="M82 158Q72 82 145 80Q219 80 209 160Q186 142 170 112Q151 150 82 158Z" fill="#233B59"/><path d="M104 163Q116 156 128 163M162 163Q174 156 186 163" fill="none" stroke="#233B59" stroke-width="5" stroke-linecap="round"/><circle cx="116" cy="176" r="5" fill="#233B59"/><circle cx="174" cy="176" r="5" fill="#233B59"/><path d="M145 179L139 197H151" fill="none" stroke="#D38973" stroke-width="3" stroke-linecap="round"/><path d="M126 213Q145 226 164 211" fill="none" stroke="#A75650" stroke-width="4" stroke-linecap="round"/>`

export type InstructorLayer = 'body' | 'arm' | 'head' | 'figure'

/** Transparent layered vectors retain the original head/arm/body animation rig. */
export function instructorPlaceholder(layer: InstructorLayer): string {
  const content = layer === 'body' ? instructorBody : layer === 'arm' ? instructorArm : layer === 'head' ? instructorHead : instructorBody + instructorArm + instructorHead
  return svgDataUri(`<svg xmlns="http://www.w3.org/2000/svg" width="261" height="345" viewBox="0 0 261 345">${content}</svg>`)
}

const stickerArt: Record<string, string> = {
  robot: `<rect x="55" y="69" width="146" height="112" rx="30" fill="#5577D9" stroke="#242638" stroke-width="8"/><path d="M128 69V48" stroke="#242638" stroke-width="8"/><circle cx="128" cy="39" r="13" fill="#FFD45C" stroke="#242638" stroke-width="7"/><circle cx="99" cy="117" r="13" fill="#FFFFFF"/><circle cx="157" cy="117" r="13" fill="#FFFFFF"/><path d="M105 149Q128 164 151 149" fill="none" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round"/><rect x="76" y="181" width="104" height="35" rx="14" fill="#BCE7CE" stroke="#242638" stroke-width="7"/>`,
  folder: `<path d="M35 79Q35 62 52 62H105L124 82H204Q221 82 221 99V194Q221 211 204 211H52Q35 211 35 194Z" fill="#FFD45C" stroke="#242638" stroke-width="9" stroke-linejoin="round"/><path d="M36 108H220V194Q220 211 203 211H53Q36 211 36 194Z" fill="#F4B94E" stroke="#242638" stroke-width="8"/>`,
  check: `<circle cx="128" cy="128" r="88" fill="#BCE7CE" stroke="#242638" stroke-width="9"/><path d="M78 128L112 162L181 91" fill="none" stroke="#242638" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>`,
  technologist: `<circle cx="128" cy="91" r="48" fill="#F3B99A" stroke="#242638" stroke-width="8"/><path d="M82 88Q80 35 128 35Q176 35 176 90Q148 73 130 52Q112 78 82 88Z" fill="#242638"/><path d="M42 224Q47 157 128 157Q209 157 214 224Z" fill="#C9B4FF" stroke="#242638" stroke-width="9"/><path d="M105 180L128 203L151 180" fill="#FFFFFF" stroke="#242638" stroke-width="6"/>`,
  bulb: `<path d="M128 42Q71 42 71 101Q71 139 99 155L104 184H152L157 155Q185 139 185 101Q185 42 128 42Z" fill="#FFD45C" stroke="#242638" stroke-width="9"/><path d="M104 184H152M107 207H149" stroke="#242638" stroke-width="10" stroke-linecap="round"/><path d="M128 78V131M101 91L113 106M155 91L143 106" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round" opacity=".8"/>`,
  laptop: `<rect x="49" y="48" width="158" height="119" rx="13" fill="#DCE8FF" stroke="#242638" stroke-width="9"/><path d="M49 167H207L224 202H32Z" fill="#A9C2EE" stroke="#242638" stroke-width="8" stroke-linejoin="round"/><path d="M100 82H156M100 105H142M100 128H162" stroke="#5577D9" stroke-width="9" stroke-linecap="round"/>`,
  memo: `<path d="M61 35H167L202 70V221H61Z" fill="#FFFFFF" stroke="#242638" stroke-width="9" stroke-linejoin="round"/><path d="M167 35V70H202" fill="#DCE8FF" stroke="#242638" stroke-width="7"/><path d="M87 103H176M87 132H176M87 161H145" stroke="#5577D9" stroke-width="10" stroke-linecap="round"/>`,
  clock: `<circle cx="128" cy="128" r="88" fill="#FFFFFF" stroke="#242638" stroke-width="9"/><path d="M128 72V128L166 151" fill="none" stroke="#FF775E" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><circle cx="128" cy="128" r="10" fill="#242638"/>`,
}

export function paperSticker(name: string): string {
  const art = stickerArt[name] ?? `<path d="M128 39L153 100L220 108L170 153L184 220L128 184L72 220L86 153L36 108L103 100Z" fill="#C9B4FF" stroke="#242638" stroke-width="8" stroke-linejoin="round"/>`
  return svgDataUri(`<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256"><title>${escapeXml(name)}</title>${art}</svg>`)
}

export function portraitPlaceholder(kind: 'robot' | 'team' | 'presenter' | 'workspace'): string {
  if (kind === 'workspace') {
    return svgDataUri(`<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720"><title>工作台界面占位</title><rect width="1280" height="720" rx="28" fill="#F5F7FC"/><rect width="250" height="720" fill="#17243D"/><circle cx="54" cy="58" r="17" fill="#6FE0C2"/><path d="M48 128H190M48 176H160M48 224H184M48 272H145" stroke="#FFFFFF" stroke-opacity=".45" stroke-width="14" stroke-linecap="round"/><rect x="305" y="55" width="900" height="92" rx="22" fill="#FFFFFF"/><rect x="305" y="181" width="430" height="250" rx="24" fill="#FFFFFF"/><rect x="765" y="181" width="440" height="250" rx="24" fill="#E7EEFF"/><rect x="305" y="463" width="900" height="200" rx="24" fill="#FFFFFF"/><path d="M350 551L470 495L580 535L710 470L850 520L1010 454" fill="none" stroke="#5577D9" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><circle cx="350" cy="237" r="42" fill="#FFD45C"/><path d="M810 237H1120M810 280H1060M810 323H1145" stroke="#8BA5DD" stroke-width="15" stroke-linecap="round"/></svg>`)
  }
  const people = kind === 'team'
    ? [[160, 255, '#5577D9'], [320, 225, '#3E9C87'], [480, 265, '#8B6BC7']].map(([x, y, color]) => `<g transform="translate(${x} ${y})"><circle cx="0" cy="-92" r="52" fill="#F3B99A"/><path d="M-52-98Q-49-160 0-160Q49-160 52-98Q20-120 0-145Q-20-120-52-98Z" fill="#233B59"/><path d="M-91 121Q-88-5 0-5Q88-5 91 121Z" fill="${color}"/></g>`).join('')
    : kind === 'robot'
      ? `<rect x="177" y="180" width="286" height="220" rx="62" fill="#DCE8FF" stroke="#233B59" stroke-width="18"/><circle cx="255" cy="272" r="23" fill="#5577D9"/><circle cx="385" cy="272" r="23" fill="#5577D9"/><path d="M270 338Q320 370 370 338" fill="none" stroke="#233B59" stroke-width="14" stroke-linecap="round"/><path d="M320 180V116" stroke="#233B59" stroke-width="16"/><circle cx="320" cy="99" r="27" fill="#FFD45C" stroke="#233B59" stroke-width="13"/><path d="M198 400H442V507H198Z" fill="#BCE7CE" stroke="#233B59" stroke-width="16"/>`
      : `<circle cx="320" cy="245" r="112" fill="#F3B99A"/><path d="M208 239Q191 105 320 105Q449 105 432 239Q383 196 350 142Q318 201 208 239Z" fill="#233B59"/><circle cx="277" cy="250" r="12" fill="#233B59"/><circle cx="363" cy="250" r="12" fill="#233B59"/><path d="M281 309Q320 335 359 307" fill="none" stroke="#A75650" stroke-width="11" stroke-linecap="round"/><path d="M118 720Q126 439 320 439Q514 439 522 720Z" fill="#5577D9"/><path d="M259 441L320 505L381 441" fill="#FFFFFF"/>`
  return svgDataUri(`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="800" viewBox="0 0 640 800"><title>人物素材占位</title><rect width="640" height="800" rx="32" fill="#EEF3FF"/>${people}</svg>`)
}

const sceneLabels: Record<string, string> = {
  panelfan: '界面卡片',
  appscreenrail: '应用界面',
  filecascade: '文件资料',
  aigiftbox: '创意素材',
  aicirclefocus: '软件环绕',
  phoneuniverse: '手机场景',
  ideaportrait: '人物与界面',
  airankpyramid: '软件排名',
}

export function scenePlaceholder(id: string): string {
  return placeholderImage(sceneLabels[id] ?? '素材预览', {width: 1920, height: 1080, variant: hash(id)})
}

export function newsPlaceholder(): string {
  return placeholderImage('新闻资料', {width: 1270, height: 700, background: '#F7F8FB', foreground: '#263445', accent: '#3E9C87'})
}
