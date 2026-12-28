// 작품과 색칠하던 그림을 기기 안(IndexedDB)에 보관합니다.
function transact(name, mode, operation) {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open('mongle-play-art', 2)
    open.onupgradeneeded = () => {
      const has = open.result.objectStoreNames
      if (!has.contains('works'))
        open.result.createObjectStore('works', { autoIncrement: true, keyPath: 'id' })
      if (!has.contains('drafts')) open.result.createObjectStore('drafts', { keyPath: 'id' })
    }
    open.onerror = () => reject(open.error)
    open.onsuccess = () => {
      const db = open.result
      db.onversionchange = () => db.close()
      const tx = db.transaction(name, mode)
      const request = operation(tx.objectStore(name))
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
export const listWorks = () => transact('works', 'readonly', (s) => s.getAll())
export const removeWork = (id) => transact('works', 'readwrite', (s) => s.delete(id))
export const readDraft = (id) => transact('drafts', 'readonly', (s) => s.get(id))
export const writeDraft = (id, markup) =>
  transact('drafts', 'readwrite', (s) => s.put({ id, markup, time: Date.now() }))
export const listDrafts = () => transact('drafts', 'readonly', (s) => s.getAllKeys())

export async function loadPictures(signal) {
  const works = await listWorks()
  if (signal.aborted) return []
  const pictures = works.reverse().map(({ id, bytes, time, kind = 'paint' }) => {
    const blob = new Blob([bytes], { type: 'image/png' })
    return { id, time, kind, blob, url: URL.createObjectURL(blob) }
  })
  signal.addEventListener('abort', () => pictures.forEach((p) => URL.revokeObjectURL(p.url)), {
    once: true,
  })
  return pictures
}
// kind: paint 색칠한 그림, friend 꾸민 친구, scene 친구 무대
export async function savePicture(board, kind, size = 900) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')
  if (board instanceof HTMLCanvasElement) {
    ctx.drawImage(board, 0, 0, size, size)
  } else {
    const copy = board.cloneNode(true)
    copy.setAttribute('width', size)
    copy.setAttribute('height', size)
    const image = new Image()
    image.src =
      'data:image/svg+xml;charset=utf-8,' +
      encodeURIComponent(new XMLSerializer().serializeToString(copy))
    await image.decode()
    ctx.drawImage(image, 0, 0, size, size)
  }
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
  if (!blob) throw Error('그림을 만들 수 없음')
  const bytes = await blob.arrayBuffer()
  return transact('works', 'readwrite', (s) => s.add({ bytes, kind, time: Date.now() }))
}
export async function saveWith({ board, kind, button, tell, modal, ding }) {
  button.disabled = true
  try {
    const id = await savePicture(board, kind)
    ding(870)
    const d = modal(
      `<h2>내 작품에 저장했어요!</h2><div class="row"><button data-close>계속하기</button><a class="primary" href="#album">작품 보기</a><a href="#puzzle/${id}">퍼즐로 놀기</a></div>`,
    )
    d.dataset.saved = id
  } catch (e) {
    console.error(e)
    tell('저장 공간과 브라우저 설정을 확인해 주세요')
  } finally {
    button.disabled = false
  }
}
// 무대에서 만든 장면을 색칠공부로 넘길 때 잠시 담아 둡니다.
export const handoff = { scene: null }
