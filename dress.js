import { svg, path, ink } from './art.js'
import { art, props } from './props.js'
import { places } from './places.js'
import { friends as svgFriends, blank as blankSvg, drawDoll, dollSvg } from './doll.js'
import { CHIBI_CATS, CHIBI_WARDROBE } from './chibi-data.js'
import {
  loadChibiAssets,
  isChibi,
  defaultChibi,
  cleanChibi,
  randomChibi,
  drawChibi,
  hitChibi,
  thumbDataURL,
  renderChibiCanvas,
  renderChibiURL,
} from './chibi-render.js'
import { load, store, press, picture } from './kit.js'
import { saveWith, handoff } from './store.js'

const CLOSET = 'mongle-closet-v1',
  NOW = 'mongle-chibi-v1',
  STAGE = 'mongle-stage-v1'

const validLegacy = (o) => {
  if (!o || typeof o !== 'object' || !svgFriends.some(([id]) => id === o.who)) return null
  return { ...blankSvg(), ...o, wear: o.wear || {} }
}
const validFriend = (o) => (isChibi(o) ? cleanChibi(o) : validLegacy(o))
const myFriends = () =>
  (Array.isArray(load(CLOSET, [])) ? load(CLOSET, []) : []).map(validFriend).filter(Boolean)

const navBar = (i) =>
  `<div class="tabs areas">${[
    ['', '옷 입히기'],
    ['/friends', '내 친구들'],
    ['/stage', '그림 만들기'],
  ]
    .map(([p, n], j) => `<a href="#dress${p}" aria-current="${i === j}">${n}</a>`)
    .join('')}</div>`

export function dressUp(ctx) {
  const area = location.hash.split('/')[1]
  if (area === 'stage') return stage(ctx)
  if (area === 'friends') return crew(ctx)
  return wardrobe(ctx)
}

async function wardrobe(ctx) {
  const { root, tell, modal, ding, signal } = ctx
  let outfit = cleanChibi(load(NOW, null))
  let tab = 'top'
  let activeSlot = null
  let history = []

  const savedCount = () => myFriends().length
  const barRight = root.closest('.play')?.querySelector('.barRight')
  let stripBtn = null
  if (barRight) {
    barRight.querySelectorAll('.dressTopAct').forEach((el) => el.remove())
    barRight.insertAdjacentHTML(
      'afterbegin',
      `<button class="dressTopAct stripPill">다 벗기</button>`,
    )
    stripBtn = barRight.querySelector('.stripPill')
  }
  root.className = 'dress chibiRoom'
  root.innerHTML = `<div class="chibiLayout">
    <div class="chibiStageWrap">
      <div class="board chibiBoard">
        <canvas class="chibiCanvas" width="640" height="640" aria-label="옷입히기 인형"></canvas>
        <div class="chibiNudge" hidden>
          <button data-size="1.1" aria-label="크게">＋</button>
          <button data-size="0.91" aria-label="작게">－</button>
          <button data-size="0">제자리</button>
        </div>
      </div>
    </div>
    <div class="chibiPanel">
      <div class="chibiCats">
        ${CHIBI_CATS.map(([id, label]) => `<button data-cat="${id}">${label}</button>`).join('')}
        <button class="lucky">아무거나</button>
      </div>
      <div class="chibiActions">
        <small>입힌 옷은 인형 위에서 끌어서 위치를 맞춰요</small>
        <div class="chibiActionBtns">
          <button class="undo miniUndo" aria-label="되돌리기" disabled title="되돌리기">↶</button>
          <button class="keep">친구로 저장</button>
          <a class="toStage" href="#dress/stage">그림 만들기</a>
        </div>
      </div>
      <div class="chibiGrid" aria-label="옷 고르기"></div>
      <div class="chibiFootRow">
        <a class="toFriends" href="#dress/friends">내 친구들 보기${savedCount() ? ` (${savedCount()})` : ''}</a>
      </div>
    </div>
  </div>`

  const $ = (s) => root.querySelector(s),
    $$ = (s) => [...root.querySelectorAll(s)]
  const canvas = $('.chibiCanvas')
  const cctx = canvas.getContext('2d')
  const grid = $('.chibiGrid')
  const nudge = $('.chibiNudge')

  let loaded = false
  try {
    await loadChibiAssets()
    loaded = true
  } catch {
    if (!signal.aborted) tell('인형 그림을 불러오지 못했어요. 인터넷을 확인해 주세요')
    return
  }
  if (signal.aborted || !canvas.isConnected) return

  const updateUndo = () => {
    $('.undo').disabled = !history.length
  }
  const updateNudge = () => {
    nudge.hidden = !(activeSlot && outfit.wear[activeSlot] != null)
  }
  const show = (hl = null) => {
    if (!loaded) return
    drawChibi(cctx, outfit, { bg: true, highlight: hl })
    store(NOW, outfit)
    updateUndo()
    updateNudge()
  }
  const remember = (before = JSON.stringify(outfit)) => {
    history.push(before)
    if (history.length > 60) history.shift()
  }
  const edit = (fn) => {
    remember()
    fn()
    show()
    renderGrid()
  }

  function renderGrid() {
    $$('.chibiCats button[data-cat]').forEach((b) =>
      b.setAttribute('aria-pressed', b.dataset.cat === tab),
    )
    const items = CHIBI_WARDROBE[tab].items
    const worn = outfit.wear[tab]
    grid.innerHTML = items
      .map(
        (it, i) =>
          `<button data-idx="${i}" aria-label="${it.name}" aria-pressed="${worn === i}" title="${it.name}"><img src="${thumbDataURL(tab, i)}" alt="${it.name}" draggable="false"></button>`,
      )
      .join('')
    grid.querySelectorAll('button').forEach((b, i) => {
      b.onclick = () =>
        edit(() => {
          if (outfit.wear[tab] === i) {
            delete outfit.wear[tab]
            delete outfit.adj[tab]
            if (activeSlot === tab) activeSlot = null
          } else {
            outfit.wear[tab] = i
            delete outfit.adj[tab]
            if (tab === 'dress' || tab === 'idol') {
              delete outfit.wear.top
              delete outfit.wear.bottom
              delete outfit.adj.top
              delete outfit.adj.bottom
              const other = tab === 'dress' ? 'idol' : 'dress'
              delete outfit.wear[other]
              delete outfit.adj[other]
            } else if (tab === 'top' || tab === 'bottom') {
              delete outfit.wear.dress
              delete outfit.wear.idol
              delete outfit.adj.dress
              delete outfit.adj.idol
            } else if (tab === 'acc' && CHIBI_WARDROBE.acc.items[i]?.conflicts === 'headband') {
              delete outfit.wear.headband
              delete outfit.adj.headband
            } else if (
              tab === 'headband' &&
              outfit.wear.acc != null &&
              CHIBI_WARDROBE.acc.items[outfit.wear.acc]?.conflicts === 'headband'
            ) {
              delete outfit.wear.acc
              delete outfit.adj.acc
            }
            activeSlot = tab
          }
          ding(540)
        })
    })
  }

  $$('.chibiCats button[data-cat]').forEach((b) => {
    b.onclick = () => {
      tab = b.dataset.cat
      if (outfit.wear[tab] != null) activeSlot = tab
      renderGrid()
      updateNudge()
    }
  })

  $('.lucky').onclick = () => {
    remember()
    outfit = randomChibi()
    activeSlot = null
    ding(780)
    show()
    renderGrid()
  }

  const doStrip = () => {
    edit(() => {
      const keepHair = outfit.wear.hair ?? 0
      const onlyHair = Object.keys(outfit.wear).every((k) => k === 'hair')
      outfit.wear = onlyHair ? {} : { hair: keepHair }
      outfit.adj = {}
      activeSlot = null
    })
    tell('옷을 다 벗겼어요')
  }
  if (stripBtn) stripBtn.onclick = doStrip

  $('.undo').onclick = () => {
    if (!history.length) return
    outfit = cleanChibi(JSON.parse(history.pop()))
    activeSlot = null
    show()
    renderGrid()
  }

  nudge.querySelectorAll('button').forEach((b) => {
    b.onclick = () => {
      if (!activeSlot || outfit.wear[activeSlot] == null) return
      const factor = +b.dataset.size
      edit(() => {
        if (!factor) {
          delete outfit.adj[activeSlot]
        } else {
          const [dx = 0, dy = 0, sc = 1] = outfit.adj[activeSlot] || []
          outfit.adj[activeSlot] = [dx, dy, Math.max(0.55, Math.min(1.65, +(sc * factor).toFixed(3)))]
        }
      })
    }
  })

  // 인형 위에서 입힌 옷·머리띠·리본·소품을 바로 끌어 위치를 맞춥니다.
  let drag = null
  const pt640 = (e) => {
    const r = canvas.getBoundingClientRect()
    return [((e.clientX - r.left) / r.width) * 640, ((e.clientY - r.top) / r.height) * 640]
  }
  canvas.onpointerdown = (e) => {
    if (!e.isPrimary) return
    const [x, y] = pt640(e)
    const hit = hitChibi(outfit, x, y)
    if (!hit) {
      activeSlot = null
      show()
      return
    }
    try {
      canvas.setPointerCapture(e.pointerId)
    } catch {}
    const [dx = 0, dy = 0, sc = 1] = outfit.adj[hit] || []
    drag = {
      slot: hit,
      x,
      y,
      dx,
      dy,
      sc,
      before: JSON.stringify(outfit),
      moved: false,
    }
    activeSlot = hit
    if (tab !== hit) {
      tab = hit
      renderGrid()
    }
    show(hit)
  }
  canvas.onpointermove = (e) => {
    if (!drag || !e.isPrimary) return
    const [x, y] = pt640(e)
    if (!drag.moved && Math.hypot(x - drag.x, y - drag.y) < 5) return
    drag.moved = true
    const clamp = (v) => Math.max(-220, Math.min(220, Math.round(v)))
    outfit.adj[drag.slot] = [clamp(drag.dx + (x - drag.x)), clamp(drag.dy + (y - drag.y)), drag.sc]
    drawChibi(cctx, outfit, { bg: true, highlight: drag.slot })
  }
  canvas.onpointerup = canvas.onpointercancel = (e) => {
    if (!drag || !e.isPrimary) return
    const { moved, before } = drag
    drag = null
    if (moved) remember(before)
    show()
  }

  $('.keep').onclick = async () => {
    const list = myFriends()
    if (list.length >= 24) return tell('친구가 24명이에요. 내 친구들에서 정리해 주세요')
    const snapshot = cleanChibi(JSON.parse(JSON.stringify(outfit)))
    list.push(snapshot)
    if (!store(CLOSET, list)) return tell('저장 공간을 확인해 주세요')
    $('.toFriends').textContent = `내 친구들 보기 (${list.length})`
    ding(870)
    const preview = await renderChibiURL(snapshot, { size: 420, bg: true })
    if (signal.aborted) return
    const d = modal(
      `<h2>내 친구가 됐어요!</h2><div class="friendCard chibiPreview"><img src="${preview}" alt="내 친구"></div><div class="row"><button data-close>더 꾸미기</button><button class="saveAlbum">작품 저장</button><a class="primary" href="#dress/stage">그림 만들기</a></div>`,
    )
    d.querySelector('.saveAlbum').onclick = async (ev) => {
      const cv = await renderChibiCanvas(snapshot, { size: 900, bg: true })
      saveWith({ board: cv, kind: 'friend', button: ev.currentTarget, tell, modal, ding })
    }
  }

  show()
  renderGrid()
}

async function crew({ root, modal, tell, ding, signal }) {
  const list = myFriends()
  root.className = 'dress'
  root.innerHTML =
    navBar(1) +
    (list.length
      ? '<p>친구를 누르면 옷을 갈아입히거나 그림 만들기에 세울 수 있어요</p><div class="crew"></div>'
      : '<p style="margin-top:24px">옷 입히기에서 친구를 꾸미고<br>‘친구로 저장’을 눌러 보세요!</p><a class="primary button" href="#dress">옷 입히기로</a>')
  if (!list.length) return
  const grid = root.querySelector('.crew')
  if (list.some(isChibi)) {
    try {
      await loadChibiAssets()
    } catch {}
  }
  if (signal.aborted || !grid.isConnected) return

  for (let i = 0; i < list.length; i++) {
    const o = list[i]
    const b = document.createElement('button')
    if (isChibi(o)) {
      const url = await renderChibiURL(o, { size: 300, bg: true })
      if (signal.aborted) return
      b.innerHTML = `<img class="pic chibiThumb" src="${url}" alt="내 친구 ${i + 1}" draggable="false">`
    } else {
      b.innerHTML = picture(dollSvg(o), '내 친구 ' + (i + 1))
    }
    grid.append(b)
    b.onclick = async () => {
      const cardHtml = isChibi(o)
        ? `<img src="${await renderChibiURL(o, { size: 420, bg: true })}" alt="내 친구">`
        : dollSvg(o)
      if (signal.aborted) return
      const d = modal(
        `<div class="friendCard chibiPreview">${cardHtml}</div><div class="row"><button class="remove">보내기</button>${isChibi(o) ? '<button class="wear">갈아입히기</button>' : ''}<button class="savePic">작품 저장</button><button class="primary go">그림 만들기</button></div><button data-close>닫기</button>`,
      )
      const wear = d.querySelector('.wear')
      if (wear)
        wear.onclick = () => {
          store(NOW, o)
          location.hash = '#dress'
        }
      d.querySelector('.savePic').onclick = async (ev) => {
        const board = isChibi(o)
          ? await renderChibiCanvas(o, { size: 900, bg: true })
          : new DOMParser().parseFromString(dollSvg(o), 'image/svg+xml').documentElement
        saveWith({ board, kind: 'friend', button: ev.currentTarget, tell, modal, ding })
      }
      d.querySelector('.go').onclick = () => {
        const s = readStage()
        if (s.items.filter((t) => t.doll).length >= 5)
          return tell('무대에는 다섯 명까지 설 수 있어요')
        s.items.push({ doll: o, x: 110 + (s.items.length % 4) * 60, y: 256, k: 0.56, flip: 1 })
        store(STAGE, s)
        location.hash = '#dress/stage'
      }
      const bye = d.querySelector('.remove')
      bye.onclick = () => {
        if (bye.dataset.sure) {
          store(
            CLOSET,
            myFriends().filter((_, j) => j !== i),
          )
          d.close()
          crew({ root, modal, tell, ding, signal })
        } else {
          bye.dataset.sure = 1
          bye.textContent = '정말 보낼까요?'
        }
      }
    }
  }
}

function readStage() {
  const s = load(STAGE, null)
  const good = (t) =>
    t &&
    [t.x, t.y, t.k].every(Number.isFinite) &&
    Math.abs(t.flip) === 1 &&
    (t.doll || props[t.prop])
  return {
    place: places[s?.place] ? s.place : 22,
    items: (Array.isArray(s?.items) ? s.items : [])
      .filter(good)
      .map((t) => (t.doll ? { ...t, doll: validFriend(t.doll) } : t))
      .filter((t) => !('doll' in t) || t.doll)
      .slice(0, 40),
  }
}

async function stage(ctx) {
  const { root, tell, modal, ding, signal } = ctx
  let state = readStage(),
    chosen = -1,
    tab = 0

  const playTitle = root.closest('.play')?.querySelector('.bar h1')
  if (playTitle) playTitle.textContent = '그림 꾸미기'
  root.className = 'dress stageView'
  root.closest('.play').classList.add('room')
  root.innerHTML = `<div class="fitting onStage">
    <div class="mirror">
      <div class="board theater"></div>
      <div class="selected stageFloat" hidden>
        <button data-do="big" aria-label="크게">＋</button>
        <button data-do="small" aria-label="작게">－</button>
        <button data-do="flip">뒤집기</button>
        <button data-do="front">앞으로</button>
        <button data-do="out">그림에서 빼기</button>
      </div>
    </div>
    <div class="wardrobe stageDock">
      <div class="stageBar">
        <div class="tabs stageTabs"><button>배경</button><button>친구</button><button>소품</button></div>
        <a class="addNewFriend" href="#dress">+ 새 친구</a>
      </div>
      <div class="items"></div>
      <div class="stageCta">
        <button class="primary toPaint">밑그림 완성! 색칠하러 가기</button>
        <button class="save">작품 저장</button>
      </div>
    </div>
  </div>`

  const $ = (s) => root.querySelector(s),
    board = $('.theater')

  try {
    await loadChibiAssets()
  } catch {}
  if (signal.aborted || !board.isConnected) return

  const urlMap = new Map()
  async function ensureUrls(lineart = false) {
    for (const t of state.items) {
      if (!t.doll || !isChibi(t.doll)) continue
      const key = JSON.stringify([t.doll, lineart])
      if (!urlMap.has(key)) {
        urlMap.set(key, await renderChibiURL(t.doll, { size: 440, bg: false, lineart }))
      }
    }
  }

  function itemMarkup(t, lineart = false) {
    if (t.prop) {
      return `<g transform="translate(${t.x} ${t.y}) scale(${t.k * t.flip} ${t.k})"><g transform="translate(-50 -50)">${art(t.prop)}</g></g>`
    }
    if (isChibi(t.doll)) {
      const colorUrl = urlMap.get(JSON.stringify([t.doll, false])) || ''
      const lineUrl = lineart ? urlMap.get(JSON.stringify([t.doll, true])) || colorUrl : ''
      const extra = lineart ? ` data-lineart="${lineUrl}"` : ''
      return `<g transform="translate(${t.x} ${t.y}) scale(${t.k * t.flip} ${t.k})"><image href="${colorUrl}" x="-185" y="-215" width="370" height="370"${extra}/></g>`
    }
    return `<g transform="translate(${t.x} ${t.y}) scale(${t.k * t.flip} ${t.k})"><g transform="translate(-150 -165)">${drawDoll(t.doll)}</g></g>`
  }

  const scene = (lineart = false) =>
    places[state.place].draw(state.items.map((t) => itemMarkup(t, lineart)).join(''))

  async function show() {
    await ensureUrls(false)
    if (signal.aborted || !board.isConnected) return
    board.innerHTML = svg(
      places[state.place].draw(
        state.items.map((t, i) => `<g data-item="${i}">${itemMarkup(t, false)}</g>`).join(''),
      ),
      '0 0 400 400',
      2.4,
    )
    $('.selected').hidden = chosen < 0
    if (chosen >= 0) {
      const g = board.querySelector(`[data-item="${chosen}"]`)
      if (g) {
        const b = g.getBBox()
        board.firstChild.insertAdjacentHTML(
          'beforeend',
          `<g class="frame" pointer-events="none"><rect x="${b.x - 4}" y="${b.y - 4}" width="${b.width + 8}" height="${b.height + 8}" rx="10" fill="none" stroke="#fff" stroke-width="5"/><rect x="${b.x - 4}" y="${b.y - 4}" width="${b.width + 8}" height="${b.height + 8}" rx="10" fill="none" stroke="#ff7897" stroke-width="2.4" stroke-dasharray="8 6"/></g>`,
        )
      }
    }
    store(STAGE, state)
  }

  function add(item) {
    if (state.items.length >= 40) return tell('무대가 꽉 찼어요!')
    state.items.push(item)
    chosen = state.items.length - 1
    ding(640)
    show()
  }

  async function list() {
    press([...root.querySelectorAll('.stageTabs button')], tab)
    const el = $('.items')
    el.className = 'items ' + ['scenes', 'dolls', 'things'][tab]
    if (tab === 0) {
      el.innerHTML = places
        .map(
          (p, i) =>
            `<button aria-pressed="${i === state.place}">${picture(svg(p.draw(), '0 0 400 400', 2.8))}<span>${p.name}</span></button>`,
        )
        .join('')
      el.querySelectorAll('button').forEach(
        (b, i, all) =>
          (b.onclick = () => {
            state.place = i
            press([...all], i)
            show()
          }),
      )
    } else if (tab === 1) {
      const crowd = [cleanChibi(load(NOW, null)), ...myFriends()]
      const cards = await Promise.all(
        crowd.map(async (o, i) =>
          isChibi(o)
            ? `<button><img class="pic chibiThumb" src="${await renderChibiURL(o, { size: 220, bg: true })}" alt="친구" draggable="false"><span>${i ? '내 친구 ' + i : '지금 친구'}</span></button>`
            : `<button>${picture(dollSvg(o))}<span>${i ? '내 친구 ' + i : '지금 친구'}</span></button>`,
        ),
      )
      if (signal.aborted || !el.isConnected) return
      el.innerHTML = cards.join('')
      el.querySelectorAll('button').forEach(
        (b, i) =>
          (b.onclick = () => {
            const n = state.items.filter((t) => t.doll).length
            if (n >= 5) return tell('무대에는 다섯 명까지 설 수 있어요')
            add({ doll: crowd[i], x: 96 + ((n * 74) % 240), y: 256, k: 0.56, flip: 1 })
          }),
      )
    } else {
      const ids = Object.keys(props)
      el.innerHTML = ids
        .map((id) => `<button aria-label="${props[id].name}">${svg(art(id))}</button>`)
        .join('')
      el.querySelectorAll('button').forEach(
        (b, i) => (b.onclick = () => add({ prop: ids[i], x: 200, y: 200, k: 0.5, flip: 1 })),
      )
    }
  }

  root.querySelectorAll('.stageTabs button').forEach(
    (b, i) =>
      (b.onclick = () => {
        tab = i
        list()
      }),
  )
  root.querySelectorAll('.selected button').forEach(
    (b) =>
      (b.onclick = () => {
        const t = state.items[chosen]
        if (!t) return
        const act = b.dataset.do
        if (act === 'big') t.k = Math.min(1.5, t.k * 1.15)
        if (act === 'small') t.k = Math.max(0.2, t.k / 1.15)
        if (act === 'flip') t.flip *= -1
        if (act === 'front') {
          state.items.push(...state.items.splice(chosen, 1))
          chosen = state.items.length - 1
        }
        if (act === 'out') {
          state.items.splice(chosen, 1)
          chosen = -1
        }
        show()
      }),
  )

  let drag = null
  const point = (e) => {
    const r = board.firstChild.getBoundingClientRect()
    return [((e.clientX - r.left) / r.width) * 400, ((e.clientY - r.top) / r.height) * 400]
  }
  board.onpointerdown = (e) => {
    if (!e.isPrimary) return
    const g = e.target.closest('[data-item]')
    chosen = g ? +g.dataset.item : -1
    if (g) {
      const [x, y] = point(e),
        t = state.items[chosen]
      drag = { dx: x - t.x, dy: y - t.y, x: t.x, y: t.y }
      try {
        board.setPointerCapture(e.pointerId)
      } catch {}
    }
    show()
  }
  board.onpointermove = (e) => {
    if (!drag || !e.isPrimary) return
    const [x, y] = point(e),
      t = state.items[chosen]
    t.x = Math.round(Math.max(0, Math.min(400, x - drag.dx)))
    t.y = Math.round(Math.max(0, Math.min(400, y - drag.dy)))
    const shift = `translate(${t.x - drag.x} ${t.y - drag.y})`
    board.querySelector(`[data-item="${chosen}"]`)?.setAttribute('transform', shift)
    board.querySelector('.frame')?.setAttribute('transform', shift)
  }
  board.onpointerup = board.onpointercancel = () => {
    if (drag) show()
    drag = null
  }

  $('.toPaint').onclick = async () => {
    if (!state.items.length) return tell('먼저 친구나 소품을 올려 주세요')
    await ensureUrls(false)
    await ensureUrls(true)
    handoff.scene = `<g transform="scale(.75)">${scene(true)}</g>`
    location.hash = '#paint/scene'
  }
  $('.save').onclick = async () => {
    await ensureUrls(false)
    saveWith({
      board: new DOMParser().parseFromString(svg(scene(false), '0 0 400 400', 2.4), 'image/svg+xml')
        .documentElement,
      kind: 'scene',
      button: $('.save'),
      tell,
      modal,
      ding,
    })
  }

  if (!state.items.length)
    state.items.push({ doll: cleanChibi(load(NOW, null)), x: 200, y: 256, k: 0.58, flip: 1 })
  await show()
  await list()
}
