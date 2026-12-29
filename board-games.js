// 미로찾기, 그림 퍼즐, 짝 맞추기
import { svg, at, path, box, star } from './art.js'
import { art, props } from './props.js'
import { animalHead, dollSvg, closet, garmentIcon, dyes } from './doll.js'
import { isChibi, loadChibiAssets, renderChibiURL, thumbDataURL } from './chibi-render.js'
import { CHIBI_WARDROBE } from './chibi-data.js'
import { places } from './places.js'
import { friends, sprite } from './pet-friends.js'
import {
  range,
  shuffle,
  pick,
  seeded,
  levels,
  press,
  records,
  record,
  starRow,
  countStars,
  totalStars,
  picture,
  load,
  fitIcons,
} from './kit.js'
import { loadPictures } from './store.js'

// ---------- 미로 ----------
// 모양이 있는 칸(#)만 길이 됩니다. 단계마다 여덟 문제이고, 문제 번호가 같으면 길도 같습니다.
const shapes = {
  네모: (n) => range(n).map(() => '#'.repeat(n)),
  마름모: (n) =>
    range(n).map((y) =>
      range(n)
        .map((x) => (Math.abs(x - (n - 1) / 2) + Math.abs(y - (n - 1) / 2) <= n * 0.62 ? '#' : '.'))
        .join(''),
    ),
  동그라미: (n) =>
    range(n).map((y) =>
      range(n)
        .map((x) => (Math.hypot(x - (n - 1) / 2, y - (n - 1) / 2) <= n * 0.53 ? '#' : '.'))
        .join(''),
    ),
  도넛: (n) =>
    range(n).map((y) =>
      range(n)
        .map((x) => {
          const d = Math.max(Math.abs(x - (n - 1) / 2), Math.abs(y - (n - 1) / 2))
          return d < n * 0.14 ? '.' : '#'
        })
        .join(''),
    ),
  하트: (n) =>
    ({
      6: '##..## ###### ###### ###### .####. ..##..',
      9: '.##...##. ####.#### ######### ######### ######### .#######. ..#####.. ...###... ....#....',
      12: '.###....###. #####..##### ############ ############ ############ ############ ############ .##########. ..########.. ...######... ....####.... .....##.....',
    })[n].split(' '),
  십자: (n) => {
    const c = Math.floor(n * 0.29)
    return range(n).map((y) =>
      range(n)
        .map((x) => ((x < c || x >= n - c) && (y < c || y >= n - c) ? '.' : '#'))
        .join(''),
    )
  },
  계단: (n) =>
    range(n).map((y) =>
      range(n)
        .map((x) => (x - y > n * 0.5 || y - x > n * 0.5 ? '.' : '#'))
        .join(''),
    ),
  고양이: (n) =>
    range(n).map((y) => {
      const ear = n / 3
      if (y < Math.floor(n / 4)) return '#'.repeat(ear) + '.'.repeat(n - ear * 2) + '#'.repeat(ear)
      return y === n - 1 ? '.' + '#'.repeat(n - 2) + '.' : '#'.repeat(n)
    }),
}
const shapeNames = Object.keys(shapes)
const travellers = [
  ['rabbit', 'carrot'],
  ['bear', 'honey'],
  ['chick', 'corn'],
  ['gecko', 'peach'],
  ['puppy', 'ball'],
  ['kitty', 'fish'],
  ['capy', 'tangerine'],
  ['piggy', 'strawberry'],
  ['cow', 'clover'],
]
const calls = {
  rabbit: '토끼가',
  bear: '곰이',
  chick: '병아리가',
  gecko: '게코가',
  puppy: '강아지가',
  kitty: '고양이가',
  capy: '카피바라가',
  piggy: '돼지가',
  cow: '소가',
}
export function makeMaze(level, index) {
  const n = [6, 9, 12][level],
    grid = shapes[shapeNames[index % shapeNames.length]](n),
    random = seeded(level * 100 + index + 17)
  const open = (i) => i >= 0 && i < n * n && grid[Math.floor(i / n)][i % n] === '#'
  const near = (i) =>
    [i - 1, i + 1, i - n, i + n].filter((j) => open(j) && Math.abs((j % n) - (i % n)) < 2)
  const cells = range(n * n).filter(open),
    edges = Object.fromEntries(cells.map((i) => [i, []]))
  const stack = [cells[Math.floor(random() * cells.length)]],
    seen = new Set(stack)
  while (stack.length) {
    const i = stack.at(-1),
      next = pick(
        near(i).filter((j) => !seen.has(j)),
        random,
      )
    if (next === undefined) {
      stack.pop()
      continue
    }
    edges[i].push(next)
    edges[next].push(i)
    seen.add(next)
    stack.push(next)
  }
  const walk = (from) => {
    const before = { [from]: null },
      queue = [from]
    for (const i of queue)
      for (const j of edges[i])
        if (!(j in before)) {
          before[j] = i
          queue.push(j)
        }
    return { before, last: queue.at(-1) }
  }
  // 가장 멀리 떨어진 두 칸이 출발과 도착입니다.
  const start = walk(cells[0]).last,
    { last: goal } = walk(start)
  const route = (a, b) => {
    const { before } = walk(a),
      list = []
    for (let i = b; i !== null; i = before[i]) list.unshift(i)
    return list
  }
  const main = new Set(route(start, goal))
  const ends = shuffle(
    cells.filter((i) => edges[i].length === 1 && !main.has(i)),
    random,
  )
  return {
    n,
    cells: cells.filter((i) => seen.has(i)),
    edges,
    start,
    goal,
    route,
    gems: ends.slice(0, 3),
  }
}
export function maze(ctx) {
  const { root, ding, modal } = ctx
  let level = 0,
    current = 0
  play(0)
  function play(index) {
    current = index
    window.scrollTo(0, 0)
    root.className = 'maze'
    const done = records('maze')
    const m = makeMaze(level, index),
      { n, edges, start, goal } = m
    const [who, food] = travellers[(index + level * 3) % travellers.length]
    const center = (i) => [(i % n) * 100 + 50, Math.floor(i / n) * 100 + 50]
    const inside = new Set(m.cells)
    const walls = m.cells
      .map((i) => {
        const x = (i % n) * 100,
          y = Math.floor(i / n) * 100,
          has = (j) => inside.has(j) && edges[i].includes(j)
        return (
          (i % n && has(i - 1) ? '' : `M${x} ${y}v100`) +
          (has(i - n) ? '' : `M${x} ${y}h100`) +
          (i % n < n - 1 && has(i + 1) ? '' : `M${x + 100} ${y}v100`) +
          (has(i + n) ? '' : `M${x} ${y + 100}h100`)
        )
      })
      .join('')
    const floor = m.cells
      .map((i) => `M${(i % n) * 100} ${Math.floor(i / n) * 100}h100v100h-100Z`)
      .join('')
    let trail = [start],
      got = new Set(),
      helped = false,
      finished = false,
      hint = '',
      timer
    const lvLabel = ['쉬움', '보통', '어려움'][level]
    root.innerHTML = `<div class="mazeControls">
      <div class="mazeLevels levels">${['쉬움', '보통', '어려움'].map((lb, i) => `<button aria-pressed="${i === level}">${lb}</button>`).join('')}</div>
      <div class="mazeNums numberGrid">${range(8)
        .map((i) => {
          const cleared = Boolean(done[level * 8 + i])
          return `<button aria-pressed="${i === index}" title="${shapeNames[i]} 미로">${i + 1}${cleared ? '<i>★</i>' : ''}</button>`
        })
        .join('')}</div>
      <div class="stageHead mazeSub"><span>${calls[who]} ${props[food].name}까지 손가락으로 길을 그려요</span><span class="gems"></span></div>
    </div>
    <div class="board mazeBoard"></div>
    <div class="mazeBottom">
      <div class="row mazeTools">
        <button class="backstep mazeActErase">지우기</button>
        <button class="hint mazeActHint">힌트</button>
        <button class="nextMaze mazeActNext">다음 ›</button>
      </div>
      <div class="row arrows">${['←', '↑', '↓', '→'].map((s, i) => `<button aria-label="${['왼쪽', '위', '아래', '오른쪽'][i]}">${s}</button>`).join('')}</div>
    </div>`
    root.querySelectorAll('.mazeLevels button').forEach(
      (b, i) =>
        (b.onclick = () => {
          level = i
          play(0)
        }),
    )
    root.querySelectorAll('.mazeNums button').forEach((b, i) => (b.onclick = () => play(i)))
    const board = root.querySelector('.board'),
      size = n * 100 + 40
    board.innerHTML = svg(
      `<path d="${floor}" fill="#ffffff" stroke="none"/><path class="hintLine" fill="none" stroke="#ffb300" stroke-width="20" stroke-dasharray="6 34"/><path class="trail" fill="none" stroke="#ff7aa8" stroke-width="28" stroke-linejoin="round" stroke-linecap="round"/><path d="${walls}" fill="none" stroke="#2c221e" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/><g class="gemsOn"></g>${at(center(goal)[0] - 38, center(goal)[1] - 38, 0.76, art(food))}<g class="walker"><circle class="walkerHalo" cx="0" cy="0" r="42" fill="#ff7aa838" stroke="#ff7aa8" stroke-width="4" stroke-dasharray="10 8"/><g transform="translate(-44 -46) scale(.44) translate(-50 -16)">${animalHead(who)}</g></g>`,
      `-20 -20 ${size} ${size}`,
      7,
    )
    const draw = () => {
      const [x, y] = center(trail.at(-1))
      board.querySelector('.walker').setAttribute('transform', `translate(${x} ${y})`)
      board
        .querySelector('.trail')
        .setAttribute('d', 'M' + trail.map((i) => center(i).join(' ')).join('L'))
      board.querySelector('.hintLine').setAttribute('d', hint)
      board.querySelector('.gemsOn').innerHTML = m.gems
        .filter((g) => !got.has(g))
        .map((g) => at(center(g)[0] - 26, center(g)[1] - 26, 0.52, star))
        .join('')
      root.querySelector('.gems').innerHTML = `${lvLabel} ${index + 1}/8 · ★ ${got.size}/${m.gems.length}`
    }
    function move(j) {
      const here = trail.at(-1)
      if (finished || !edges[here].includes(j)) return false
      if (trail.at(-2) === j) trail.pop()
      else trail.push(j)
      if (m.gems.includes(j) && !got.has(j)) {
        got.add(j)
        ding(820)
      } else ding(500 + (trail.length % 8) * 24)
      if (j === goal) {
        finished = true
        const old = records('maze')[level * 8 + index] || 0
        const bits = old | 1 | (got.size === m.gems.length ? 2 : 0) | (helped ? 0 : 4)
        record('maze', { [level * 8 + index]: bits })
        draw()
        const d = modal(
          `<div class="prize">${starRow(bits)}</div><h2>${props[food].name} 찾기 성공!</h2><p>${countStars(bits) === 3 ? '별 세 개를 모두 받았어요!' : '별 조각을 다 모으고, 힌트 없이도 도전해 봐!'}</p><div class="row"><button data-close>돌아보기</button><button class="again">한 번 더</button><button class="primary">다음 미로</button></div>`,
        )
        d.querySelector('.again').onclick = () => {
          d.close()
          play(index)
        }
        d.querySelector('.primary').onclick = () => {
          d.close()
          if (index === 7) level = (level + 1) % 3
          play((index + 1) % 8)
        }
        return true
      }
      draw()
      return true
    }
    // 벽은 절대 통과/우회 점프하지 않고, 열린 통로만 따라 손가락에 부드럽게 반응합니다 (iOS Safari 터치 완벽 대응).
    function follow(clientX, clientY, isTap = false) {
      if (finished) return
      const r = board.firstChild.getBoundingClientRect()
      if (!r.width || !r.height) return
      const gx = (((clientX - r.left) / r.width) * size - 20) / 100
      const gy = (((clientY - r.top) / r.height) * size - 20) / 100
      const cx = Math.max(0, Math.min(n - 1, Math.floor(gx)))
      const cy = Math.max(0, Math.min(n - 1, Math.floor(gy)))
      const target = cx + cy * n
      const here0 = trail.at(-1)
      const hx0 = here0 % n,
        hy0 = Math.floor(here0 / n)

      if (inside.has(target) && target !== here0) {
        const steps = m.route(here0, target)
        const pathLen = steps.length - 1
        const manhattan = Math.abs(cx - hx0) + Math.abs(cy - hy0)
        // 벽을 우회하지 않는 순수 열린 직선/ㄱ자 길(실제 경로 길이 === 맨해튼 거리, 최대 6칸)만 바로 이동!
        // 벽 너머의 칸은 반드시 pathLen > manhattan 이므로 절대 벽을 뚫거나 넘어가지 않습니다.
        if (pathLen >= 1 && pathLen <= 6 && pathLen === manhattan) {
          steps.slice(1).every(move)
          return
        }
      }

      // 드래그 중 손가락이 통로 벽에 살짝 스쳤을 때: 캐릭터 바로 옆(1.75칸 이내)의 열린 길 1칸만 손가락 방향으로 부드럽게 이동!
      let moved = false
      if (!isTap) {
        const here = trail.at(-1)
        const hx = (here % n) + 0.5,
          hy = Math.floor(here / n) + 0.5
        const vx = gx - hx,
          vy = gy - hy
        const d0 = Math.hypot(vx, vy)
        if (d0 >= 0.42 && d0 <= 1.75) {
          let best = -1,
            bestD = d0 - 0.12
          for (const nb of edges[here]) {
            const nx = (nb % n) + 0.5,
              ny = Math.floor(nb / n) + 0.5
            const dx = nx - hx,
              dy = ny - hy
            // 손가락 방향과 같은 쪽으로 열린 문만 통과 (벽 쪽으로 밀 때 옆길로 새지 않음)
            const dot = (vx * dx + vy * dy) / d0
            const d1 = Math.hypot(gx - nx, gy - ny)
            if (dot >= 0.45 && d1 < bestD) {
              bestD = d1
              best = nb
            }
          }
          if (best >= 0 && move(best)) moved = true
        }
      }
      // 벽 너머를 톡 눌러 막혔을 때는 캐릭터 링이 반짝여 현재 위치를 알려 줍니다
      if (isTap && !moved) {
        const halo = board.querySelector('.walkerHalo')
        if (halo) {
          halo.classList.remove('ping')
          void halo.offsetWidth
          halo.classList.add('ping')
        }
      }
    }
    let drawing = false
    let activeTouchId = null
    let lastTouchAt = 0
    board.onpointerdown = (e) => {
      // iOS Safari가 touchstart를 이미 처리한 직후의 중복 pointerdown만 건너뜀 (터치 이벤트 없는 포인터 기기도 모두 작동!)
      if (e.pointerType === 'touch' && Date.now() - lastTouchAt < 800) return
      if (!e.isPrimary) return
      drawing = true
      try {
        board.setPointerCapture(e.pointerId)
      } catch {}
      follow(e.clientX, e.clientY, true)
    }
    board.onpointermove = (e) => {
      if (e.pointerType === 'touch' && Date.now() - lastTouchAt < 800) return
      if (drawing && e.isPrimary) follow(e.clientX, e.clientY, false)
    }
    board.onpointerup = board.onpointercancel = () => (drawing = false)
    board.addEventListener(
      'touchstart',
      (e) => {
        if (!e.changedTouches.length) return
        e.preventDefault()
        lastTouchAt = Date.now()
        const t = e.changedTouches[0]
        activeTouchId = t.identifier
        drawing = true
        follow(t.clientX, t.clientY, true)
      },
      { passive: false },
    )
    board.addEventListener(
      'touchmove',
      (e) => {
        if (!drawing) return
        e.preventDefault()
        lastTouchAt = Date.now()
        const t = [...e.touches].find((x) => x.identifier === activeTouchId) || e.touches[0]
        if (t) follow(t.clientX, t.clientY, false)
      },
      { passive: false },
    )
    const endTouch = (e) => {
      lastTouchAt = Date.now()
      if ([...e.changedTouches].some((x) => x.identifier === activeTouchId)) {
        drawing = false
        activeTouchId = null
      }
    }
    board.addEventListener('touchend', endTouch, { passive: true })
    board.addEventListener('touchcancel', endTouch, { passive: true })
    root
      .querySelectorAll('.arrows button')
      .forEach((b, i) => (b.onclick = () => move(trail.at(-1) + [-1, -n, n, 1][i])))
    root.querySelector('.nextMaze').onclick = () => {
      if (current === 7) level = (level + 1) % 3
      play((current + 1) % 8)
    }
    root.querySelector('.backstep').onclick = () => {
      if (finished || trail.length < 2) return
      trail = [start]
      got = new Set()
      draw()
    }
    root.querySelector('.hint').onclick = () => {
      if (finished) return
      helped = true
      hint =
        'M' +
        m
          .route(trail.at(-1), goal)
          .slice(0, 4 + level * 3)
          .map((i) => center(i).join(' '))
          .join('L')
      draw()
      clearTimeout(timer)
      timer = setTimeout(() => {
        hint = ''
        if (board.isConnected) draw()
      }, 3500)
    }
    draw()
  }
}

// ---------- 그림 퍼즐 ----------
const journeys = friends.map(({ species }, i) => ({
  key: 'j' + i,
  name: species + ' 여행',
  art: `<span class="postcard journey journey-${i}"></span>`,
}))
let scenery
const placeCards = () =>
  (scenery ??= places.map((p, i) => ({
    key: 'p' + i,
    name: p.name,
    art: picture(svg(p.draw(), '0 0 400 400', 2.8)).replace('class="pic"', 'class="postcard"'),
  })))
export async function puzzle({ root, modal, signal, tell, ding }) {
  let pictures,
    collection = 0,
    level = load('mongle-puzzle-level', 0)
  const names = () => [
    `준비된 그림 ${journeys.length}`,
    `몽글 마을 ${placeCards().length}`,
    `내 작품 ${pictures ? pictures.length : 0}`,
  ]
  const lists = () => [journeys, placeCards(), pictures]
  function choose(index) {
    collection = index
    window.scrollTo(0, 0)
    const list = lists()[index],
      best = records('puzzle')
    root.innerHTML = `<div class="tabs collections">${names().map((n) => `<button>${n}</button>`).join('')}</div><div class="pictureList"></div>`
    const tabs = root.querySelectorAll('.collections button')
    press(tabs, index)
    tabs.forEach((b, i) => (b.onclick = () => choose(i)))
    const grid = root.querySelector('.pictureList')
    if (!list) return (grid.textContent = '그림을 불러오는 중…')
    if (!list.length) return (grid.innerHTML = '<a href="#paint">색칠하고 작품 저장하기</a>')
    grid.innerHTML = list
      .map(
        ({ art, name, key }) => `<button>${art}<span>${name}</span>${starRow(best[key])}</button>`,
      )
      .join('')
    grid.querySelectorAll('button').forEach((b, i) => (b.onclick = () => play(list[i])))
  }
  function play({ art, name, key }) {
    window.scrollTo(0, 0)
    levels(
      root,
      ['4조각', '9조각', '16조각', '25조각'],
      (area, now, restart) => {
        level = now
        try {
          localStorage.setItem('mongle-puzzle-level', now)
        } catch {}
        const n = now + 2
        let tiles = shuffle(range(n * n))
        const solved = () => tiles.every((t, i) => t === i)
        while (tiles.filter((t, i) => t === i).length > n - 2) tiles = shuffle(tiles)
        let moves = 0,
          first = null,
          drag = null
        area.innerHTML = `<p>조각을 끌거나 두 조각을 눌러 자리를 바꿔 봐! <b class="moves">0번</b></p><div class="board tiles jigsaw"></div><div class="row puzzleTools"><button>그림 고르기</button><button>힌트</button><button>완성 그림</button></div>`
        const board = area.querySelector('.tiles'),
          [back, hint, full] = area.querySelectorAll('.puzzleTools button')
        board.style.setProperty('--n', n)
        back.onclick = () => choose(collection)
        full.onclick = () =>
          modal(`<h2>${name}</h2><div class="sample">${art}</div><button data-close>닫기</button>`)
        board.innerHTML = range(n * n)
          .map(
            (i) =>
              `<button aria-label="${i + 1}번 자리"><span class="piece">${art}</span></button>`,
          )
          .join('')
        const cells = [...board.children]
        function draw() {
          cells.forEach((c, i) => {
            const t = tiles[i],
              piece = c.firstChild
            piece.style.left = `-${(t % n) * 100}%`
            piece.style.top = `-${Math.floor(t / n) * 100}%`
            c.dataset.tile = t
            c.classList.toggle('right', t === i)
            c.classList.toggle('selected', first === i)
            c.classList.remove('pairHint')
            c.style.transform = ''
          })
          area.querySelector('.moves').textContent = moves + '번'
        }
        function swap(a, b) {
          if (a === b || tiles[a] === a || tiles[b] === b) return
          ;[tiles[a], tiles[b]] = [tiles[b], tiles[a]]
          moves++
          first = null
          const fixed = [a, b].filter((i) => tiles[i] === i).length
          if (fixed) ding(640 + fixed * 90)
          draw()
          if (!solved()) return
          board.classList.add('solved')
          hint.disabled = true
          const bits = (records('puzzle')[key] || 0) | [1, 2, 4, 4][now]
          if (!key.startsWith('w')) record('puzzle', { [key]: bits })
          ding(880)
          const d = modal(
            `<div class="sample">${art}</div><h2>${moves}번 만에 완성!</h2><div class="row"><button data-close>돌아보기</button><button class="other">다른 그림</button><button class="primary">${now < 3 ? '더 잘게' : '한 번 더'}</button></div>`,
          )
          d.querySelector('.other').onclick = () => {
            d.close()
            choose(collection)
          }
          d.querySelector('.primary').onclick = () => {
            d.close()
            now < 3 ? root.querySelectorAll('.levels button')[now + 1].click() : restart()
          }
        }
        const cellAt = (x, y, skip) =>
          cells.findIndex((c, k) => {
            if (k === skip) return false
            const r = c.getBoundingClientRect()
            return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom
          })
        function tap(i) {
          if (solved()) return
          if (tiles[i] === i) return tell('이 조각은 벌써 제자리야!')
          if (first === null) {
            first = i
            draw()
          } else if (first === i) {
            first = null
            draw()
          } else swap(first, i)
        }
        cells.forEach((c, i) => {
          c.onpointerdown = (e) => {
            if (!e.isPrimary || solved()) return
            drag = { i, x: e.clientX, y: e.clientY, moved: false }
            try {
              c.setPointerCapture(e.pointerId)
            } catch {}
          }
          c.onpointermove = (e) => {
            if (!drag || drag.i !== i || tiles[i] === i) return
            const dx = e.clientX - drag.x,
              dy = e.clientY - drag.y
            if (!drag.moved && Math.hypot(dx, dy) < 8) return
            drag.moved = true
            c.classList.add('dragging')
            c.style.transform = `translate(${dx}px, ${dy}px) scale(1.04)`
          }
          const drop = (e) => {
            if (!drag || drag.i !== i) return
            const { moved } = drag
            drag = null
            c.classList.remove('dragging')
            c.style.transform = ''
            if (!moved) return
            c.dataset.dragged = 1
            setTimeout(() => delete c.dataset.dragged, 60)
            const to = e.type === 'pointerup' ? cellAt(e.clientX, e.clientY, i) : -1
            if (to >= 0 && tiles[to] === to && to !== i) tell('그 자리는 이미 맞았어!')
            else if (to >= 0) swap(i, to)
          }
          c.onpointerup = c.onpointercancel = drop
          c.onclick = () => !c.dataset.dragged && tap(i)
        })
        hint.onclick = () => {
          const i = first !== null ? first : tiles.findIndex((v, j) => v !== j)
          if (i < 0) return
          first = i
          draw()
          cells[tiles.indexOf(i)].classList.add('pairHint')
          tell('초록 테두리 조각과 바꿔 봐!')
        }
        draw()
      },
      Math.min(3, Math.max(0, +level || 0)),
    )
  }
  const requested = location.hash.split('/')[1]
  choose(requested ? 2 : 0)
  try {
    const works = await loadPictures(signal)
    if (signal.aborted) return
    pictures = works.map(({ id, url }, i) => ({
      id,
      key: 'w' + id,
      name: '내 그림 ' + (works.length - i),
      art: `<img class="postcard" alt="" src="${url}" draggable="false">`,
    }))
  } catch {
    if (signal.aborted) return
    pictures = []
    tell('저장된 그림을 불러올 수 없어요')
  }
  if (collection === 2 && root.querySelector('.pictureList')) {
    const item = pictures.find((p) => String(p.id) === requested)
    if (item) play(item)
    else choose(2)
  } else {
    const tab2 = root.querySelectorAll('.collections button')[2]
    if (tab2) tab2.textContent = `내 작품 ${pictures.length}`
  }
}

// ---------- 짝 맞추기 (원본 스타일: 일러스트 소품 · 아이돌 옷 · 내 작품·친구 · 동물) ----------
export async function memory({ root, modal, ding, signal, tell }) {
  const pack = (ids) => ids.split(' ').map((id) => svg(art(id)))
  const imgTag = (url, alt = '') => `<img src="${url}" alt="${alt}" draggable="false">`
  let chibiReady = false
  try {
    await loadChibiAssets()
    chibiReady = true
  } catch {}
  if (signal.aborted) return

  const chibiThumbs = (pairs) =>
    chibiReady
      ? pairs.map(([cat, i]) => imgTag(thumbDataURL(cat, i), CHIBI_WARDROBE[cat].items[i].name))
      : pack('crown bow star heart ribbon flower')

  const cutePropsDeck = () =>
    chibiThumbs([
      ['headband', 0],
      ['headband', 6],
      ['headband', 3],
      ['headband', 4],
      ['ribbon', 0],
      ['ribbon', 1],
      ['ribbon', 3],
      ['ribbon', 5],
      ['shoes', 0],
      ['shoes', 1],
      ['acc', 2],
      ['acc', 5],
    ])
  const idolDeck = () =>
    chibiThumbs([
      ['idol', 0],
      ['idol', 1],
      ['idol', 2],
      ['idol', 3],
      ['idol', 4],
      ['idol', 5],
      ['idol', 6],
      ['idol', 7],
      ['idol', 8],
      ['dress', 0],
      ['dress', 1],
      ['dress', 3],
    ])
  const myWorksDeck = async () => {
    const list = []
    try {
      const works = await loadPictures(signal)
      works.forEach(({ url }) => list.push(imgTag(url, '내 작품')))
    } catch {}
    const saved = Array.isArray(load('mongle-closet-v1', []))
      ? load('mongle-closet-v1', [])
      : []
    for (const o of saved) {
      try {
        if (isChibi(o)) {
          const url = await renderChibiURL(o, { size: 240, bg: true })
          list.push(imgTag(url, '내 친구'))
        } else {
          list.push(picture(dollSvg(o)))
        }
      } catch {}
    }
    return list
  }
  const animalDeck = () => friends.map((_, i) => sprite(i))

  const decks = [
    { id: 'props', name: '귀여운 소품', desc: '왕관, 리본, 요술봉…', bg: '#ffe4db', load: cutePropsDeck },
    { id: 'idol', name: '아이돌 옷', desc: '반짝반짝 무대 옷', bg: '#e8e1ff', load: idolDeck },
    { id: 'mine', name: '내 작품·친구', desc: '내가 만든 그림·친구로 해요', bg: '#fff1c4', load: myWorksDeck },
    { id: 'pets', name: '귀여운 동물', desc: '게코, 강아지, 고양이…', bg: '#d7f5ea', load: animalDeck },
  ]

  let activeDeck = 0,
    cards = cutePropsDeck()

  async function pickDeck() {
    window.scrollTo(0, 0)
    root.className = 'pairs'
    const myItems = await myWorksDeck()
    if (signal.aborted) return
    const previews = [
      cutePropsDeck().slice(0, 3),
      idolDeck().slice(0, 3),
      myItems.length
        ? [...myItems.slice(0, 3), ...cutePropsDeck().slice(0, Math.max(0, 3 - myItems.length))]
        : [
            chibiReady ? imgTag(thumbDataURL('ribbon', 0)) : svg(art('bow')),
            chibiReady ? imgTag(thumbDataURL('acc', 2)) : svg(art('heart')),
            chibiReady ? imgTag(thumbDataURL('headband', 4)) : svg(art('star')),
          ],
      animalDeck().slice(0, 3),
    ]
    const mineDesc = myItems.length
      ? `내가 만든 그림·친구 ${myItems.length}개로 해요`
      : '색칠이나 옷입히기 후 즐길 수 있어요'
    root.innerHTML = `<p class="deckAsk">어떤 카드로 할까요?</p><div class="deckList">${decks
      .map(
        (d, i) =>
          `<button class="deckCard" style="--deck:${d.bg}" data-deck="${i}"><span class="deckThumbs">${previews[i].map((h) => `<i>${h}</i>`).join('')}</span><span class="deckInfo"><b>${d.name}</b><small>${i === 2 ? mineDesc : d.desc}</small></span></button>`,
      )
      .join('')}</div>`
    root.querySelectorAll('.deckCard').forEach((b, i) => {
      b.onclick = async () => {
        let next
        try {
          next = await decks[i].load()
        } catch {
          return tell('저장한 그림을 불러올 수 없어요')
        }
        if (signal.aborted || !b.isConnected) return
        if (!next.length) return tell('먼저 색칠이나 옷입히기에서 작품을 저장해 줘!')
        activeDeck = i
        cards = next
        play(0)
      }
    })
  }

  function play(startLevel = 0) {
    window.scrollTo(0, 0)
    root.className = 'pairs'
    levels(
      root,
      ['6장', '12장', '16장', '20장'],
      (area, level, restart) => {
        const count = [3, 6, 8, 10][level],
          key = activeDeck + '-' + level
        const faces = shuffle(cards).slice(0, count)
        if (faces.length < count) {
          const filler = shuffle([...cutePropsDeck(), ...animalDeck()])
          faces.push(...filler.slice(0, count - faces.length))
        }
        const deck = shuffle([...faces.keys(), ...faces.keys()]),
          best = records('pairs')[key]
        area.innerHTML = `<div class="stageHead"><b>${decks[activeDeck].name}</b><span class="movesRow"><b class="turns">0번</b>${best ? ` <small>최고 ${best}번</small>` : ''}</span></div><div class="board tiles memory"></div><div class="row"><button class="changeDeck">다른 카드 고르기</button><button class="reshuffle">다시 섞기</button></div>`
        area.querySelector('.changeDeck').onclick = pickDeck
        area.querySelector('.reshuffle').onclick = restart
        const board = area.querySelector('.tiles')
        board.style.setProperty('--n', [3, 4, 4, 5][level])
        board.innerHTML = deck
          .map(
            (f, i) =>
              `<button aria-label="${i + 1}번 카드" data-face="${f}"><span class="cardBack">${svg(star.replace('#ffdc62', '#fff'), '-20 -20 140 140', 0)}</span><span class="cardFace">${faces[f]}</span></button>`,
          )
          .join('')
        let open = null,
          wait = false,
          matches = 0,
          turns = 0
        board.querySelectorAll('button').forEach(
          (b, i) =>
            (b.onclick = () => {
              if (wait || b.classList.contains('flipped')) return
              b.classList.add('flipped')
              if (!open) return (open = { b, i })
              area.querySelector('.turns').textContent = ++turns + '번'
              const prev = open
              open = null
              if (deck[i] !== deck[prev.i]) {
                wait = true
                return setTimeout(() => {
                  b.classList.remove('flipped')
                  prev.b.classList.remove('flipped')
                  wait = false
                }, 850)
              }
              b.classList.add('matched')
              prev.b.classList.add('matched')
              ding(710 + matches * 20)
              if (++matches < count) return
              const record1 = !best || turns < best
              if (record1) record('pairs', { [key]: turns })
              ding(880)
              const d = modal(
                `<div class="prize">${svg(star)}</div><h2>${turns}번 만에 모두 찾았어요!</h2><p>${record1 ? '새로운 최고 기록이에요!' : `최고 기록은 ${best}번이에요`}</p><div class="row"><button data-close>돌아보기</button><button class="primary">한 번 더</button></div>`,
              )
              d.querySelector('.primary').onclick = () => {
                d.close()
                restart()
              }
            }),
        )
      },
      startLevel,
    )
  }

  pickDeck()
}
