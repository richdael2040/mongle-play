// 모으고 꾸미는 장식. 저장 기록이 id를 사용하므로 한번 배포한 id는 바꾸지 마세요.
import {
  svg,
  at,
  path,
  box,
  oval,
  star,
  heart,
  flower,
  bear,
  cloud,
  decor as shapes,
} from './art.js'

const line = (d, color, width) => path(d, 'none', `stroke="${color}" stroke-width="${width}"`)
const plain = (s) => `<g stroke="none">${s}</g>`
const ribbon = shapes[7]
const flags = ['#ff9fae', '#ffd96b', '#8fd9b6', '#8fcbff', '#c3a8f2']

const straw =
  oval(50, 68, 47, 15, '#ffdf94') +
  path('M22 66Q20 22 50 22Q80 22 78 66Q50 78 22 66Z', '#ffeab2') +
  path('M22 55Q50 68 78 55V66Q50 78 22 66Z', '#ff8f98') +
  at(58, 46, 0.26, flower)
const chef =
  path('M24 58C0 54 6 22 32 28C37 5 63 5 68 28C94 22 100 54 76 58V86Q50 94 24 86Z', '#fff') +
  path('M24 72Q50 80 76 72M40 48V58M60 48V58')
const stars =
  line('M12 88Q50 52 88 88', '#ff9fc0', 8) +
  path('M32 68L24 38M68 68L76 38') +
  at(6, 6, 0.36, star, -12) +
  at(58, 6, 0.36, star, 12)
const glasses =
  line('M42 50Q50 40 58 50', '#f2708d', 7) +
  oval(24, 52, 19, 19, '#ffffff4d', 'stroke="#f2708d" stroke-width="7"') +
  oval(76, 52, 19, 19, '#ffffff4d', 'stroke="#f2708d" stroke-width="7"') +
  line('M14 46Q17 40 23 39M66 46Q69 40 75 39', '#ffffffd9', 4)
const bell =
  line('M8 30Q50 70 92 30', '#ff8296', 11) +
  oval(50, 62, 17, 17, '#ffd95f') +
  path('M34 60H66M50 66V73')
const scarf =
  path('M58 50L82 46L90 92L64 95Z', '#ff9a86') +
  line('M64 83L88 80', '#fff0d8', 5) +
  path('M7 30Q50 54 93 30Q99 46 91 54Q50 76 9 54Q1 46 7 30Z', '#ff8a7a') +
  line('M24 41L21 57M42 47L41 63M60 47L61 63M77 41L81 57', '#fff0d8', 5)
const party =
  path('M50 14L82 90Q50 102 18 90Z', '#9adcf7') +
  plain(
    path('M42 34L62 42L67 55L34 52ZM27 70L77 78L82 90L68 94L22 82Z', '#ffd9e6') +
      oval(46, 64, 4, 4, '#ffd95f') +
      oval(62, 66, 4, 4, '#ff8fa8'),
  ) +
  oval(50, 13, 10, 10, '#ffd95f')
const crown =
  path('M13 84L5 32L30 54L50 16L70 54L95 32L87 84Q50 94 13 84Z', '#ffd75e') +
  oval(50, 66, 8, 9, '#ff7f98') +
  oval(27, 69, 5, 6, '#7fd3f5') +
  oval(73, 69, 5, 6, '#8fdcae') +
  oval(5, 30, 5, 5, '#fff3b8') +
  oval(50, 14, 5, 5, '#fff3b8') +
  oval(95, 30, 5, 5, '#fff3b8')
const wing = 'M46 60C44 22 20 8 5 14C-3 26 1 36 8 42C2 50 8 60 17 60C16 72 34 78 46 60Z'
const wings =
  path(wing, '#fffffff2', 'stroke="#93a9dc" stroke-width="1.6"') +
  `<g transform="matrix(-1 0 0 1 100 0)">${path(wing, '#fffffff2', 'stroke="#93a9dc" stroke-width="1.6"')}</g>` +
  path(
    'M12 40Q24 42 30 36M20 58Q30 56 34 48M88 40Q76 42 70 36M80 58Q70 56 66 48',
    'none',
    'stroke="#c9d8ee"',
  )

const ball =
  oval(50, 50, 42, 42, '#fff') +
  path('M50 8A42 42 0 0 0 50 92Q14 50 50 8Z', '#ff8f98') +
  path('M50 8A42 42 0 0 1 50 92Q86 50 50 8Z', '#7cc7ff') +
  path('M50 8Q30 50 50 92Q70 50 50 8Z', '#ffe07a') +
  oval(50, 12, 9, 4, '#fff')
const balloons =
  path('M28 46Q36 74 50 94M72 44Q66 74 50 94M50 38V94') +
  oval(26, 28, 18, 21, '#ffa3b5') +
  oval(74, 26, 18, 21, '#8fd0ff') +
  oval(50, 22, 19, 21, '#ffe07a') +
  line('M40 18Q42 10 48 8M17 24Q18 16 24 14M65 22Q66 14 72 12', '#ffffffcc', 4) +
  at(43, 68, 0.15, ribbon)
const plant =
  path('M50 58Q18 58 14 24Q44 22 50 58Z', '#86d39a') +
  path('M50 58Q82 58 86 24Q56 22 50 58Z', '#6cc78a') +
  path('M50 60Q30 32 50 6Q70 32 50 60Z', '#a3e0a3') +
  path('M26 60H74L68 94Q50 100 32 94Z', '#ffa87a') +
  box(21, 53, 58, 13, 5, '#ffbd93') +
  path('M42 79H42.2M58 79H58.2', 'none', 'stroke-width="6"') +
  path('M46 83Q50 87 54 83')
const blocks =
  box(6, 52, 42, 42, 7, '#ffd36b') +
  box(52, 52, 42, 42, 7, '#8fcfff') +
  box(29, 10, 42, 42, 7, '#ff9fae') +
  at(14, 60, 0.26, heart) +
  at(60, 60, 0.26, star) +
  at(37, 18, 0.26, flower)
const garland =
  path('M3 8Q100 56 200 40T397 8') +
  Array.from({ length: 9 }, (_, i) => {
    const x = 26 + i * 40
    const y = [18, 30, 38, 41, 41, 38, 33, 26, 16][i]
    return path(`M${x} ${y}L${x + 32} ${y + (i < 4 ? 5 : -5)}L${x + 15} ${y + 40}Z`, flags[i % 5])
  }).join('')
const moon =
  path('M30 4V18', 'none') +
  path('M58 12A40 40 0 1 0 92 66A35 35 0 0 1 58 12Z', '#ffe88f') +
  path('M34 58Q38 63 42 58M54 66Q57 70 62 67') +
  plain(oval(36, 70, 5, 3, '#ffb79c')) +
  at(68, 18, 0.24, star)
const rainbow =
  flags
    .map((c, i) =>
      line(`M${14 + i * 7} 82A${36 - i * 7} ${40 - i * 7} 0 0 1 ${86 - i * 7} 82`, c, 7.4),
    )
    .join('') +
  at(-4, 60, 0.38, cloud) +
  at(66, 60, 0.38, cloud)
const teddy =
  oval(26, 88, 13, 9, '#e2a167') +
  oval(74, 88, 13, 9, '#e2a167') +
  oval(50, 76, 25, 22, '#f2b77b') +
  plain(oval(50, 80, 15, 14, '#ffe9cd')) +
  at(18, -3, 0.64, bear) +
  at(38, 52, 0.24, ribbon)
const cake =
  oval(50, 88, 45, 9, '#fff') +
  path('M12 58H88V84Q50 98 12 84Z', '#ffe9c4') +
  path(
    'M12 58Q12 48 50 48Q88 48 88 58V68Q80 78 72 68Q62 80 52 69Q42 80 32 69Q22 78 12 68Z',
    '#ffb0c2',
  ) +
  box(46, 24, 8, 28, 3, '#8fcfff') +
  path('M50 4Q62 17 50 24Q38 17 50 4Z', '#ffd35c') +
  plain(oval(30, 56, 5, 4, '#ff6f82') + oval(70, 56, 5, 4, '#ff6f82'))
const piano =
  path('M10 26Q10 12 24 12H76Q90 12 90 26V60H10Z', '#b9a2f2') +
  box(4, 54, 92, 28, 6, '#fff') +
  path('M19 56V82M34 56V82M50 56V82M66 56V82M81 56V82') +
  plain([19, 34, 66, 81].map((x) => box(x - 5, 54, 10, 16, 2, '#603f3a')).join('')) +
  path('M14 82V95M86 82V95', 'none', 'stroke-width="7"') +
  at(38, 20, 0.24, heart)
const bowl =
  path('M24 18Q2 32 6 56Q10 92 50 92Q90 92 94 56Q98 32 76 18Z', '#e8f8ff') +
  plain(path('M9 44Q30 36 50 44T91 44Q98 90 50 90Q2 90 9 44Z', '#a5dcf7')) +
  path('M30 64Q46 46 62 62L76 52V76L62 68Q46 82 30 64Z', '#ff9f5c') +
  path('M40 62H40.2', 'none', 'stroke-width="5"') +
  oval(26, 54, 3, 3, '#fff') +
  oval(32, 44, 2, 2, '#fff') +
  oval(50, 18, 27, 6, '#f5fcff')
const rocket =
  path('M40 82Q50 104 60 82Z', '#ffb84f') +
  path('M32 54L12 80L34 76ZM68 54L88 80L66 76Z', '#ff8f98') +
  path('M50 2Q78 30 66 82H34Q22 30 50 2Z', '#fff') +
  path('M50 2Q62 14 67 28H33Q38 14 50 2Z', '#ff8f98') +
  oval(50, 46, 11, 11, '#8fd3ff') +
  path('M34 70H66')
const tent =
  path('M50 14L96 92Q50 100 4 92Z', '#fff3d6') +
  plain(path('M50 14L24 95L4 92ZM50 14L76 95L96 92Z', '#ffc7d2')) +
  path('M50 14L96 92Q50 100 4 92Z') +
  path('M50 34L70 95Q50 98 30 95Z', '#a78bc9') +
  path('M44 4L50 14L56 4') +
  at(39, 2, 0.22, star)

// slot: hat·eye·neck·back은 친구가 입고, room은 방에 놓입니다. x, y, w는 처음 자리와 너비(%).
// 안경 너비는 친구의 눈 너비(pet-friends.js의 fit.eyes)를 따릅니다.
// gift: 별로 사지 않고 성장 선물로 받는 단계
const list = [
  { id: 'bow', name: '리본', slot: 'hat', price: 0, dx: 22, dy: 4, w: 30, art: ribbon },
  { id: 'flower', name: '꽃핀', slot: 'hat', price: 4, dx: -22, dy: 6, w: 22, art: flower },
  { id: 'glasses', name: '동글 안경', slot: 'eye', price: 6, art: glasses },
  { id: 'bell', name: '방울 목걸이', slot: 'neck', price: 6, w: 44, art: bell },
  { id: 'stars', name: '별 머리띠', slot: 'hat', price: 7, dy: -4, w: 46, art: stars },
  { id: 'chef', name: '요리사 모자', slot: 'hat', price: 8, dy: -6, w: 42, art: chef },
  { id: 'straw', name: '밀짚모자', slot: 'hat', price: 9, dy: -2, w: 60, art: straw },
  { id: 'scarf', name: '목도리', slot: 'neck', price: 9, dy: 2, w: 52, art: scarf },
  { id: 'party', name: '파티 모자', slot: 'hat', gift: 1, dy: -8, w: 34, art: party },
  { id: 'crown', name: '반짝 왕관', slot: 'hat', gift: 2, dy: -4, w: 38, art: crown },
  { id: 'wings', name: '구름 날개', slot: 'back', gift: 3, w: 128, art: wings },
  {
    id: 'ball',
    name: '줄무늬 공',
    slot: 'room',
    price: 0,
    x: 15,
    y: 90,
    w: 24,
    act: 'hop',
    notes: [392, 523],
    art: ball,
  },
  {
    id: 'balloons',
    name: '풍선',
    slot: 'room',
    price: 3,
    x: 87,
    y: 54,
    w: 32,
    act: 'sway',
    notes: [659, 784],
    art: balloons,
  },
  {
    id: 'plant',
    name: '웃는 화분',
    slot: 'room',
    price: 4,
    x: 90,
    y: 78,
    w: 30,
    act: 'sway',
    notes: [440, 554],
    art: plant,
  },
  {
    id: 'blocks',
    name: '쌓기 블록',
    slot: 'room',
    price: 5,
    x: 86,
    y: 92,
    w: 28,
    act: 'hop',
    notes: [330, 392, 494],
    art: blocks,
  },
  {
    id: 'garland',
    name: '알록달록 깃발',
    slot: 'room',
    price: 6,
    x: 50,
    y: 24,
    w: 110,
    view: '0 0 400 84',
    act: 'sway',
    notes: [523, 587, 659],
    art: garland,
  },
  {
    id: 'moon',
    name: '달님 등',
    slot: 'room',
    price: 7,
    x: 12,
    y: 38,
    w: 27,
    act: 'glow',
    notes: [784, 659, 523],
    art: moon,
  },
  {
    id: 'rainbow',
    name: '무지개',
    slot: 'room',
    price: 8,
    x: 82,
    y: 40,
    w: 40,
    act: 'glow',
    notes: [523, 587, 659, 698, 784],
    art: rainbow,
  },
  {
    id: 'teddy',
    name: '곰 인형',
    slot: 'room',
    price: 9,
    x: 13,
    y: 74,
    w: 34,
    act: 'hop',
    notes: [294, 370],
    art: teddy,
  },
  {
    id: 'cake',
    name: '딸기 케이크',
    slot: 'room',
    price: 10,
    x: 30,
    y: 93,
    w: 30,
    act: 'hop',
    notes: [523, 523, 587, 523, 698, 659],
    art: cake,
  },
  {
    id: 'bowl',
    name: '금붕어 어항',
    slot: 'room',
    price: 11,
    x: 90,
    y: 72,
    w: 30,
    act: 'sway',
    notes: [880, 988, 880],
    art: bowl,
  },
  {
    id: 'piano',
    name: '꼬마 피아노',
    slot: 'room',
    price: 12,
    x: 14,
    y: 80,
    w: 36,
    act: 'hop',
    notes: [523, 523, 784, 784, 880, 880, 784],
    art: piano,
  },
  {
    id: 'rocket',
    name: '별나라 로켓',
    slot: 'room',
    price: 14,
    x: 88,
    y: 66,
    w: 32,
    act: 'launch',
    notes: [330, 440, 587, 784, 1046],
    art: rocket,
  },
  {
    id: 'tent',
    name: '비밀 텐트',
    slot: 'room',
    price: 16,
    x: 14,
    y: 66,
    w: 52,
    act: 'sway',
    notes: [349, 440, 523],
    art: tent,
  },
]
export const decor = new Map(list.map((item) => [item.id, item]))
export const picture = (item) => svg(item.art, item.view, item.view ? 4 : 2.4)
