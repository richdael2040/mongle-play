import {
  svg,
  at,
  path,
  box,
  oval,
  star,
  heart,
  bunny,
  bear,
  chick,
  flower,
  cloud,
  ink,
} from './art.js'

const plain = (s) => '<g stroke="none">' + s + '</g>'
const spot = (x, y, r, c) => oval(x, y, r, r, c)
const blush = plain(oval(27, 70, 7, 4, '#ffaba1') + oval(73, 70, 7, 4, '#ffaba1'))
const eyes = blush + plain(oval(34, 59, 3, 4, ink) + oval(66, 59, 3, 4, ink))
const smile = path('M44 68Q47 74 50 68Q53 74 56 68')
const snout =
  oval(50, 72, 17, 12, '#ffa2a9') + oval(43, 72, 1.6, 3, ink) + oval(57, 72, 1.6, 3, ink)
const head = (color) => oval(50, 58, 42, 36, color)
const lizard =
  path(
    'M14 57L4 42L20 41L14 21L34 29L40 11L52 25L65 11L69 29L88 20L82 39L97 42L84 60Z',
    '#61b87c',
  ) +
  head('#a8e882') +
  plain(oval(50, 77, 30, 15, '#e0f6ac')) +
  [26, 74]
    .map(
      (x) => spot(x, 47, 14, '#fdfbe9') + spot(x, 48, 6, ink) + plain(spot(x + 2, 46, 2, 'white')),
    )
    .join('') +
  blush +
  path('M39 67Q50 78 61 67') +
  plain(spot(50, 32, 4, '#71c772') + spot(58, 39, 2, '#71c772'))
const puppy =
  head('#fff0ca') +
  path(
    'M30 26Q8 16 4 53Q3 74 17 67Q23 64 30 26ZM70 26Q92 16 96 53Q97 74 83 67Q77 64 70 26Z',
    '#c88355',
  ) +
  plain(oval(65, 52, 12, 15, '#e9ad71')) +
  eyes +
  path('M44 70V77Q50 88 56 77V70Z', '#ff8396') +
  smile +
  oval(50, 65, 4, 3, ink)
const cat =
  path('M12 52L14 14Q16 8 36 27Q50 23 64 27Q84 8 86 14L88 52C105 106 -5 106 12 52Z', '#ffc177') +
  plain(
    path('M19 36L20 22L30 30ZM81 36L80 22L70 30Z', '#f49489') +
      path('M38 27L42 40L46 26L51 40L56 26L60 40L64 27Z', '#d88c50'),
  ) +
  eyes +
  smile +
  path('M9 64L23 67M7 74L23 72M91 64L77 67M93 74L77 72') +
  oval(50, 65, 2, 1, ink)
const capy =
  spot(26, 31, 10, '#ac7146') +
  spot(74, 31, 10, '#ac7146') +
  path('M13 64Q13 25 50 25Q87 25 87 64Q91 94 50 94Q9 94 13 64Z', '#dca16c') +
  path('M25 57H35M65 57H75') +
  oval(50, 73, 20, 16, '#af7657') +
  path('M44 66L46 69M56 66L54 69M50 76V88') +
  spot(50, 19, 12, '#ffab36') +
  path('M50 8Q52 0 65 4Q63 11 50 8Z', '#69ba6c')
const pig =
  path('M17 49Q-3 12 11 13Q32 12 38 33M83 49Q103 12 89 13Q68 12 62 33', '#ff959f') +
  head('#ffc9cf') +
  eyes +
  snout
const cow =
  path('M26 40Q9 43 3 25Q16 16 31 26M74 40Q91 43 97 25Q84 16 69 26', '#645554') +
  path('M26 31Q14 22 24 7Q25 20 42 21M74 31Q86 22 76 7Q75 20 58 21', '#ffda8d') +
  head('#fff') +
  plain(
    path(
      'M22 33Q36 19 55 24Q58 33 43 38Q32 55 22 33M87 45Q97 66 79 78Q67 71 76 60Q67 39 87 45',
      '#645554',
    ),
  ) +
  eyes +
  snout

const animals = [
  ['도마뱀', lizard, '#a8e882', '🦗'],
  ['강아지', puppy, '#fff0ca', '🍖'],
  ['고양이', cat, '#ffc177', '🐟'],
  ['카피바라', capy, '#dca16c', '🍉'],
  ['돼지', pig, '#ffc9cf', '🍎'],
  ['소', cow, '#fff', '🌿'],
  ['토끼', bunny, '#fffdf9', '🥕'],
  ['곰', bear, '#f2b77b', '🍯'],
  ['병아리', chick, '#ffe16b', '🌽'],
]
const key = 'mongle-friends-v1'
let data = { pets: {}, active: null }
try {
  data = JSON.parse(localStorage.getItem(key)) || data
} catch {}
const safe = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const stage = (x) => (x >= 30 ? 2 : x >= 10 ? 1 : 0)
const age = ['아기', '어린이', '어른']
const moods = ['배부름', '즐거움', '깨끗함', '기운']
const cap = (x) => Math.min(100, Math.max(0, x))
const grown = (i, pet) => {
  const [, head, color] = animals[i]
  const size = [0.74, 0.87, 1][stage(pet.xp)]
  const body =
    oval(50, 96, 26, 28, color) +
    plain(oval(50, 102, 17, 17, '#fff4dc')) +
    oval(32, 119, 12, 8, color) +
    oval(68, 119, 12, 8, color) +
    oval(24, 97, 8, 12, color) +
    oval(76, 97, 8, 12, color) +
    at(1, -3, 0.98, head)
  return at(
    50 - 50 * size,
    126 - 126 * size,
    size,
    body + (pet.xp >= 30 ? at(37, 85, 0.26, star) : ''),
  )
}
function habitat(i, pet, reaction) {
  const night = !!pet.sleep
  const sky = night ? '#68699f' : '#bcecff'
  const scenery =
    box(-2, -2, 364, 228, 0, sky) +
    (night
      ? at(30, 15, 0.33, star) +
        at(216, 29, 0.19, star) +
        oval(300, 41, 24, 24, '#fff6c2') +
        at(95, 46, 0.15, star)
      : at(14, 3, 0.94, cloud) + oval(304, 39, 25, 25, '#ffda6a') + at(214, 20, 0.72, cloud)) +
    path('M-3 135Q65 79 180 142Q290 77 363 122V226H-3Z', night ? '#80999b' : '#9cdb99') +
    path('M-3 161Q92 124 188 163Q281 123 363 158V226H-3Z', night ? '#98adad' : '#c8e99b') +
    plain(
      oval(180, 194, 57, 9, night ? '#729492' : '#94c879') +
        at(33, 154, 0.38, flower) +
        at(67, 175, 0.24, flower) +
        at(299, 140, 0.32, flower) +
        at(270, 189, 0.25, flower),
    )
  return svg(
    scenery +
      `<g class="petBody ${reaction ? 'bounce' : ''}">${at(115, 28, 1.3, grown(i, pet))}</g>` +
      (night
        ? box(113, 151, 134, 48, 20, '#a799ec') +
          at(162, 156, 0.36, star) +
          '<text x="239" y="56" fill="white" stroke="none" font-size="26" font-family="sans-serif">Z z</text>'
        : reaction
          ? at(239, 49, 0.48, heart, 17)
          : ''),
    '0 0 360 222',
    2.4,
  )
}
export function petBanner() {
  const id = data.active,
    pet = data.pets[id]
  return `<a href="#pets" class="petBanner"><span class="mini">${svg(animals[id ?? 0][1])}</span><span>동물 키우기<small>${pet ? safe(pet.name) + ' 만나러 가기' : '어떤 친구를 키워 볼까?'}</small></span><span class="friends">${svg(at(2, 7, 0.8, cat, -9) + at(49, 0, 0.9, puppy, 9), '0 0 140 96')}</span><b>›</b></a>`
}

export function pets({ root, modal, tell, ding, signal }) {
  let current = data.active,
    noticeTimer,
    expanded = false
  const persist = () => {
    try {
      localStorage.setItem(key, JSON.stringify(data))
    } catch {
      tell('저장 공간을 확인해 주세요')
    }
  }
  function choose() {
    clearTimeout(noticeTimer)
    current = null
    root.innerHTML =
      '<p>함께 놀 친구를 골라 봐!</p><div class="zoo">' +
      animals
        .map(([species, head], i) => {
          const pet = data.pets[i]
          return `<button>${svg(head)}${species}<small>${pet ? safe(pet.name) : '이름 짓기'}</small></button>`
        })
        .join('') +
      '</div>'
    root.querySelectorAll('.zoo button').forEach(
      (el, i) =>
        (el.onclick = () => {
          if (!data.pets[i]) rename(i)
          else enter(i)
        }),
    )
  }
  function rename(i) {
    const pet = data.pets[i]
    const d =
      modal(`<form class="nameForm"><div>${svg(animals[i][1])}</div><h2>${animals[i][0]} 이름은?</h2>
    <input aria-label="이름" maxlength="10" autocomplete="off" placeholder="이름을 적어 줘">
    <div class="row"><button type="button" data-close>취소</button><button class="primary">${pet ? '바꾸기' : '함께하기'}</button></div></form>`)
    const input = d.querySelector('input')
    input.value = pet?.name || ''
    d.querySelector('form').onsubmit = (e) => {
      e.preventDefault()
      const name = input.value.trim() || animals[i][0]
      data.pets[i] = pet
        ? { ...pet, name }
        : { name, xp: 0, values: [58, 65, 76, 82], last: Date.now(), sleep: 0 }
      d.close()
      enter(i)
    }
  }
  function enter(i) {
    current = data.active = i
    expanded = false
    persist()
    show()
  }
  // Apply elapsed whole minutes. Sleeping friends automatically wake up after 30 minutes.
  function tick(pet) {
    const now = Date.now()
    const minutes = Math.floor((now - pet.last) / 60000)
    if (minutes < 1) return
    const rest = pet.sleep
      ? Math.min(minutes, Math.max(0, Math.ceil((pet.sleep + 1800000 - pet.last) / 60000)))
      : 0
    pet.values = pet.values.map((x, i) =>
      cap(x + [-0.11, -0.09, -0.07, -0.08][i] * minutes + (i === 3 ? rest * 4 : 0)),
    )
    pet.last += minutes * 60000
    if (pet.sleep && now - pet.sleep >= 1800000) pet.sleep = 0
    persist()
  }
  function show(reaction = '') {
    clearTimeout(noticeTimer)
    const i = current,
      pet = data.pets[i]
    tick(pet)
    const level = stage(pet.xp)
    const weak = pet.values.findIndex((v) => v < 35)
    const note = pet.sleep
      ? '새근새근 자고 있어요'
      : weak < 0
        ? '오늘도 같이 놀자!'
        : ['배가 고파!', '같이 놀아 줘!', '씻고 싶어!', '조금 졸려…'][weak]
    const acts = [
      [animals[i][3], '밥 주기'],
      ['⚽', '놀아 주기'],
      ['🫧', '씻기기'],
      [pet.sleep ? '☀️' : '🌙', pet.sleep ? '깨우기' : '재우기'],
    ]
    root.innerHTML = `<div class="petTitle"><button class="switch">친구들</button><div>${safe(pet.name)}<small>${age[level]} ${animals[i][0]} · ♥ ${pet.xp}${level < 2 ? ' / ' + [10, 30][level] : ''}</small></div><button class="rename">이름</button></div>
  <div class="habitat"><button class="petTap" aria-label="쓰다듬기">${habitat(i, pet, reaction)}</button><p aria-live="polite">${reaction || note}</p></div>
  <div class="meters">${moods.map((m, j) => `<div>${m}<div role="meter" aria-label="${m}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(pet.values[j])}"><span style="width:${pet.values[j]}%"></span></div></div>`).join('')}</div>
  <div class="actions">${acts.map(([emoji, title]) => `<button><span>${emoji}</span>${title}</button>`).join('')}</div>
  <button class="how">성장 이야기</button>
  ${expanded ? '<p class="about">돌보거나 쓰다듬으면 하트가 하나씩 쌓여요. 하트 10개면 어린이, 30개면 별을 단 어른이 돼요. 잠을 자면 기운을 회복하고 30분 뒤에 스스로 일어나요.</p>' : ''}`
    root.querySelector('.switch').onclick = choose
    root.querySelector('.rename').onclick = () => rename(i)
    root.querySelector('.how').onclick = () => {
      expanded = !expanded
      show()
      if (expanded) root.querySelector('.about').scrollIntoView({ block: 'nearest' })
    }
    root.querySelector('.petTap').onclick = () => act(4)
    root
      .querySelectorAll('.actions button')
      .forEach((btn, index) => (btn.onclick = () => act(index)))
    function act(j) {
      tick(pet)
      if (pet.sleep && j !== 3) {
        tell('먼저 깨워 줘!')
        return
      }
      if (pet.sleep) {
        pet.sleep = 0
        persist()
        show('잘 잤어!')
        return
      }
      const changes = [
        [32, 5, -4, 4],
        [-8, 34, -9, -12],
        [0, 6, 42, -3],
        [-2, 0, 0, 14],
        [0, 8, 0, 0],
      ]
      pet.values = pet.values.map((v, k) => cap(v + changes[j][k]))
      if (j === 3) pet.sleep = Date.now()
      pet.xp++
      persist()
      ding(680 + j * 55)
      show(
        stage(pet.xp) > level
          ? '쑥쑥! ' + (level === 0 ? '어린이가' : '어른이') + ' 되었어!'
          : ['냠냠, 맛있어!', '또 놀자!', '뽀송뽀송해!', '잘 자, 좋은 꿈 꿔!', '기분이 좋아!'][j],
      )
    }
    if (reaction) noticeTimer = setTimeout(() => show(), 1750)
  }
  const refresh = () => {
    if (current !== null && !document.hidden) show()
  }
  const interval = setInterval(refresh, 60000)
  document.addEventListener('visibilitychange', refresh, { signal })
  signal.addEventListener('abort', () => {
    clearTimeout(noticeTimer)
    clearInterval(interval)
  })
  if (current === null) choose()
  else show()
}
