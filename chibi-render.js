// 일러스트 인형 옷입히기 렌더러 (640 × 640 기준 캔버스 합성 · 픽셀 히트테스트 · 선화 변환)
import { CHIBI_CATS, CHIBI_WARDROBE } from './chibi-data.js'

const ATLAS_VER = '15'
const STAGE_SCALE = 0.89
const STAGE_ANCHOR_X = 320
const STAGE_ANCHOR_Y = 608
const ATLAS_KEYS = [
  'base',
  'hair_back',
  'hair_front',
  'top',
  'bottom',
  'dress',
  'idol',
  'socks',
  'socks_back',
  'socks_front',
  'shoes',
  'shoes_back',
  'shoes_front',
  'headband',
  'ribbon',
  'acc',
]
const images = new Map()
const thumbs = new Map()
let readyPromise = null

function loadOne(key) {
  if (images.has(key)) return Promise.resolve(images.get(key))
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => {
      images.set(key, img)
      resolve(img)
    }
    img.onerror = () => reject(new Error('이미지 불러오기 실패: ' + key))
    img.src = `./assets/dress/${key}.webp?v=${ATLAS_VER}`
  })
}

export function loadChibiAssets() {
  if (!readyPromise) {
    readyPromise = Promise.all(ATLAS_KEYS.map(loadOne)).catch((e) => {
      readyPromise = null
      throw e
    })
  }
  return readyPromise
}

export const isChibi = (o) => Boolean(o && typeof o === 'object' && o.mode === 'chibi')

export const defaultChibi = () => ({
  mode: 'chibi',
  wear: { hair: 0, top: 0, bottom: 0, socks: 0, shoes: 0, headband: 0 },
  adj: {},
})

export function cleanChibi(o) {
  if (!isChibi(o)) return defaultChibi()
  const wear = {}
  const adj = {}
  for (const [cat] of CHIBI_CATS) {
    const idx = o.wear?.[cat]
    if (Number.isInteger(idx) && CHIBI_WARDROBE[cat]?.items[idx]) {
      wear[cat] = idx
      const a = o.adj?.[cat]
      if (Array.isArray(a) && a.length >= 2 && a.every(Number.isFinite)) {
        adj[cat] = [
          Math.max(-220, Math.min(220, Math.round(a[0]))),
          Math.max(-220, Math.min(220, Math.round(a[1]))),
          Math.max(0.55, Math.min(1.65, Number(a[2]) || 1)),
        ]
      }
    }
  }
  return { mode: 'chibi', wear, adj }
}

const pick = (n) => Math.floor(Math.random() * n)

export function randomChibi() {
  const wear = {
    hair: pick(CHIBI_WARDROBE.hair.items.length),
    socks: pick(CHIBI_WARDROBE.socks.items.length),
    shoes: pick(CHIBI_WARDROBE.shoes.items.length),
  }
  const style = pick(3)
  if (style === 0) {
    wear.top = pick(CHIBI_WARDROBE.top.items.length)
    wear.bottom = pick(CHIBI_WARDROBE.bottom.items.length)
  } else if (style === 1) {
    wear.dress = pick(CHIBI_WARDROBE.dress.items.length)
  } else {
    wear.idol = pick(CHIBI_WARDROBE.idol.items.length)
  }
  if (Math.random() < 0.8) wear.headband = pick(CHIBI_WARDROBE.headband.items.length)
  if (Math.random() < 0.55) wear.ribbon = pick(CHIBI_WARDROBE.ribbon.items.length)
  if (Math.random() < 0.65) {
    const accIdx = pick(CHIBI_WARDROBE.acc.items.length)
    wear.acc = accIdx
    if (CHIBI_WARDROBE.acc.items[accIdx]?.conflicts === 'headband') delete wear.headband
  }
  return { mode: 'chibi', wear, adj: {} }
}

function itemPlacement(cat, idx, adj) {
  const item = CHIBI_WARDROBE[cat]?.items[idx]
  if (!item) return null
  const [sx, sy, sw, sh] = item.rect
  const [cx, cy, baseW, anchorY, baseHOpt] = item.box
  const [dx = 0, dy = 0, sc = 1] = adj || []
  const baseH = baseHOpt || (sh / sw) * baseW
  const w = baseW * sc
  const h = baseH * sc
  const x0 = cx + dx - w / 2
  let y0
  if (anchorY === 'top') y0 = cy + dy - (h - baseH) * 0.25
  else if (anchorY === 'bottom') y0 = cy + dy - h + (h - baseH) * 0.25
  else y0 = cy + dy - h / 2
  return { sx, sy, sw, sh, x0, y0, w, h }
}

function layerOrder(wear) {
  const accIdx = wear.acc
  const accLayer = accIdx != null ? CHIBI_WARDROBE.acc.items[accIdx]?.layer : null
  const list = []
  if (accLayer === 'back') list.push(['acc', 'acc', accIdx])
  if (wear.hair != null) list.push(['hair', 'hair_back', wear.hair])
  if (wear.shoes != null) list.push(['shoes', 'shoes_back', wear.shoes])
  if (wear.socks != null) list.push(['socks', 'socks_back', wear.socks])
  list.push(['base', 'base', 0])
  if (wear.socks != null) list.push(['socks', 'socks_front', wear.socks])
  if (wear.shoes != null) list.push(['shoes', 'shoes_front', wear.shoes])
  const tucked = wear.top != null && CHIBI_WARDROBE.top.items[wear.top]?.tucked
  const bodyCats = tucked
    ? ['top', 'bottom', 'dress', 'idol']
    : ['bottom', 'top', 'dress', 'idol']
  for (const cat of bodyCats) {
    if (wear[cat] != null) list.push([cat, cat, wear[cat]])
  }
  if (accLayer === 'body') list.push(['acc', 'acc', accIdx])
  if (wear.hair != null) list.push(['hair', 'hair_front', wear.hair])
  if (accLayer === 'face') list.push(['acc', 'acc', accIdx])
  for (const cat of ['headband', 'ribbon']) {
    if (wear[cat] != null) list.push([cat, cat, wear[cat]])
  }
  return list
}

export function drawChibi(ctx, outfit, { bg = true, highlight = null } = {}) {
  const w = ctx.canvas.width
  const h = ctx.canvas.height
  ctx.save()
  ctx.clearRect(0, 0, w, h)
  ctx.scale(w / 640, h / 640)
  if (bg) {
    ctx.fillStyle = '#ece7fa'
    ctx.fillRect(0, 0, 640, 640)
    ctx.fillStyle = '#d6ccf0'
    ctx.beginPath()
    ctx.ellipse(320, 593, 108, 15, 0, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.translate(STAGE_ANCHOR_X, STAGE_ANCHOR_Y)
  ctx.scale(STAGE_SCALE, STAGE_SCALE)
  ctx.translate(-STAGE_ANCHOR_X, -STAGE_ANCHOR_Y)
  let hlRect = null
  for (const [slot, atlasKey, idx] of layerOrder(outfit.wear)) {
    const img = images.get(atlasKey)
    if (!img) continue
    if (slot === 'base') {
      ctx.drawImage(img, 0, 0, 640, 640)
      continue
    }
    const p = itemPlacement(slot, idx, outfit.adj?.[slot])
    if (!p) continue
    ctx.drawImage(img, p.sx, p.sy, p.sw, p.sh, p.x0, p.y0, p.w, p.h)
    if (slot === highlight && atlasKey !== 'hair_back' && atlasKey !== 'shoes_back' && atlasKey !== 'socks_back') hlRect = p
  }
  if (hlRect) {
    ctx.strokeStyle = '#7c5ce6'
    ctx.lineWidth = 3.5
    ctx.setLineDash([9, 6])
    ctx.strokeRect(hlRect.x0 - 3, hlRect.y0 - 3, hlRect.w + 6, hlRect.h + 6)
  }
  ctx.restore()
}

// 알파 채널 기반으로 실제로 손가락이 닿은 맨 위 옷/소품을 찾습니다.
let hitCanvas = null
export function hitChibi(outfit, x640, y640) {
  if (!hitCanvas) {
    hitCanvas = document.createElement('canvas')
    hitCanvas.width = hitCanvas.height = 1
  }
  // 캔버스 좌표를 인형 로컬(640x640) 좌표로 역변환합니다.
  const lx = STAGE_ANCHOR_X + (x640 - STAGE_ANCHOR_X) / STAGE_SCALE
  const ly = STAGE_ANCHOR_Y + (y640 - STAGE_ANCHOR_Y) / STAGE_SCALE
  const hctx = hitCanvas.getContext('2d', { willReadFrequently: true })
  const layers = layerOrder(outfit.wear).reverse()
  for (const [slot, atlasKey, idx] of layers) {
    if (slot === 'base') continue
    const img = images.get(atlasKey)
    if (!img) continue
    const p = itemPlacement(slot, idx, outfit.adj?.[slot])
    if (!p) continue
    if (lx < p.x0 - 8 || lx > p.x0 + p.w + 8 || ly < p.y0 - 8 || ly > p.y0 + p.h + 8)
      continue
    const u = Math.max(0, Math.min(p.sw - 1, Math.floor(((lx - p.x0) / p.w) * p.sw)))
    const v = Math.max(0, Math.min(p.sh - 1, Math.floor(((ly - p.y0) / p.h) * p.sh)))
    hctx.clearRect(0, 0, 1, 1)
    hctx.drawImage(img, p.sx + u, p.sy + v, 1, 1, 0, 0, 1, 1)
    if (hctx.getImageData(0, 0, 1, 1).data[3] > 28) return slot
  }
  return null
}

export function thumbDataURL(cat, idx) {
  const key = `${cat}-${idx}`
  if (thumbs.has(key)) return thumbs.get(key)
  const item = CHIBI_WARDROBE[cat]?.items[idx]
  const img = images.get(cat === 'hair' ? 'hair_back' : cat)
  if (!item || !img) return ''
  const [sx, sy, sw, sh] = item.rect
  const cv = document.createElement('canvas')
  cv.width = cv.height = 128
  const ctx = cv.getContext('2d')
  const sc = Math.min(114 / sw, 114 / sh)
  const dw = sw * sc,
    dh = sh * sc
  ctx.drawImage(img, sx, sy, sw, sh, (128 - dw) / 2, (128 - dh) / 2, dw, dh)
  const url = cv.toDataURL('image/png')
  thumbs.set(key, url)
  return url
}

export async function renderChibiCanvas(outfit, { size = 640, bg = false, lineart = false } = {}) {
  await loadChibiAssets()
  const cv = document.createElement('canvas')
  cv.width = cv.height = size
  const ctx = cv.getContext('2d', { willReadFrequently: lineart })
  drawChibi(ctx, cleanChibi(outfit), { bg })
  if (lineart) {
    // 색을 빼고 깔끔한 코코아색 선화만 남겨 색칠공부 밑그림으로 바꿉니다.
    const id = ctx.getImageData(0, 0, size, size)
    const src = new Uint8ClampedArray(id.data)
    const d = id.data
    const lumAt = (x, y) => {
      const k = (y * size + x) * 4
      return src[k + 3] < 30 ? 255 : 0.299 * src[k] + 0.587 * src[k + 1] + 0.114 * src[k + 2]
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = (y * size + x) * 4
        const a = src[i + 3]
        if (a < 30) {
          d[i + 3] = 0
          continue
        }
        const l = 0.299 * src[i] + 0.587 * src[i + 1] + 0.114 * src[i + 2]
        const gx = x > 0 && x < size - 1 ? Math.abs(lumAt(x + 1, y) - lumAt(x - 1, y)) : 0
        const gy = y > 0 && y < size - 1 ? Math.abs(lumAt(x, y + 1) - lumAt(x, y - 1)) : 0
        if (l < 146 || gx + gy > 68) {
          d[i] = 96
          d[i + 1] = 63
          d[i + 2] = 58
          d[i + 3] = a
        } else {
          d[i] = 255
          d[i + 1] = 255
          d[i + 2] = 255
          d[i + 3] = a
        }
      }
    }
    ctx.putImageData(id, 0, 0)
  }
  return cv
}

const portraitCache = new Map()
export async function renderChibiURL(outfit, opts = {}) {
  const key = JSON.stringify([outfit, opts])
  if (portraitCache.has(key)) return portraitCache.get(key)
  const cv = await renderChibiCanvas(outfit, opts)
  const url = cv.toDataURL('image/png')
  if (portraitCache.size > 60) portraitCache.clear()
  portraitCache.set(key, url)
  return url
}
