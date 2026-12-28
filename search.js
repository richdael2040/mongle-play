// 숨은그림과 틀린그림. 24장면을 함께 쓰고, 물건은 장면과 난이도마다 정해진 자리에 놓입니다.
import { svg, ink } from './art.js'
import { art, props, propIds } from './props.js'
import { places, locals } from './places.js'
import {
  seeded,
  shuffle,
  pick,
  range,
  records,
  record,
  starRow,
  picture,
  press,
  totalStars,
} from './kit.js'

const levelNames = ['쉬움', '보통', '어려움']
const airborne = new Set(
  'balloon kite bird butterfly bee star moon ufo snowflake planet rocket feather maple cloud'.split(
    ' ',
  ),
)
// 배경에 이미 그려진 물건은 찾을 그림으로 내지 않습니다.
const drawn = {
  bakery: 'bread croissant roll pretzel donut cupcake cake pudding cookie',
  toyroom: 'teddy robot blocks duck ball',
  school: 'pot',
  moonbase: 'planet pot rocket',
  farm: 'pot carrot pumpkin apple',
  spring: 'tangerine',
  garden: 'mushroomhouse',
  camp: 'tent',
  beach: 'umbrella',
}
const always = 'star heart cloud sun moon daisy tulip'.split(' ')
const reach = (t) => 50 * t.k

function arrange(place, seed, count, wanted = 0, size = [0.2, 0.24]) {
  const random = seeded(seed),
    baked = [...always, ...(drawn[place.id] || '').split(' ')]
  const own = shuffle([...new Set(locals[place.id].split(' '))], random)
  const others = shuffle(
    propIds.filter((id) => !own.includes(id) && !baked.includes(id)),
    random,
  )
  const placed = []
  const free = place.id === 'reef' || place.id === 'moonbase'
  function put(id, k, top, bottom, gap, hidden) {
    for (let i = 0; i < 90; i++) {
      const t = {
        id,
        k,
        x: 20 + random() * 360,
        y: top + random() * (bottom - top),
        r: Math.round(random() * 40 - 20),
        hidden,
      }
      if (
        placed.every(
          (o) => Math.hypot(o.x - t.x, o.y - t.y) > (reach(o) + reach(t)) * (gap - i * 0.002),
        )
      )
        return placed.push(t)
    }
  }
  // 먼저 숨길 물건의 자리를 잡고, 나머지로 주변을 채웁니다.
  const targets = others.slice(0, wanted)
  targets.forEach((id) => put(id, size[0] + random() * (size[1] - size[0]), 34, 380, 1.1, true))
  const fill = [...own, ...own, ...others.slice(wanted, wanted + 8)].slice(0, count)
  fill.forEach((id) => {
    const sky = airborne.has(id)
    const [top, bottom] = free ? [40, 372] : sky ? [34, 190] : [206, 376]
    put(id, 0.27 + random() * 0.15, top, bottom, 0.86, false)
  })
  return placed.sort((a, b) => a.y + reach(a) - b.y - reach(b))
}
const draw = (t, look = art(t.id)) =>
  `<g data-id="${t.id}" ${t.hidden ? 'data-target="1"' : ''} transform="translate(${t.x.toFixed(1)} ${t.y.toFixed(1)}) rotate(${t.r}) scale(${(t.k * (t.flip || 1)).toFixed(3)} ${t.k.toFixed(3)}) translate(-50 -50)">${look}</g>`

// 확대한 채로 두 손가락 또는 한 손가락으로 움직이고, 짧게 누르면 고릅니다. 여러 그림이 함께 움직입니다.
function lens(boards, onTap, onChange) {
  const view = { x: 0, y: 0, k: 1 },
    fingers = new Map()
  let start = null
  function show() {
    const size = 400 / view.k
    view.x = Math.max(0, Math.min(400 - size, view.x))
    view.y = Math.max(0, Math.min(400 - size, view.y))
    boards.forEach((b) =>
      b.firstChild.setAttribute('viewBox', `${view.x} ${view.y} ${size} ${size}`),
    )
    onChange?.(view.k)
  }
  function zoom(k, cx = 0.5, cy = 0.5) {
    const px = view.x + (cx * 400) / view.k,
      py = view.y + (cy * 400) / view.k
    view.k = Math.max(1, Math.min(4, k))
    view.x = px - (cx * 400) / view.k
    view.y = py - (cy * 400) / view.k
    show()
  }
  boards.forEach((board) => {
    const at = (x, y) => {
      const r = board.getBoundingClientRect()
      return [(x - r.left) / r.width, (y - r.top) / r.height]
    }
    const gather = () => {
      const p = [...fingers.values()],
        cx = p.reduce((s, f) => s + f[0], 0) / p.length,
        cy = p.reduce((s, f) => s + f[1], 0) / p.length
      return { cx, cy, d: p.length > 1 ? Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]) : 0 }
    }
    const reset = () => {
      start = fingers.size
        ? { ...gather(), view: { ...view }, moved: start?.moved || fingers.size > 1 }
        : null
    }
    board.onpointerdown = (e) => {
      try {
        board.setPointerCapture(e.pointerId)
      } catch {}
      fingers.set(e.pointerId, [e.clientX, e.clientY])
      reset()
    }
    board.onpointermove = (e) => {
      if (!fingers.has(e.pointerId) || !start) return
      fingers.set(e.pointerId, [e.clientX, e.clientY])
      const now = gather()
      if (Math.hypot(now.cx - start.cx, now.cy - start.cy) > 9) start.moved = true
      if (!start.moved) return
      const [sx, sy] = at(start.cx, start.cy),
        [nx, ny] = at(now.cx, now.cy)
      view.k =
        start.d && now.d ? Math.max(1, Math.min(4, (start.view.k * now.d) / start.d)) : start.view.k
      view.x = start.view.x + (sx * 400) / start.view.k - (nx * 400) / view.k
      view.y = start.view.y + (sy * 400) / start.view.k - (ny * 400) / view.k
      show()
    }
    const up = (e) => {
      if (!fingers.delete(e.pointerId)) return
      if (!fingers.size && start && !start.moved && e.type === 'pointerup') {
        const [x, y] = at(e.clientX, e.clientY)
        onTap(view.x + (x * 400) / view.k, view.y + (y * 400) / view.k, view.k)
      }
      const was = start?.moved
      reset()
      if (start) start.moved = was
    }
    board.onpointerup = board.onpointercancel = board.onlostpointercapture = up
  })
  return {
    zoom: (by) => zoom(view.k * by),
    focus(x, y) {
      view.k = 2
      view.x = x - 100
      view.y = y - 100
      show()
    },
    get k() {
      return view.k
    },
  }
}
const ring = (t, c = '#ff5b6e') =>
  `<g class="ring" pointer-events="none"><circle cx="${t.x}" cy="${t.y}" r="${Math.max(17, reach(t) + 5)}" fill="none" stroke="#fff" stroke-width="7"/><circle cx="${t.x}" cy="${t.y}" r="${Math.max(17, reach(t) + 5)}" fill="none" stroke="${c}" stroke-width="3.6"/></g>`
const toolRow =
  '<div class="row seekTools"><button class="map">장면 고르기</button><button class="hint">힌트 <b>3</b></button><button class="minus" aria-label="작게 보기">－</button><button class="plus" aria-label="크게 보기">＋</button></div>'

function stageMap({ root }, game, intro, counts, unit, open) {
  window.scrollTo(0, 0)
  root.className = game
  const done = records(game)
  root.innerHTML = `<p class="deckAsk">${intro}</p><div class="stageGrid stageGrid3">${places.map((p, i) => `<button data-stage="${i}">${picture(svg(p.draw(), '0 0 400 400', 2.6))}<span>${p.name}</span>${starRow(done[i])}</button>`).join('')}</div>`
  root.querySelectorAll('.stageGrid button').forEach(
    (b, i) => (b.onclick = () => pickDifficulty(i)),
  )
  function pickDifficulty(index) {
    window.scrollTo(0, 0)
    const p = places[index],
      bits = done[index] || 0
    const colors = ['#d7f5ea', '#ffefc2', '#ffdceb']
    root.className = `${game} diffPick`
    root.innerHTML = `<div class="diffPreview">${picture(svg(p.draw(), '0 0 400 400', 2.6))}</div>
      <h2 class="diffTitle">${p.name}</h2>
      <div class="diffButtons">${levelNames
        .map(
          (n, lv) =>
            `<button class="diffBtn" style="--btn:${colors[lv]}" data-lv="${lv}"><b>${n}</b><span>${counts[lv]}${unit}<i class="${bits & [1, 2, 4][lv] ? 'on' : ''}">★</i></span></button>`,
        )
        .join('')}</div>
      <button class="backToList">다른 그림 고르기</button>`
    root.querySelectorAll('.diffBtn').forEach((b, lv) => (b.onclick = () => open(index, lv)))
    root.querySelector('.backToList').onclick = () => stageMap({ root }, game, intro, counts, unit, open)
  }
}
function levelBar(index, level) {
  const place = places[index]
  return `<div class="stageHead"><b>${index + 1}. ${place.name}</b><div class="levels">${levelNames.map((n, i) => `<button aria-pressed="${i === level}">${n}</button>`).join('')}</div></div>`
}
function finish(ctx, game, index, level, open, message) {
  const bits = (records(game)[index] || 0) | [1, 2, 4][level]
  record(game, { [index]: bits })
  ctx.ding(880)
  const next =
    level < 2 ? [index, level + 1, '더 어렵게'] : [(index + 1) % places.length, 0, '다음 장면']
  const d = ctx.modal(
    `<div class="prize">${starRow(bits)}</div><h2>${message}</h2><div class="row"><button data-close>돌아보기</button><button class="primary">${next[2]}</button></div>`,
  )
  d.querySelector('.primary').onclick = () => {
    d.close()
    open(next[0], next[1])
  }
}

export function hidden(ctx) {
  const { root, tell, ding } = ctx
  const map = () => stageMap(ctx, 'find', '어디에서 찾아볼까요?', [4, 7, 10], '개 찾기', open)
  function open(index, level) {
    window.scrollTo(0, 0)
    const place = places[index],
      count = [4, 7, 10][level],
      size = [
        [0.27, 0.32],
        [0.22, 0.27],
        [0.18, 0.22],
      ][level]
    const things = arrange(place, index * 31 + level * 7 + 5, [18, 26, 34][level], count, size)
    const targets = things.filter((t) => t.hidden),
      found = new Set()
    let hints = 3
    root.className = 'find open'
    root.innerHTML =
      levelBar(index, level) +
      `<div class="targets">${targets.map((t) => `<span data-want="${t.id}">${svg(art(t.id))}<small>${props[t.id].name}</small></span>`).join('')}</div><div class="board seek"></div>${toolRow}`
    root.querySelectorAll('.levels button').forEach((b, i) => (b.onclick = () => open(index, i)))
    root.querySelector('.map').onclick = map
    const board = root.querySelector('.seek')
    board.innerHTML = svg(place.draw(things.map((t) => draw(t)).join('')), '0 0 400 400', 2.8)
    const glass = lens([board], (x, y, k) => {
      const hit = targets
        .filter((t) => !found.has(t))
        .map((t) => [Math.hypot(t.x - x, t.y - y), t])
        .filter(([d, t]) => d < Math.max(reach(t) + 4, 20 / k))
        .sort((a, b) => a[0] - b[0])[0]
      if (!hit) return miss(board, x, y)
      const t = hit[1]
      found.add(t)
      board.querySelector('.clue')?.remove()
      board.firstChild.insertAdjacentHTML('beforeend', ring(t))
      root.querySelector(`[data-want="${t.id}"]`).classList.add('done')
      ding(620 + found.size * 30)
      if (found.size === targets.length)
        finish(ctx, 'find', index, level, open, '숨은 물건을 모두 찾았어요!')
    })
    bindTools(root, glass, () => {
      const t = pick(targets.filter((t) => !found.has(t)))
      if (!t || !hints)
        return tell(t ? '힌트를 모두 썼어요. 크게 보고 찾아봐!' : '이미 모두 찾았어요')
      hints--
      clue([board], t)
      tell(props[t.id].name + '의 위치를 알려 줄게!')
      return hints
    })
  }
  map()
}
function bindTools(root, glass, hint) {
  root.querySelector('.plus').onclick = () => glass.zoom(1.5)
  root.querySelector('.minus').onclick = () => glass.zoom(1 / 1.5)
  const b = root.querySelector('.hint')
  b.onclick = () => {
    const left = hint()
    if (left === undefined) return
    b.querySelector('b').textContent = left
  }
}
function clue(boards, t) {
  boards.forEach((board) => {
    board.querySelector('.clue')?.remove()
    board.firstChild.insertAdjacentHTML(
      'beforeend',
      `<circle class="clue" pointer-events="none" cx="${t.x}" cy="${t.y}" r="${reach(t) + 20}" fill="#fff6a055" stroke="#ffb300" stroke-width="4" stroke-dasharray="9 7"/>`,
    )
    const el = board.querySelector('.clue')
    setTimeout(() => el.remove(), 3200)
  })
}
function miss(board, x, y) {
  board.firstChild.insertAdjacentHTML(
    'beforeend',
    `<path class="miss" pointer-events="none" d="M${x - 8} ${y - 8}l16 16m0 -16l-16 16" fill="none" stroke="#6b5b7a" stroke-width="4"/>`,
  )
  const el = board.firstChild.lastChild
  setTimeout(() => el.remove(), 480)
}

// 물건 색을 확실히 다르게 바꿉니다.
function recolor(text) {
  return text.replace(/#([0-9a-f]{6})\b/gi, (all, hex) => {
    if (all === ink) return all
    const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    const max = Math.max(r, g, b),
      min = Math.min(r, g, b),
      d = max - min,
      l = (max + min) / 2
    if (d < 0.12) return all
    const s = d / (1 - Math.abs(2 * l - 1))
    let h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4
    h = (h * 60 + 150 + 360) % 360
    const c = (1 - Math.abs(2 * l - 1)) * s,
      x = c * (1 - Math.abs(((h / 60) % 2) - 1)),
      m = l - c / 2
    const rgb =
      h < 60
        ? [c, x, 0]
        : h < 120
          ? [x, c, 0]
          : h < 180
            ? [0, c, x]
            : h < 240
              ? [0, x, c]
              : h < 300
                ? [x, 0, c]
                : [c, 0, x]
    return (
      '#' +
      rgb
        .map((v) =>
          Math.round((v + m) * 255)
            .toString(16)
            .padStart(2, '0'),
        )
        .join('')
    )
  })
}
const sided = new Set(
  'fish whale car train snail duck boat turtle bird wateringcan teapot cup banana guitar sock mitten camera rocket key roll cake'.split(
    ' ',
  ),
)
const colorful = (id) =>
  !new Set(
    'milk scissors snowman spoon anchor cloud book bread pudding mushroomhouse'.split(' '),
  ).has(id)
export function difference(ctx) {
  const { root, tell, ding } = ctx
  const map = () => stageMap(ctx, 'compare', '어떤 그림으로 할까요?', [4, 6, 9], '군데 찾기', open)
  function open(index, level) {
    window.scrollTo(0, 0)
    const place = places[index],
      count = [4, 6, 9][level],
      seed = index * 53 + level * 11 + 900,
      random = seeded(seed + 1)
    const things = arrange(place, seed, [16, 22, 28][level])
    const changes = shuffle(things, random).slice(0, count),
      found = new Set()
    const kinds = shuffle(
      ['gone', 'color', 'swap', 'flip', 'size', 'gone', 'color', 'swap', 'size'],
      random,
    )
    const spare = shuffle(
      propIds.filter((id) => !things.some((t) => t.id === id) && !always.includes(id)),
      random,
    )
    const plan = new Map(
      changes.map((t, i) => {
        let kind = kinds[i]
        if (kind === 'flip' && !sided.has(t.id)) kind = 'swap'
        if (kind === 'color' && !colorful(t.id)) kind = 'swap'
        return [t, { kind, side: random() < 0.5 ? 0 : 1, other: spare[i] }]
      }),
    )
    const version = (side) =>
      things
        .map((t) => {
          const c = plan.get(t)
          if (!c || c.side !== side) return draw(t)
          if (c.kind === 'gone') return ''
          if (c.kind === 'color') return draw(t, recolor(art(t.id)))
          if (c.kind === 'swap') return draw({ ...t, id: c.other })
          if (c.kind === 'flip') return draw({ ...t, flip: -1 })
          return draw({ ...t, k: t.k * (t.k > 0.34 ? 0.58 : 1.6) })
        })
        .join('')
    let hints = 3
    root.innerHTML =
      levelBar(index, level) +
      `<p class="count">다른 곳 <b>0</b> / ${count}</p><div class="twins"><div class="board seek"></div><div class="board seek"></div></div>${toolRow}`
    root.querySelectorAll('.levels button').forEach((b, i) => (b.onclick = () => open(index, i)))
    root.querySelector('.map').onclick = map
    const boards = [...root.querySelectorAll('.seek')]
    boards.forEach((b, side) => (b.innerHTML = svg(place.draw(version(side)), '0 0 400 400', 2.8)))
    boards[0].dataset.answers = JSON.stringify(
      changes.map((t) => [Math.round(t.x), Math.round(t.y)]),
    )
    const glass = lens(boards, (x, y, k) => {
      const hit = changes
        .filter((t) => !found.has(t))
        .map((t) => [Math.hypot(t.x - x, t.y - y), t])
        .filter(([d, t]) => d < Math.max(reach(t) + 6, 22 / k))
        .sort((a, b) => a[0] - b[0])[0]
      if (!hit) return boards.forEach((b) => miss(b, x, y))
      const t = hit[1]
      found.add(t)
      boards.forEach((b) => {
        b.querySelector('.clue')?.remove()
        b.firstChild.insertAdjacentHTML('beforeend', ring(t))
      })
      root.querySelector('.count b').textContent = found.size
      ding(620 + found.size * 30)
      if (found.size === count)
        finish(ctx, 'compare', index, level, open, '다른 곳을 모두 찾았어요!')
    })
    bindTools(root, glass, () => {
      const t = pick(changes.filter((t) => !found.has(t)))
      if (!t || !hints)
        return tell(t ? '힌트를 모두 썼어요. 크게 보고 찾아봐!' : '이미 모두 찾았어요')
      hints--
      clue(boards, t)
      return hints
    })
  }
  map()
}
