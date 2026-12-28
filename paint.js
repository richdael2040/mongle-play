import { svg, at, box, path, ink } from './art.js'
import { art, props } from './props.js'
import { sheets, groups, groupOrder } from './sheets.js'
import { picture, press, load, store } from './kit.js'
import { saveWith, readDraft, writeDraft, listDrafts, handoff } from './store.js'

const solid = [
  [
    '빨강 #f2545b',
    '다홍 #ff7a59',
    '주황 #ff9f45',
    '귤색 #ffbf4d',
    '노랑 #ffdf5a',
    '레몬 #f3f07a',
    '연두 #a8d95c',
    '풀색 #63bf5f',
    '초록 #2f9e6e',
    '청록 #37bfae',
    '하늘 #6fcdf5',
    '파랑 #4a8fe7',
    '남색 #4456b0',
    '보라 #8d6be0',
    '자주 #c25bb8',
    '진분홍 #f0588f',
  ],
  [
    '벚꽃 #ffd3e0',
    '분홍 #ffafc9',
    '살구 #ffd0b0',
    '크림 #fff0cb',
    '연노랑 #fff3a6',
    '새싹 #d9f0b0',
    '민트 #b6ecd3',
    '물빛 #c3ecfb',
    '연하늘 #b7d8fb',
    '연보라 #d7c8fa',
    '밀크티 #e8cba8',
    '갈색 #b57b52',
    '밤색 #7a5140',
    '회색 #b7bcc8',
    '검정 #453a42',
    '하양 #ffffff',
  ],
].map((group) => group.map((s) => s.split(' ')))
const speck = (c, c2) =>
  `<rect width="26" height="26" fill="${c}"/>` +
  [
    [5, 6, 2.6],
    [18, 4, 1.6],
    [12, 14, 2],
    [22, 17, 2.6],
    [4, 20, 1.6],
    [14, 23, 1.7],
  ]
    .map(
      ([x, y, r], i) =>
        `<path fill="${i % 2 ? '#fff' : c2}" d="M${x} ${y - r * 1.7}L${x + r * 0.5} ${y - r * 0.5}L${x + r * 1.7} ${y}L${x + r * 0.5} ${y + r * 0.5}L${x} ${y + r * 1.7}L${x - r * 0.5} ${y + r * 0.5}L${x - r * 1.7} ${y}L${x - r * 0.5} ${y - r * 0.5}Z"/>`,
    )
    .join('')
const ramp = (id, stops) =>
  `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="70" y2="70" spreadMethod="reflect">${stops.map((c, i) => `<stop offset="${i / (stops.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient>`
const tile = (id, body) =>
  `<pattern id="${id}" width="26" height="26" patternUnits="userSpaceOnUse">${body}</pattern>`
const fancy = [
  ['반짝 분홍', tile('fx0', speck('#ff9ec4', '#ffe58a'))],
  ['반짝 금색', tile('fx1', speck('#ffcb4d', '#fff6c9'))],
  ['반짝 하늘', tile('fx2', speck('#7fcdf5', '#e2fbff'))],
  ['반짝 보라', tile('fx3', speck('#ac8df0', '#ffd3f0'))],
  ['반짝 초록', tile('fx4', speck('#6fce9b', '#f0ffc2'))],
  ['반짝 밤하늘', tile('fx5', speck('#414d9c', '#ffe58a'))],
  ['반짝 은색', tile('fx6', speck('#cfd6e4', '#ffffff'))],
  ['반짝 빨강', tile('fx7', speck('#ee5e68', '#ffd9a0'))],
  ['무지개', ramp('fx8', ['#ff8f8f', '#ffd76a', '#9be38f', '#86cdfb', '#c3a1f7'])],
  ['노을', ramp('fx9', ['#ffd37a', '#ff9d8a', '#c68df0'])],
  ['바다', ramp('fx10', ['#c8f7ef', '#6fcdf5', '#5b7fe0'])],
  ['솜사탕', ramp('fx11', ['#ffc4de', '#fff3fa', '#bfe4ff'])],
  [
    '물방울',
    tile(
      'fx12',
      '<rect width="26" height="26" fill="#fff"/><circle cx="7" cy="7" r="4.4" fill="#ff8fb1"/><circle cx="20" cy="20" r="4.4" fill="#ff8fb1"/>',
    ),
  ],
  [
    '줄무늬',
    tile(
      'fx13',
      '<rect width="26" height="26" fill="#fff"/><path d="M0 0H26V6H0ZM0 13H26V19H0Z" fill="#6fcdf5"/>',
    ),
  ],
  [
    '체크',
    tile(
      'fx14',
      '<rect width="26" height="26" fill="#fff7d6"/><path d="M0 0H13V26H0Z" fill="#ffb347" opacity=".5"/><path d="M0 0H26V13H0Z" fill="#ffb347" opacity=".5"/>',
    ),
  ],
  [
    '하트 무늬',
    tile(
      'fx15',
      '<rect width="26" height="26" fill="#f1e7ff"/><path d="M13 21C-1 10 5 2 13 9C21 2 27 10 13 21Z" fill="#f0588f"/>',
    ),
  ],
]
const defs = `<defs data-fx="1"><g stroke="none">${fancy.map(([, s]) => s).join('')}</g></defs>`
const palettes = [
  ['알록달록', solid[0].map(([name, hex]) => [name, hex, hex])],
  ['포근한 색', solid[1].map(([name, hex]) => [name, hex, hex])],
  ['반짝이와 무늬', fancy.map(([name], i) => [name, `url(#fx${i})`, null])],
]
const stickerIds =
  'star heart daisy bow crown butterfly bee ladybug bird snail strawberry cherry donut cupcake icecream candy balloon gift rocket moon sun cloud snowflake maple clover shell fish duck teddy glasses'.split(
    ' ',
  )
const tools = [
  [
    '채우기',
    'M20 46L48 18L78 48L50 76Q42 84 34 76L20 62Q12 54 20 46ZM84 62Q98 82 84 88Q70 82 84 62Z',
  ],
  ['크레용', 'M22 90L16 84L24 58L70 12Q78 8 86 16Q92 24 88 30L42 76Z'],
  ['스티커', 'M50 8L62 36L92 38L68 58L76 88L50 70L24 88L32 58L8 38L38 36Z'],
  ['지우개', 'M34 84L10 60Q6 54 12 48L52 10Q58 6 64 12L90 38Q94 44 88 50L54 84Z'],
]
const BLANK = sheets.length

// 색을 모두 빼고 선만 남깁니다. 명암(.sh)은 지우고, 굵은 색 선은 칠할 수 있는 띠로 바꿉니다.
export function outline(picture) {
  picture.querySelectorAll('pattern, linearGradient').forEach((el) => el.remove())
  // 눈동자와 눈의 반짝임은 남겨 두고, 나머지 명암은 지웁니다.
  picture.querySelectorAll('.sh').forEach((el) => {
    const eye = el.nodeName === 'ellipse' && [ink, '#fff'].includes(el.getAttribute('fill'))
    if (!eye) el.remove()
    else el.setAttribute('pointer-events', 'none')
  })
  picture.querySelectorAll('g[stroke="none"]').forEach((el) => el.removeAttribute('stroke'))
  picture.querySelectorAll('path,ellipse,rect,circle').forEach((el) => {
    if (el.classList.contains('sh')) return
    const group = el.closest('[fill="none"]')
    const fill = el.getAttribute('fill') ?? (group ? 'none' : '#fff')
    const stroke =
      el.getAttribute('stroke') ?? el.closest('g[stroke]')?.getAttribute('stroke') ?? ink
    if (fill !== 'none' && fill !== ink) return el.setAttribute('fill', '#ffffff')
    if (fill !== 'none') return
    const width = +(
      el.getAttribute('stroke-width') ??
      el.closest('g[stroke-width]')?.getAttribute('stroke-width') ??
      3
    )
    if (stroke === ink) {
      // 까만 덩어리로 남던 굵은 막대도 테두리만 남겨 색칠할 수 있게 합니다.
      const over = el.nextElementSibling
      const lined = over?.getAttribute('d') === el.getAttribute('d')
      if (width < 6.5 || lined || el.dataset.edge) return
      const band = el.cloneNode()
      band.setAttribute('stroke', '#ffffff')
      band.setAttribute('stroke-width', width - 5)
      band.dataset.band = 1
      el.after(band)
    } else if (width < 4.5) {
      el.setAttribute('stroke', ink)
      el.setAttribute('stroke-width', Math.min(width, 2.4))
    } else if (/^#fff/.test(stroke)) el.remove()
    else {
      // 테두리 없이 굵은 색 선만 있던 줄기나 막대에는 테두리를 만들어 줍니다.
      const under = el.previousElementSibling
      if (under?.getAttribute('d') !== el.getAttribute('d')) {
        const edge = el.cloneNode()
        edge.setAttribute('stroke', ink)
        edge.setAttribute('stroke-width', width + 5)
        edge.dataset.edge = 1
        el.before(edge)
      }
      el.setAttribute('stroke', '#ffffff')
      el.dataset.band = 1
    }
  })
  picture.querySelectorAll('image').forEach((el) => {
    if (el.dataset.lineart) el.setAttribute('href', el.dataset.lineart)
    el.setAttribute('pointer-events', 'none')
  })
  return picture
}
const channel = (el) => (el.dataset.band ? 'stroke' : 'fill')
const paintable = (el) =>
  el instanceof SVGElement &&
  !el.closest('[data-mark], defs, .sh') &&
  (el.dataset.band || (el.hasAttribute('fill') && ![ink, 'none'].includes(el.getAttribute('fill'))))

export function coloring(ctx) {
  const { root, signal } = ctx
  const wanted = location.hash.split('/')[1]
  if (wanted === 'scene' && handoff.scene)
    return easel(ctx, 'scene', '친구 무대', handoff.scene, () => chooser(7))
  let first = load('mongle-paint-tab', 7)
  chooser(first in groups ? first : 7)

  async function chooser(group) {
    store('mongle-paint-tab', group)
    root.className = 'paint'
    root.innerHTML = `<div class="tabs scroll">${groupOrder.map((g) => `<button>${groups[g]}</button>`).join('')}</div><div class="sheets"></div>
      <div class="row"><button class="blank">빈 종이에 그리기</button>${handoff.scene ? '<button class="mine">내 친구 무대 칠하기</button>' : ''}</div>`
    const tabs = root.querySelectorAll('.tabs button')
    press(tabs, groupOrder.indexOf(group))
    tabs.forEach((b, i) => (b.onclick = () => chooser(groupOrder[i])))
    tabs[groupOrder.indexOf(group)].scrollIntoView({ block: 'nearest', inline: 'center' })
    const grid = root.querySelector('.sheets')
    sheets.forEach((sheet, i) => {
      if (sheet.group !== group) return
      const b = document.createElement('button')
      b.dataset.sheet = i
      b.innerHTML = picture(svg(sheet.draw(), '0 0 300 300', 3)) + `<span>${sheet.name}</span>`
      b.onclick = () => open(i)
      grid.append(b)
    })
    root.querySelector('.blank').onclick = () => open(BLANK)
    const mine = root.querySelector('.mine')
    if (mine)
      mine.onclick = () => easel(ctx, 'scene', '친구 무대', handoff.scene, () => chooser(group))
    try {
      const drafts = await listDrafts()
      if (signal.aborted) return
      grid
        .querySelectorAll('button')
        .forEach((b) => b.classList.toggle('started', drafts.includes(+b.dataset.sheet)))
    } catch {}
    function open(i) {
      const sheet = sheets[i]
      const list = sheet
        ? sheets.map((s, idx) => [s, idx]).filter(([s]) => s.group === sheet.group).map(([, idx]) => idx)
        : []
      const pos = list.indexOf(i)
      const nav =
        list.length > 1
          ? (dir) => open(list[(pos + dir + list.length) % list.length])
          : null
      easel(
        ctx,
        i,
        sheet?.name ?? '빈 종이',
        sheet ? sheet.draw() : box(-6, -6, 312, 312, 0, '#ffffff'),
        () => chooser(group),
        nav,
      )
    }
  }
}
async function easel({ root, tell, modal, ding, signal }, id, title, colored, back, nav = null) {
  window.scrollTo(0, 0)
  let color = palettes[0][1][0][1],
    tool = id === BLANK ? 1 : 0,
    shade = 0,
    width = 8,
    confined = true,
    sticker = stickerIds[0],
    stickerSize = 0.42
  let undone = [],
    done = [],
    serial = Date.now() % 1e6,
    view = { x: 0, y: 0, k: 1 },
    dirty
  const barRight = root.closest('.play')?.querySelector('.barRight')
  const clearTopPaint = () => barRight?.querySelectorAll('.paintTopAct').forEach((el) => el.remove())
  clearTopPaint()
  signal.addEventListener('abort', clearTopPaint, { once: true })
  root.className = 'paint easel'
  root.innerHTML = `<div class="board paper"></div>
    <div class="easelTop">
      <button class="prev sheetArrow" aria-label="이전 도안" ${nav ? '' : 'hidden'}>‹</button>
      <div class="sheetTitle"><b>${title}</b><div class="sheetLinks"><button class="back">도안 고르기</button><button class="sample">본보기</button></div></div>
      <button class="next sheetArrow" aria-label="다음 도안" ${nav ? '' : 'hidden'}>›</button>
    </div>
    <div class="kitBox"><div class="tools">${tools.map(([name, d]) => `<button aria-label="${name}">${svg(path(d, 'currentColor'), '0 0 100 100', 8)}<span>${name}</span></button>`).join('')}</div>
    <div class="options brush">${[4, 8, 14, 24].map((s, i) => `<button aria-label="굵기 ${i + 1}"><i style="width:${s * 0.8 + 4}px"></i></button>`).join('')}<button class="lock">선 밖으로 안 나가기</button></div>
    <div class="options size">${['작게', '보통', '크게'].map((s) => `<button>${s}</button>`).join('')}<small>붙인 스티커는 끌어서 옮겨요</small></div>
    <div class="options wipe"><button data-wipe="fill">색만</button><button data-wipe="line">크레용만</button><button data-wipe="stamp">스티커만</button><button data-wipe="all">모두 지우기</button></div>
    <div class="inks"><div class="options shades">${palettes.map(([name]) => `<button>${name}</button>`).join('')}</div><div class="palette"></div></div>
    <div class="stickers">${stickerIds.map((s) => `<button aria-label="${props[s].name} 스티커">${svg(art(s))}</button>`).join('')}</div>
    <div class="row finish"><button class="undo" aria-label="되돌리기">↶</button><button class="redo" aria-label="다시 하기">↷</button><button class="fit" hidden>원래 크기</button><button class="primary save">완성!</button></div></div>`
  const $ = (s) => root.querySelector(s),
    $$ = (s) => [...root.querySelectorAll(s)]
  const board = $('.paper')
  board.innerHTML = svg(colored, '0 0 300 300', 3)
  const fresh = outline(board.firstChild)
  fresh.insertAdjacentHTML('afterbegin', defs)
  fresh.setAttribute('viewBox', '0 0 300 300')
  let sheet = fresh
  if (id !== 'scene')
    try {
      const draft = await readDraft(id)
      if (signal.aborted || !board.isConnected) return
      if (draft) {
        const node = new DOMParser().parseFromString(draft.markup, 'image/svg+xml').documentElement
        if (node.nodeName === 'svg') sheet = document.importNode(node, true)
      }
    } catch {}
  board.replaceChildren(sheet)

  function keep() {
    clearTimeout(dirty)
    dirty = setTimeout(flush, 500)
  }
  function flush() {
    clearTimeout(dirty)
    dirty = null
    if (id === 'scene') return
    const copy = sheet.cloneNode(true)
    copy.setAttribute('viewBox', '0 0 300 300')
    writeDraft(id, new XMLSerializer().serializeToString(copy)).catch(() => {})
  }
  signal.addEventListener('abort', () => dirty && flush(), { once: true })
  const buttons = () => {
    $('.undo').disabled = !done.length
    $('.redo').disabled = !undone.length
  }
  function commit(redo, undo, already) {
    if (!already) redo()
    done.push({ redo, undo })
    if (done.length > 200) done.shift()
    undone = []
    buttons()
    keep()
  }
  $('.undo').onclick = () => {
    const step = done.pop()
    if (!step) return
    step.undo()
    undone.push(step)
    buttons()
    keep()
  }
  $('.redo').onclick = () => {
    const step = undone.pop()
    if (!step) return
    step.redo()
    done.push(step)
    buttons()
    keep()
  }
  $('.back').onclick = () => {
    if (dirty) flush()
    back()
  }
  if (nav) {
    $('.prev').onclick = () => {
      if (dirty) flush()
      nav(-1)
    }
    $('.next').onclick = () => {
      if (dirty) flush()
      nav(1)
    }
  }
  const isBlank = id === BLANK
  $('.sample').style.visibility = isBlank ? 'hidden' : ''
  $('.sample').onclick = () =>
    modal(
      `<h2>${title}</h2><div class="sample">${picture(svg(colored, '0 0 300 300', 3))}</div><p>꼭 똑같이 칠하지 않아도 좋아요!</p><button data-close>닫기</button>`,
    )

  const toolButtons = $$('.tools button')
  function mode(i) {
    tool = i
    press(toolButtons, i)
    $('.brush').hidden = i !== 1
    $('.size').hidden = i !== 2
    $('.wipe').hidden = i !== 3
    $('.inks').hidden = i > 1
    $('.stickers').hidden = i !== 2
    $('.lock').hidden = isBlank
  }
  toolButtons.forEach((b, i) => (b.onclick = () => mode(i)))
  function inks(i) {
    shade = i
    press($$('.shades button'), i)
    $('.palette').innerHTML = palettes[i][1]
      .map(
        ([name, value, hex], j) =>
          `<button aria-label="${name}" aria-pressed="${value === color}" ${hex ? `style="background:${hex}"` : ''}>${hex ? '' : `<svg viewBox="0 0 40 40"><defs>${fancy[j][1].replace(/id="fx/g, 'id="sw')}</defs><circle cx="20" cy="20" r="20" fill="url(#sw${j})"/></svg>`}</button>`,
      )
      .join('')
    $$('.palette button').forEach(
      (b, j) =>
        (b.onclick = () => {
          color = palettes[i][1][j][1]
          press($$('.palette button'), j)
        }),
    )
  }
  $$('.shades button').forEach((b, i) => (b.onclick = () => inks(i)))
  inks(0)
  const sizes = $$('.brush button').slice(0, 4)
  sizes.forEach(
    (b, i) =>
      (b.onclick = () => {
        width = [4, 8, 14, 24][i]
        press(sizes, i)
      }),
  )
  press(sizes, 1)
  const lock = $('.lock')
  lock.onclick = () => {
    confined = !confined
    lock.setAttribute('aria-pressed', confined)
  }
  lock.setAttribute('aria-pressed', confined)
  $$('.stickers button').forEach(
    (b, i, all) =>
      (b.onclick = () => {
        sticker = stickerIds[i]
        press(all, i)
      }),
  )
  press($$('.stickers button'), 0)
  $$('.size button').forEach(
    (b, i, all) =>
      (b.onclick = () => {
        stickerSize = [0.26, 0.42, 0.68][i]
        press(all, i)
      }),
  )
  press($$('.size button'), 1)
  $$('.wipe button').forEach((b) => (b.onclick = () => wipe(b.dataset.wipe)))
  function wipe(kind) {
    const marks = [...sheet.querySelectorAll('[data-mark]')].filter(
      (m) => kind === 'all' || m.dataset.mark === kind,
    )
    const fills =
      kind === 'all' || kind === 'fill'
        ? [...sheet.querySelectorAll('path,ellipse,rect,circle')].filter(
            (el) => paintable(el) && el.getAttribute(channel(el)) !== '#ffffff',
          )
        : []
    if (!marks.length && !fills.length) return tell('지울 것이 없어요')
    const places = marks.map((m) => [m, m.parentNode, m.nextSibling])
    const colors = fills.map((el) => [el, channel(el), el.getAttribute(channel(el))])
    commit(
      () => {
        marks.forEach((m) => m.remove())
        colors.forEach(([el, c]) => el.setAttribute(c, '#ffffff'))
      },
      () => {
        places.reverse().forEach(([m, p, next]) => p.insertBefore(m, next))
        places.reverse()
        colors.forEach(([el, c, v]) => el.setAttribute(c, v))
      },
    )
    tell('지웠어요. 되돌리기도 할 수 있어요')
  }

  // ---- 두 손가락으로 확대하고 한 손가락으로 그립니다 ----
  const fingers = new Map()
  let stroke = null,
    moving = null,
    pinch = null
  function look() {
    const size = 300 / view.k
    view.x = Math.max(0, Math.min(300 - size, view.x))
    view.y = Math.max(0, Math.min(300 - size, view.y))
    sheet.setAttribute('viewBox', `${view.x} ${view.y} ${size} ${size}`)
    $('.fit').hidden = view.k < 1.05
  }
  $('.fit').onclick = () => {
    view = { x: 0, y: 0, k: 1 }
    look()
  }
  const point = ({ clientX, clientY }) => {
    const r = board.getBoundingClientRect(),
      size = 300 / view.k
    return [
      view.x + ((clientX - r.left) / r.width) * size,
      view.y + ((clientY - r.top) / r.height) * size,
    ].map((v) => Math.round(v * 10) / 10)
  }
  const spread = () => {
    const [a, b] = [...fingers.values()]
    return {
      d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) || 1,
      clientX: (a.clientX + b.clientX) / 2,
      clientY: (a.clientY + b.clientY) / 2,
    }
  }
  function cancelStroke() {
    if (stroke) {
      stroke.group.remove()
      stroke = null
    }
    if (moving) {
      moving.el.setAttribute('transform', moving.from)
      moving = null
    }
  }
  // 별의 뾰족한 끝 사이처럼 빈 곳을 눌러도 스티커가 잡히도록 둘레까지 살핍니다.
  function nearStamp(x, y) {
    const reach = (18 * 300) / view.k / board.clientWidth
    return [...sheet.querySelectorAll('[data-mark=stamp]')].reverse().find((m) => {
      const [tx, ty, k] = m
        .getAttribute('transform')
        .match(/-?[\d.]+/g)
        .map(Number)
      return Math.hypot(x - tx, y - ty) < Math.max(k * 44, reach)
    })
  }
  board.onpointerdown = (e) => {
    fingers.set(e.pointerId, e)
    try {
      board.setPointerCapture(e.pointerId)
    } catch {}
    if (fingers.size === 2) {
      cancelStroke()
      const s = spread()
      pinch = { d: s.d, k: view.k, at: point(s) }
      return
    }
    if (fingers.size > 2) return
    const el = document.elementFromPoint(e.clientX, e.clientY)
    if (!el || !sheet.contains(el)) return
    const [x, y] = point(e),
      mark = (tool > 1 && nearStamp(x, y)) || el.closest('[data-mark]')
    if (tool === 3) {
      if (mark) {
        const parent = mark.parentNode,
          next = mark.nextSibling
        return commit(
          () => mark.remove(),
          () => parent.insertBefore(mark, next),
        )
      }
      return tint(el, '#ffffff')
    }
    if (tool === 2) {
      if (mark?.dataset.mark === 'stamp') {
        const [, tx, ty] = mark.getAttribute('transform').match(/translate\(([-\d.]+) ([-\d.]+)\)/)
        moving = {
          el: mark,
          from: mark.getAttribute('transform'),
          dx: x - tx,
          dy: y - ty,
          rest: mark.getAttribute('transform').replace(/translate\([^)]*\)/, ''),
        }
        return
      }
      sheet.insertAdjacentHTML(
        'beforeend',
        `<g data-mark="stamp" transform="translate(${x} ${y}) scale(${stickerSize})"><g transform="translate(-50 -50)">${art(sticker)}</g></g>`,
      )
      const placed = sheet.lastChild
      ding(620)
      return commit(
        () => sheet.append(placed),
        () => placed.remove(),
        true,
      )
    }
    if (tool === 1) return begin(el, x, y)
    tint(el, color)
  }
  function tint(el, value) {
    if (!paintable(el)) return
    const c = channel(el),
      old = el.getAttribute(c)
    if (old === value) return
    if (value !== '#ffffff') ding(560)
    commit(
      () => el.setAttribute(c, value),
      () => el.setAttribute(c, old),
    )
  }
  const matrix = (m) =>
    `matrix(${[m.a, m.b, m.c, m.d, m.e, m.f].map((v) => +v.toFixed(5)).join(' ')})`
  function begin(el, x, y) {
    const inside = confined && !isBlank
    let parent = sheet,
      before = null,
      clip = ''
    const group = document.createElementNS(sheet.namespaceURI, 'g')
    group.dataset.mark = 'line'
    if (inside) {
      // 크레용 선을 건드렸으면 그 선이 놓인 칸을 이어서 칠합니다.
      const drawn = el.closest('[data-mark="line"]')
      if (drawn) {
        el = drawn.previousElementSibling
        while (el?.dataset.mark) el = el.previousElementSibling
      }
      if (!el || !paintable(el)) return
      if (el.dataset.band) return tint(el, color)
      parent = el.parentNode
      before = el.nextElementSibling
      while (before?.dataset.mark) before = before.nextElementSibling
      const page = sheet.getScreenCTM()
      group.setAttribute('transform', matrix(parent.getScreenCTM().inverse().multiply(page)))
      const shape = el.cloneNode(false),
        cid = 'in' + ++serial
      ;['style', 'opacity', 'stroke', 'stroke-width'].forEach((a) => shape.removeAttribute(a))
      shape.setAttribute('transform', matrix(page.inverse().multiply(el.getScreenCTM())))
      group.innerHTML = `<clipPath id="${cid}">${new XMLSerializer().serializeToString(shape)}</clipPath>`
      clip = ` clip-path="url(#${cid})"`
    }
    group.insertAdjacentHTML(
      'beforeend',
      `<path d="M${x} ${y}l0.01 0" fill="none" stroke="${color}" stroke-width="${width}"${clip}/>`,
    )
    parent.insertBefore(group, before)
    stroke = { group, parent, before, line: group.lastChild, d: `M${x} ${y}`, last: [x, y] }
  }
  board.onpointermove = (e) => {
    if (!fingers.has(e.pointerId)) return
    fingers.set(e.pointerId, e)
    if (pinch && fingers.size === 2) {
      const s = spread(),
        r = board.getBoundingClientRect()
      view.k = Math.max(1, Math.min(4, (pinch.k * s.d) / pinch.d))
      const size = 300 / view.k
      view.x = pinch.at[0] - ((s.clientX - r.left) / r.width) * size
      view.y = pinch.at[1] - ((s.clientY - r.top) / r.height) * size
      return look()
    }
    const [x, y] = point(e)
    if (moving)
      return moving.el.setAttribute(
        'transform',
        `translate(${(x - moving.dx).toFixed(1)} ${(y - moving.dy).toFixed(1)})${moving.rest}`,
      )
    if (!stroke) return
    const [px, py] = stroke.last
    if (Math.hypot(x - px, y - py) < 1.2) return
    stroke.d += `Q${px} ${py} ${((px + x) / 2).toFixed(1)} ${((py + y) / 2).toFixed(1)}`
    stroke.last = [x, y]
    stroke.line.setAttribute('d', stroke.d + `L${x} ${y}`)
  }
  const lift = (e) => {
    fingers.delete(e.pointerId)
    if (fingers.size < 2) pinch = null
    if (stroke) {
      const { group, parent, before } = stroke
      stroke = null
      commit(
        () => parent.insertBefore(group, before),
        () => group.remove(),
        true,
      )
    }
    if (moving) {
      const { el, from } = moving,
        to = el.getAttribute('transform')
      moving = null
      if (from !== to)
        commit(
          () => el.setAttribute('transform', to),
          () => el.setAttribute('transform', from),
          true,
        )
    }
  }
  board.onpointerup = lift
  board.onpointercancel = lift
  board.onlostpointercapture = lift
  const saveButton = $('.save')
  saveButton.onclick = () => {
    const copy = sheet.cloneNode(true)
    copy.setAttribute('viewBox', '0 0 300 300')
    if (dirty) flush()
    saveWith({
      board: copy,
      kind: id === 'scene' ? 'scene' : 'paint',
      button: saveButton,
      tell,
      modal,
      ding,
    })
  }
  mode(tool)
  buttons()
}
