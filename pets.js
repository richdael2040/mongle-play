import { svg, at as drawAt, path, box, oval, heart, star, flower } from './art.js'
import { friends, sprite, josa } from './pet-friends.js'
import { decor, picture } from './pet-decor.js'
import { games, playGame, pressable } from './pet-games.js'
import { burst, pop, fly, middle, calm } from './pet-fx.js'

const key = 'mongle-friends-v1'
const napTime = 1800000
const steps = [10, 30, 60]
const ages = ['아기', '어린이', '어른', '단짝']
const stage = (xp) => steps.filter((n) => xp >= n).length
const needs = ['배부름', '즐거움', '깨끗함', '기운']
const zones = ['머리', '볼', '배', '발']
const cap = (x) => Math.min(100, Math.max(0, x))
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const pick = (a) => a[Math.floor(Math.random() * a.length)]
const shuffle = (a) =>
  a
    .map((v) => [Math.random(), v])
    .sort((p, q) => p[0] - q[0])
    .map(([, v]) => v)
const safe = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const icon = (art) => svg(art, '0 0 100 100', 5)
const today = () => {
  const d = new Date()
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].join('-')
}

// 저장 형식: { pets: { 번호: { name, xp, values, last, sleep, ... } }, active, ... }
// 처음 버전의 기록(이름, 하트, 상태, 시간)은 그대로 두고 새 항목만 덧붙입니다.
const number = (x, other) => (Number.isFinite(x) ? x : other)
const record = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {})
function load() {
  let saved
  try {
    saved = JSON.parse(localStorage.getItem(key))
  } catch {}
  const d = record(saved)
  d.pets = record(d.pets)
  let hearts = 0
  friends.forEach(({ species }, i) => {
    if (!d.pets[i]) return void delete d.pets[i]
    const pet = (d.pets[i] = record(d.pets[i]))
    pet.name = String(pet.name || species)
    pet.xp = Math.max(0, number(pet.xp, 0))
    pet.values = [58, 65, 76, 82].map((v, k) => cap(number(pet.values?.[k], v)))
    pet.last = number(pet.last, Date.now())
    pet.sleep = number(pet.sleep, 0)
    pet.deco = record(pet.deco)
    pet.known = record(pet.known)
    pet.wish = number(pet.wish, 0)
    if (stage(pet.xp) === 0) pet.grown = 0
    hearts += pet.xp
  })
  if (!Number.isInteger(d.active) || !friends[d.active] || !d.pets[d.active]) d.active = null
  // 이미 함께 놀던 아이에게는 그동안 모은 하트만큼 별을 선물합니다.
  d.stars = Math.max(0, number(d.stars, Math.min(30, 6 + hearts)))
  d.owned = [...new Set(['bow', 'ball', ...(Array.isArray(d.owned) ? d.owned : [])])]
  d.plays = record(d.plays)
  d.day = record(d.day)
  return d
}
const data = load()
function store() {
  try {
    localStorage.setItem(key, JSON.stringify(data))
    return true
  } catch {
    return false
  }
}
function newDay() {
  if (data.day.date !== today())
    data.day = { date: today(), stamps: 0, bonus: false, hello: false, guests: 0 }
  return data.day
}
// 지난 시간(분)을 반영합니다. 자는 친구는 30분 뒤에 스스로 일어납니다.
function tick(pet) {
  const now = Date.now()
  pet.last = Math.min(pet.last, now)
  pet.sleep = Math.min(pet.sleep, now)
  const minutes = Math.floor((now - pet.last) / 60000)
  const rest = pet.sleep
    ? Math.min(minutes, Math.max(0, Math.ceil((pet.sleep + napTime - pet.last) / 60000)))
    : 0
  const woke = pet.sleep && now - pet.sleep >= napTime
  if (minutes < 1 && !woke) return
  pet.values = pet.values.map((x, i) =>
    cap(x + [-0.11, -0.09, -0.07, -0.08][i] * minutes + (i === 3 ? rest * 4 : 0)),
  )
  pet.last += minutes * 60000
  if (woke) {
    pet.sleep = 0
    pet.rested = true
  }
  store()
}
const weakest = (pet) => {
  const low = Math.min(...pet.values)
  return low < 38 ? pet.values.indexOf(low) : -1
}
function mood(pet) {
  if (pet.sleep) return ['💤', '새근새근 자는 중']
  if (pet.rested) return ['☀️', '푹 자고 일어났어!']
  return [
    ['🍽️', '배고파! 같이 먹자'],
    ['🎈', '심심해! 같이 놀자'],
    ['🛁', '씻고 싶어!'],
    ['🌙', '졸려… 재워 줘'],
    ['💛', '널 기다리고 있어!'],
  ].at(weakest(pet))
}

// 장식이 놓인 자리. 아이가 옮긴 적이 없으면 친구의 얼굴 위치에 맞춥니다.
function spot(k, item) {
  const saved = data.pets[k].deco[item.id]
  if (Array.isArray(saved) && saved.length === 2 && saved.every(Number.isFinite)) return saved
  if (item.slot === 'room') return [item.x, item.y]
  const { x, hat, eye, neck } = friends[k].fit
  return [x + (item.dx || 0), { hat, eye, neck, back: 62 }[item.slot] + (item.dy || 0)]
}
// [방 장식, 등 뒤 장식, 입은 장식]의 마크업
function outfit(k, extra = () => '') {
  const html = ['', '', '']
  for (const id of Object.keys(data.pets[k]?.deco || {})) {
    const item = decor.get(id)
    if (!item) continue
    const [x, y] = spot(k, item)
    const inRoom = item.slot === 'room'
    const width = item.slot === 'eye' ? friends[k].fit.eyes * 1.3 : item.w
    html[inRoom ? 0 : item.slot === 'back' ? 1 : 2] +=
      `<div class="${inRoom ? 'thing' : 'wear'} ${extra(id)}" data-id="${id}" style="left:${x}%;top:${y}%;--w:${width};${inRoom ? `z-index:${Math.round(y)}` : ''}" ${inRoom ? `role="button" tabindex="0" aria-label="${item.name}"` : ''}>${picture(item)}</div>`
  }
  return html
}
// 꾸민 모습 그대로의 친구 그림
function dressed(k) {
  const [, back, wear] = outfit(k)
  return `<div class="dressed"><div class="wornBack">${back}</div>${sprite(k)}<div class="worn">${wear}</div></div>`
}

export function petBanner() {
  const pet = data.pets[data.active]
  if (pet) tick(pet)
  const others = [2, 1, 6].filter((k) => k !== Number(data.active ?? 0)).slice(0, 2)
  return `<a href="#pets" class="petBanner"><span class="mini">${sprite(data.active ?? 0)}</span><span>동물 키우기<small>${pet ? safe(pet.name) + ' · ' + mood(pet)[1] : '어떤 친구를 키워 볼까?'}</small></span><span class="friends">${others.map(sprite).join('')}</span><b>›</b></a>`
}

const snacks = [
  ['🍎', '사과'],
  ['🍌', '바나나'],
  ['🍓', '딸기'],
  ['🥦', '브로콜리'],
  ['🍙', '주먹밥'],
  ['🥞', '팬케이크'],
  ['🍠', '고구마'],
  ['🍪', '쿠키'],
]
const lemon = ['🍋', '레몬']
const cares = [
  ['밥 주기', '배부름'],
  ['놀아 주기', '즐거움'],
  ['씻기기', '깨끗함'],
  ['재우기', '기운'],
]
const needWishes = [
  ['feed', '🍽️', '꼬르륵… 맛있는 거 먹고 싶어!'],
  ['game', '🎈', '심심해~ 나랑 같이 놀자!'],
  ['bath', '🛁', '꼬질꼬질해. 뽀득뽀득 씻겨 줘!'],
  ['sleep', '🌙', '눈이 스르르… 재워 줄래?'],
]
const funWishes = (friend) => [
  ['stroke', '🤚', '손으로 쓰담쓰담 해 줘!'],
  ['game:' + friend.game, ...gameWish(friend.game)],
  ['feed', '🍽️', '냠냠, 간식 시간이다!'],
  ['deco', '🎀', '나를 예쁘게 꾸며 줄래?'],
  ['game:hide', ...gameWish('hide')],
  ['bath', '🛁', '보글보글 거품 목욕 하고 싶어!'],
  ['game:song', ...gameWish('song')],
  ['game:catch', ...gameWish('catch')],
  ['game:ball', ...gameWish('ball')],
]
const gameWish = (id) =>
  ({
    catch: ['🧺', '간식 받기 놀이 하자!'],
    hide: ['🙈', '숨바꼭질하자! 나 찾아봐!'],
    song: ['🎵', '내 노래 따라 해 볼래?'],
    ball: ['🏀', '나랑 공놀이하자!'],
  })[id]
const lullaby = [523, 523, 784, 784, 880, 880, 784, 698, 698, 659, 659, 587, 587, 523]
const tub = svg(
  oval(38, 84, 9, 7, '#ffe09a') +
    oval(162, 84, 9, 7, '#ffe09a') +
    path('M8 14H192L178 66Q174 82 156 82H44Q26 82 22 66Z', '#c9efe6') +
    [36, 84, 132].map((x) => drawAt(x, 32, 0.32, heart)).join('') +
    box(-2, 4, 204, 16, 8, '#fff') +
    [14, 40, 150, 178]
      .map((x, n) => oval(x, 2, 11 + (n % 2) * 4, 9, '#fff', 'stroke="#bfe3f4"'))
      .join(''),
  '-6 -10 212 104',
)
const blanket = svg(
  path('M5 13Q50 -5 95 13L101 43Q50 52 -1 43Z', '#ffb3c6') +
    [
      [14, 23, star],
      [32, 17, heart],
      [50, 25, star],
      [66, 17, heart],
      [80, 24, star],
      [28, 33, heart],
      [66, 34, heart],
    ]
      .map(([x, y, art]) => drawAt(x, y, 0.09, art))
      .join('') +
    path('M3 12Q50 -9 97 12L98 20Q50 1 2 20Z', '#fff6e2'),
  '-3 0 106 49',
  1.4,
).replace('<svg ', '<svg preserveAspectRatio="none" ')
const dirt = [
  [32, 58, 15],
  [66, 70, 18],
  [44, 82, 14],
  [70, 46, 11],
  [27, 74, 12],
]

export function pets({ root, modal, tell, ding, signal }) {
  const page = root.closest('.play')
  page.classList.add('petPlay')
  let i = data.active,
    pet = data.pets[i],
    friend = friends[i]
  let mode = 'zoo',
    wish,
    hand = {},
    speechTimer,
    wordless = 0,
    refs = {}
  const $ = (s) => root.querySelector(s)
  const $$ = (s) => [...root.querySelectorAll(s)]

  // 장면이 바뀌면 이전 장면의 예약은 모두 사라집니다.
  let timers = new Set()
  const later = (ms, fn) => {
    const id = setTimeout(() => {
      timers.delete(id)
      fn()
    }, ms)
    timers.add(id)
    return id
  }
  const calmDown = () => {
    timers.forEach(clearTimeout)
    timers = new Set()
  }
  // 창을 열 때 버튼에 초점 테두리가 생기거나 자판이 올라오지 않게 합니다.
  const card = (html) => {
    const d = modal(html)
    document.activeElement?.blur()
    return d
  }
  const persist = () => store() || tell('저장 공간을 확인해 주세요')
  const chirp = (notes = friend.voice, gap = 110) =>
    notes.forEach((note, n) => later(n * gap, () => ding(note)))

  /* 친구 고르기 */
  function choose() {
    calmDown()
    mode = 'zoo'
    refs = {}
    const mine = friends.map((_, k) => data.pets[k]).filter(Boolean)
    mine.forEach(tick)
    root.innerHTML = `<div class="zooView"><p>${mine.length ? '오늘은 누구를 만날까?' : '함께 살 친구를 골라 봐!'}</p><div class="zoo">${friends
      .map(({ species }, k) => {
        const p = data.pets[k]
        return `<button class="${p ? 'mine' : ''}" ${k === data.active ? 'aria-current="true"' : ''}><span class="zooPic">${dressed(k)}</span><b>${p ? safe(p.name) : species}</b><small>${p ? `${ages[stage(p.xp)]} · ♥ ${p.xp}` : '처음 만나기'}</small>${p ? `<i class="zooMood" role="img" aria-label="${mood(p)[1]}">${mood(p)[0]}</i>` : ''}</button>`
      })
      .join('')}</div></div>`
    $$('.zoo button').forEach(
      (el, k) => (el.onclick = () => (data.pets[k] ? enter(k) : nameCard(k))),
    )
  }
  function nameCard(k) {
    const old = data.pets[k],
      { species, trait, names } = friends[k]
    const d =
      card(`<form class="nameForm petCard"><div>${sprite(k)}</div><div><h2>${species} 이름은?</h2>
    <p class="trait">${trait}</p>
    <input aria-label="이름" maxlength="10" autocomplete="off" placeholder="이름을 적거나 골라 줘">
    <div class="nameIdeas">${names.map((n) => `<button type="button">${n}</button>`).join('')}</div>
    <div class="row"><button type="button" data-close>취소</button><button class="primary">${old ? '바꾸기' : '함께하기'}</button></div></div></form>`)
    const input = d.querySelector('input')
    input.value = old?.name || ''
    d.querySelectorAll('.nameIdeas button').forEach(
      (b) => (b.onclick = () => (input.value = b.textContent)),
    )
    d.querySelector('form').onsubmit = (e) => {
      e.preventDefault()
      const name = input.value.trim() || species
      d.close()
      if (old) {
        old.name = name
        persist()
        if (mode === 'zoo') return choose()
        sync()
        say(josa(name, '이', '') + '! 마음에 쏙 들어!', 2600)
        return
      }
      data.pets[k] = {
        name,
        xp: 0,
        values: [58, 65, 76, 82],
        last: Date.now(),
        sleep: 0,
        deco: {},
        known: {},
        wish: 0,
        grown: 0,
      }
      newDay().hello = true
      enter(k, true)
    }
  }

  /* 친구의 방 */
  function enter(k, first) {
    calmDown()
    i = data.active = k
    pet = data.pets[k]
    friend = friends[k]
    tick(pet)
    persist()
    root.innerHTML = `<div class="petView">
    <section class="petRoom pet-scenery">
      <div class="roomThings"></div>
      <div class="petFigure">
        <span class="petShadow"></span><div class="wornBack"></div>
        <button class="petTap" aria-label="쓰다듬기">${sprite(i)}</button>
        <div class="petCare" aria-hidden="true"></div><div class="worn"></div>
        <span class="loveGauge" aria-hidden="true">${icon(heart)}<i>${icon(heart)}</i></span>
      </div>
      <span class="nightVeil"></span><div class="nightSky"><span class="zzz"><i>z</i><i>z</i><i>Z</i></span></div>
      <div class="petHud">
        <div class="hudSide"><button class="friendsBtn"><span>${sprite(i)}</span>친구들</button><button class="stampBtn" aria-label="오늘의 도장"></button></div>
        <button class="namePlate"><b></b><small></small><span class="heartBar"><i></i><em></em></span></button>
        <div class="hudSide"><button class="starPill" aria-label="별"><span>${icon(star)}</span><b></b></button><button class="decoBtn"><span>🎀</span>꾸미기</button></div>
      </div>
      <div class="petSay"><i aria-hidden="true"></i><span role="status"></span><button class="readBtn" aria-label="소리로 듣기">🔊</button></div>
    </section>
    <section class="petDock"></section>
    <div class="petFx" aria-hidden="true"></div></div>`
    refs = {
      view: $('.petView'),
      room: $('.petRoom'),
      figure: $('.petFigure'),
      care: $('.petCare'),
      dock: $('.petDock'),
      fx: $('.petFx'),
    }
    $('.friendsBtn').onclick = choose
    $('.namePlate').onclick = notebook
    $('.stampBtn').onclick = notebook
    $('.starPill').onclick = $('.decoBtn').onclick = () => {
      if (mode === 'sleep') say('쉿, 자고 있어. 일어나면 꾸며 줘!', 2200, '🤫')
      else if (mode === 'room') decorate()
    }
    $('.petSay').onclick = () => read($('.petSay span').textContent)
    hearable()
    $('.petTap').onclick = (e) => {
      // 터치는 아래 포인터 이벤트가 맡고, 여기서는 키보드만 처리합니다.
      if (e.detail === 0) hand.tap?.()
    }
    refs.room.onpointerdown = (e) => {
      if (e.target.closest('.petHud,.petSay,.thing,.gift,.guest,.dream,.movable')) return
      refs.room.setPointerCapture(e.pointerId)
      hand.down?.(at(e))
    }
    refs.room.onpointermove = (e) => {
      if (refs.room.hasPointerCapture(e.pointerId)) hand.move?.(at(e))
    }
    refs.room.onpointerup = (e) => {
      if (refs.room.hasPointerCapture(e.pointerId)) hand.up?.(at(e))
    }
    refs.room.onpointercancel = () => hand.up?.()
    watcher.disconnect()
    fit()
    watcher.observe(refs.room)
    dress()
    if (pet.sleep) asleep()
    else {
      roomScene()
      if (first) {
        say(`내 이름은 ${josa(pet.name, '이', '')}야! 만나서 반가워!`, 3600)
        burst(refs.fx, ...middle(refs.fx, refs.figure), ['heart', 'star', 'flower'], {
          n: 24,
          spread: 190,
          rise: 190,
          time: 1700,
        })
        chirp()
      } else if (pet.rested) wake(true)
      else {
        say(greeting(), 3600)
        chirp()
      }
    }
  }
  const greeting = () => {
    const hour = new Date().getHours()
    if (Math.random() < 0.4) {
      if (hour < 11) return `좋은 아침! ${friend.hello}`
      if (hour >= 19) return '별이 뜨는 저녁이야. 오늘 하루 어땠어?'
    }
    return friend.hello
  }
  // 방 크기에 맞춰 친구 크기를 정합니다. 말풍선은 넓은 방에서 옆으로, 낮은 방에서 아래로 갑니다.
  function fit() {
    const { room, view } = refs
    if (!room?.isConnected) return
    const w = room.clientWidth,
      h = room.clientHeight
    if (!w || !h) return
    const wide = w / h > 1.15
    const short = !wide && h < 400
    room.classList.toggle('wide', wide)
    room.classList.toggle('short', short)
    room.classList.toggle('tall', !wide && h > 540)
    const size = wide
      ? Math.min(w * 0.46, h * 0.76)
      : Math.min(w * 0.86, short ? h - 118 : (h - 96) * 0.78)
    view.style.setProperty('--pet', Math.round(Math.min(size, 560)) + 'px')
  }
  const watcher = new ResizeObserver(fit)
  const at = (e) => {
    const view = refs.view.getBoundingClientRect(),
      box = refs.figure.getBoundingClientRect()
    return {
      x: e.clientX - view.left,
      y: e.clientY - view.top,
      px: ((e.clientX - box.left) / box.width) * 100,
      py: ((e.clientY - box.top) / box.height) * 100,
    }
  }
  const onPet = (p) => p && p.px > 2 && p.px < 98 && p.py > 2 && p.py < 100
  const petCenter = () => middle(refs.fx, refs.figure)

  // 말풍선. ms가 있으면 그동안만 말하고 다시 하고 싶은 일을 보여 줍니다.
  function say(text, ms, mark = '') {
    clearTimeout(speechTimer)
    timers.delete(speechTimer)
    const box = $('.petSay')
    if (!box) return
    box.querySelector('span').textContent = text
    box.querySelector('i').textContent = mark
    box.classList.remove('talk', 'hush')
    void box.offsetWidth
    box.classList.add('talk')
    wordless = 0
    if (ms) speechTimer = later(ms, showWish)
  }
  // 말풍선을 누르면 기기에 들어 있는 한국어 목소리로 읽습니다. 온라인 목소리는 쓰지 않습니다.
  const speech = window.speechSynthesis
  const findVoice = () => speech?.getVoices().find((v) => v.lang.startsWith('ko') && v.localService)
  const hearable = () => $('.petSay')?.classList.toggle('hearable', !!findVoice())
  speech?.addEventListener?.('voiceschanged', hearable, { signal })
  function read(text) {
    try {
      const voice = findVoice()
      if (!voice || localStorage.getItem('mongle-sound') === 'off') return
      speech.cancel()
      const line = new SpeechSynthesisUtterance(text.replace(/[~…]/g, ' '))
      line.voice = voice
      line.lang = voice.lang
      line.pitch = 1.35
      speech.speak(line)
    } catch {}
  }
  function makeWish() {
    const weak = weakest(pet)
    const list = funWishes(friend)
    wish = weak < 0 ? list[pet.wish % list.length] : needWishes[weak]
  }
  function showWish() {
    // 꾸미는 동안에는 장식을 가리지 않도록 말을 마치면 말풍선을 숨깁니다.
    if (mode === 'deco') $('.petSay').classList.add('hush')
    if (mode !== 'room') return
    makeWish()
    say(wish[2], 0, wish[1])
    const kind = wish[0].split(':')[0]
    $$('.care').forEach((b, k) =>
      b.classList.toggle('wished', kind === ['feed', 'game', 'bath', 'sleep'][k]),
    )
    $('.decoBtn').classList.toggle('wished', kind === 'deco')
    refs.figure.classList.toggle('askHand', kind === 'stroke')
  }

  /* 화면의 숫자와 막대를 현재 기록에 맞춥니다. */
  function sync() {
    if (!refs.view?.isConnected) return
    const level = stage(pet.xp),
      from = [0, ...steps][level],
      to = steps[level]
    const day = newDay()
    $('.namePlate b').textContent = pet.name
    $('.namePlate small').textContent = ages[level] + ' ' + friend.species
    $('.heartBar i').style.width = (to ? (pet.xp - from) / (to - from) : 1) * 100 + '%'
    $('.heartBar em').textContent = '♥ ' + pet.xp + (to ? ' / ' + to : '')
    $('.namePlate').setAttribute('aria-label', `${pet.name} 수첩 보기. 하트 ${pet.xp}개`)
    $('.starPill b').textContent = data.stars
    $('.starPill').setAttribute('aria-label', `별 ${data.stars}개. 꾸미기`)
    $('.stampBtn').innerHTML = [0, 1, 2]
      .map((n) => `<i class="${n < day.stamps ? 'on' : ''}">🐾</i>`)
      .join('')
    $('.stampBtn').setAttribute('aria-label', `오늘의 도장 ${Math.min(3, day.stamps)}개`)
    refs.view.dataset.age = level
    refs.room.classList.toggle('night', !!pet.sleep)
    $$('.care').forEach((b, k) => {
      const v = Math.round(pet.values[k])
      b.querySelector('.gauge i').style.width = v + '%'
      b.classList.toggle('low', v < 38)
      b.setAttribute('aria-label', `${cares[k][0]}. ${cares[k][1]} ${v}퍼센트`)
    })
    if (mode === 'room') muddy()
  }
  function muddy() {
    const n = pet.values[2] < 50 ? Math.ceil((50 - pet.values[2]) / 11) + 1 : 0
    refs.care.innerHTML = dirt
      .slice(0, n)
      .map(([x, y, w]) => `<i class="mud" style="left:${x}%;top:${y}%;width:${w}%"></i>`)
      .join('')
  }
  function change(...amounts) {
    pet.values = pet.values.map((v, k) => cap(v + (amounts[k] || 0)))
  }
  // 하트와 별이 날아가서 쌓입니다.
  function reward(hearts, stars = 0) {
    pet.xp += hearts
    data.stars += stars
    persist()
    const from = petCenter()
    const bump = (el) => () => {
      sync()
      el.classList.remove('bump')
      void el.offsetWidth
      el.classList.add('bump')
    }
    if (hearts)
      fly(refs.fx, from, middle(refs.fx, $('.heartBar')), 'heart', {
        n: Math.min(hearts, 3),
        land: () => $('.namePlate') && bump($('.namePlate'))(),
      })
    if (stars)
      fly(refs.fx, from, middle(refs.fx, $('.starPill')), 'star', {
        n: Math.min(stars, 6),
        land: () => $('.starPill') && bump($('.starPill'))(),
      })
    later(1400, sync)
  }
  // 친구가 바라던 일을 해 주면 도장과 별을 받습니다.
  function grant(kind) {
    if (!wish) makeWish()
    const wanted = wish[0]
    if (wanted !== kind && wanted !== kind.split(':')[0]) return false
    if (!needWishes.includes(wish)) pet.wish++
    wish = null
    newDay().stamps++
    data.stars++
    persist()
    return true
  }
  const cheer = () => {
    pop(
      refs.fx,
      petCenter()[0],
      petCenter()[1] - refs.figure.offsetHeight * 0.45,
      '소원 도장 쾅! 🐾',
      30,
    )
    ding(988)
  }

  /* 평소 방: 쓰다듬고, 장식을 눌러 보고, 할 일을 고릅니다. */
  function roomScene() {
    calmDown()
    mode = 'room'
    refs.room.dataset.mode = 'room'
    refs.care.innerHTML = ''
    refs.room.querySelectorAll('.gift,.guest,.dream,.petTool').forEach((el) => el.remove())
    refs.dock.className = 'petDock cares'
    refs.dock.innerHTML = cares
      .map(
        ([label], k) =>
          `<button class="care"><span class="careIcon">${[friend.food[0], '⚽', '🛁', '🌙'][k]}</span><b>${label}</b><span class="gauge"><i></i></span></button>`,
      )
      .join('')
    ;[feed, gameMenu, bath, lull].forEach((go, k) => ($$('.care')[k].onclick = go))
    hand = strokeHand()
    sync()
    showWish()
    later(700, settle)
    const chat = () => {
      later(4000, chat)
      if (document.hidden || ++wordless < 4) return
      if (Math.random() < 0.45) guest()
      else say(pick(friend.idle), 3800)
      wordless = 0
    }
    later(4000, chat)
  }
  // 밀려 있던 축하를 하나씩 보여 줍니다: 성장 → 도장 선물 → 오늘의 첫 선물
  function settle() {
    if (mode !== 'room' || document.querySelector('dialog[open]')) return
    const level = stage(pet.xp)
    const old = pet.grown ?? 0
    if (level > old) {
      const gifts = [...decor.values()].filter(
        (d) => d.gift && d.gift > old && d.gift <= level && !data.owned.includes(d.id),
      )
      const before = pet.grown === undefined
      pet.grown = level
      data.owned.push(...gifts.map((d) => d.id))
      data.stars += 5
      persist()
      sync()
      ;[523, 659, 784, 1046, 1318].forEach((n, k) => later(k * 120, () => ding(n)))
      burst(refs.fx, ...petCenter(), ['star', 'heart', 'flower', 'spark'], {
        n: 28,
        spread: 210,
        rise: 210,
        time: 1900,
      })
      const d =
        card(`<div class="petCard growCard"><div class="cardPet">${dressed(i)}</div><div><h2>${before ? '그동안 함께해 줘서 고마워!' : `쑥쑥! ${josa(ages[level], '이', '가')} 됐어요!`}</h2>
      <p>${gifts.length ? '성장 선물이 도착했어요.' : '축하 별을 받았어요.'}</p>
      <div class="gifts">${gifts.map((g) => `<figure>${picture(g)}<figcaption>${g.name}</figcaption></figure>`).join('')}<figure>${icon(star)}<figcaption>별 5개</figcaption></figure></div>
      <button class="primary" data-close>고마워!</button></div></div>`)
      d.addEventListener('close', () => later(500, settle), { once: true, signal })
      return
    }
    const day = newDay()
    if (day.stamps >= 3 && !day.bonus) giftBox('도장 세 개를 다 모았어! 선물 상자야!', 5, 'bonus')
    else if (!day.hello) giftBox('기다렸어! 오늘의 선물을 열어 봐!', 3, 'hello')
  }
  function giftBox(text, stars, flag) {
    if ($('.gift')) return
    const box = document.createElement('button')
    box.className = 'gift'
    box.setAttribute('aria-label', '선물 상자 열기')
    box.innerHTML = '<span>🎁</span>'
    refs.room.append(box)
    say(text, 5000, '🎁')
    box.onclick = () => {
      if (newDay()[flag]) return
      data.day[flag] = true
      data.stars += stars
      persist()
      const here = middle(refs.fx, box)
      box.remove()
      burst(refs.fx, ...here, ['star', 'spark', 'flower'], { n: 16, spread: 130, rise: 130 })
      fly(refs.fx, here, middle(refs.fx, $('.starPill')), 'star', { n: stars, land: sync })
      chirp([659, 784, 1046])
      say(`짜잔! 별 ${stars}개가 들어 있었어!`, 2600, '⭐')
      later(2800, settle)
    }
  }
  // 가끔 창밖에서 손님이 찾아옵니다. 하루 세 번까지 별을 줍니다.
  function guest() {
    if ($('.guest')) return
    const el = document.createElement('button')
    el.className = 'guest'
    el.textContent = pick(['🦋', '🐞', '🐦'])
    el.setAttribute('aria-label', '찾아온 손님 만나기')
    refs.room.append(el)
    say('어? 누가 놀러 왔어!', 3000, '👀')
    const w = refs.room.clientWidth,
      h = refs.room.clientHeight
    const go = (x, y) => ({ transform: `translate(${x * w}px,${y * h}px)` })
    const motion = el.animate(
      calm.matches
        ? [go(0.72, 0.34), go(0.72, 0.34)]
        : [go(-0.15, 0.5), go(0.2, 0.32), go(0.45, 0.42), go(0.72, 0.26), go(1.08, 0.4)],
      { duration: 9000, easing: 'linear' },
    )
    motion.onfinish = () => el.remove()
    pressable(el, () => {
      const here = middle(refs.fx, el)
      el.remove()
      ding(1046)
      burst(refs.fx, ...here, ['spark', 'flower'], { n: 12 })
      if (newDay().guests++ < 3) {
        data.stars++
        fly(refs.fx, here, middle(refs.fx, $('.starPill')), 'star', { land: sync })
      }
      persist()
      say('반짝! 손님이랑 인사했다!', 2400, '✨')
    })
  }

  /* 쓰다듬기: 손가락을 따라 하트가 피고, 가득 차면 친구가 녹아내립니다. */
  function strokeHand() {
    let love = 0,
      last = null,
      trail = 0,
      far = 0,
      cooling
    const gauge = () => {
      refs.figure.style.setProperty('--love', love + '%')
      refs.figure.classList.toggle('loving', love > 0)
      clearTimeout(cooling)
      timers.delete(cooling)
      if (love)
        cooling = later(2600, () => {
          love = 0
          gauge()
        })
    }
    const melt = () => {
      love = 0
      gauge()
      change(0, 8)
      const stamped = grant('stroke')
      reward(1)
      chirp()
      say(friend.stroke, 2800, '💗')
      burst(refs.fx, ...petCenter(), ['heart', 'heart', 'flower'], { n: 14, spread: 130 })
      if (stamped) cheer()
      later(2000, settle)
    }
    const add = (amount) => {
      love += amount
      if (love >= 100) melt()
      else gauge()
    }
    const poke = (p) => {
      const { eye, neck } = friend.fit
      const zone = p.py < eye - 9 ? 0 : p.py < neck ? 1 : p.py < 86 ? 2 : 3
      ding(560 + zone * 70)
      if (zone === friend.tickle) {
        burst(refs.fx, p.x, p.y, ['star', 'heart', '♪'], { n: 10 })
        const fresh = !pet.known.tickle
        pet.known.tickle = true
        if (fresh) persist()
        say(friend.tickled, 2400, fresh ? '🔍' : '😆')
        add(34)
      } else {
        burst(refs.fx, p.x, p.y, 'heart', { n: 3, spread: 40, rise: 60 })
        say(
          ['머리를 쓰담쓰담~', '볼이 말랑말랑!', '배를 토닥토닥~', '발바닥 콩! 하이파이브!'][zone],
          1900,
        )
        add(20)
      }
    }
    return {
      tap: () => {
        const [x, y] = petCenter()
        poke({ x, y, py: [10, friend.fit.eye, 80, 95][friend.tickle] })
      },
      down(p) {
        last = onPet(p) ? p : null
        far = trail = 0
      },
      move(p) {
        if (!last) return
        const d = Math.hypot(p.x - last.x, p.y - last.y)
        last = p
        if (!onPet(p)) return
        far += d
        trail += d
        if (trail < 24) return
        trail = 0
        if (far < 30) return
        burst(refs.fx, p.x, p.y, 'heart', { n: 1, size: 24, spread: 22, rise: 60, time: 800 })
        ding(420 + love * 4)
        add(5)
      },
      up(p) {
        if (last && p && far < 14) poke(p)
        last = null
      },
    }
  }

  const leave = (label = '다 했어요') => `<button class="leave">${label}</button>`

  /* 밥 주기: 음식을 끌어서 입에 넣어 줍니다. */
  function feed() {
    calmDown()
    makeWish()
    mode = 'feed'
    refs.room.dataset.mode = 'feed'
    refs.figure.classList.remove('askHand')
    const hungry = pet.values[0] < 90
    const menu = shuffle([
      friend.food,
      lemon,
      ...shuffle(snacks.filter((s) => s[0] !== friend.food[0])).slice(0, 2),
    ])
    let eaten = 0,
      busy = false
    refs.dock.className = 'petDock tray'
    refs.dock.innerHTML = `<div class="foods">${menu.map(([emoji, name]) => `<button class="food" aria-label="${name} 먹이기"><span>${emoji}</span><b>${name}</b></button>`).join('')}</div><div class="trayEnd"><span class="plate" role="img" aria-label="세 입 중 0입">${'<i></i>'.repeat(3)}</span>${leave('그만')}</div>`
    $('.leave').onclick = roomScene
    say('아~ 음식을 끌어서 입에 쏙!', 0, '👄')
    hand = {}
    const mouth = () => {
      const box = refs.figure.getBoundingClientRect(),
        view = refs.view.getBoundingClientRect()
      return [
        box.left - view.left + (box.width * friend.fit.x) / 100,
        box.top - view.top + (box.height * friend.fit.mouth) / 100,
      ]
    }
    $$('.food').forEach((button, k) => {
      const [emoji, name] = menu[k]
      let ghost, start
      const place = (x, y) =>
        (ghost.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`)
      const spot = (e) => {
        const view = refs.view.getBoundingClientRect()
        return [e.clientX - view.left, e.clientY - view.top]
      }
      const lift = () => {
        ghost = document.createElement('span')
        ghost.className = 'foodGhost'
        ghost.textContent = emoji
        refs.fx.append(ghost)
        button.classList.add('lifted')
      }
      const putBack = () => {
        ghost?.remove()
        ghost = start = null
        button.classList.remove('lifted')
        refs.room.classList.remove('yum')
      }
      const serve = () => {
        busy = true
        start = null
        button.disabled = true
        refs.room.classList.remove('yum')
        const [x, y] = mouth()
        ghost.classList.add('go')
        place(x, y)
        const food = ghost
        ;[1, 2, 3].forEach((bite) =>
          later(120 + bite * 330, () => {
            food.dataset.bite = bite
            ding(300 + bite * 50)
            burst(refs.fx, x, y, ['·', '✦'], { n: 5, size: 20, spread: 60, rise: 30, time: 600 })
            pop(refs.fx, x + (bite - 2) * 60, y - 46, ['냠', '냠', '꿀꺽!'][bite - 1], 28)
          }),
        )
        later(1350, () => {
          food.remove()
          taste(emoji, name)
        })
      }
      button.onpointerdown = (e) => {
        if (busy || button.disabled) return
        button.setPointerCapture(e.pointerId)
        start = spot(e)
        lift()
        place(...start)
      }
      button.onpointermove = (e) => {
        if (!start) return
        const [x, y] = spot(e)
        place(x, y)
        const [mx, my] = mouth()
        refs.room.classList.toggle(
          'yum',
          Math.hypot(x - mx, y - my) < refs.figure.offsetWidth * 0.55,
        )
      }
      button.onpointerup = (e) => {
        if (!start) return
        const [x, y] = spot(e)
        const inRoom = refs.room.getBoundingClientRect()
        const tapped = Math.hypot(x - start[0], y - start[1]) < 12
        const inside =
          e.clientX > inRoom.left &&
          e.clientX < inRoom.right &&
          e.clientY > inRoom.top &&
          e.clientY < inRoom.bottom
        if (tapped || inside) serve()
        else putBack()
      }
      button.onpointercancel = putBack
      button.onclick = (e) => {
        if (e.detail !== 0 || busy || button.disabled) return
        lift()
        serve()
      }
    })
    function taste(emoji, name) {
      const full = pet.values[0] >= 97
      change(14, 3, -2, 1)
      eaten++
      $$('.plate i').forEach((el, n) => (el.textContent = n < eaten ? '✓' : ''))
      $('.plate').setAttribute('aria-label', `세 입 중 ${eaten}입`)
      const [x, y] = mouth()
      if (emoji === friend.food[0]) {
        const fresh = !pet.known.food
        pet.known.food = true
        say(friend.love, 0, fresh ? '🔍' : '😍')
        burst(refs.fx, x, y, ['heart', 'star', 'heart'], { n: 16, spread: 140, rise: 130 })
        chirp()
      } else if (emoji === '🍋') {
        say(friend.sour, 0, '😝')
        burst(refs.fx, x, y, ['💦', '⚡', '！'], { n: 10, spread: 130 })
        chirp([900, 700, 900, 700], 80)
      } else {
        say(full ? `배가 빵빵! 그래도 ${josa(name, '은', '는')} 맛있어!` : friend.eat, 0, '😋')
        burst(refs.fx, x, y, 'heart', { n: 6 })
        chirp()
      }
      reward(1)
      if (eaten < 3) return void later(900, () => (busy = false))
      $('.leave').hidden = true
      later(1900, () => {
        const stamped = grant('feed')
        roomScene()
        reward(0, hungry ? 2 : 1)
        say('배가 든든해! 잘 먹었습니다!', 2600, '🥰')
        if (stamped) later(500, cheer)
      })
    }
  }

  /* 씻기기: 스펀지로 문질러 거품을 내고, 샤워기로 헹굽니다. */
  function bath() {
    calmDown()
    makeWish()
    mode = 'bath'
    refs.room.dataset.mode = 'bath'
    refs.figure.classList.remove('askHand')
    const dirty = pet.values[2] < 90
    const goal = 16
    let foam = [],
      rinsing = false,
      done = false,
      last = null,
      tip = 0
    const spots = [...dirt].slice(0, dirty ? 5 : 2)
    refs.care.innerHTML =
      spots
        .map(([x, y, w]) => `<i class="mud" style="left:${x}%;top:${y}%;width:${w}%"></i>`)
        .join('') + `<span class="tub">${tub}</span>`
    const tool = document.createElement('span')
    tool.className = 'petTool'
    refs.fx.append(tool)
    refs.dock.className = 'petDock tray bathTray'
    refs.dock.innerHTML = `<button class="bathTool"><span>🧽</span><b>쓱싹쓱싹</b></button><div class="trayEnd"><span class="progress" role="img"><i></i></span>${leave('그만')}</div>`
    const stop = () => {
      tool.remove()
      roomScene()
    }
    $('.leave').onclick = stop
    say('스펀지로 나를 쓱싹쓱싹 문질러 줘!', 0, '🧽')
    const progress = () => {
      const part = rinsing ? 0.5 + (1 - foam.length / goal) / 2 : foam.length / goal / 2
      $('.progress i').style.width = part * 100 + '%'
      $('.progress').setAttribute('aria-label', `목욕 ${Math.round(part * 100)}퍼센트`)
    }
    const lather = (px, py) => {
      if (foam.length >= goal) return
      const el = document.createElement('i')
      el.className = 'foam'
      el.style.cssText = `left:${clamp(px, 14, 86)}%;top:${clamp(py, 14, 86)}%;width:${17 + Math.random() * 12}%`
      refs.care.append(el)
      foam.push({ el, px: clamp(px, 14, 86), py: clamp(py, 14, 86) })
      ding(480 + foam.length * 18)
      const mud = refs.care.querySelector('.mud')
      if (mud && foam.length % 3 === 0) mud.remove()
      progress()
      if (foam.length < goal) return
      refs.care.querySelectorAll('.mud').forEach((m) => m.remove())
      last = null
      later(500, () => {
        rinsing = true
        tool.textContent = '🚿'
        $('.bathTool').innerHTML = '<span>🚿</span><b>쏴아쏴아</b>'
        say('거품이 몽글몽글! 이제 물로 헹궈 줘!', 0, '🚿')
        chirp([523, 659, 784])
      })
    }
    const rinse = (px, py) => {
      const near = foam.filter((f) => Math.hypot(f.px - px, f.py - py) < 24)
      near.slice(0, 2).forEach((f) => {
        f.el.classList.add('gone')
        later(400, () => f.el.remove())
        foam.splice(foam.indexOf(f), 1)
        ding(880 - foam.length * 20)
      })
      progress()
      if (foam.length || done) return
      done = true
      $('.leave').hidden = true
      tool.remove()
      hand = {}
      say(friend.clean, 0, '✨')
      burst(refs.fx, ...petCenter(), ['spark', 'star', 'foam'], {
        n: 22,
        spread: 170,
        rise: 150,
        time: 1500,
      })
      chirp([659, 784, 988, 1318])
      later(2000, () => {
        change(0, 6, 100, -3)
        const stamped = grant('bath')
        roomScene()
        reward(2, dirty ? 2 : 1)
        say('뽀송뽀송, 기분 최고야!', 2600, '🥰')
        if (stamped) later(500, cheer)
      })
    }
    const rub = (p) => {
      tool.style.transform = `translate(${p.x}px,${p.y}px) translate(-50%,-${rinsing ? 95 : 50}%)`
      const gap = last ? Math.hypot(p.x - last.x, p.y - last.y) : 99
      tip += gap
      if (rinsing && tip > 16) {
        tip = 0
        burst(refs.fx, p.x, p.y, 'drop', { n: 3, size: 16, spread: 36, rise: -80, time: 600 })
      }
      if (!onPet(p) || gap < (rinsing ? 10 : 22)) return
      last = p
      if (rinsing) rinse(p.px, p.py)
      else lather(p.px + Math.random() * 10 - 5, p.py + Math.random() * 10 - 5)
    }
    const auto = () => {
      if (rinsing) {
        const [f] = foam
        if (f) rinse(f.px, f.py)
      } else lather(18 + Math.random() * 64, 18 + Math.random() * 60)
    }
    hand = {
      tap: auto,
      down(p) {
        last = null
        tool.classList.add('on')
        rub(p)
      },
      move: rub,
      up: () => tool.classList.remove('on'),
    }
    tool.textContent = '🧽'
    $('.bathTool').onclick = auto
    progress()
  }

  /* 재우기: 불을 끄고 토닥토닥 세 번. 잠든 동안 기운이 차오릅니다. */
  function lull() {
    calmDown()
    makeWish()
    mode = 'lull'
    refs.room.dataset.mode = 'lull'
    refs.figure.classList.remove('askHand')
    refs.care.innerHTML = ''
    refs.dock.className = 'petDock tray lullTray'
    refs.dock.innerHTML = `<button class="lamp"><span>💡</span><b>불 끄기</b></button>${leave('그만')}`
    const stop = () => {
      refs.room.classList.remove('night')
      roomScene()
    }
    $('.leave').onclick = stop
    say('하아암~ 불을 꺼 줄래?', 0, '🥱')
    hand = {}
    let pats = 0
    const pat = (p) => {
      if (pats >= 3) return
      const phrase = [lullaby.slice(0, 5), lullaby.slice(5, 10), lullaby.slice(9)][pats++]
      phrase.forEach((note, n) => later(n * 240, () => ding(note / 2)))
      const [x, y] = p?.x ? [p.x, p.y] : petCenter()
      pop(refs.fx, x, y - 20, '토닥', 32)
      burst(refs.fx, x, y, ['♪', 'star'], { n: 4, spread: 60 })
      $$('.pats i').forEach((el, n) => el.classList.toggle('on', n < pats))
      refs.care.style.setProperty('--tuck', pats / 3)
      say(['따뜻해… 한 번 더…', '눈이 스르르 감겨…', friend.night][pats - 1], 0, '😴')
      if (pats < 3) return
      $('.leave').hidden = true
      later(1500, () => {
        change(-2, 0, 0, 14)
        pet.sleep = Date.now()
        pet.dreams = 0
        const stamped = grant('sleep')
        persist()
        asleep()
        reward(1)
        if (stamped) later(500, cheer)
      })
    }
    $('.lamp').onclick = () => {
      refs.room.classList.add('night')
      ding(330)
      refs.care.innerHTML = bedding()
      refs.care.style.setProperty('--tuck', 0)
      $('.lamp').outerHTML =
        '<button class="patBtn"><span>🤚</span><b>토닥토닥</b><span class="pats"><i>★</i><i>★</i><i>★</i></span></button>'
      $('.patBtn').onclick = () => pat()
      say('이불 덮고 토닥토닥 해 줘…', 0, '🌙')
      hand = { tap: pat, up: (p) => onPet(p) && pat(p) }
    }
  }
  const bedding = () =>
    `<span class="sleepMask" style="left:${friend.fit.x}%;top:${friend.fit.eye}%;width:${friend.fit.eyes * 1.22}%">${svg('<path d="M4 24Q4 6 30 6Q42 6 50 12Q58 6 70 6Q96 6 96 24Q96 44 72 44Q58 44 50 34Q42 44 28 44Q4 44 4 24Z" fill="#a897ea"/><path d="M20 24Q28 32 36 24M64 24Q72 32 80 24" fill="none"/>', '0 0 100 50', 2.6)}</span><span class="blanket" style="top:${friend.fit.neck - 3}%">${blanket}</span>`

  function asleep() {
    calmDown()
    mode = 'sleep'
    refs.room.dataset.mode = 'sleep'
    refs.figure.classList.remove('askHand')
    refs.care.innerHTML = bedding()
    refs.care.style.setProperty('--tuck', 1)
    refs.dock.className = 'petDock tray sleepTray'
    refs.dock.innerHTML = `<div class="nap"><span>🌙</span><div class="napBar"><i></i></div><span>☀️</span><small></small></div><button class="wakeBtn"><span>☀️</span><b>깨우기</b></button><button class="visitBtn"><span>🐾</span><b>다른 친구</b></button>`
    $('.wakeBtn').onclick = () => wake(false)
    $('.visitBtn').onclick = choose
    hand = {
      tap: () => say('쿨쿨… 음냐…', 2000, '💤'),
      up: (p) => {
        if (!onPet(p)) return
        burst(refs.fx, p.x, p.y, ['💤', 'heart'], { n: 3, spread: 40 })
        say(pick(['쿨쿨… 음냐…', '음… 네 손이다…', '새근새근…']), 2200, '💤')
      },
    }
    sync()
    napClock()
    const quiet = () => {
      if (mode !== 'sleep') return
      say('새근새근 자는 중이야', 0, '💤')
    }
    quiet()
    const dream = () => {
      later(5200, dream)
      if (!$('.dream') && !document.hidden) dreamBubble()
    }
    later(1200, dream)
    later(2300, function hush() {
      later(2300, hush)
      if (++wordless > 2) quiet()
    })
  }
  function napClock() {
    if (mode !== 'sleep') return
    const past = clamp((Date.now() - pet.sleep) / napTime, 0, 1)
    $('.napBar i').style.width = 6 + past * 94 + '%'
    $('.nap small').textContent =
      `기운 ${Math.round(pet.values[3])} · ${Math.max(1, Math.ceil((1 - past) * 30))}분 뒤 일어나요`
  }
  // 자는 동안 떠오르는 꿈방울. 한 번 잘 때 세 개까지 별이 됩니다.
  function dreamBubble() {
    const el = document.createElement('button')
    el.className = 'dream'
    const left = (pet.dreams || 0) < 3
    el.innerHTML = `<span>${left && Math.random() < 0.6 ? '⭐' : pick([friend.food[0], '🌈', '🎈', '🏖️', '🚀'])}</span>`
    el.setAttribute('aria-label', '꿈방울 터뜨리기')
    el.style.left = pick([14, 24, 70, 80]) + '%'
    $('.nightSky').append(el)
    pressable(el, () => {
      const here = middle(refs.fx, el)
      el.remove()
      ding(1175)
      burst(refs.fx, ...here, ['spark', 'foam'], { n: 9 })
      if ((pet.dreams || 0) >= 3) return say('좋은 꿈이 퐁!', 2200, '💭')
      pet.dreams = (pet.dreams || 0) + 1
      data.stars++
      persist()
      fly(refs.fx, here, middle(refs.fx, $('.starPill')), 'star', { land: sync })
      say(`꿈속에서 별을 주웠어… ${pet.dreams}/3`, 2400, '💭')
    })
    el.onanimationend = (e) => e.target === el && el.remove()
    if (calm.matches) later(5000, () => el.remove())
  }
  function wake(alone) {
    const rested = pet.rested
    pet.sleep = 0
    pet.rested = false
    persist()
    if (mode !== 'room') roomScene()
    burst(refs.fx, ...petCenter(), ['spark', '☀️', 'star'], { n: 12, spread: 150 })
    chirp()
    if (rested || alone) {
      say(friend.wake, 3200, '☀️')
      reward(1, 3)
    } else if (pet.values[3] < 55) say('하아암… 깨워 줘서 고마워. 조금 더 자도 좋아!', 3200, '🥱')
    else say(friend.wake, 3200, '☀️')
  }

  /* 놀이 고르기 */
  function gameMenu() {
    calmDown()
    makeWish()
    mode = 'menu'
    const wanted = wish[0]
    const tired = pet.values[3] < 20
    root.innerHTML = `<div class="gameMenu"><div class="menuHead"><span class="menuPet">${dressed(i)}</span><p>${tired ? '조금 졸리지만 한 판은 할 수 있어!' : '우리 뭐 하고 놀까?'}</p></div><div class="gameCards">${games
      .map(
        (g) =>
          `<button style="--tint:${g.color}" class="${wanted === 'game:' + g.id ? 'wished' : ''}"><span>${g.icon}</span><b>${g.name}</b><small>${pet.known.game && g.id === friend.game ? '제일 좋아하는 놀이!' : ['처음', '쑥쑥', '척척'][level(g.id)] + ' 단계'}</small></button>`,
      )
      .join('')}</div><button class="leave">방으로</button></div>`
    $$('.gameCards button').forEach((b, k) => (b.onclick = () => start(games[k].id)))
    $('.leave').onclick = comeBack
  }
  const level = (id) => Math.min(2, Math.floor(number(data.plays[id], 0) / 2))
  function start(id) {
    calmDown()
    mode = 'game'
    const onEnd = (stars) => {
      mode = 'won'
      data.plays[id] = number(data.plays[id], 0) + 1
      const best = id === friend.game
      change(-6, 26, -8, -9)
      pet.xp += best ? 3 : 2
      if (best) pet.known.game = true
      data.stars += stars
      if (grant('game:' + id)) tell('소원 도장 쾅! 🐾')
      persist()
    }
    onEnd.level = () => level(id)
    playGame(id, {
      root,
      i,
      figure: dressed(i),
      level: level(id),
      ding,
      signal,
      onEnd,
      onMenu: gameMenu,
      onExit: comeBack,
    })
  }
  // 놀이에서 방으로 돌아올 때는 인사 대신 놀이 이야기를 합니다.
  function comeBack() {
    const played = mode === 'won'
    enter(i)
    if (played && !pet.sleep) say(friend.win, 3000, '🎉')
  }

  /* 꾸미기 */
  function dress(fresh) {
    const extra = (id) => (mode === 'deco' ? 'movable ' : '') + (fresh === id ? 'fresh' : '')
    const [things, back, wear] = outfit(i, extra)
    $('.roomThings').innerHTML = things
    $('.worn').innerHTML = wear
    $('.wornBack').innerHTML = back
    $$('.thing').forEach((el) => {
      const item = decor.get(el.dataset.id)
      if (mode === 'deco') return drag(el)
      pressable(el, () => {
        if (mode === 'sleep' && item.act !== 'glow') return say('쉿… 살금살금…', 2000, '🤫')
        el.classList.remove('hop', 'sway', 'launch')
        void el.offsetWidth
        if (item.act === 'glow') el.classList.toggle('glow')
        el.classList.add(item.act === 'glow' ? 'hop' : item.act)
        item.notes.forEach((note, n) => later(n * 190, () => ding(note)))
        const [x, y] = middle(refs.fx, el)
        burst(refs.fx, x, y, ['♪', 'spark', 'star'], { n: 5, spread: 60 })
      })
    })
    if (mode === 'deco') $$('.wear').forEach(drag)
  }
  function drag(el) {
    const id = el.dataset.id
    const inRoom = decor.get(id).slot === 'room'
    let offset
    el.onpointerdown = (e) => {
      e.preventDefault()
      e.stopPropagation()
      el.setPointerCapture(e.pointerId)
      const r = el.getBoundingClientRect()
      offset = [e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2]
      el.classList.add('held')
      ding(520)
    }
    el.onpointermove = (e) => {
      if (!offset) return
      const box = (inRoom ? refs.room : refs.figure).getBoundingClientRect()
      const [low, high] = inRoom ? [5, 95] : [-15, 115]
      const x = clamp(((e.clientX - offset[0] - box.left) / box.width) * 100, low, high)
      const y = clamp(((e.clientY - offset[1] - box.top) / box.height) * 100, low, high)
      el.style.left = x + '%'
      el.style.top = y + '%'
      if (inRoom) el.style.zIndex = Math.round(y)
      pet.deco[id] = [Math.round(x * 10) / 10, Math.round(y * 10) / 10]
    }
    el.onpointerup = el.onpointercancel = () => {
      if (!offset) return
      offset = null
      el.classList.remove('held')
      persist()
      ding(660)
    }
  }
  let tab = 'pet'
  function decorate() {
    calmDown()
    makeWish()
    mode = 'deco'
    refs.room.dataset.mode = 'deco'
    refs.figure.classList.remove('askHand')
    refs.care.innerHTML = ''
    $('.gift')?.remove()
    hand = {}
    let placed = false
    refs.dock.className = 'petDock tray decoTray'
    say('손가락으로 옮겨서 마음대로 꾸며 봐!', 2600, '🎀')
    const draw = () => {
      const items = [...decor.values()].filter((d) => (d.slot === 'room') === (tab === 'room'))
      const row = $('.shelfRow')
      const [left, top] = row?.dataset.tab === tab ? [row.scrollLeft, row.scrollTop] : [0, 0]
      refs.dock.innerHTML = `<div class="decoTabs"><button aria-pressed="${tab === 'pet'}">친구</button><button aria-pressed="${tab === 'room'}">방</button><small>${data.owned.length}/${decor.size}</small><button class="leave">완성!</button></div><div class="shelfRow" data-tab="${tab}">${items
        .map((d) => {
          const own = data.owned.includes(d.id),
            on = !!pet.deco[d.id]
          const note = own
            ? on
              ? '빼기'
              : '꾸미기'
            : d.gift
              ? `${ages[d.gift]} 선물`
              : `<i>${icon(star)}</i>${d.price}`
          return `<button class="deco ${own ? 'own' : d.gift ? 'locked' : data.stars >= d.price ? '' : 'far'}" ${own ? `aria-pressed="${on}"` : ''} aria-label="${d.name}. ${own ? (on ? '빼기' : '꾸미기') : d.gift ? `${josa(ages[d.gift], '이', '가')} 되면 받는 선물` : `별 ${d.price}개`}"><span>${picture(d)}</span><small>${note}</small></button>`
        })
        .join('')}</div>`
      const [a, b] = $$('.decoTabs button')
      a.onclick = () => ((tab = 'pet'), draw())
      b.onclick = () => ((tab = 'room'), draw())
      $('.leave').onclick = () => {
        const stamped = placed && grant('deco')
        mode = 'room'
        dress()
        roomScene()
        if (placed) {
          say('우아! 정말 마음에 들어!', 2800, '😍')
          burst(refs.fx, ...petCenter(), ['flower', 'heart', 'spark'], { n: 14, spread: 150 })
          chirp()
          if (stamped) {
            sync()
            later(500, cheer)
          }
        }
      }
      $('.shelfRow').scrollTo(left, top)
      $$('.deco').forEach((b, k) => (b.onclick = () => choice(items[k])))
    }
    const put = (item) => {
      pet.deco[item.id] = spot(i, item)
      placed = true
      persist()
      dress(item.id)
      draw()
      ding(784)
      const el = $(`[data-id="${item.id}"]`)
      burst(refs.fx, ...middle(refs.fx, el), ['spark', 'star'], { n: 8 })
      say(`${item.name}! 손가락으로 옮겨 봐`, 2200, '👆')
    }
    const choice = (item) => {
      if (pet.deco[item.id]) {
        delete pet.deco[item.id]
        persist()
        dress()
        return draw()
      }
      if (data.owned.includes(item.id)) return put(item)
      if (item.gift)
        return say(`${josa(ages[item.gift], '이', '가')} 되면 받는 선물이야!`, 2600, '🎁')
      if (data.stars < item.price)
        return say(`별이 ${item.price - data.stars}개 더 필요해. 같이 놀며 모으자!`, 2600, '⭐')
      const d =
        card(`<div class="petCard buyCard"><div class="buyPic">${picture(item)}</div><div><h2>${josa(item.name, '을', '를')} 데려올까?</h2>
      <p class="price">${icon(star)}<b>${item.price}</b></p>
      <div class="row"><button data-close>나중에</button><button class="primary">좋아!</button></div></div></div>`)
      d.querySelector('.primary').onclick = () => {
        d.close()
        if (data.stars < item.price || data.owned.includes(item.id)) return
        data.stars -= item.price
        data.owned.push(item.id)
        sync()
        put(item)
        chirp([659, 784, 1046])
      }
    }
    dress()
    draw()
    sync()
  }

  /* 친구 수첩: 성장, 알아낸 비밀, 오늘의 도장, 이름 바꾸기 */
  function notebook() {
    if (mode !== 'room' && mode !== 'sleep') return
    const level = stage(pet.xp),
      day = newDay()
    const secret = (known, label, value) =>
      `<li class="${known ? '' : 'unknown'}"><span>${known ? value[0] : '❓'}</span><b>${label}</b><small>${known ? value[1] : '아직 비밀'}</small></li>`
    const game = games.find((g) => g.id === friend.game)
    const d =
      card(`<div class="petCard noteCard"><div class="cardPet">${dressed(i)}</div><div><h2>${safe(pet.name)}<button class="rename" aria-label="이름 바꾸기">✏️ 이름</button></h2>
    <p class="trait">${friend.trait}</p>
    <ol class="growPath">${ages.map((a, n) => `<li class="${n <= level ? 'on' : ''}"><i>${n <= level ? '♥' : [0, ...steps][n]}</i>${a}</li>`).join('')}</ol>
    <ul class="secrets">${secret(pet.known.food, '좋아하는 맛', friend.food)}${secret(pet.known.game, '좋아하는 놀이', [game.icon, game.name])}${secret(pet.known.tickle, '간지럼 자리', ['😆', zones[friend.tickle]])}</ul>
    <p class="stampLine">오늘의 도장 <span>${[0, 1, 2].map((n) => `<i class="${n < day.stamps ? 'on' : ''}">🐾</i>`).join('')}</span></p>
    <p class="tip">소원을 들어주면 도장이 쾅! 하루 세 개면 선물 상자가 와요. 돌봐 줄수록 쑥쑥 자라고, 30분 푹 자면 기운이 가득 차요.</p>
    <button class="primary" data-close>방으로</button></div></div>`)
    d.querySelector('.rename').onclick = () => nameCard(i)
  }

  const refresh = () => {
    if (document.hidden) return speech?.cancel()
    if (!pet || !refs.view?.isConnected) return
    const slept = pet.sleep
    tick(pet)
    sync()
    if (mode === 'sleep' && slept && !pet.sleep) wake(true)
    else napClock()
  }
  const interval = setInterval(refresh, 15000)
  document.addEventListener('visibilitychange', refresh, { signal })
  signal.addEventListener('abort', () => {
    calmDown()
    clearInterval(interval)
    watcher.disconnect()
    speech?.cancel()
    page.classList.remove('petPlay')
  })
  if (pet) enter(i)
  else choose()
}
