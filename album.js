import { svg, star } from './art.js'
import { loadPictures, removeWork } from './store.js'
import { load, store, press, picture } from './kit.js'
import { dollSvg, friends as svgFriends, blank as blankSvg } from './doll.js'
import { isChibi, cleanChibi, loadChibiAssets, renderChibiURL, renderChibiCanvas } from './chibi-render.js'

const CLOSET = 'mongle-closet-v1'
const NOW = 'mongle-chibi-v1'
const validLegacy = (o) => {
  if (!o || typeof o !== 'object' || !svgFriends.some(([id]) => id === o.who)) return null
  return { ...blankSvg(), ...o, wear: o.wear || {} }
}
const readCloset = () =>
  (Array.isArray(load(CLOSET, [])) ? load(CLOSET, []) : [])
    .map((o) => (isChibi(o) ? cleanChibi(o) : validLegacy(o)))
    .filter(Boolean)

export async function album({ root, signal, modal, tell }) {
  const barRight = root.closest('.play')?.querySelector('.barRight')
  if (barRight) {
    barRight.querySelectorAll('.albumTopAct').forEach((el) => el.remove())
    barRight.insertAdjacentHTML('afterbegin', `<a class="albumTopAct puzzlePill" href="#puzzle">퍼즐 놀이</a>`)
  }
  let works = [],
    closetList = readCloset(),
    tab = 0
  root.innerHTML = '<p>작품을 꺼내는 중…</p>'
  try {
    works = await loadPictures(signal)
  } catch {
    root.innerHTML = '<p>브라우저에서 저장 공간을 사용할 수 없어요.</p>'
    return
  }
  if (closetList.some(isChibi)) {
    try {
      await loadChibiAssets()
    } catch {}
  }
  if (signal.aborted) return

  const drawnWorks = () => works.filter((w) => w.kind !== 'friend')
  const friendWorks = () => works.filter((w) => w.kind === 'friend')

  await draw()
  async function draw() {
    closetList = readCloset()
    const drawings = drawnWorks()
    const savedFriends = friendWorks()
    const friendTotal = savedFriends.length + closetList.length

    root.innerHTML = `<div class="albumTabs tabs">
      <button>그린 그림 <span>${drawings.length}</span></button>
      <button>꾸민 친구 <span>${friendTotal}</span></button>
    </div><div class="albumBody"></div>`
    const tabs = root.querySelectorAll('.albumTabs button')
    press(tabs, tab)
    tabs.forEach(
      (b, i) =>
        (b.onclick = () => {
          tab = i
          draw()
        }),
    )
    const body = root.querySelector('.albumBody')

    if (tab === 0) {
      if (!drawings.length) {
        body.innerHTML = `<div class="emptyCard"><div class="emptyStar">${svg(star.replace('#ffdc62', '#fff8dd'), '0 0 100 100', 5)}</div><b>아직 작품이 없어요</b><p>색칠을 다 하고 ‘완성!’을 누르면 여기에 모여요</p><a class="primary button" href="#paint">색칠하러 가기</a></div>`
        return
      }
      body.innerHTML = '<div class="works"></div>'
      const grid = body.querySelector('.works')
      drawings.forEach((work) => {
        const date = new Date(work.time).toLocaleDateString('ko-KR')
        const btn = document.createElement('button')
        btn.innerHTML = `<img src="${work.url}" alt="${date} 작품"><small>${date}</small>`
        btn.onclick = () => viewWork(work, date)
        grid.append(btn)
      })
    } else {
      if (!friendTotal) {
        body.innerHTML = `<div class="emptyCard"><div class="emptyStar">${svg(star.replace('#ffdc62', '#fff8dd'), '0 0 100 100', 5)}</div><b>아직 꾸민 친구가 없어요</b><p>인형 옷입히기에서 ‘친구로 저장’을 눌러 보세요</p><a class="primary button" href="#dress">인형 꾸미러 가기</a></div>`
        return
      }
      body.innerHTML = '<div class="works"></div>'
      const grid = body.querySelector('.works')
      // 1. Saved friend PNG works in IndexedDB
      savedFriends.forEach((work) => {
        const date = new Date(work.time).toLocaleDateString('ko-KR')
        const btn = document.createElement('button')
        btn.innerHTML = `<img src="${work.url}" alt="${date} 친구"><small>${date}</small>`
        btn.onclick = () => viewWork(work, date)
        grid.append(btn)
      })
      // 2. Saved friends from closet (live preview!)
      for (let i = 0; i < closetList.length; i++) {
        const f = closetList[i]
        const btn = document.createElement('button')
        if (isChibi(f)) {
          const url = await renderChibiURL(f, { size: 300, bg: true })
          if (signal.aborted || !grid.isConnected) return
          btn.innerHTML = `<img src="${url}" alt="꾸민 친구 ${i + 1}"><small>내 친구 ${i + 1}</small>`
        } else {
          btn.innerHTML = `${picture(dollSvg(f), '꾸민 친구 ' + (i + 1))}<small>내 친구 ${i + 1}</small>`
        }
        btn.onclick = () => viewClosetFriend(f, i)
        grid.append(btn)
      }
    }
  }

  function viewWork({ id, url, blob }, date) {
    const name = 'mongle-' + id + '.png'
    const file = new File([blob], name, { type: 'image/png' })
    const share = navigator.canShare?.({ files: [file] })
    const d = modal(
      `<img class="full" src="${url}" alt="${date} 작품"><div class="row"><button data-close>닫기</button><button class="remove">삭제</button><a href="#puzzle/${id}">퍼즐로 놀기</a>${share ? '<button class="primary">사진에 저장·공유</button>' : `<a class="primary" href="${url}" download="${name}">다운로드</a>`}</div>`,
    )
    if (share)
      d.querySelector('.primary').onclick = async () => {
        try {
          await navigator.share({ files: [file] })
        } catch (e) {
          if (e.name !== 'AbortError')
            modal(
              `<img class="full" src="${url}" alt="작품"><p>그림을 길게 눌러 저장해 주세요.</p><button data-close>닫기</button>`,
            )
        }
      }
    d.querySelector('.remove').onclick = () => {
      const sure = modal(
        '<h2>작품을 지울까요?</h2><div class="row"><button data-close>취소</button><button class="primary">지우기</button></div>',
      )
      sure.querySelector('.primary').onclick = async () => {
        sure.close()
        try {
          await removeWork(id)
          works = works.filter((w) => w.id !== id)
          draw()
        } catch {
          tell('삭제할 수 없어요')
        }
      }
    }
  }

  async function viewClosetFriend(f, idx) {
    const preview = isChibi(f)
      ? `<img class="full" src="${await renderChibiURL(f, { size: 480, bg: true })}" alt="꾸민 친구">`
      : `<div class="friendCard">${dollSvg(f)}</div>`
    if (signal.aborted) return
    const d = modal(
      `${preview}<div class="row"><button data-close>닫기</button><button class="remove">삭제</button>${isChibi(f) ? '<button class="wear">갈아입히기</button><button class="primary dl">사진 저장</button>' : ''}</div>`,
    )
    const wear = d.querySelector('.wear')
    if (wear)
      wear.onclick = () => {
        store(NOW, f)
        d.close()
        location.hash = '#dress'
      }
    const dl = d.querySelector('.dl')
    if (dl)
      dl.onclick = async () => {
        const cv = await renderChibiCanvas(f, { size: 900, bg: true })
        const a = document.createElement('a')
        a.href = cv.toDataURL('image/png')
        a.download = `mongle-friend-${idx + 1}.png`
        a.click()
      }
    d.querySelector('.remove').onclick = () => {
      const sure = modal(
        '<h2>친구를 지울까요?</h2><div class="row"><button data-close>취소</button><button class="primary">지우기</button></div>',
      )
      sure.querySelector('.primary').onclick = () => {
        sure.close()
        store(
          CLOSET,
          readCloset().filter((_, j) => j !== idx),
        )
        draw()
      }
    }
  }
}
