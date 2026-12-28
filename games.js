import { svg, at, path, box, oval, bunny, bear, chick, carrot, cloud, decor } from './art.js'
import { loadPictures } from './studio.js'
import { friends, sprite } from './pet-friends.js'

function shuffle(items) {
  const a = items.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
const pick = (a) => a[Math.floor(Math.random() * a.length)]
const numbers = (n) => Array.from({ length: n }, (_, i) => i)
function levels(root, labels, start) {
  root.innerHTML =
    '<div class="row levels">' +
    labels.map((t) => '<button>' + t + '</button>').join('') +
    '</div><div class="roundArea"></div>'
  const area = root.querySelector('.roundArea')
  const buttons = root.querySelectorAll('.levels button')
  const play = (i) => {
    buttons.forEach((b, j) => b.setAttribute('aria-pressed', i === j))
    start(area, i, () => play(i))
  }
  buttons.forEach((b, j) => (b.onclick = () => play(j)))
  play(0)
}

export function maze({ root, win, ding }) {
  levels(root, ['쉬움', '보통', '어려움'], (area, level, restart) => {
    const n = [5, 7, 9][level],
      last = n * n - 1
    const neighbors = (i) =>
      [i - 1, i + 1, i - n, i + n].filter(
        (j) => j >= 0 && j <= last && Math.abs((j % n) - (i % n)) < 2,
      )
    // Randomized depth-first spanning tree guarantees a route to the carrot.
    const edges = numbers(n * n).map(() => []),
      stack = [0],
      visited = new Set(stack)
    while (stack.length) {
      const i = stack.at(-1),
        j = pick(neighbors(i).filter((id) => !visited.has(id)))
      if (j === undefined) {
        stack.pop()
        continue
      }
      edges[i].push(j)
      edges[j].push(i)
      stack.push(j)
      visited.add(j)
    }
    const center = (i) => [(i % n) * 100 + 50, Math.floor(i / n) * 100 + 50]
    const walls = edges
      .map((adj, i) => {
        const [x, y] = center(i)
        return (
          (!adj.includes(i + 1) ? 'M' + (x + 50) + ' ' + (y - 50) + 'v100' : '') +
          (!adj.includes(i + n) ? 'M' + (x - 50) + ' ' + (y + 50) + 'h100' : '')
        )
      })
      .join('')
    const trail = [0]
    let finished = false
    area.innerHTML =
      '<p>토끼를 움직여 당근까지 데려다줘!</p><div class="board mazeBoard"></div><div class="row arrows">' +
      ['←', '↑', '↓', '→']
        .map((s, i) => `<button aria-label="${['왼쪽', '위', '아래', '오른쪽'][i]}">${s}</button>`)
        .join('') +
      '</div>'
    const board = area.querySelector('.board')
    function draw() {
      const [x, y] = center(trail.at(-1))
      board.innerHTML = svg(
        box(0, 0, n * 100, n * 100, 3, '#f3ffea') +
          path(
            'M0 0H' + n * 100 + 'V' + n * 100 + 'H0Z' + walls,
            'none',
            'stroke="#668b61" stroke-width="10"',
          ) +
          path(
            'M' + trail.map((i) => center(i).join(' ')).join('L'),
            'none',
            'stroke="#f5c754" stroke-width="22"',
          ) +
          at((n - 1) * 100 + 9, (n - 1) * 100 + 9, 0.82, carrot, 23) +
          at(x - 44, y - 45, 0.9, bunny),
        '-7 -7 ' + (n * 100 + 14) + ' ' + (n * 100 + 14),
      )
    }
    const move = (j) => {
      if (finished || !edges[trail.at(-1)].includes(j)) return
      if (trail.at(-2) === j) trail.pop()
      else trail.push(j)
      draw()
      if (j === last) {
        finished = true
        win(restart, '당근을 찾았어요!')
      } else ding(540)
    }
    function pointer(e) {
      const rect = board.firstChild.getBoundingClientRect()
      const cell = (v) => Math.floor(((v * (n * 100 + 14)) / rect.width - 7) / 100)
      const x = cell(e.clientX - rect.left),
        y = cell(e.clientY - rect.top)
      if (x >= 0 && x < n && y >= 0 && y < n) move(x + y * n)
    }
    board.onpointerdown = (e) => {
      board.setPointerCapture(e.pointerId)
      pointer(e)
    }
    board.onpointermove = (e) => {
      if (board.hasPointerCapture(e.pointerId)) pointer(e)
    }
    area
      .querySelectorAll('button')
      .forEach((b, i) => (b.onclick = () => move(trail.at(-1) + [-1, -n, n, 1][i])))
    draw()
  })
}
const postcards = friends.map(({ species }, i) => ({
  name: species,
  art: `<span class="postcard journey journey-${i}"></span>`,
}))

export async function puzzle({ root, win, modal, signal, tell }) {
  let pictures
  let collection = 0
  function choose(index) {
    collection = index
    const list = index === 0 ? postcards : pictures
    root.innerHTML = `<div class="row collections">
   <button aria-pressed="${index === 0}">동물 친구들</button>
   <button aria-pressed="${index === 1}">내 작품</button></div>
   <p>어떤 그림을 맞춰 볼까?</p><div class="pictureList"></div>`
    root.querySelectorAll('.collections button').forEach((b, i) => (b.onclick = () => choose(i)))
    const grid = root.querySelector('.pictureList')
    if (list === undefined) {
      grid.textContent = '그림을 불러오는 중…'
      return
    }
    if (!list.length) {
      grid.innerHTML = '<a href="#paint">색칠하고 작품 저장하기</a>'
      return
    }
    grid.innerHTML = list
      .map(({ art, name }) => `<button>${art}<span>${name}</span></button>`)
      .join('')
    grid.querySelectorAll('button').forEach((b, i) => (b.onclick = () => play(list[i])))
  }
  function play({ art, name }) {
    window.scrollTo(0, 0)
    levels(root, ['4조각', '9조각', '16조각'], (area, level, restart) => {
      const n = level + 2
      const tiles = shuffle(numbers(n * n))
      const solved = () => tiles.every((t, i) => t === i)
      if (solved()) tiles.reverse()
      area.innerHTML = `<p>두 조각을 눌러 자리를 바꿔 봐!</p><div class="board tiles"></div>
    <div class="row puzzleTools"><button>그림 고르기</button><button>힌트</button><button>완성 그림</button></div>`
      const board = area.querySelector('.tiles')
      const [back, hint, full] = area.querySelectorAll('.puzzleTools button')
      back.onclick = () => choose(collection)
      full.onclick = () =>
        modal(`<h2>${name}</h2><div class="sample">${art}</div><button data-close>닫기</button>`)
      board.style.setProperty('--n', n)
      let first = null
      hint.onclick = () => {
        const i =
          first !== null && tiles[first] !== first ? first : tiles.findIndex((v, j) => v !== j)
        if (i < 0) return
        first = i
        draw()
        board.children[tiles.indexOf(i)].classList.add('pairHint')
        tell('초록 테두리 조각을 눌러 봐!')
      }
      function draw() {
        board.innerHTML = tiles
          .map(
            (t, i) =>
              `<button aria-label="${i + 1}번 조각" class="${i === first ? 'selected' : ''}">
        <span class="piece" style="left:-${(t % n) * 100}%;top:-${Math.floor(t / n) * 100}%">${art}</span>
      </button>`,
          )
          .join('')
        board.querySelectorAll('button').forEach(
          (b, i) =>
            (b.onclick = () => {
              if (solved()) return
              if (first === null) {
                first = i
                b.classList.add('selected')
                return
              }
              ;[tiles[first], tiles[i]] = [tiles[i], tiles[first]]
              first = null
              draw()
              if (solved()) {
                board.classList.add('solved')
                hint.disabled = true
                win(restart, '그림이 완성됐어요!')
              }
            }),
        )
      }
      draw()
    })
  }
  const requested = location.hash.split('/')[1]
  choose(requested ? 1 : 0)
  try {
    const works = await loadPictures(signal)
    if (signal.aborted) return
    pictures = works.map(({ id, url }, i) => ({
      id,
      name: '내 그림 ' + (works.length - i),
      art: `<img class="postcard" alt="" src="${url}" draggable="false">`,
    }))
  } catch {
    if (signal.aborted) return
    pictures = []
    tell('저장된 그림을 불러올 수 없어요')
  }
  if (collection === 1 && root.querySelector('.pictureList')) {
    const item = pictures.find((p) => String(p.id) === requested)
    if (item) play(item)
    else choose(1)
  }
}
export function memory({ root, win, ding, signal, tell }) {
  const themes = [friends.map((_, i) => sprite(i)), decor.map((art) => svg(art))]
  let theme = 0
  let loading
  levels(root, ['3쌍', '6쌍', '8쌍'], (area, level, restart) => {
    const count = [3, 6, 8][level]
    const a = shuffle(themes[theme]).slice(0, count)
    if (a.length < count) a.push(...shuffle(themes[0]).slice(0, count - a.length))
    const deck = shuffle([...a, ...a])
    area.innerHTML =
      '<p>같은 그림 두 장을 찾아봐! <span class="turns">0번</span></p><div class="board tiles memory"></div>'
    const turns = area.querySelector('.turns')
    let flips = 0
    const themesBar = document.createElement('div')
    themesBar.className = 'row themes'
    themesBar.innerHTML = ['동물 친구들', '소품', '내 작품']
      .map((name, i) => `<button aria-pressed="${theme === i}">${name}</button>`)
      .join('')
    themesBar.querySelectorAll('button').forEach(
      (b, i) =>
        (b.onclick = async () => {
          if (i === 2 && !themes[2]) {
            try {
              loading ??= loadPictures(signal)
              const pictures = await loading
              if (signal.aborted || !b.isConnected) return
              if (!pictures.length) {
                tell('먼저 색칠한 그림을 저장해 줘!')
                return
              }
              themes[2] = pictures.map(
                ({ url }) => `<img src="${url}" alt="내 작품" draggable="false">`,
              )
            } catch {
              loading = null
              tell('저장한 그림을 불러올 수 없어요')
              return
            }
          }
          if (i === 2 && themes[2].length < count) tell('빈자리는 동물 친구들이 채워 줄게!')
          theme = i
          restart()
        }),
    )
    area.append(themesBar)
    const board = area.querySelector('.tiles')
    board.style.setProperty('--n', level ? 4 : 3)
    board.innerHTML = deck
      .map((art, i) => `<button aria-label="${i + 1}번 카드"><span>?</span>${art}</button>`)
      .join('')
    let open = null,
      wait = false,
      matches = 0
    board.querySelectorAll('button').forEach(
      (b, i) =>
        (b.onclick = () => {
          if (wait || b.classList.contains('flipped')) return
          turns.textContent = ++flips + '번'
          b.classList.add('flipped')
          if (!open) {
            open = { b, i }
            return
          }
          const prev = open
          open = null
          if (deck[i] === deck[prev.i]) {
            b.classList.add('matched')
            prev.b.classList.add('matched')
            ding(710)
            if (++matches === count) win(restart, '모두 짝을 찾았어요!')
          } else {
            wait = true
            setTimeout(() => {
              b.classList.remove('flipped')
              prev.b.classList.remove('flipped')
              wait = false
            }, 780)
          }
        }),
    )
  })
}
const forest =
  box(-5, -5, 410, 250, 0, '#bceaff') +
  at(70, 1, 0.9, cloud) +
  at(286, 6, 0.77, cloud) +
  path('M-5 133Q87 33 250 119Q325 62 405 105V250H-5Z', '#96d9a3') +
  path('M-5 162Q165 74 405 158V250H-5Z', '#c0e887') +
  path('M122 243Q305 205 163 120Q350 198 235 245Z', '#ffeeae') +
  [15, 304]
    .map((x) => at(x, 66, 1, box(38, 51, 23, 63, 3, '#d79e6b') + oval(50, 42, 46, 49, '#7dca81')))
    .join('') +
  at(86, 75, 0.9, bear) +
  at(230, 81, 0.8, bunny)
export function hidden({ root, win, ding, tell }) {
  levels(root, ['쉬움', '보통', '어려움'], (area, level, restart) => {
    const n = level + 4,
      k = 400 / n
    const wanted = shuffle([0, 1, 3, 7]).slice(0, 3),
      cells = shuffle(numbers(n * n)).slice(0, 3)
    const found = new Set()
    area.innerHTML =
      '<p>숲속에 숨은 그림 세 개를 찾아봐!</p><div class="row targets">' +
      wanted.map((id) => '<span>' + svg(decor[id]) + '</span>').join('') +
      '</div><div class="board search"></div>'
    const board = area.querySelector('.board')
    const art =
      at(-110, 0, 1.64, forest) +
      numbers(n * n)
        .map((i) => {
          const target = cells.indexOf(i)
          const shape =
            target < 0
              ? pick([2, 4, 5, 6, ...[0, 1, 3, 7].filter((t) => !wanted.includes(t))])
              : wanted[target]
          const scale = k * (0.54 + Math.random() * 0.3)
          const x = (i % n) * k,
            y = Math.floor(i / n) * k
          return at(
            x + (k - scale) * Math.random(),
            y + (k - scale) * Math.random(),
            scale / 100,
            decor[shape],
            Math.random() * 74 - 37,
          )
        })
        .join('')
    board.innerHTML =
      svg(art, '0 0 400 400') +
      '<div class="gridHit">' +
      numbers(n * n)
        .map((i) => `<button aria-label="${i + 1}번 위치"></button>`)
        .join('') +
      '</div>'
    board.style.setProperty('--n', n)
    board.querySelectorAll('button').forEach(
      (b, i) =>
        (b.onclick = () => {
          const t = cells.indexOf(i)
          if (t === -1) {
            tell('조금 더 찾아봐!')
            return
          }
          if (found.has(i)) return
          found.add(i)
          b.classList.add('found')
          area.querySelectorAll('.targets span')[t].classList.add('done')
          ding(700)
          if (found.size === 3) win(restart)
        }),
    )
  })
}
export function difference({ root, win, ding, tell }) {
  const restart = () => difference({ root, win, ding, tell })
  const changes = shuffle(numbers(15)).slice(0, 3),
    found = new Set()
  const shapes = numbers(15).map(() => pick([0, 1, 2, 3, 6, 7]))
  areaDraw()
  function areaDraw() {
    root.innerHTML =
      '<p>서로 다른 곳을 세 군데 찾아봐! <span>0 / 3</span></p><div class="pairScenes"></div><button class="next">다른 그림</button>'
    root.querySelector('.next').onclick = restart
    for (let j = 0; j < 2; j++) {
      const scene = document.createElement('div')
      scene.className = 'board search'
      const art =
        forest +
        shapes
          .map((s, i) =>
            at(
              (i % 5) * 80 + 13,
              Math.floor(i / 5) * 80 + 13,
              0.54,
              decor[j && changes.includes(i) ? (s + 1) % 8 : s],
            ),
          )
          .join('')
      scene.innerHTML =
        svg(art, '0 0 400 240') +
        '<div class="gridHit">' +
        shapes.map((s, i) => `<button aria-label="${i + 1}번 위치"></button>`).join('') +
        '</div>'
      scene.style.setProperty('--n', 5)
      root.querySelector('.pairScenes').append(scene)
      scene.querySelectorAll('button').forEach(
        (b, i) =>
          (b.onclick = () => {
            if (!changes.includes(i)) {
              tell('여기는 똑같아!')
              return
            }
            if (found.has(i)) return
            found.add(i)
            ding(720)
            root.querySelector('p span').textContent = found.size + ' / 3'
            root
              .querySelectorAll('.gridHit')
              .forEach((grid) => grid.children[i].classList.add('found'))
            if (found.size === 3) win(restart, '모두 찾았어요!')
          }),
      )
    }
  }
}

const goods = [
  ['당근', '🥕'],
  ['빵', '🍞'],
  ['우유', '🥛'],
  ['딸기', '🍓'],
  ['사과', '🍎'],
  ['수박', '🍉'],
]
export function market({ root, win, tell, ding }) {
  levels(root, ['한 가지', '두 가지', '세 가지'], (area, level, restart) => {
    const order = shuffle(numbers(6)).slice(0, level + 1)
    const need = goods.map((_, i) => (order.includes(i) ? pick([1, 2, 3]) : 0))
    const bag = goods.map(() => 0)
    area.innerHTML = `<div class="customer">${svg(pick([bear, bunny, chick]))}<p>${order.map((i) => goods[i][1] + ' ' + goods[i][0] + ' ' + need[i] + '개').join('<br>')} 주세요!</p></div>
  <div class="shelf board">${goods.map(([label, emoji]) => `<button><span>${emoji}</span>${label}</button>`).join('')}</div>
  <p>바구니에서 누르면 하나씩 빠져요</p><div class="row bag"></div><button class="primary deliver">건네주기</button>`
    function update() {
      const tray = area.querySelector('.bag')
      tray.innerHTML =
        bag
          .map((n, i) => (n ? `<button data-item="${i}">${goods[i][1]} × ${n}</button>` : ''))
          .join('') || '빈 바구니'
      tray.querySelectorAll('button').forEach(
        (b) =>
          (b.onclick = () => {
            bag[b.dataset.item]--
            update()
          }),
      )
    }
    update()
    area.querySelectorAll('.shelf button').forEach(
      (b, i) =>
        (b.onclick = () => {
          if (bag[i] < 5) bag[i]++
          update()
        }),
    )
    area.querySelector('.deliver').onclick = () => {
      if (bag.every((n, i) => need[i] === n)) {
        ding(820)
        win(restart, '고마워요!')
      } else tell('물건과 개수를 다시 확인해 봐!')
    }
  })
}
const chains = [
  '사과 과자 자동차 차표 표범 범고래',
  '토끼 끼니 니트 트럭 럭비 비누',
  '바나나 나비 비행기 기차 차표 표범',
  '고양이 이불 불꽃 꽃게 게장 장갑',
  '기린 린스 스케치 치마 마차 차표',
  '오리 리본 본부 부엉이 이불 불꽃',
  '딸기 기차 차고 고구마 마늘 늘보',
  '감자 자전거 거미 미소 소나무 무지개',
  '하마 마당 당근 근육 육지 지구',
  '수박 박수 수건 건물 물고기 기린',
  '우유 유리 리본 본보기 기차 차고',
  '가방 방울 울타리 리본 본부 부엉이',
  '우산 산타 타조 조개 개미 미술',
  '학교 교실 실내 내일 일기 기차',
].map((s) => s.split(' '))
export function chain({ root, win, tell, ding }) {
  const words = pick(chains),
    pool = [...new Set(chains.flat())]
  let idx = 0
  function turn() {
    const current = words[idx],
      last = current.at(-1)
    root.innerHTML = `<div class="reader">${svg(bunny)}</div><p>${idx} / 5</p><div class="word">${current.slice(0, -1)}<strong>${last}</strong></div><p>‘${last}’ 글자로 시작하는 낱말은?</p><div class="row choices"></div><p class="history">${words.slice(0, idx + 1).join(' → ')}</p>`
    if (idx === 5) {
      root.querySelectorAll('p')[1].textContent = '끝!'
      win(() => chain({ root, win, tell, ding }), '다섯 낱말을 이었어요!')
      return
    }
    const choices = shuffle([
      words[idx + 1],
      ...shuffle(pool.filter((s) => s[0] !== last && !words.includes(s))).slice(0, 2),
    ])
    const row = root.querySelector('.choices')
    row.innerHTML = choices.map((w) => '<button>' + w + '</button>').join('')
    row.querySelectorAll('button').forEach(
      (b, i) =>
        (b.onclick = () => {
          if (choices[i][0] !== last) {
            tell('첫 글자를 다시 살펴봐!')
            return
          }
          ding(680)
          idx++
          turn()
        }),
    )
  }
  turn()
}
