import { svg, icons, gallery, star, path, at } from './art.js'
import { coloring } from './paint.js'
import { dressUp } from './dress.js'
import { album } from './album.js'
import { maze, puzzle, memory } from './board-games.js'
import { hidden, difference } from './search.js'
import { market } from './shop.js'
import { chain } from './words.js'
import { totalStars } from './kit.js'
import { pets, petBanner } from './pets.js'
import { bgm } from './bgm.js'

// 원본(우리 딸 놀이) 순서·배색·부제를 맞춘 10개 놀이 + 동물 키우기
const games = [
  ['paint', '색칠공부', '#ffe4db', coloring, '색칠하고 꾸며요', icons[0]],
  ['dress', '인형 옷입히기', '#e8e1ff', dressUp, '옷을 골라 입혀요', icons[2]],
  ['maze', '미로찾기', '#d7f5ea', maze, '출구를 찾아요', icons[1]],
  ['puzzle', '그림 퍼즐', '#ffdceb', puzzle, '조각을 맞춰요', icons[3]],
  ['pairs', '카드 짝 맞추기', '#fce3f3', memory, '같은 그림을 찾아요', icons[4]],
  ['find', '숨은그림 찾기', '#dceeff', hidden, '꼭꼭 숨은 걸 찾아요', icons[5]],
  ['shop', '가게놀이', '#ffebd0', market, '손님이 왔어요!', icons[7]],
  ['words', '끝말잇기', '#dcf2f8', chain, '낱말을 이어요', icons[8]],
  ['compare', '틀린그림 찾기', '#e5f3cd', difference, '다른 곳을 꼭!', icons[6]],
  ['album', '내 작품', '#fff1c4', album, '그림 모아 보기', gallery],
  ['pets', '동물 키우기', '#cef0db', pets, '동물 친구를 돌봐요', ''],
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
function musicIcon() {
  const on = bgm.isOn()
  return svg(
    path('M38 72V24L78 16V64', 'none', 'stroke-width="7"') +
      '<circle cx="29" cy="74" r="11" fill="#ff8fb1"/>' +
      '<circle cx="69" cy="66" r="11" fill="#ff8fb1"/>' +
      (on ? '' : path('M18 18L84 84', 'none', 'stroke="#c94b18" stroke-width="8"')),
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
function wireAudioButtons(scope) {
  const sBtn = scope.querySelector('.sound')
  if (sBtn)
    sBtn.onclick = () => {
      sound = !sound
      try {
        localStorage.setItem('mongle-sound', sound ? 'on' : 'off')
      } catch {}
      sBtn.innerHTML = speaker()
      sBtn.setAttribute('aria-pressed', sound)
      if (sound) ding(740)
      tell(sound ? '효과음을 켰어요' : '효과음을 껐어요')
    }
  const mBtn = scope.querySelector('.bgmBtn')
  if (mBtn)
    mBtn.onclick = () => {
      const on = bgm.toggle()
      mBtn.innerHTML = musicIcon()
      mBtn.setAttribute('aria-pressed', on)
      tell(on ? '배경음을 켰어요' : '배경음을 껐어요')
    }
}
function home() {
  bgm.setMood('main')
  app.innerHTML = `<section class="home cozyHome">
 <header class="cozyHead">
   <div class="greet"><p class="hi">안녕! 반가워</p><h1>오늘은 뭐 하고 놀까?</h1></div>
   <div class="audioBar">
     <button class="bgmBtn round" aria-label="배경음" aria-pressed="${bgm.isOn()}" title="배경음">${musicIcon()}</button>
     <button class="sound round" aria-label="효과음" aria-pressed="${sound}" title="효과음">${speaker()}</button>
   </div>
 </header>
 ${petBanner()}
 <nav class="cardGrid">${games
   .slice(0, 10)
   .map(
     ([id, label, color, , sub, ico]) =>
       `<a href="#${id}" style="--tile:${color}"><span class="icoCircle">${svg(ico)}</span><b>${label}</b><small class="sub">${sub}</small>${totalStars(id) ? `<small class="earned">★ ${totalStars(id)}</small>` : ''}</a>`,
   )
   .join('')}</nav>
 <footer class="trust"><span>✓ 광고 없음</span><span>✓ 오프라인 가능</span></footer>
 </section>`
  wireAudioButtons(app)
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
  bgm.setMood(id === 'paint' || id === 'pets' ? 'calm' : 'main')
  app.innerHTML = `<section class="play" style="--tile:${color}"><header class="bar">
 <a class="round" href="#Main" aria-label="놀이터로">${svg(path('M62 24L36 50L62 76', 'none'), '0 0 100 100', 10)}</a>
 <h1>${title}</h1><div class="barRight"><button class="round bgmBtn" aria-label="배경음" aria-pressed="${bgm.isOn()}" title="배경음">${musicIcon()}</button><button class="round reset" aria-label="놀이 처음 화면으로">${svg(path('M24 33A32 32 0 1 1 19 60M22 13V36H45'), '0 0 100 100', 8)}</button></div></header>
 <div id="game" class="${id}"></div></section>`
  if (id === 'album' || id === 'pets' || id === 'dress' || id === 'paint') app.querySelector('.reset').hidden = true
  app.querySelector('.reset').onclick = () => {
    if (location.hash === '#' + id) render()
    else location.hash = '#' + id
  }
  wireAudioButtons(app)
  start({ root: app.querySelector('#game'), modal, tell, win, ding, signal: session.signal })
}
document.addEventListener(
  'click',
  (e) => {
    if (e.target.closest('a,button') && !e.target.closest('.sound,.bgmBtn')) ding(430)
  },
  true,
)
// 새 버전이 내려받아지면, 직후 링크 접속(12초 이내)이나 첫 화면에서 즉시 최신 버전으로 전환합니다.
let renewed = false
const bootedAt = performance.now()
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
    if (renewed && (atHome() || performance.now() - bootedAt < 12000)) location.reload()
  })
  if (location.protocol === 'https:') {
    const check = (r) => {
      r.update().catch(() => {})
      document.addEventListener(
        'visibilitychange',
        () => document.hidden || r.update().catch(() => {}),
      )
    }
    worker.register('./sw.js', { updateViaCache: 'none' }).then(check, () => {})
  }
}
