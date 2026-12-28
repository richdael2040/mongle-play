// 여러 놀이가 함께 쓰는 도구.
export const range = (n) => Array.from({ length: n }, (_, i) => i)
export function shuffle(items, random = Math.random) {
  const a = items.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
export const pick = (a, random = Math.random) => a[Math.floor(random() * a.length)]
// 같은 번호의 스테이지는 언제나 같은 모습이어야 하므로 씨앗이 있는 난수를 씁니다.
export function seeded(seed) {
  let t = (seed + 1) * 0x9e3779b9
  return () => {
    t = (t + 0x6d2b79f5) | 0
    let r = Math.imul(t ^ (t >>> 15), 1 | t)
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296
  }
}
export function load(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}
export function store(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}
const RECORDS = 'mongle-records-v1'
export function records(game) {
  const all = load(RECORDS, {})
  return all && typeof all[game] === 'object' && all[game] ? all[game] : {}
}
export function record(game, change) {
  const all = load(RECORDS, {}) || {}
  all[game] = { ...records(game), ...change }
  store(RECORDS, all)
  return all[game]
}
// 별은 스테이지마다 세 개. 비트 하나가 별 하나입니다.
export const countStars = (bits = 0) => [1, 2, 4].filter((b) => bits & b).length
export const starRow = (bits = 0) =>
  `<span class="stars" aria-label="별 ${countStars(bits)}개">${[1, 2, 4].map((b) => `<i class="${bits & b ? 'on' : ''}">★</i>`).join('')}</span>`
export const totalStars = (game) =>
  Object.entries(records(game)).reduce(
    (sum, [k, v]) => sum + (/^\d+$/.test(k) ? countStars(v) : 0),
    0,
  )
export const won = (n) => n.toLocaleString('ko-KR') + '원'

// 무거운 SVG 그림은 이미지로 보여 주면 화면을 넘길 때 가볍습니다.
export const picture = (svgText, alt = '') =>
  `<img class="pic" alt="${alt}" draggable="false" decoding="async" src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgText)}">`
export function press(items, index) {
  items.forEach((el, i) => el.setAttribute('aria-pressed', i === index))
}
// 그림의 실제 크기에 맞춰 아이콘을 꽉 차게 보여 줍니다.
export function fitIcons(root, pad = 6) {
  root.querySelectorAll('svg').forEach((el) => {
    const { x, y, width, height } = el.getBBox()
    if (!width || !height) return
    const size = Math.max(width, height) + pad * 2
    el.setAttribute(
      'viewBox',
      [x + width / 2 - size / 2, y + height / 2 - size / 2, size, size].join(' '),
    )
    el.setAttribute('stroke-width', size / 33)
  })
}
export function levels(root, labels, start, first = 0) {
  root.innerHTML =
    '<div class="row levels">' +
    labels.map((t) => '<button>' + t + '</button>').join('') +
    '</div><div class="roundArea"></div>'
  const area = root.querySelector('.roundArea')
  const buttons = root.querySelectorAll('.levels button')
  const play = (i) => {
    press(buttons, i)
    start(area, i, () => play(i))
  }
  buttons.forEach((b, j) => (b.onclick = () => play(j)))
  play(first)
}
