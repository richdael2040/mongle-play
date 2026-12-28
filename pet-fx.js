// 하트, 별, 물방울이 퍼지고 날아가는 효과. 동물 그림은 움직이지 않고 주변만 움직입니다.
import { svg, path, oval, heart, star, flower } from './art.js'

export const calm = matchMedia('(prefers-reduced-motion: reduce)')
const shapes = {
  heart: svg(heart, '0 0 100 100', 5),
  star: svg(star, '0 0 100 100', 5),
  flower: svg(flower, '0 0 100 100', 5),
  drop: svg(
    path('M50 6C68 34 82 48 82 66A32 32 0 0 1 18 66C18 48 32 34 50 6Z', '#8fd6ff', 'stroke="none"'),
  ),
  foam: svg(
    oval(50, 50, 44, 44, '#ffffffd9', 'stroke="#a9d8f2" stroke-width="5"') +
      oval(35, 33, 10, 7, '#fff', 'stroke="none"'),
  ),
  spark: svg(
    path('M50 0Q55 45 100 50Q55 55 50 100Q45 55 0 50Q45 45 50 0Z', '#fff3a8'),
    undefined,
    0,
  ),
}
const between = (a, b) => a + Math.random() * (b - a)

function bit(layer, x, y, what, size) {
  const el = document.createElement('span')
  el.className = 'bit'
  if (shapes[what]) el.innerHTML = shapes[what]
  else el.textContent = what
  el.style.cssText = `left:${x}px;top:${y}px;font-size:${size}px;${shapes[what] ? `width:${size}px` : ''}`
  layer.append(el)
  return el
}
function run(el, frames, options, done) {
  const motion = el.animate(frames, { fill: 'both', ...options })
  motion.onfinish = () => {
    el.remove()
    done?.()
  }
  motion.oncancel = () => el.remove()
}
const move = (x, y, k = 1, turn = 0) =>
  `translate(-50%,-50%) translate(${x}px,${y}px) scale(${k}) rotate(${turn}deg)`

// layer 안의 (x, y)에서 조각들이 퍼졌다가 사라집니다. rise가 음수면 아래로 떨어집니다.
export function burst(layer, x, y, what, options = {}) {
  const { n = 7, size = 28, spread = 80, rise = 90, time = 1000 } = options
  const list = [].concat(what)
  if (layer.childElementCount > 90) return
  for (let i = 0; i < (calm.matches ? Math.min(n, 2) : n); i++) {
    const el = bit(layer, x, y, list[i % list.length], size * between(0.7, 1.2))
    const dx = calm.matches ? 0 : between(-spread, spread)
    const dy = calm.matches ? -20 : -rise * between(0.5, 1.2)
    run(
      el,
      [
        { transform: move(0, 0, 0.3), opacity: 1 },
        { transform: move(dx * 0.7, dy * 0.8, 1, between(-30, 30)), opacity: 1, offset: 0.45 },
        { transform: move(dx, dy, 0.8, between(-60, 60)), opacity: 0 },
      ],
      { duration: time * between(0.8, 1.15), easing: 'ease-out' },
    )
  }
}
// 글자 하나가 크게 떠오릅니다.
export function pop(layer, x, y, text, size = 34) {
  const el = bit(layer, x, y, text, size)
  el.classList.add('shout')
  run(
    el,
    [
      { transform: move(0, 0, 0.4), opacity: 0 },
      { transform: move(0, -14, 1.15), opacity: 1, offset: 0.25 },
      { transform: move(0, -24, 1), opacity: 1, offset: 0.7 },
      { transform: move(0, -44, 0.9), opacity: 0 },
    ],
    { duration: 1100, easing: 'ease-out' },
  )
}
// layer 좌표계에서 요소의 가운데 위치
export function middle(layer, el) {
  const a = layer.getBoundingClientRect(),
    b = el.getBoundingClientRect()
  return [b.left - a.left + b.width / 2, b.top - a.top + b.height / 2]
}
// from에서 to까지 하나씩 날아가고, 도착할 때마다 land를 부릅니다.
export function fly(layer, from, to, what, { n = 1, size = 34, land } = {}) {
  const [x, y] = from
  for (let i = 0; i < n; i++) {
    const el = bit(layer, x, y, what, size)
    const dx = to[0] - x,
      dy = to[1] - y
    const side = calm.matches ? 0 : between(-70, 70)
    run(
      el,
      [
        { transform: move(0, 0, 0.3), opacity: 1 },
        { transform: move(side, -40, 1.25, between(-40, 40)), opacity: 1, offset: 0.35 },
        { transform: move(dx, dy, 0.6), opacity: 1 },
      ],
      { duration: 900, delay: i * 110, easing: 'ease-in-out' },
      land,
    )
  }
}
