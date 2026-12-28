// 포근한 오르골·마림바 스타일 배경음 (Web Audio 합성 · 오프라인 동작 · iOS Safari 자동 시작 대응)
let ctx = null
let master = null
let timer = null
let playing = false
let enabled = true
let mood = 'main'
let step = 0
let ducked = false

try {
  enabled = localStorage.getItem('mongle-bgm') !== 'off'
} catch {}

// 음이름 → 주파수 (Hz)
const NOTE = {
  C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.0, A3: 220.0, B3: 246.94,
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0, C6: 1046.5,
}

// 1) 놀이터 메인·옷입히기·미니게임용 산뜻한 토이박스 멜로디 (32박 루프)
const MAIN = {
  bpm: 106,
  melody: [
    'E5', null, 'G5', 'A5', 'G5', null, 'E5', 'D5',
    'C5', null, 'D5', 'E5', 'D5', null, null, null,
    'E5', null, 'G5', 'A5', 'C6', null, 'A5', 'G5',
    'E5', 'G5', 'D5', null, 'C5', null, null, null,
    'A5', null, 'G5', 'E5', 'F5', null, 'E5', 'D5',
    'E5', null, 'D5', 'C5', 'D5', null, 'G5', null,
    'E5', null, 'G5', 'A5', 'G5', 'E5', 'D5', 'E5',
    'C5', null, 'E5', 'G5', 'C5', null, null, null,
  ],
  chords: [
    ['C4', 'E4', 'G4'], null, null, null, ['G3', 'B3', 'D4'], null, null, null,
    ['A3', 'C4', 'E4'], null, null, null, ['G3', 'B3', 'D4'], null, null, null,
    ['C4', 'E4', 'G4'], null, null, null, ['F3', 'A3', 'C4'], null, null, null,
    ['G3', 'B3', 'D4'], null, null, null, ['C4', 'E4', 'G4'], null, null, null,
    ['F3', 'A3', 'C4'], null, null, null, ['D3', 'F3', 'A3'], null, null, null,
    ['C4', 'E4', 'G4'], null, null, null, ['G3', 'B3', 'D4'], null, null, null,
    ['A3', 'C4', 'E4'], null, null, null, ['F3', 'A3', 'C4'], null, null, null,
    ['C4', 'E4', 'G4'], null, null, null, ['C4', 'E4', 'G4'], null, null, null,
  ],
  bass: [
    'C3', null, 'G3', null, 'G3', null, 'D3', null,
    'A3', null, 'E3', null, 'G3', null, 'D3', null,
    'C3', null, 'G3', null, 'F3', null, 'C4', null,
    'G3', null, 'D3', null, 'C3', null, 'G3', null,
    'F3', null, 'C4', null, 'D3', null, 'A3', null,
    'C3', null, 'G3', null, 'G3', null, 'D3', null,
    'A3', null, 'E3', null, 'F3', null, 'C4', null,
    'C3', null, 'G3', null, 'C3', null, null, null,
  ],
}

// 2) 색칠공부·동물 키우기용 포근하고 차분한 자장가 오르골 (32박 루프)
const CALM = {
  bpm: 84,
  melody: [
    'E5', null, null, 'G5', 'A5', null, 'G5', null,
    'E5', null, 'D5', null, 'C5', null, null, null,
    'D5', null, 'E5', null, 'G5', null, 'E5', null,
    'D5', null, null, null, null, null, null, null,
    'E5', null, 'G5', null, 'C6', null, 'A5', null,
    'G5', null, 'E5', null, 'D5', null, 'E5', null,
    'F5', null, 'E5', null, 'D5', null, 'E5', null,
    'C5', null, null, null, null, null, null, null,
  ],
  chords: [
    ['C4', 'E4', 'G4'], null, null, null, null, null, null, null,
    ['A3', 'C4', 'E4'], null, null, null, null, null, null, null,
    ['F3', 'A3', 'C4'], null, null, null, null, null, null, null,
    ['G3', 'B3', 'D4'], null, null, null, null, null, null, null,
    ['C4', 'E4', 'G4'], null, null, null, ['F3', 'A3', 'C4'], null, null, null,
    ['C4', 'E4', 'G4'], null, null, null, ['G3', 'B3', 'D4'], null, null, null,
    ['F3', 'A3', 'C4'], null, null, null, ['G3', 'B3', 'D4'], null, null, null,
    ['C4', 'E4', 'G4'], null, null, null, null, null, null, null,
  ],
  bass: [
    'C3', null, null, null, 'G3', null, null, null,
    'A3', null, null, null, 'E3', null, null, null,
    'F3', null, null, null, 'C3', null, null, null,
    'G3', null, null, null, 'D3', null, null, null,
    'C3', null, null, null, 'F3', null, null, null,
    'C3', null, null, null, 'G3', null, null, null,
    'F3', null, null, null, 'G3', null, null, null,
    'C3', null, null, null, null, null, null, null,
  ],
}

function ensureCtx() {
  if (ctx) return ctx
  const AC = window.AudioContext || window.webkitAudioContext
  if (!AC) return null
  ctx = new AC()
  master = ctx.createGain()
  master.gain.value = ducked ? 0.015 : 0.14
  const filter = ctx.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = 1900
  filter.Q.value = 0.5
  filter.connect(master)
  master.connect(ctx.destination)
  master._in = filter
  return ctx
}

function chime(freq, vol, dur, type = 'sine', when = 0) {
  if (!ctx || !master) return
  const t = ctx.currentTime + when
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, t)
  gain.gain.setValueAtTime(0.0001, t)
  gain.gain.linearRampToValueAtTime(vol, t + 0.018)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  osc.connect(gain)
  gain.connect(master._in)
  osc.start(t)
  osc.stop(t + dur + 0.04)
}

function tick() {
  if (!enabled || !playing || document.hidden) return
  if (!ctx || ctx.state !== 'running') return
  const track = mood === 'calm' ? CALM : MAIN
  const i = step % track.melody.length
  const beatSec = 60 / track.bpm / 2

  const m = track.melody[i]
  if (m && NOTE[m]) {
    chime(NOTE[m], mood === 'calm' ? 0.24 : 0.28, beatSec * 2.4, 'sine')
    chime(NOTE[m] * 2, mood === 'calm' ? 0.035 : 0.05, beatSec * 1.1, 'triangle')
  }
  const ch = track.chords[i]
  if (ch) {
    ch.forEach((n, idx) => {
      if (NOTE[n]) chime(NOTE[n], 0.075, beatSec * 4.2, 'triangle', idx * 0.025)
    })
  }
  const b = track.bass[i]
  if (b && NOTE[b]) {
    chime(NOTE[b], 0.13, beatSec * 2.2, 'sine')
  }
  step = (step + 1) % track.melody.length
  timer = setTimeout(tick, beatSec * 1000)
}

function startLoop() {
  if (!enabled || playing || document.hidden) return
  const ac = ensureCtx()
  if (!ac) return
  if (ac.state === 'suspended') {
    ac.resume().then(() => {
      if (enabled && !playing && !document.hidden) {
        playing = true
        tick()
      }
    }).catch(() => {})
    return
  }
  playing = true
  tick()
}

function stopLoop() {
  playing = false
  clearTimeout(timer)
  timer = null
}

// 첫 터치/클릭 시 iOS Safari 오디오 잠금 해제 후 부드럽게 시작합니다.
const unlock = () => {
  if (!enabled) return
  const ac = ensureCtx()
  if (ac && ac.state === 'suspended') ac.resume().catch(() => {})
  if (!playing) startLoop()
}
document.addEventListener('pointerdown', unlock, { passive: true })
document.addEventListener('keydown', unlock, { passive: true })
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    stopLoop()
    ctx?.suspend?.().catch(() => {})
  } else if (enabled) {
    startLoop()
  }
})

export const bgm = {
  isOn: () => enabled,
  toggle() {
    enabled = !enabled
    try {
      localStorage.setItem('mongle-bgm', enabled ? 'on' : 'off')
    } catch {}
    if (enabled) startLoop()
    else stopLoop()
    return enabled
  },
  setMood(next) {
    if (mood === next) return
    mood = next
    step = 0
  },
  duck(on) {
    ducked = Boolean(on)
    if (master && ctx) {
      master.gain.setTargetAtTime(ducked ? 0.015 : 0.14, ctx.currentTime, 0.12)
    }
  },
}
