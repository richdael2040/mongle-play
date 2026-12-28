import { svg, at, path, box, heart } from './art.js'
import { art, props } from './props.js'
import { places } from './places.js'
import {
  closet,
  slots,
  movable,
  dyes,
  hairDyes,
  hairs,
  prints,
  skins,
  looks,
  friends,
  blank,
  drawDoll,
  dollSvg,
  garmentIcon,
  headIcon,
  hairIcon,
  randomOutfit,
  zoomOf,
} from './doll.js'
import { load, store, press, fitIcons, picture, record, records, range } from './kit.js'
import { saveWith, handoff } from './store.js'

const CLOSET = 'mongle-closet-v1',
  NOW = 'mongle-outfit-v1',
  STAGE = 'mongle-stage-v1'
const missions = [
  ['picnic', '햇살 좋은 날, 소풍 가요', '도시락 들고 뛰어놀기 딱 좋아!'],
  ['rain', '비가 주룩주룩 와요', '물웅덩이도 무섭지 않아!'],
  ['party', '친구 생일 파티에 가요', '파티의 주인공 같아!'],
  ['winter', '눈싸움하러 나가요', '코끝까지 따뜻하겠다!'],
  ['beach', '바닷가로 물놀이 가요', '파도야, 기다려!'],
  ['sport', '운동회 달리기 선수예요', '일등으로 달릴 수 있겠어!'],
  ['magic', '마법 학교 첫날이에요', '수리수리 마수리, 멋지다!'],
  ['stage', '무대에서 공연해요', '조명이 저절로 켜지겠어!'],
  ['camp', '숲속으로 캠핑 가요', '모닥불 앞에서 만나!'],
  ['sleep', '포근하게 잘 시간이에요', '벌써 하품이 나와. 잘 자!'],
  ['work', '멋진 일을 하는 어른이 돼요', '오늘도 잘 부탁해!'],
  ['cook', '맛있는 요리를 만들어요', '벌써 맛있는 냄새가 나!'],
]
const labels = {
  who: '친구',
  face0: '표정',
  hair: '머리',
  ...Object.fromEntries(slots.map((s) => [s, closet[s][0]])),
}
const tabs = [
  'who',
  'face0',
  'hair',
  'top',
  'bottom',
  'suit',
  'outer',
  'socks',
  'shoes',
  'hat',
  'face',
  'neck',
  'back',
  'hand',
]
const valid = (o) => {
  const base = blank()
  if (!o || typeof o !== 'object' || !friends.some(([id]) => id === o.who)) return base
  const clean = { ...base, ...o, wear: {} }
  if (!looks.some(([id]) => id === clean.look)) clean.look = 'round'
  for (const [k, n] of [
    ['skin', skins.length],
    ['mouth', 4],
    ['hair', hairs.length],
    ['hairDye', hairDyes.length],
  ])
    if (!(clean[k] >= 0 && clean[k] < n)) clean[k] = 0
  for (const s of slots) {
    const w = o.wear?.[s]
    if (
      Array.isArray(w) &&
      closet[s][1][w[0]] &&
      dyes[w[1] ?? 0] &&
      prints[w[2] ?? 0] &&
      w.every(Number.isFinite)
    )
      clean.wear[s] = w
  }
  return clean
}
const myFriends = () => (Array.isArray(load(CLOSET, [])) ? load(CLOSET, []) : []).map(valid)

export function dressUp(ctx) {
  const { root, tell, modal, ding } = ctx
  let outfit = valid(load(NOW, null)),
    tab = 'top',
    history = []
  const area = location.hash.split('/')[1]
  if (area === 'stage') return stage(ctx)
  if (area === 'friends') return crew(ctx)

  const nav = navBar(0)
  root.innerHTML = `${nav}<div class="fitting"><div class="mirror"><div class="board doll"></div>
    <div class="sideTools"><button class="undo" aria-label="되돌리기">↶</button><button class="lucky">깜짝<br>코디</button><button class="mission">옷<br>미션</button><button class="strip" aria-label="모두 벗기">비우기</button></div>
    <div class="nudge" hidden><button data-size="1.12" aria-label="크게">＋</button><button data-size="0.89" aria-label="작게">－</button><button data-size="0" aria-label="제자리로">제자리</button><small>인형 위에서 끌면 움직여요</small></div></div>
    <div class="wardrobe"><div class="tabs scroll">${tabs.map((t) => `<button data-tab="${t}">${labels[t]}</button>`).join('')}</div><div class="items"></div><div class="dyes"></div><div class="prints"></div>
    <div class="row finish"><button class="keep">내 친구로 저장</button><button class="primary save">작품 저장</button></div></div></div>`
  const $ = (s) => root.querySelector(s),
    $$ = (s) => [...root.querySelectorAll(s)]
  const board = $('.doll')
  const view = '-10 -66 320 456'
  const show = () => {
    board.innerHTML = svg(backdrop() + drawDoll(outfit), view, 3.2)
    store(NOW, outfit)
    $('.undo').disabled = !history.length
  }
  const backdrop = () =>
    box(-90, -80, 480, 480, 0, '#efe6ff') +
    `<g stroke="none">${range(24)
      .map((i) =>
        at(
          (i % 6) * 70 - 60 + (Math.floor(i / 6) % 2) * 34,
          Math.floor(i / 6) * 84 - 40,
          0.14,
          heart.replace('#ff8194', '#fff'),
        ),
      )
      .join('')}</g>` +
    path('M-90 340Q150 306 400 340V420H-90Z', '#d7c4f7') +
    `<ellipse class="sh" stroke="none" cx="150" cy="378" rx="92" ry="12" fill="#b89fe6"/>`
  const change = (edit) => {
    history.push(JSON.stringify(outfit))
    if (history.length > 60) history.shift()
    edit()
    show()
    drawItems()
  }
  $('.undo').onclick = () => {
    outfit = JSON.parse(history.pop())
    show()
    drawItems()
  }
  $('.lucky').onclick = () => {
    change(() => (outfit = randomOutfit(outfit.who)))
    ding(780)
  }
  $('.strip').onclick = () => change(() => (outfit.wear = {}))

  function drawItems() {
    const items = $('.items'),
      dye = $('.dyes'),
      print = $('.prints')
    const scroll = items.scrollLeft
    press($$('.tabs button'), tabs.indexOf(tab))
    dye.innerHTML = print.innerHTML = ''
    const worn = outfit.wear[tab]
    $('.nudge').hidden = !movable.includes(tab) || !worn
    let cells = []
    if (tab === 'who')
      cells = friends.map(([id, name]) => [
        name,
        headIcon(id),
        outfit.who === id,
        () => (outfit.who = id),
      ])
    else if (tab === 'face0') {
      cells = looks.map(([id, name]) => [
        name,
        svg(
          outfit.who === 'kid'
            ? drawDoll({ ...outfit, look: id, wear: {} })
            : drawDoll({ ...outfit, look: id, wear: {} }),
          '40 0 220 200',
          4,
        ),
        outfit.look === id,
        () => (outfit.look = id),
      ])
      if (outfit.who === 'kid')
        cells.push(
          ...range(4).map((i) => [
            ['방긋', '활짝', '빙그레', '오!'][i],
            svg(drawDoll({ ...outfit, mouth: i, wear: {} }), '90 100 120 100', 3),
            outfit.mouth === i,
            () => (outfit.mouth = i),
          ]),
        )
    } else if (tab === 'hair') {
      if (outfit.who === 'kid')
        cells = hairs.map(([name], i) => [
          name,
          hairIcon(i, outfit.hairDye),
          outfit.hair === i,
          () => (outfit.hair = i),
        ])
    } else {
      const [, c = 0, p = 0] = worn || []
      cells = [
        ['없음', '', !worn, () => delete outfit.wear[tab]],
        ...closet[tab][1].map((g, i) => [
          g.name,
          worn?.[0] === i
            ? garmentIcon(tab, i, c, p)
            : garmentIcon(tab, i, (i * 5 + 1) % dyes.length),
          worn?.[0] === i,
          () => {
            const old = outfit.wear[tab]
            if (old?.[0] === i) return
            outfit.wear[tab] = [i, (i * 5 + 1) % dyes.length, 0, ...(old || []).slice(3)]
            if (tab === 'suit') {
              delete outfit.wear.top
              delete outfit.wear.bottom
            }
            if (tab === 'top' || tab === 'bottom') delete outfit.wear.suit
          },
        ]),
      ]
    }
    items.innerHTML = cells.length
      ? cells
          .map(
            ([name, icon, on]) =>
              `<button aria-pressed="${on}" aria-label="${name}">${icon || '<b>✕</b>'}<span>${name}</span></button>`,
          )
          .join('')
      : '<p>동물 친구는 머리 모양 대신 모자를 골라 보세요!</p>'
    items.querySelectorAll('button').forEach((b, i) => (b.onclick = () => change(cells[i][3])))
    if (!['who', 'face0', 'hair'].includes(tab)) fitIcons(items)
    items.scrollLeft = scroll
    const swatches = (el, list, current, set) => {
      el.innerHTML = list
        .map(
          ([name, hex]) =>
            `<button aria-label="${name}" aria-pressed="${name === current}" style="background:${hex}"></button>`,
        )
        .join('')
      el.querySelectorAll('button').forEach((b, i) => (b.onclick = () => change(() => set(i))))
    }
    if ((tab === 'who' || tab === 'face0') && outfit.who === 'kid')
      swatches(
        dye,
        skins.map((c, i) => ['살빛 ' + (i + 1), c]),
        '살빛 ' + (outfit.skin + 1),
        (i) => (outfit.skin = i),
      )
    if (tab === 'hair' && outfit.who === 'kid')
      swatches(dye, hairDyes, hairDyes[outfit.hairDye][0], (i) => (outfit.hairDye = i))
    if (worn && !(tab === 'hand' && worn[0] < 16)) {
      swatches(dye, dyes, dyes[worn[1]][0], (i) => (outfit.wear[tab][1] = i))
      print.innerHTML = prints
        .map((n, i) => `<button aria-pressed="${worn[2] === i}">${n}</button>`)
        .join('')
      print
        .querySelectorAll('button')
        .forEach((b, i) => (b.onclick = () => change(() => (outfit.wear[tab][2] = i))))
    }
  }
  $$('.tabs button').forEach(
    (b) =>
      (b.onclick = () => {
        tab = b.dataset.tab
        $('.items').scrollLeft = 0
        drawItems()
        b.scrollIntoView({ block: 'nearest', inline: 'center' })
      }),
  )
  $$('.nudge button').forEach(
    (b) =>
      (b.onclick = () =>
        change(() => {
          const w = outfit.wear[tab],
            size = +b.dataset.size
          outfit.wear[tab] = size
            ? [
                w[0],
                w[1],
                w[2],
                w[3] || 0,
                w[4] || 0,
                Math.max(0.5, Math.min(1.8, (w[5] || 1) * size)),
              ]
            : w.slice(0, 3)
        })),
  )
  let drag = null
  board.onpointerdown = (e) => {
    const w = outfit.wear[tab]
    if (!e.isPrimary || !movable.includes(tab) || !w) return
    board.setPointerCapture(e.pointerId)
    drag = {
      x: e.clientX,
      y: e.clientY,
      dx: w[3] || 0,
      dy: w[4] || 0,
      before: JSON.stringify(outfit),
      moved: false,
    }
  }
  board.onpointermove = (e) => {
    if (!drag || !e.isPrimary) return
    const unit = 320 / board.firstChild.getBoundingClientRect().width / zoomOf(tab),
      w = outfit.wear[tab]
    const limit = (v, m) => Math.max(-m, Math.min(m, Math.round(v)))
    outfit.wear[tab] = [
      w[0],
      w[1],
      w[2],
      limit(drag.dx + (e.clientX - drag.x) * unit, 130),
      limit(drag.dy + (e.clientY - drag.y) * unit, 170),
      w[5] || 1,
    ]
    drag.moved = true
    show()
  }
  board.onpointerup = board.onpointercancel = () => {
    if (drag?.moved) history.push(drag.before)
    drag = null
    $('.undo').disabled = !history.length
  }
  $('.keep').onclick = () => {
    const list = myFriends()
    if (list.length >= 24) return tell('친구가 24명이에요. 내 친구들에서 정리해 주세요')
    list.push(outfit)
    if (!store(CLOSET, list)) return tell('저장 공간을 확인해 주세요')
    ding(870)
    modal(
      `<h2>내 친구가 됐어요!</h2><div class="friendCard">${dollSvg(outfit)}</div><div class="row"><button data-close>더 꾸미기</button><a class="primary" href="#dress/stage">무대로 가기</a></div>`,
    )
  }
  $('.save').onclick = () =>
    saveWith({
      board: new DOMParser().parseFromString(
        svg(backdrop() + drawDoll(outfit), '-78 -66 456 456', 3.2),
        'image/svg+xml',
      ).documentElement,
      kind: 'friend',
      button: $('.save'),
      tell,
      modal,
      ding,
    })
  $('.mission').onclick = () => {
    const done = records('dress')
    const d = modal(
      `<h2>옷 미션</h2><p>어울리는 옷과 소품을 세 가지 이상 골라요</p><div class="missions">${missions.map(([id, name]) => `<button>${name}<small>${'♥'.repeat(done[id] || 0)}${'♡'.repeat(3 - (done[id] || 0))}</small></button>`).join('')}</div><button data-close>닫기</button>`,
    )
    d.querySelectorAll('.missions button').forEach(
      (b, i) =>
        (b.onclick = () => {
          d.close()
          startMission(missions[i])
        }),
    )
  }
  function startMission([id, name, praise]) {
    root.querySelector('.missionBar')?.remove()
    $('.fitting').insertAdjacentHTML(
      'beforebegin',
      `<div class="missionBar"><span>${name}</span><button class="primary">다 입었어요</button></div>`,
    )
    root.querySelector('.missionBar button').onclick = () => {
      const match = Object.entries(outfit.wear).filter(([s, w]) =>
        closet[s][1][w[0]].tags.split(' ').includes(id),
      )
      const hearts = Math.min(3, match.length)
      if (hearts > (records('dress')[id] || 0)) record('dress', { [id]: hearts })
      if (hearts === 3) ding(900)
      const ideas = slots
        .flatMap((s) =>
          closet[s][1].filter((g) => g.tags.split(' ').includes(id)).map((g) => g.name),
        )
        .slice(0, 5)
      const d = modal(
        `<h2>${'♥'.repeat(hearts)}${'♡'.repeat(3 - hearts)}</h2><div class="friendCard">${dollSvg(outfit)}</div><p>${hearts === 3 ? praise : `이런 것도 어울려요: ${ideas.join(', ')}`}</p><div class="row"><button data-close>더 꾸미기</button><button class="primary">미션 끝내기</button></div>`,
      )
      d.querySelector('.primary').onclick = () => {
        d.close()
        root.querySelector('.missionBar')?.remove()
      }
    }
  }
  show()
  drawItems()
}
const navBar = (i) =>
  `<div class="tabs areas">${[
    ['', '옷장'],
    ['/friends', '내 친구들'],
    ['/stage', '친구 무대'],
  ]
    .map(([p, n], j) => `<a href="#dress${p}" aria-current="${i === j}">${n}</a>`)
    .join('')}</div>`

function crew({ root, modal, tell }) {
  const list = myFriends()
  root.innerHTML =
    navBar(1) +
    (list.length
      ? '<p>친구를 누르면 옷을 갈아입히거나 무대에 세울 수 있어요</p><div class="crew"></div>'
      : `<div class="friendCard">${dollSvg(randomOutfit())}</div><p>옷장에서 친구를 꾸미고<br>‘내 친구로 저장’을 눌러 보세요!</p><a class="primary button" href="#dress">옷장으로</a>`)
  const grid = root.querySelector('.crew')
  list.forEach((o, i) => {
    const b = document.createElement('button')
    b.innerHTML = picture(dollSvg(o), '내 친구 ' + (i + 1))
    grid.append(b)
    b.onclick = () => {
      const d = modal(
        `<div class="friendCard">${dollSvg(o)}</div><div class="row"><button class="remove">보내기</button><button class="wear">갈아입히기</button><button class="primary go">무대에 세우기</button></div><button data-close>닫기</button>`,
      )
      d.querySelector('.wear').onclick = () => {
        store(NOW, o)
        location.hash = '#dress'
      }
      d.querySelector('.go').onclick = () => {
        const s = readStage()
        if (s.items.filter((t) => t.doll).length >= 5)
          return tell('무대에는 다섯 명까지 설 수 있어요')
        s.items.push({ doll: o, x: 120 + (s.items.length % 4) * 56, y: 262, k: 0.5, flip: 1 })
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
          crew({ root, modal, tell })
        } else {
          bye.dataset.sure = 1
          bye.textContent = '정말 보낼까요?'
        }
      }
    }
  })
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
      .map((t) => (t.doll ? { ...t, doll: valid(t.doll) } : t))
      .slice(0, 40),
  }
}
export const stageItem = (t) =>
  `<g transform="translate(${t.x} ${t.y}) scale(${t.k * t.flip} ${t.k})">${t.doll ? `<g transform="translate(-150 -165)">${drawDoll(t.doll)}</g>` : `<g transform="translate(-50 -50)">${art(t.prop)}</g>`}</g>`
function stage(ctx) {
  const { root, tell, modal, ding } = ctx
  let state = readStage(),
    chosen = -1,
    tab = 0
  root.innerHTML = `${navBar(2)}<div class="fitting"><div class="mirror"><div class="board theater"></div><div class="selected"><button data-do="big">크게</button><button data-do="small">작게</button><button data-do="flip">뒤집기</button><button data-do="front">앞으로</button><button data-do="out">빼기</button></div></div>
    <div class="wardrobe"><div class="tabs stageTabs"><button>배경</button><button>친구</button><button>소품</button></div><div class="items"></div><div class="row finish"><button class="toPaint">색칠하러 가기</button><button class="primary save">작품 저장</button></div></div></div>`
  const $ = (s) => root.querySelector(s),
    board = $('.theater')
  const scene = () => places[state.place].draw(state.items.map(stageItem).join(''))
  function show() {
    board.innerHTML = svg(
      places[state.place].draw(
        state.items.map((t, i) => `<g data-item="${i}">${stageItem(t)}</g>`).join(''),
      ),
      '0 0 400 400',
      2.8,
    )
    const bar = root.querySelectorAll('.selected button')
    bar.forEach((b) => (b.disabled = chosen < 0))
    if (chosen >= 0) {
      const g = board.querySelector(`[data-item="${chosen}"]`),
        b = g.getBBox()
      board.firstChild.insertAdjacentHTML(
        'beforeend',
        `<rect x="${b.x - 4}" y="${b.y - 4}" width="${b.width + 8}" height="${b.height + 8}" rx="10" fill="none" stroke="#fff" stroke-width="5" pointer-events="none"/><rect x="${b.x - 4}" y="${b.y - 4}" width="${b.width + 8}" height="${b.height + 8}" rx="10" fill="none" stroke="#ff7897" stroke-width="2.4" stroke-dasharray="8 6" pointer-events="none"/>`,
      )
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
  function list() {
    press([...root.querySelectorAll('.stageTabs button')], tab)
    const el = $('.items')
    el.className = 'items ' + ['scenes', 'dolls', ''][tab]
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
      const crowd = [valid(load(NOW, null)), ...myFriends()]
      el.innerHTML = crowd
        .map(
          (o, i) =>
            `<button>${picture(dollSvg(o))}<span>${i ? '내 친구 ' + i : '지금 친구'}</span></button>`,
        )
        .join('')
      el.querySelectorAll('button').forEach(
        (b, i) =>
          (b.onclick = () => {
            const n = state.items.filter((t) => t.doll).length
            if (n >= 5) return tell('무대에는 다섯 명까지 설 수 있어요')
            add({ doll: crowd[i], x: 90 + ((n * 78) % 260), y: 262, k: 0.5, flip: 1 })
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
        if (act === 'big') t.k = Math.min(1.6, t.k * 1.15)
        if (act === 'small') t.k = Math.max(0.16, t.k / 1.15)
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
      drag = { dx: x - t.x, dy: y - t.y }
      board.setPointerCapture(e.pointerId)
    }
    show()
  }
  board.onpointermove = (e) => {
    if (!drag || !e.isPrimary) return
    const [x, y] = point(e),
      t = state.items[chosen]
    t.x = Math.round(Math.max(0, Math.min(400, x - drag.dx)))
    t.y = Math.round(Math.max(0, Math.min(400, y - drag.dy)))
    show()
  }
  board.onpointerup = board.onpointercancel = () => (drag = null)
  $('.toPaint').onclick = () => {
    if (!state.items.length) return tell('먼저 친구나 소품을 올려 주세요')
    handoff.scene = `<g transform="scale(.75)">${scene()}</g>`
    location.hash = '#paint/scene'
  }
  $('.save').onclick = () =>
    saveWith({
      board: new DOMParser().parseFromString(svg(scene(), '0 0 400 400', 2.8), 'image/svg+xml')
        .documentElement,
      kind: 'scene',
      button: $('.save'),
      tell,
      modal,
      ding,
    })
  if (!state.items.length)
    state.items.push({ doll: valid(load(NOW, null)), x: 200, y: 262, k: 0.56, flip: 1 })
  show()
  list()
}
