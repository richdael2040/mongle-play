import { svg, gallery } from './art.js'
import { loadPictures, removeWork } from './store.js'
import { press } from './kit.js'

const kinds = [
  ['', '모두'],
  ['paint', '색칠한 그림'],
  ['friend', '꾸민 친구'],
  ['scene', '친구 무대'],
]
export async function album({ root, signal, modal, tell }) {
  let works,
    filter = 0
  root.innerHTML = '<p>작품을 꺼내는 중…</p>'
  try {
    works = await loadPictures(signal)
  } catch {
    root.innerHTML = '<p>브라우저에서 저장 공간을 사용할 수 없어요.</p>'
    return
  }
  if (signal.aborted) return
  draw()
  function draw() {
    if (!works.length) {
      root.innerHTML = `<div class="empty">${svg(gallery)}</div><p>색칠한 그림이나 옷을 입힌 친구를<br>저장하면 여기에 모여요.</p><div class="row"><a href="#paint">색칠공부</a><a href="#dress">옷입히기</a></div>`
      return
    }
    const shown = works.filter((w) => !filter || w.kind === kinds[filter][0])
    root.innerHTML = `<div class="tabs">${kinds.map(([k, n]) => `<button>${n} <small>${k ? works.filter((w) => w.kind === k).length : works.length}</small></button>`).join('')}</div>${shown.length ? '<div class="works"></div>' : '<p>아직 이 종류의 작품이 없어요.</p>'}`
    const tabs = root.querySelectorAll('.tabs button')
    press(tabs, filter)
    tabs.forEach(
      (b, i) =>
        (b.onclick = () => {
          filter = i
          draw()
        }),
    )
    shown.forEach((work) => {
      const date = new Date(work.time).toLocaleDateString('ko-KR')
      const btn = document.createElement('button')
      btn.innerHTML = `<img src="${work.url}" alt="${date} 작품"><small>${date}</small>`
      btn.onclick = () => view(work, date)
      root.querySelector('.works').append(btn)
    })
  }
  function view({ id, url, blob }, date) {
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
}
