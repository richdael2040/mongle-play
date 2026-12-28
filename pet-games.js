// 친구와 함께하는 놀이 네 가지. 실패로 끝나는 놀이는 없고, 끝까지 하면 별을 1~3개 받습니다.
import { svg, at, path, box, oval, star, heart, flower, cloud } from './art.js'
import { friends, sprite } from './pet-friends.js'
import { burst, pop, middle } from './pet-fx.js'
import { bgm } from './bgm.js'

export const games = [
  { id: 'catch', name: '간식 받기', icon: '🧺', color: '#ffe2bd', play: catching },
  { id: 'hide', name: '숨바꼭질', icon: '🙈', color: '#d3f0d2', play: hiding },
  { id: 'ball', name: '공 던지기', icon: '🏀', color: '#cfe8ff', play: throwing },
  { id: 'song', name: '노래 따라 하기', icon: '🎵', color: '#ffd9e8', play: singing },
]
const pick = (a) => a[Math.floor(Math.random() * a.length)]
const range = (n) => Array.from({ length: n }, (_, i) => i)
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const shuffle = (items) => {
  const a = items.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
const grade = (mistakes, good, fine) => (mistakes <= good ? 3 : mistakes <= fine ? 2 : 1)
// 버튼 기본음과 겹치지 않도록 악기처럼 눌리는 요소. 터치와 키보드를 함께 받습니다.
export function pressable(el, fn) {
  el.onpointerdown = (e) => {
    e.preventDefault()
    fn(e)
  }
  el.onkeydown = (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return
    e.preventDefault()
    fn(e)
  }
}

export function playGame(id, options) {
  const { root, i, figure, level, ding, signal, onEnd, onMenu, onExit } = options
  const session = new AbortController()
  const over = session.signal
  signal.addEventListener('abort', () => session.abort(), { signal: over })
  root.innerHTML = `<section class="petGame pet-scenery game-${id}">
  <header class="gameTop"><div class="gameGoal" role="img"></div><p class="gameHint" role="status"></p><button class="gameExit" aria-label="놀이 그만하기">✕</button></header>
  <div class="gameField"></div><div class="petFx" aria-hidden="true"></div></section>`
  const $ = (s) => root.querySelector(s)
  const fx = $('.petFx'),
    field = $('.gameField')
  $('.gameExit').onclick = () => {
    session.abort()
    onExit()
  }
  let total, icon
  const ctx = {
    i,
    figure,
    level,
    ding,
    field,
    fx,
    over,
    friend: friends[i],
    hint: (text) => ($('.gameHint').textContent = text),
    later: (ms, fn) => setTimeout(() => over.aborted || fn(), ms),
    goal(count, emoji) {
      total = count
      icon = emoji
      ctx.score(0)
    },
    score(n) {
      const board = $('.gameGoal')
      board.setAttribute('aria-label', `${total}개 중 ${n}개`)
      board.innerHTML = range(total)
        .map((k) => `<span class="${k < n ? 'on' : ''}">${icon}</span>`)
        .join('')
    },
    // 화면이 가려지면 시간이 흐르지 않습니다.
    loop(step) {
      let before = performance.now()
      const frame = (now) => {
        if (over.aborted) return
        step(Math.min(0.05, (now - before) / 1000))
        before = now
        requestAnimationFrame(frame)
      }
      requestAnimationFrame(frame)
    },
    finish(stars, text) {
      session.abort()
      ;[523, 659, 784, 1046].forEach((note, k) =>
        setTimeout(() => signal.aborted || ding(note), k * 130),
      )
      const end = document.createElement('div')
      end.className = 'gameEnd'
      end.innerHTML = `<div class="endCard"><div class="endPet">${figure}</div>
      <div class="endStars" role="img" aria-label="별 ${stars}개">${range(3)
        .map((k) => `<span class="${k < stars ? 'on' : ''}">${svg(star, '0 0 100 100', 5)}</span>`)
        .join('')}</div><h2>${text}</h2>
      <div class="endRow"><button class="primary">한 번 더</button><button>다른 놀이</button><button>방으로</button></div></div>`
      $('.petGame').append(end)
      const [x, y] = middle(fx, end.querySelector('.endStars'))
      burst(fx, x, y, ['star', 'heart', 'flower', 'spark'], {
        n: 22,
        spread: 190,
        rise: 170,
        time: 1700,
      })
      const [again, others, room] = end.querySelectorAll('button')
      again.onclick = () => playGame(id, { ...options, level: onEnd.level?.() ?? level })
      others.onclick = onMenu
      room.onclick = onExit
      again.focus({ preventScroll: true })
      onEnd(stars)
    },
  }
  games.find((game) => game.id === id).play(ctx)
}

/* 간식 받기: 바구니를 끌어서 떨어지는 간식을 받습니다. */
const basket = svg(
  path('M14 34Q50 -34 106 34', 'none', 'stroke="#b87a45" stroke-width="8"') +
    path('M6 34H114L102 78Q60 90 18 78Z', '#e9b172') +
    path('M10 50H110M14 65H106M32 36L38 80M60 36V84M88 36L82 80', 'none', 'stroke="#c98d50"') +
    box(1, 27, 118, 14, 7, '#f5c78d'),
  '-2 -6 124 94',
)
function catching({
  field,
  figure,
  level,
  friend,
  goal,
  score,
  hint,
  ding,
  fx,
  over,
  loop,
  finish,
}) {
  const total = 10
  const snacks = ['🍓', '🍌', '🍪', '🥐', '🍇', '🧁']
  goal(total, friend.food[0])
  hint('바구니를 끌어서 간식을 받아 줘!')
  field.innerHTML = `<div class="gamePet">${figure}</div><div class="basket" tabindex="0" role="slider" aria-label="바구니. 왼쪽 오른쪽 화살표로 움직여요" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50">${basket}</div>`
  const cart = field.querySelector('.basket')
  const drops = new Set()
  let got = 0,
    missed = 0,
    wait = 0.2,
    last = 0.5,
    at = 0.5,
    aim = 0.5
  const point = (e) => {
    const rect = field.getBoundingClientRect()
    aim = clamp((e.clientX - rect.left) / rect.width, 0.08, 0.92)
  }
  field.onpointerdown = (e) => {
    field.setPointerCapture(e.pointerId)
    point(e)
  }
  field.onpointermove = (e) => {
    if (e.pointerType === 'mouse' || field.hasPointerCapture(e.pointerId)) point(e)
  }
  document.addEventListener(
    'keydown',
    (e) => {
      const step = { ArrowLeft: -0.12, ArrowRight: 0.12 }[e.key]
      if (step) aim = clamp(aim + step, 0.08, 0.92)
    },
    { signal: over },
  )
  function drop(size) {
    const roll = Math.random()
    const kind = roll < 0.12 ? 'sock' : roll < 0.3 ? 'gold' : 'snack'
    const el = document.createElement('span')
    el.className = 'snack ' + kind
    el.textContent = kind === 'sock' ? '🧦' : kind === 'gold' ? friend.food[0] : pick(snacks)
    field.append(el)
    // 다음 간식은 손이 닿을 만한 거리에 떨어집니다.
    last = clamp(last + (Math.random() - 0.5) * 1.1, 0.12, 0.88)
    drops.add({ el, kind, x: last, y: -size, turn: Math.random() * 40 - 20 })
  }
  loop((dt) => {
    const w = field.clientWidth,
      h = field.clientHeight
    const size = clamp(Math.min(w, h) * 0.14, 46, 92)
    field.style.setProperty('--snack', size + 'px')
    at += (aim - at) * Math.min(1, dt * 20)
    cart.style.left = at * 100 + '%'
    cart.setAttribute('aria-valuenow', Math.round(at * 100))
    wait -= dt
    if (wait < 0) {
      drop(size)
      wait = 1.15 - level * 0.17
    }
    const rim = h - cart.offsetHeight * 0.82
    for (const item of drops) {
      const before = item.y
      item.y += h * (0.27 + level * 0.07) * dt
      item.el.style.transform = `translate(${item.x * w - size / 2}px,${item.y - size / 2}px) rotate(${item.turn}deg)`
      const close = Math.abs(item.x - at) * w < cart.offsetWidth * 0.58
      if (close && before <= rim + size * 0.5 && item.y > rim) {
        const x = item.x * w
        drops.delete(item)
        item.el.remove()
        if (item.kind === 'sock') {
          ding(240)
          pop(fx, x, rim, '앗, 양말!')
          hint('하하, 양말도 떨어졌네!')
          continue
        }
        got = Math.min(total, got + (item.kind === 'gold' ? 2 : 1))
        ding(520 + got * 45)
        burst(fx, x, rim, item.kind === 'gold' ? ['star', 'heart'] : 'spark', { n: 6 })
        if (item.kind === 'gold') pop(fx, x, rim - 30, '와! 두 개!')
        score(got)
        if (got >= total) {
          drops.forEach((d) => d.el.remove())
          return finish(grade(missed, 4, 10), '바구니가 가득 찼어!')
        }
      } else if (item.y > h + size) {
        drops.delete(item)
        item.el.remove()
        if (item.kind !== 'sock') missed++
      }
    }
  })
}

/* 숨바꼭질: 들썩이는 곳을 찾아 누릅니다. 친구가 아니라 앞의 물건이 움직입니다. */
const leaf = (x, y, c = '#8bd18b') => path(`M${x} ${y}q8 -10 16 0q-8 10 -16 0Z`, c, 'stroke="none"')
const places = [
  [
    '상자',
    path('M10 34H90V98H10Z', '#f3bd80') +
      path('M10 34H90V48H10Z', '#e6a765') +
      box(3, 18, 94, 20, 5, '#ffd09a') +
      path('M42 18H58V98H42Z', '#ff9aac') +
      at(34, 4, 0.32, heart),
  ],
  [
    '덤불',
    path(
      'M12 98C-8 88 -4 56 14 54C8 24 38 8 52 20C74 6 98 28 88 54C106 60 106 90 88 98Z',
      '#7fce86',
    ) +
      leaf(24, 44, '#a5e29f') +
      leaf(58, 36, '#a5e29f') +
      leaf(38, 72, '#a5e29f') +
      leaf(68, 70, '#a5e29f') +
      at(20, 58, 0.18, flower) +
      at(62, 48, 0.18, flower) +
      at(46, 26, 0.16, flower),
  ],
  [
    '동그란 텐트',
    path('M2 98Q2 12 50 12Q98 12 98 98Z', '#8fcdf5') +
      path('M26 98Q22 40 50 12Q78 40 74 98Z', '#fff4d8') +
      path('M50 12V98') +
      path('M50 12V2L66 7L50 12', '#ff8f98') +
      at(8, 60, 0.16, star) +
      at(77, 60, 0.16, star),
  ],
  [
    '빨래 바구니',
    path('M4 32H96L88 98H12Z', '#f6d59e') +
      path(
        'M8 52H92M10 70H90M12 86H88M28 34L32 97M50 34V97M72 34L68 97',
        'none',
        'stroke="#d9a862"',
      ) +
      path('M10 32Q8 12 32 18Q50 4 64 16Q92 10 90 32Z', '#ffc3d3') +
      box(0, 26, 100, 13, 6, '#ffe3b5'),
  ],
  [
    '푹신한 방석',
    path('M8 60Q-2 78 8 96Q50 102 92 96Q102 78 92 60Q50 54 8 60Z', '#c3aaf3') +
      path('M10 20Q0 42 10 60Q50 67 90 60Q100 42 90 20Q50 12 10 20Z', '#ffb3c4') +
      at(40, 30, 0.22, star) +
      at(40, 68, 0.22, heart),
  ],
  [
    '커튼',
    path('M8 14H92V94Q82 102 71 94Q60 102 50 94Q39 102 29 94Q18 102 8 94Z', '#ffd77d') +
      path('M29 22V90M50 22V90M71 22V90', 'none', 'stroke="#e8b14e"') +
      box(1, 7, 98, 13, 6, '#c98a5c') +
      oval(2, 13, 5, 6, '#c98a5c') +
      oval(98, 13, 5, 6, '#c98a5c'),
  ],
]
const surprises = [
  ['🦋', '나비가 쉬고 있었네!'],
  ['🧸', '곰 인형이 낮잠 중이야!'],
  ['🌼', '꽃이 피어 있었어!'],
  ['🐞', '무당벌레야, 안녕!'],
  ['🧦', '잃어버린 양말 찾았다!'],
  ['🎈', '풍선이 숨어 있었어!'],
]
function hiding({ field, i, level, friend, goal, score, hint, ding, fx, over, later, finish }) {
  const rounds = [
    [2, 3, 4],
    [3, 4, 6],
    [4, 6, 6],
  ][level]
  let round = 0,
    wrong = 0,
    count = 0
  goal(rounds.length, '🐾')
  // 칸이 가장 커지는 줄 수를 고릅니다.
  const arrange = () => {
    const w = field.clientWidth,
      h = field.clientHeight
    let best = [0, 1]
    for (let cols = 1; cols <= count; cols++) {
      const size = Math.min(w / cols, h / Math.ceil(count / cols))
      if (size > best[0]) best = [size, cols]
    }
    field.style.setProperty('--cols', best[1])
    field.style.setProperty('--cell', Math.min(best[0] * 0.94, 380) + 'px')
  }
  const watcher = new ResizeObserver(arrange)
  watcher.observe(field)
  over.addEventListener('abort', () => watcher.disconnect())
  function start() {
    count = rounds[round]
    const spots = shuffle(places).slice(0, count)
    const answer = Math.floor(Math.random() * count)
    const extras = shuffle(surprises)
    let found = false
    field.innerHTML = spots
      .map(
        ([name, art], k) =>
          `<button class="hideSpot" aria-label="${name} 뒤 살펴보기" disabled><span class="hider">${k === answer ? sprite(i) : `<span class="surprise">${extras[k][0]}</span>`}</span><span class="prop">${svg(art)}</span></button>`,
      )
      .join('')
    arrange()
    const buttons = [...field.querySelectorAll('.hideSpot')]
    field.classList.add('closed')
    hint('꼭꼭 숨어라, 머리카락 보일라~')
    ;[392, 440, 392, 330].forEach((note, k) => later(250 + k * 260, () => ding(note)))
    // 귀나 머리가 살짝 보였다가 숨는 힌트
    const peek = () => {
      if (found) return
      const prop = buttons[answer].querySelector('.prop')
      prop.classList.remove('peek')
      void prop.offsetWidth
      prop.classList.add('peek')
      ding(friend.voice[0])
      later(3200 + level * 900, peek)
    }
    later(1500, () => {
      field.classList.remove('closed')
      buttons.forEach((b) => (b.disabled = false))
      hint('어디 숨었을까? 들썩이는 곳을 찾아봐!')
      later(500, peek)
    })
    buttons.forEach((button, k) => {
      button.onclick = () => {
        if (found || button.classList.contains('open')) return
        button.classList.add('open')
        const [x, y] = middle(fx, button)
        if (k !== answer) {
          wrong++
          hint(extras[k][1])
          ding(300)
          return
        }
        found = true
        score(++round)
        hint('까꿍! 찾았다!')
        friend.voice.forEach((note, n) => later(n * 120, () => ding(note)))
        burst(fx, x, y, ['heart', 'star', 'flower'], { n: 14, spread: 130 })
        pop(fx, x, y - button.offsetHeight * 0.35, '까꿍!', 42)
        later(1700, () =>
          round < rounds.length ? start() : finish(grade(wrong, 1, 4), '숨바꼭질 왕이네!'),
        )
      }
    })
  }
  start()
}

/* 공 던지기: 공을 위로 밀어서 움직이는 바구니에 넣습니다. 비슷한 방향이면 들어갑니다. */
const hoop = svg(
  path('M10 14L24 66Q50 76 76 66L90 14', '#ffffff99', 'stroke="#fff" stroke-width="4"') +
    path(
      'M22 20L34 70M38 22L45 72M62 22L55 72M78 20L66 70M16 36H84M20 52H80',
      'none',
      'stroke="#fff" stroke-width="4"',
    ) +
    oval(50, 14, 45, 11, 'none', 'stroke="#fff" stroke-width="15"') +
    oval(50, 14, 45, 11, 'none', 'stroke="#ff8b7b" stroke-width="9"'),
  '0 0 100 80',
)
const toy = svg(
  oval(50, 50, 44, 44, '#ffb45e') +
    path('M6 50H94M50 6V94M18 18Q46 50 18 82M82 18Q54 50 82 82', 'none', 'stroke-width="4"') +
    oval(32, 26, 9, 6, '#ffffffaa', 'stroke="none"'),
)
function throwing({ field, figure, level, goal, score, hint, ding, fx, loop, later, finish }) {
  const total = 5
  goal(total, '🏀')
  hint('공을 바구니 쪽으로 쓱 밀어 던져 봐!')
  field.innerHTML = `<div class="gamePet">${figure}</div><div class="hoop">${hoop}</div><button class="toyBall" aria-label="공 던지기">${toy}</button>`
  const ring = field.querySelector('.hoop'),
    ball = field.querySelector('.toyBall')
  let got = 0,
    missed = 0,
    streak = 0,
    clock = 0,
    grab = null,
    flight = null
  const speed = [0.7, 1, 1.35][level]
  const sway = (t) => (got === 0 && level === 0 ? 0.5 : 0.5 + 0.29 * Math.sin(t * speed))
  const home = () => [field.clientWidth / 2, field.clientHeight - ball.offsetHeight * 0.62]
  const net = () => ring.offsetTop + ring.offsetHeight * 0.2
  let [x, y] = home()
  const place = (k = 1, turn = 0) =>
    (ball.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%) scale(${k}) rotate(${turn}deg)`)
  function toss(dx, dy) {
    if (flight) return
    const w = field.clientWidth
    const top = net()
    const straight = dy > -18
    const time = 0.72
    let tx = straight ? x : x + (dx / -dy) * (y - top)
    tx = clamp(tx, w * 0.05, w * 0.95)
    const hoopX = sway(clock + time) * w
    // 두 번 놓치면 더 너그럽게 도와줍니다.
    const help = ring.offsetWidth * (straight ? 0.45 : [0.95, 0.75, 0.6][level] + streak * 0.35)
    const hit = Math.abs(tx - hoopX) < help
    if (hit) tx = hoopX
    flight = { t: 0, time, from: [x, y], to: [tx, top], hit }
    ding(440)
  }
  const local = (e) => {
    const rect = field.getBoundingClientRect()
    return [e.clientX - rect.left, e.clientY - rect.top]
  }
  field.onpointerdown = (e) => {
    if (flight || grab) return
    const [px, py] = local(e)
    if (Math.hypot(px - x, py - y) > ball.offsetWidth * 1.3) return
    field.setPointerCapture(e.pointerId)
    grab = { id: e.pointerId, start: [px, py] }
  }
  field.onpointermove = (e) => {
    if (grab?.id !== e.pointerId) return
    const [px, py] = local(e)
    const [hx, hy] = home()
    const reach = field.clientHeight * 0.24
    x = hx + clamp(px - grab.start[0], -reach, reach)
    y = hy + clamp(py - grab.start[1], -reach, ball.offsetHeight * 0.2)
    // 멀리 끌면 손을 떼지 않아도 던져집니다.
    if (py - grab.start[1] < -reach) release(px, py)
  }
  const release = (px, py) => {
    const [sx, sy] = grab.start
    grab = null
    toss(px - sx, py - sy)
  }
  field.onpointerup = (e) => {
    if (grab?.id === e.pointerId) release(...local(e))
  }
  field.onpointercancel = () => (grab = null)
  ball.onclick = (e) => {
    if (e.detail === 0) toss(0, 0)
  }
  const back = () => {
    flight = null
    ;[x, y] = home()
    ball.classList.remove('back')
    void ball.offsetWidth
    ball.classList.add('back')
  }
  loop((dt) => {
    clock += dt
    ring.style.left = sway(clock) * 100 + '%'
    if (!flight) {
      if (!grab) [x, y] = home()
      return place()
    }
    flight.t += dt / flight.time
    const { t, from, to, hit } = flight
    if (t < 1) {
      const lift = to[1] - field.clientHeight * 0.3
      const bend = (a, b, c) => (1 - t) * (1 - t) * a + 2 * (1 - t) * t * b + t * t * c
      x = bend(from[0], (from[0] + to[0]) / 2, to[0])
      y = bend(from[1], lift, to[1])
      return place(1 - t * 0.38, t * 340)
    }
    if (!flight.done) {
      flight.done = true
      if (hit) {
        streak = 0
        score(++got)
        ding(700 + got * 60)
        burst(fx, ...middle(fx, ring), ['star', 'heart', 'spark'], { n: 12 })
        pop(fx, ...middle(fx, ring), pick(['골인!', '쏙!', '멋지다!']), 40)
        hint(got < total ? '와, 들어갔다! 한 번 더!' : '다섯 개 모두 성공!')
        if (got === total) later(900, () => finish(grade(missed, 2, 6), '환상의 공놀이 단짝!'))
      } else {
        missed++
        streak++
        ding(260)
        hint('아깝다! 바구니 쪽으로 밀어 봐!')
      }
    }
    const f = t - 1
    y = to[1] + field.clientHeight * (hit ? 0.35 * f : 0.9 * f * f)
    x = hit
      ? sway(clock) * field.clientWidth
      : to[0] + (to[0] < field.clientWidth / 2 ? -1 : 1) * f * 60
    place(0.62, t * 340)
    if (f > (hit ? 0.5 : 0.9) && got < total) back()
  })
}

/* 노래 따라 하기: 반짝이는 순서를 기억해서 누릅니다. 틀리면 다시 들려줍니다. */
const pads = [
  ['별', star, '#fff0b8', 523],
  ['하트', heart, '#ffd3de', 659],
  ['꽃', flower, '#cdeed0', 784],
  ['구름', cloud, '#cfe6ff', 988],
]
function singing({ field, figure, level, goal, score, hint, ding, fx, later, finish, signal }) {
  bgm.duck(true)
  signal?.addEventListener('abort', () => bgm.duck(false), { once: true })
  const total = 4
  goal(total, '🎵')
  field.innerHTML = `<div class="gamePet">${figure}</div><div class="pads">${pads
    .map(
      ([name, art, color]) =>
        `<div class="pad" role="button" tabindex="0" aria-label="${name}" style="--pad:${color}">${svg(art)}</div>`,
    )
    .join('')}</div><button class="replay">👂 다시 듣기</button>`
  const pet = field.querySelector('.gamePet'),
    keys = [...field.querySelectorAll('.pad')],
    replay = field.querySelector('.replay')
  const song = range(1 + level).map(() => Math.floor(Math.random() * 4))
  let turn = 0,
    listening = false,
    wrong = 0,
    done = 0,
    take = 0
  const light = (k) => {
    keys[k].classList.remove('lit')
    void keys[k].offsetWidth
    keys[k].classList.add('lit')
    ding(pads[k][3])
  }
  function sing(text) {
    const mine = ++take
    listening = false
    replay.disabled = true
    field.classList.add('singing')
    hint(text)
    const beat = 640 - level * 70
    song.forEach((k, n) =>
      later(800 + n * beat, () => {
        if (mine !== take) return
        light(k)
        const [x, y] = middle(fx, pet)
        burst(fx, x, y - pet.offsetHeight * 0.3, ['♪', '♫'], { n: 2, size: 34 })
      }),
    )
    later(900 + song.length * beat, () => {
      if (mine !== take) return
      turn = 0
      listening = true
      replay.disabled = false
      field.classList.remove('singing')
      hint('이제 네 차례야! 똑같이 눌러 봐')
    })
  }
  const next = (text) => {
    // 같은 소리가 세 번 이어지지 않게 합니다.
    const same = song.length > 1 && song.at(-1) === song.at(-2)
    song.push(pick(range(4).filter((k) => !same || k !== song.at(-1))))
    sing(text)
  }
  keys.forEach((key, k) =>
    pressable(key, () => {
      if (!listening) return
      light(k)
      const [x, y] = middle(fx, key)
      if (k !== song[turn]) {
        wrong++
        listening = false
        later(500, () => sing('괜찮아! 한 번 더 들어 봐'))
        return
      }
      burst(fx, x, y, 'spark', { n: 4 })
      if (++turn < song.length) return
      listening = false
      score(++done)
      burst(fx, ...middle(fx, pet), ['heart', 'star'], { n: 12 })
      hint('딩동댕! 똑같아!')
      later(1100, () => {
        if (done === total) {
          bgm.duck(false)
          finish(grade(wrong, 1, 3), '우리 둘이 합창단!')
        } else next('이번엔 조금 더 길어!')
      })
    }),
  )
  replay.onclick = () => sing('다시 들려줄게!')
  next('친구 노래를 잘 들어 봐!')
}
