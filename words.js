// 끝말잇기: 동물 친구와 번갈아 낱말을 잇습니다.
import { headIcon } from './doll.js'
import { bgm } from './bgm.js'
import { shuffle, pick, press, load, store, records, record } from './kit.js'
import { words, follow, starts, isWord } from './dictionary.js'

const OWN = 'mongle-words-v1'
const rivals = [
  [
    'chick',
    '병아리',
    '쉬운 낱말만 골라요',
    (list) => list.sort((a, b) => follow(b).length - follow(a).length).slice(0, 6),
  ],
  ['puppy', '강아지', '신나게 받아쳐요', (list) => list],
  [
    'gecko',
    '게코 박사',
    '까다로운 낱말을 좋아해요',
    (list) => list.sort((a, b) => follow(a).length - follow(b).length).slice(0, 8),
  ],
]
const goals = [
  [5, '5번 잇기'],
  [10, '10번 잇기'],
  [Infinity, '끝까지'],
]
export function chain({ root, tell, ding, modal, signal }) {
  let rival = 0,
    goal = 0,
    typing = load('mongle-words-typing', 0),
    voice = load('mongle-words-voice', 1)
  const own = () => (Array.isArray(load(OWN, [])) ? load(OWN, []) : [])
  signal.addEventListener('abort', () => {
    window.speechSynthesis?.cancel()
    bgm.duck(false)
  })
  function say(text) {
    if (!voice || !window.speechSynthesis) return
    try {
      speechSynthesis.cancel()
      const u = new SpeechSynthesisUtterance(text)
      u.lang = 'ko-KR'
      u.rate = 0.9
      bgm.duck(true)
      u.onend = u.onerror = () => bgm.duck(false)
      speechSynthesis.speak(u)
    } catch {
      bgm.duck(false)
    }
  }
  lobby()
  function lobby() {
    window.scrollTo(0, 0)
    root.className = 'words'
    const best = records('words')
    const modes = [
      ['타자로 잇기', '생각나는 낱말을 내가 쳐요', '#e8e1ff', 1, 1],
      ['골라서 잇기', '보고 고르기, 5번 이으면 성공', '#d7f5ea', 0, 0],
      ['길게 골라서 잇기', '10번이나 이어 볼까요?', '#ffefc2', 0, 1],
      ['끝없이 잇기', `기록 도전! 최고 ${best.longest || 0}번 · 승리 ${best.wins || 0}번`, '#ffdceb', 0, 2],
    ]
    root.innerHTML = `<p class="deckAsk">어떻게 할까요?</p>
      <div class="diffButtons wordModes">${modes
        .map(
          ([title, desc, bg], i) =>
            `<button class="diffBtn stacked" style="--btn:${bg}" data-mode="${i}"><b>${title}</b><small>${desc}</small></button>`,
        )
        .join('')}</div>
      <div class="wordGuide">
        <b>이렇게 이어요</b>
        <div class="wordEx">사<em class="c1">자</em> → <em class="c1">자</em>동<em class="c2">차</em> → <em class="c2">차</em>표</div>
        <small>앞말의 끝 글자로 시작하면 돼요</small>
      </div>
      <div class="rivalStrip">
        <small>함께할 친구</small>
        <div class="rivals miniRivals">${rivals.map(([id, name]) => `<button>${headIcon(id)}<span>${name}</span></button>`).join('')}</div>
      </div>`
    const allRivals = root.querySelectorAll('.rivals button')
    press(allRivals, rival)
    allRivals.forEach(
      (b, i) =>
        (b.onclick = () => {
          rival = i
          press(allRivals, i)
        }),
    )
    root.querySelectorAll('.wordModes button').forEach((b, i) => {
      b.onclick = () => {
        const [, , , isType, g] = modes[i]
        store('mongle-words-typing', (typing = isType))
        goal = g
        play()
      }
    })
  }
  function play() {
    window.scrollTo(0, 0)
    const [who, name, , style] = rivals[rival],
      [target] = goals[goal]
    const first = pick(words.filter((w) => w.length < 4 && follow(w).length > 12))
    const talk = [[0, first]],
      used = new Set([first])
    let count = 0,
      hints = 3,
      over = false,
      timer
    signal.addEventListener('abort', () => clearTimeout(timer))
    root.innerHTML = `<div class="dayBar"><span class="tally"></span><button class="voice" aria-pressed="${!!voice}">읽어 주기</button></div><div class="chat" aria-live="polite"></div><div class="answer"></div>
      <div class="row"><button class="lobby">그만하기</button><button class="hint">힌트 <b>3</b></button></div>`
    const $ = (s) => root.querySelector(s)
    $('.lobby').onclick = () => {
      clearTimeout(timer)
      lobby()
    }
    $('.voice').onclick = () => {
      store('mongle-words-voice', (voice = voice ? 0 : 1))
      $('.voice').setAttribute('aria-pressed', !!voice)
      say(talk.at(-1)[1])
    }
    const last = () => talk.at(-1)[1]
    const letters = () => starts(last().at(-1))
    const asked = () =>
      letters()
        .map((l) => `‘${l}’`)
        .join(' 또는 ')
    function draw() {
      $('.tally').innerHTML =
        target === Infinity ? `<b>${count}</b>번 이었어요` : `<b>${count}</b> / ${target}`
      $('.chat').innerHTML = talk
        .slice(-7)
        .map(
          ([me, w], i, a) =>
            `<div class="${me ? 'me' : 'you'}">${me ? '' : headIcon(who)}<span>${w.slice(0, -1)}<strong>${w.at(-1)}</strong></span></div>`,
        )
        .join('')
      $('.chat').scrollTop = 1e5
    }
    function ask() {
      draw()
      say(last())
      const options = follow(last(), used, own())
      if (!options.length)
        return end(true, `‘${last().at(-1)}’ 글자는 너무 어려웠어! 이번엔 비긴 걸로 하자.`)
      const box = $('.answer')
      if (typing) {
        box.innerHTML = `<p>${asked()} 글자로 시작하는 낱말은?</p><form><input lang="ko" maxlength="10" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="낱말 쓰기" placeholder="${letters()[0]}…"><button class="primary">잇기</button></form>`
        box.querySelector('form').onsubmit = (e) => {
          e.preventDefault()
          check(box.querySelector('input').value.trim().normalize('NFC'))
        }
        box.querySelector('input').focus({ preventScroll: true })
      } else {
        const good = pick(
          options
            .filter((w) => follow(w, new Set([...used, w])).length > 1)
            .concat(options.slice(0, 1)),
        )
        const bad = shuffle(
          words.filter((w) => !letters().includes(w[0]) && !used.has(w) && w.length < 5),
        ).slice(0, 3)
        const list = shuffle([good, ...bad])
        box.innerHTML = `<p>${asked()} 글자로 시작하는 낱말은?</p><div class="choices">${list.map((w) => `<button>${w}</button>`).join('')}</div>`
        box.querySelectorAll('button').forEach((b, i) => (b.onclick = () => check(list[i], b)))
      }
    }
    function check(word, button) {
      if (over || !word) return
      if (!/^[가-힣]{2,10}$/.test(word)) return tell('두 글자가 넘는 한글 낱말을 써 줘!')
      if (!letters().includes(word[0])) {
        ding(260)
        if (button) button.disabled = true
        return tell(asked() + ' 글자로 시작해야 해!')
      }
      if (used.has(word)) return tell('이미 나온 낱말이야!')
      if (!isWord(word) && !own().includes(word)) {
        const d = modal(
          `<h2>‘${word}’</h2><p>내 사전에는 없는 낱말이에요.<br>진짜 있는 낱말인지 어른과 확인해 볼까요?</p><div class="row"><button data-close>다른 낱말 쓰기</button><button class="primary">맞아요, 사전에 넣기</button></div>`,
        )
        d.querySelector('.primary').onclick = () => {
          d.close()
          store(OWN, [...own(), word].slice(-300))
          accept(word)
        }
        return
      }
      accept(word)
    }
    function accept(word) {
      used.add(word)
      talk.push([1, word])
      count++
      ding(620 + (count % 10) * 24)
      draw()
      if (count >= target) return end(true, `${target}번을 모두 이었어요!`)
      $('.answer').innerHTML = `<p>${name}가 생각하는 중…</p>`
      timer = setTimeout(() => {
        if (signal.aborted || !root.contains($('.answer'))) return
        const options = follow(word, used, own())
        // 친구가 바로 막다른 낱말을 내지 않게, 이어질 말이 있는 낱말을 먼저 씁니다.
        const kind = options.filter((w) => follow(w, new Set([...used, w])).length)
        const reply = pick(style((kind.length ? kind : options).slice()))
        if (!reply) return end(true, `${name}가 이을 낱말을 못 찾았어요!`)
        used.add(reply)
        talk.push([0, reply])
        ask()
      }, 900)
    }
    $('.hint').onclick = () => {
      if (over || !talk.at(-1) || talk.at(-1)[0]) return
      if (!hints) return tell('힌트를 모두 썼어요')
      const options = follow(last(), used, own())
      hints--
      $('.hint b').textContent = hints
      if (!typing) {
        const wrong = [...root.querySelectorAll('.choices button')].find(
          (b) => !b.disabled && !letters().includes(b.textContent[0]),
        )
        if (wrong) wrong.disabled = true
        return tell('보기를 하나 지웠어요')
      }
      const w = options.sort((a, b) => a.length - b.length)[
        Math.floor(Math.random() * Math.min(5, options.length))
      ]
      tell(
        `${w[0]}${[...w.slice(1)].map((c, i) => (i === w.length - 2 && w.length > 2 ? c : '○')).join('')} 어때? (${w.length}글자)`,
      )
    }
    function end(win, message) {
      over = true
      const old = records('words')
      record('words', {
        longest: Math.max(old.longest || 0, count),
        wins: (old.wins || 0) + (win ? 1 : 0),
      })
      ding(880)
      draw()
      $('.answer').innerHTML = `<p>${talk.map(([, w]) => w).join(' → ')}</p>`
      $('.hint').disabled = true
      const d = modal(
        `<div class="friendCard small">${headIcon(who, 'smile')}</div><h2>${message}</h2><p>모두 ${count}번 이었어요</p><div class="row"><button data-close>돌아보기</button><button class="primary">한 번 더</button></div>`,
      )
      d.querySelector('.primary').onclick = () => {
        d.close()
        play()
      }
    }
    ask()
  }
}
