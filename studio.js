import {
  svg,
  at,
  oval,
  path,
  box,
  decor,
  bunny,
  bear,
  chick,
  flower,
  heart,
  star,
  cloud,
  gallery,
  ink,
} from './art.js'

const colors = [
  '#ff717c',
  '#ffaf56',
  '#ffdf5a',
  '#8bd469',
  '#48c9ad',
  '#8edaff',
  '#5685e9',
  '#bf94ed',
  '#ffb4d9',
  '#c58e63',
  '#5b413b',
  '#ffffff',
]
const names = [
  '빨강',
  '주황',
  '노랑',
  '연두',
  '초록',
  '하늘',
  '파랑',
  '보라',
  '분홍',
  '갈색',
  '고동',
  '하양',
]
const close = '<button data-close>닫기</button>'
const saveBtn = '<button class="primary save">작품 저장</button>'
const canvasView = '0 0 300 300'
const bg = (c) => box(-10, -10, 320, 320, 0, c)
const meadow =
  bg('#d8f6ff') +
  at(12, 9, 0.77, cloud) +
  at(223, 7, 0.64, cloud) +
  path('M-5 226Q80 187 180 224T310 221V310H-5Z', '#b3e699') +
  at(15, 213, 0.44, flower) +
  at(245, 232, 0.47, flower) +
  at(193, 261, 0.28, flower)

function transact(mode, operation) {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open('mongle-play-art', 1)
    open.onupgradeneeded = () =>
      open.result.createObjectStore('works', { autoIncrement: true, keyPath: 'id' })
    open.onerror = () => reject(open.error)
    open.onsuccess = () => {
      const db = open.result
      const tx = db.transaction('works', mode)
      const request = operation(tx.objectStore('works'))
      tx.oncomplete = () => {
        db.close()
        resolve(request.result)
      }
      tx.onabort = () => {
        db.close()
        reject(tx.error)
      }
    }
  })
}
export async function loadPictures(signal) {
  const works = await transact('readonly', (s) => s.getAll())
  if (signal.aborted) return []
  const pictures = works.reverse().map(({ id, bytes, time }) => ({
    id,
    time,
    url: URL.createObjectURL(new Blob([bytes], { type: 'image/png' })),
  }))
  signal.addEventListener('abort', () => pictures.forEach((p) => URL.revokeObjectURL(p.url)), {
    once: true,
  })
  return pictures
}
async function save(board, tell, button) {
  button.disabled = true
  try {
    const copy = board.cloneNode(true)
    copy.setAttribute('width', 900)
    copy.setAttribute('height', 900)
    const image = new Image()
    image.src =
      'data:image/svg+xml;charset=utf-8,' +
      encodeURIComponent(new XMLSerializer().serializeToString(copy))
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 900
    canvas.getContext('2d').drawImage(image, 0, 0)
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
    if (!blob) throw Error()
    const bytes = await blob.arrayBuffer()
    await transact('readwrite', (s) => s.add({ bytes, time: Date.now() }))
    tell('내 작품에 저장했어요!')
  } catch (err) {
    console.error(err.name, err.message, err.stack)
    tell('저장 공간과 브라우저 설정을 확인해 주세요')
  } finally {
    button.disabled = false
  }
}
export async function album({ root, signal, modal, tell }) {
  let urls = []
  const clear = () => {
    urls.forEach((url) => URL.revokeObjectURL(url))
    urls = []
  }
  signal.addEventListener('abort', clear)
  async function load() {
    try {
      const works = await transact('readonly', (s) => s.getAll())
      if (signal.aborted) return
      clear()
      if (!works.length) {
        root.innerHTML = `<div class="empty">${svg(gallery)}</div><p>색칠한 그림이나 옷을 입힌 친구를<br>저장하면 여기에 모여요.</p><div class="row"><a href="#paint">색칠공부</a><a href="#dress">옷입히기</a></div>`
        return
      }
      root.innerHTML =
        '<p>이 기기에 저장한 작품 ' + works.length + '개</p><div class="works"></div>'
      for (const { id, bytes, time } of works.reverse()) {
        const blob = new Blob([bytes], { type: 'image/png' })
        const url = URL.createObjectURL(blob)
        urls.push(url)
        const btn = document.createElement('button')
        const date = new Date(time).toLocaleDateString('ko-KR')
        btn.innerHTML = `<img src="${url}" alt="${date} 작품">`
        root.querySelector('.works').append(btn)
        btn.onclick = () => {
          const name = 'mongle-' + id + '.png'
          const file = new File([blob], name, { type: 'image/png' })
          const share = navigator.canShare?.({ files: [file] })
          const d = modal(`<img class="full" src="${url}" alt="${date} 작품"><div class="row">
       ${close}<button class="remove">삭제</button><a href="#puzzle/${id}">퍼즐로 놀기</a>${share ? '<button class="primary">공유</button>' : `<a class="primary" href="${url}" download="${name}">다운로드</a>`}</div>`)
          if (share)
            d.querySelector('.primary').onclick = async () => {
              try {
                await navigator.share({ files: [file] })
              } catch (e) {
                if (e.name !== 'AbortError')
                  modal(
                    `<img class="full" src="${url}" alt="작품"><p>그림을 길게 눌러 저장해 주세요.</p>${close}`,
                  )
              }
            }
          d.querySelector('.remove').onclick = () => {
            const confirm = modal(
              '<h2>작품을 지울까요?</h2><div class="row"><button data-close>취소</button><button class="primary">지우기</button></div>',
            )
            confirm.querySelector('.primary').onclick = async () => {
              confirm.close()
              try {
                await transact('readwrite', (s) => s.delete(id))
                load()
              } catch {
                tell('삭제할 수 없어요')
              }
            }
          }
        }
      }
    } catch {
      root.innerHTML = '<p>브라우저에서 저장 공간을 사용할 수 없어요.</p>'
    }
  }
  load()
}
const balloon =
  oval(52, 74, 36, 44, '#ff8fa5') + path('M52 118L42 130H62ZM52 130Q36 153 57 176', '#ff8fa5')
const templates = [
  meadow.replace(at(12, 9, 0.77, cloud), '') +
    at(66, 50, 1.76, bunny) +
    at(116, 198, 0.68, heart) +
    balloon +
    at(221, 80, 0.61, star),
  meadow +
    box(68, 127, 164, 116, 8, '#ffdf9e') +
    path('M44 131L150 42L256 131Z', '#ff8e7b') +
    oval(150, 102, 17, 17, '#fff') +
    box(92, 164, 43, 43, 4, '#8fe1fd') +
    box(157, 151, 50, 92, 9, '#ffc2cb') +
    oval(170, 202, 5, 5, '#ffcf46'),
  meadow +
    at(55, 35, 1.91, bear) +
    at(118, 188, 0.64, decor[7]) +
    at(210, 40, 0.74, flower) +
    at(6, 40, 0.65, star),
  bg('#fff') +
    at(40, 40, 2.2, star) +
    at(80, 73, 1.4, chick) +
    at(8, 8, 0.62, heart) +
    at(212, 200, 0.81, heart) +
    at(205, 12, 0.75, flower) +
    at(14, 213, 0.6, flower),
  bg('white'),
]
export function coloring({ root, tell }) {
  let color = colors[0],
    tool = 0,
    index = 0,
    line,
    width = 6,
    confined = true,
    sticker = 0,
    clipSerial = 0
  const sheets = []
  const stickerNames = ['별', '하트', '꽃', '당근', '곰', '토끼', '병아리', '리본']
  root.innerHTML = `<div class="row templates">${['토끼', '집', '곰', '별', '빈 종이'].map((name, i) => `<button aria-label="${name}">${i === 4 ? '자유' : svg(templates[i], canvasView, 4)}</button>`).join('')}</div>
    <div class="board paper"></div>
    <div class="row tools"><button>채우기</button><button>연필</button><button>스티커</button><button>지우개</button></div>
    <div class="row brushOptions">${[3, 6, 14].map((size, i) => `<button aria-label="${['가는', '중간', '굵은'][i]} 선"><span style="width:${size + 4}px"></span></button>`).join('')}<button>선 안에만</button></div>
    <div class="palette">${colors.map((c, i) => `<button style="background:${c}" aria-label="${names[i]}"></button>`).join('')}</div>
    <div class="stickers">${decor.map((art, i) => `<button aria-label="${stickerNames[i]} 스티커">${svg(art)}</button>`).join('')}</div>
    <p class="eraseHelp">지울 선이나 스티커, 색을 눌러 봐!</p>
    <div class="row"><button class="undo">되돌리기</button>${saveBtn}</div>`
  const board = root.querySelector('.paper'),
    palette = root.querySelector('.palette')
  const tabs = root.querySelectorAll('.templates button'),
    swatches = palette.querySelectorAll('button')
  const tools = root.querySelectorAll('.tools button'),
    undo = root.querySelector('.undo'),
    saveArt = root.querySelector('.save')
  const brush = root.querySelector('.brushOptions'),
    sizes = [...brush.querySelectorAll('button')],
    lock = sizes.pop()
  const stickers = root.querySelector('.stickers'),
    stamps = stickers.querySelectorAll('button')
  const mark = (items, i) => items.forEach((el, j) => el.setAttribute('aria-pressed', i === j))
  function mode(i) {
    tool = i
    mark(tools, i)
    brush.hidden = i !== 1
    palette.hidden = i >= 2
    lock.hidden = index === 4
    stickers.hidden = i !== 2
    root.querySelector('.eraseHelp').hidden = i !== 3
    board.classList.toggle('erasing', i === 3)
  }
  function show(i) {
    index = i
    if (!sheets[i]) {
      board.innerHTML = svg(templates[i], canvasView, 3.6)
      const picture = board.firstChild
      picture.querySelectorAll('[fill]').forEach((el) => {
        if (!['none', ink].includes(el.getAttribute('fill'))) el.setAttribute('fill', '#ffffff')
      })
      sheets[i] = { picture, history: [] }
    }
    board.replaceChildren(sheets[i].picture)
    mark(tabs, i)
    mode(i === 4 ? 1 : 0)
    undo.disabled = !sheets[i].history.length
  }
  tabs.forEach((btn, i) => (btn.onclick = () => show(i)))
  tools.forEach((btn, i) => (btn.onclick = () => mode(i)))
  swatches.forEach(
    (btn, i) =>
      (btn.onclick = () => {
        color = colors[i]
        mark(swatches, i)
      }),
  )
  sizes.forEach(
    (btn, i) =>
      (btn.onclick = () => {
        width = [3, 6, 14][i]
        mark(sizes, i)
      }),
  )
  stamps.forEach(
    (btn, i) =>
      (btn.onclick = () => {
        sticker = i
        mark(stamps, i)
      }),
  )
  lock.onclick = () => {
    confined = !confined
    lock.setAttribute('aria-pressed', confined)
  }
  lock.setAttribute('aria-pressed', confined)
  mark(sizes, 1)
  mark(stamps, 0)
  mark(swatches, 0)
  show(0)
  undo.onclick = () => {
    const { history } = sheets[index]
    history.pop()?.()
    undo.disabled = !history.length
  }
  function point(e) {
    const rect = board.firstChild.getBoundingClientRect()
    return [e.clientX - rect.left, e.clientY - rect.top].map((p) =>
      Math.round((p * 300) / rect.width),
    )
  }
  function paintable(el) {
    return el.hasAttribute('fill') && ![ink, 'none'].includes(el.getAttribute('fill'))
  }
  board.onpointerdown = (e) => {
    if (!e.isPrimary || e.target === board) return
    const { picture, history } = sheets[index]
    const el = e.target,
      [x, y] = point(e)
    const mark = el.closest('[data-mark]')
    if (tool === 3 && mark) {
      const parent = mark.parentNode,
        next = mark.nextSibling
      mark.remove()
      history.push(() => parent.insertBefore(mark, next))
    } else if (tool === 2) {
      const clamp = (v) => Math.max(0, Math.min(246, v - 27))
      picture.insertAdjacentHTML(
        'beforeend',
        '<g data-mark="stamp">' + at(clamp(x), clamp(y), 0.54, decor[sticker]) + '</g>',
      )
      const placed = picture.lastChild
      history.push(() => placed.remove())
    } else if (tool === 1) {
      const protect = confined && index !== 4
      if (protect && !paintable(el)) return
      board.setPointerCapture(e.pointerId)
      // Keep foreground artwork above a confined stroke, including nested SVG groups.
      const group = document.createElementNS(picture.namespaceURI, 'g')
      group.setAttribute('data-mark', 'line')
      let clip = '',
        parent = picture,
        before = null
      if (protect) {
        parent = el.parentNode
        before = el.nextElementSibling
        while (before?.hasAttribute('data-mark')) before = before.nextElementSibling
        const local = parent.getScreenCTM().inverse().multiply(picture.getScreenCTM())
        group.setAttribute(
          'transform',
          `matrix(${local.a} ${local.b} ${local.c} ${local.d} ${local.e} ${local.f})`,
        )
        const id = 'pencil-' + ++clipSerial
        const shape = el.cloneNode(false)
        const transform = picture.getScreenCTM().inverse().multiply(el.getScreenCTM())
        shape.setAttribute(
          'transform',
          `matrix(${transform.a} ${transform.b} ${transform.c} ${transform.d} ${transform.e} ${transform.f})`,
        )
        group.innerHTML = `<clipPath id="${id}">${shape.outerHTML}</clipPath>`
        clip = `clip-path="url(#${id})"`
      }
      group.insertAdjacentHTML(
        'beforeend',
        path(
          'M' + x + ' ' + y + 'l0.01 0',
          'none',
          `stroke="${color}" stroke-width="${width}" ${clip}`,
        ),
      )
      parent.insertBefore(group, before)
      line = group.lastChild
      history.push(() => group.remove())
    } else {
      if (!paintable(el)) return
      const old = el.getAttribute('fill'),
        value = tool === 3 ? '#ffffff' : color
      if (old === value) return
      el.setAttribute('fill', value)
      history.push(() => el.setAttribute('fill', old))
    }
    undo.disabled = false
  }
  board.onpointermove = (e) => {
    if (line && e.isPrimary)
      line.setAttribute('d', line.getAttribute('d') + 'L' + point(e).join(' '))
  }
  board.onpointerup =
    board.onpointercancel =
    board.onlostpointercapture =
      () => {
        line = null
      }
  saveArt.onclick = () => save(board.firstChild, tell, saveArt)
}
export function dressUp({ root, tell }) {
  const options = [
    ['친구', [bunny, bear, chick]],
    [
      '옷',
      ['#ff95b3', '#7ccaff', '#ffd05a', '#ac98ea', '#7ad4a2'].map(
        (c, i) =>
          path(
            i % 2
              ? 'M32 15H68L95 38L80 55L71 49V86H29V49L20 55L5 38Z'
              : 'M32 15H68L90 34L77 52L69 44L87 89Q50 98 13 89L31 44L23 52L10 34Z',
            c,
          ) +
          path('M35 15Q50 47 65 15Z', '#fff') +
          at(36, 40, 0.28, [heart, star, flower, bunny, decor[7]][i]),
      ),
    ],
    [
      '머리',
      [
        decor[7],
        flower,
        star,
        path('M12 77L5 24L32 47L50 12L68 47L95 24L88 77Z', '#ffda54') + at(34, 36, 0.32, heart),
        '',
      ],
    ],
    ['소품', [heart, decor[3], star, flower, '']],
  ]
  let selected = [0, 0, 0, 4]
  root.innerHTML = `<div class="board"></div><div class="row tabs">${options.map(([name]) => '<button>' + name + '</button>').join('')}</div><div class="row closet"></div>${saveBtn}`
  const board = root.querySelector('.board'),
    saveArt = root.querySelector('.save')
  function paint() {
    const [head, top, hat, toy] = options.map(([, items], i) => items[selected[i]])
    const skin = ['#fffdf9', '#f2b77b', '#ffe16b'][selected[0]]
    board.innerHTML = svg(
      meadow +
        oval(150, 269, 81, 12, '#9dd880', 'stroke="none"') +
        oval(123, 251, 17, 24, skin) +
        oval(177, 251, 17, 24, skin) +
        oval(92, 197, 19, 25, skin) +
        oval(208, 197, 19, 25, skin) +
        at(86, 128, 1.28, top) +
        at(75, 17, 1.5, head) +
        (selected[2] === 3 ? at(115, 14, 0.7, hat) : at(158, 42, 0.57, hat, 14)) +
        at(171, 166, 0.7, toy, 14),
      canvasView,
    )
  }
  function tab(i) {
    root
      .querySelectorAll('.tabs button')
      .forEach((btn, j) => btn.setAttribute('aria-pressed', i === j))
    const closet = root.querySelector('.closet')
    closet.innerHTML = options[i][1]
      .map(
        (item, j) =>
          `<button aria-label="${options[i][0]} ${item ? j + 1 : '빼기'}" aria-pressed="${j === selected[i]}">${item ? svg(item) : '빼기'}</button>`,
      )
      .join('')
    closet.querySelectorAll('button').forEach(
      (btn, j) =>
        (btn.onclick = () => {
          selected[i] = j
          paint()
          tab(i)
        }),
    )
  }
  root.querySelectorAll('.tabs button').forEach((btn, i) => (btn.onclick = () => tab(i)))
  paint()
  tab(1)
  saveArt.onclick = () => save(board.firstChild, tell, saveArt)
}
