import { svg, icons, gallery, landscape, star, path, at } from './art.js'
import { coloring } from './paint.js'
import { dressUp } from './dress.js'
import { album } from './album.js'
import { maze, puzzle, memory } from './board-games.js'
import { hidden, difference } from './search.js'
import { market } from './shop.js'
import { chain } from './words.js'
import { totalStars } from './kit.js'
import { pets, petBanner } from './pets.js'

const games = [
  ['paint', '색칠공부', '#ffd8df', coloring],
  ['maze', '미로찾기', '#cff0da', maze],
  ['dress', '인형 옷입히기', '#e5dbff', dressUp],
  ['puzzle', '그림 퍼즐', '#d1eaff', puzzle],
  ['pairs', '짝 맞추기', '#ffebbb', memory],
  ['find', '숨은그림', '#ffded0', hidden],
  ['compare', '틀린그림', '#cef1ee', difference],
  ['shop', '가게놀이', '#ffdce9', market],
  ['words', '끝말잇기', '#e5e2ff', chain],
  ['album', '내 작품', '#fff', album],
  ['pets', '동물 키우기', '#cef0db', pets],
]
const app = document.querySelector('#app'),
  popup = document.querySelector('#popup')
const toast = document.querySelector('#toast')
let sound = true,
  audio,
  timer,
  session
try {
  sound = localStorage.getItem('mongle-sound') !== 'off'
} catch {}
function ding(freq = 500) {
  if (!sound) return
  try {
    audio ??= new AudioContext()
    if (audio.state === 'suspended') audio.resume()
    const osc = audio.createOscillator(),
      gain = audio.createGain()
    osc.frequency.value = freq
    gain.gain.value = 0.095
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.18)
    osc.connect(gain).connect(audio.destination)
    osc.start()
    osc.stop(audio.currentTime + 0.2)
  } catch {}
}
function speaker() {
  return svg(
    path('M17 37H34L55 19V81L34 63H17Z', '#ffbd66') +
      path(sound ? 'M68 36Q81 50 68 64M79 26Q101 50 79 74' : 'M68 40L88 60M88 40L68 60'),
    '0 0 100 100',
    6,
  )
}
function tell(msg) {
  clearTimeout(timer)
  toast.textContent = msg
  toast.hidden = false
  timer = setTimeout(() => (toast.hidden = true), 1900)
}
// 창을 연 손가락의 클릭이 새 창의 버튼까지 누르지 않게, 창 안을 새로 눌렀을 때만 받습니다.
let touchedPopup = false
popup.addEventListener('pointerdown', () => (touchedPopup = true), true)
popup.addEventListener(
  'click',
  (e) => {
    if (touchedPopup || !e.detail) return
    e.stopImmediatePropagation()
    e.preventDefault()
  },
  true,
)
function modal(content) {
  popup.innerHTML = content
  if (!popup.open) {
    touchedPopup = false
    popup.showModal()
  }
  popup.querySelectorAll('[data-close]').forEach((b) => (b.onclick = () => popup.close()))
  return popup
}
function win(next, msg = '참 잘했어요!') {
  ding(870)
  const d =
    modal(`<div class="prize">${svg(at(2, 33, 0.26, star, -20) + at(23, 5, 0.54, star) + at(72, 33, 0.26, star, 20), '0 0 100 65')}</div>
 <h2>${msg}</h2><div class="row"><button data-close>돌아보기</button><button class="primary">한 번 더</button></div>`)
  d.querySelector('.primary').onclick = () => {
    d.close()
    next()
  }
}
function home() {
  app.innerHTML = `<section class="home">
 <header><h1 aria-label="몽글 놀이터">${[...'몽글놀이터'].map((c, i) => `<span style="color:${['#f97074', '#f89b38', '#50bc93', '#589edf', '#a883db'][i]}">${c}</span>`).join('')}</h1>
 <button class="sound" aria-label="효과음" aria-pressed="${sound}">${speaker()}</button>
 <div class="hills">${landscape()}</div></header>
 ${petBanner()}
 <nav>${games
   .slice(0, 9)
   .map(
     ([id, label, color], i) =>
       `<a href="#${id}" style="--tile:${color}">${svg(icons[i])}<span>${label}</span>${totalStars(id) ? `<small class="earned">★ ${totalStars(id)}</small>` : ''}</a>`,
   )
   .join('')}</nav>
 <a href="#album" class="album">${svg(gallery)} 내 작품 ${svg(path('M36 24L63 50L36 76'), '0 0 100 100', 10)}</a>
 </section>`
  const btn = app.querySelector('.sound')
  btn.onclick = () => {
    sound = !sound
    try {
      localStorage.setItem('mongle-sound', sound ? 'on' : 'off')
    } catch {}
    btn.innerHTML = speaker()
    btn.setAttribute('aria-pressed', sound)
    if (sound) ding(740)
    tell(sound ? '소리를 켰어요' : '소리를 껐어요')
  }
}
function render() {
  session?.abort()
  session = new AbortController()
  popup.close()
  toast.hidden = true
  const game = games.find(([id]) => id === location.hash.slice(1).split('/')[0])
  document.body.className = game ? 'playing' : ''
  document.title = game ? game[1] + ' · 몽글 놀이터' : '몽글 놀이터'
  window.scrollTo(0, 0)
  if (!game) return home()
  const [id, title, color, start] = game
  app.innerHTML = `<section class="play" style="--tile:${color}"><header class="bar">
 <a class="round" href="#Main" aria-label="놀이터로">${svg(path('M11 45L50 12L89 45H80V85H59V58H41V85H20V45Z', '#ffb579'), '0 0 100 100', 5)}</a>
 <h1>${title}</h1><button class="round reset" aria-label="놀이 처음 화면으로">${svg(path('M24 33A32 32 0 1 1 19 60M22 13V36H45'), '0 0 100 100', 8)}</button></header>
 <div id="game" class="${id}"></div></section>`
  if (id === 'album' || id === 'pets') app.querySelector('.reset').hidden = true
  app.querySelector('.reset').onclick = () => {
    if (location.hash === '#' + id) render()
    else location.hash = '#' + id
  }
  start({ root: app.querySelector('#game'), modal, tell, win, ding, signal: session.signal })
}
document.addEventListener(
  'click',
  (e) => {
    if (e.target.closest('a,button') && !e.target.closest('.sound')) ding(430)
  },
  true,
)
// 새 버전이 내려받아지면, 놀이를 끊지 않도록 첫 화면에 있을 때만 새로 엽니다.
let renewed = false
const atHome = () => !document.body.classList.contains('playing')
window.addEventListener('hashchange', () => {
  render()
  if (renewed && atHome()) location.reload()
})
render()
if ('serviceWorker' in navigator) {
  const worker = navigator.serviceWorker
  const updating = Boolean(worker.controller)
  worker.addEventListener('controllerchange', () => {
    renewed = updating
    if (renewed && atHome()) location.reload()
  })
  if (location.protocol === 'https:') {
    const check = (r) =>
      document.addEventListener(
        'visibilitychange',
        () => document.hidden || r.update().catch(() => {}),
      )
    worker.register('./sw.js').then(check, () => {})
  }
}
