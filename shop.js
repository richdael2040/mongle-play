// 가게놀이: 가게 네 곳, 하루 손님 다섯 명. 물건 담기 → 합계 → 거스름돈으로 단계가 늘어납니다.
import { svg, at } from './art.js'
import { art, props } from './props.js'
import { animalHead, headIcon } from './doll.js'
import { range, shuffle, pick, records, record, won, press } from './kit.js'

const shops = [
  [
    '과일 가게',
    '#ff8a7c',
    '#d7f5ea',
    'apple 200 banana 200 strawberry 300 grape 400 tangerine 100 peach 300 watermelon 500 cherry 100',
  ],
  [
    '빵집',
    '#f0a45c',
    '#ffe4db',
    'bread 400 croissant 300 donut 200 cupcake 300 cake 500 cookie 100 pretzel 200 pudding 100',
  ],
  [
    '장난감 가게',
    '#7cb8ea',
    '#e8e1ff',
    'ball 200 car 300 robot 500 teddy 400 kite 200 blocks 300 drum 400 duck 100',
  ],
  [
    '꽃 가게',
    '#7fcf9f',
    '#fff1c4',
    'tulip 200 sunflower 300 rose 300 daisy 100 cactus 400 pot 200 clover 100 wateringcan 500',
  ],
].map(([name, color, tint, stock]) => {
  const w = stock.split(' ')
  return { name, color, tint, goods: range(8).map((i) => ({ id: w[i * 2], price: +w[i * 2 + 1] })) }
})
const visitors = [
  ['rabbit', '토끼'],
  ['bear', '곰'],
  ['chick', '병아리'],
  ['gecko', '게코'],
  ['puppy', '강아지'],
  ['kitty', '고양이'],
  ['capy', '카피바라'],
  ['piggy', '돼지'],
  ['cow', '소'],
]
const trims = [
  [0, 'bow', '리본 간판'],
  [2000, 'balloon', '풍선 장식'],
  [5000, 'lantern', '반짝 등불'],
  [10000, 'teddy', '점원 곰인형'],
  [15000, 'crown', '황금 왕관'],
]
const thanks = [
  '정말 고마워요!',
  '또 올게요!',
  '우아, 신난다!',
  '여기가 최고예요!',
  '친구에게도 알려 줄게요!',
]
const money = [100, 500]
const coin = (v, extra = '') =>
  `<button class="cash c${v}" data-value="${v}" aria-label="${won(v)}" ${extra}>${v}원</button>`

export function market({ root, modal, tell, ding }) {
  let level = 0
  street()
  function street() {
    window.scrollTo(0, 0)
    const saved = records('shop').total || 0
    root.className = 'shop'
    const next = trims.find(([need]) => need > saved)
    root.innerHTML = `<p class="deckAsk">어떤 가게를 열까요?</p><div class="shops shopRows">${shops
      .map(
        (s) =>
          `<button class="shopCardRow" style="--tint:${s.tint}"><b>${s.name}</b><span class="shopPreviewRow">${s.goods
            .slice(0, 4)
            .map((g) => `<i>${svg(art(g.id))}</i>`)
            .join('')}</span></button>`,
      )
      .join('')}</div>
      <div class="piggy piggyCozy">${svg(`<g transform="translate(-50 -40)">${animalHead('piggy')}</g>`, '0 0 200 160', 5)}<span><small>지금까지 번 돈</small><b>${won(saved)}</b><em class="piggyNext">${next ? `${won(next[0] - saved)} 더 모으면 ‘${next[2]}’ 장식!` : '가게 장식을 모두 모았어요!'}</em></span></div>`
    root.querySelectorAll('.shops button').forEach((b, i) => (b.onclick = () => pickLevel(shops[i])))
  }
  function pickLevel(shop) {
    window.scrollTo(0, 0)
    root.className = 'shop diffPick'
    const opts = [
      ['쉬움', '손님이 달라는 만큼 담아요', '#d7f5ea'],
      ['보통', '100원 단위 쉬운 덧셈으로 합계를 맞혀요', '#ffefc2'],
      ['어려움', '500원·1,000원으로 거스름돈을 거슬러 줘요', '#ffdceb'],
    ]
    root.innerHTML = `<p class="deckAsk">얼마나 어렵게 할까요?</p><div class="diffButtons shopDiffs">${opts
      .map(
        ([name, desc, bg], lv) =>
          `<button class="diffBtn stacked" style="--btn:${bg}" data-lv="${lv}"><b>${name}</b><small>${desc}</small></button>`,
      )
      .join('')}</div><button class="backToList">다른 가게 고르기</button>`
    root.querySelectorAll('.diffBtn').forEach((b, lv) => {
      b.onclick = () => {
        level = lv
        day(shop)
      }
    })
    root.querySelector('.backToList').onclick = street
  }
  function day(shop) {
    window.scrollTo(0, 0)
    const guests = shuffle(visitors).slice(0, 5),
      saved = records('shop').total || 0
    let income = 0,
      hearts = 0,
      turn = 0
    const history = []
    serve()
    function frame(body) {
      root.innerHTML = `<div class="shopFront" style="--roof:${shop.color}"><div class="awning"><span class="sign">${shop.name}</span>${trims
        .filter(([need]) => saved >= need)
        .map(([, id], i) => `<i style="left:${[4, 86, 14, 76, 47][i]}%">${svg(art(id))}</i>`)
        .join('')}</div></div>
        <div class="dayBar"><span>손님 ${turn + 1} / 5</span><span>오늘 번 돈 <b>${won(income)}</b></span></div>${body}`
    }
    function makeOrder() {
      // 보통·어려움은 아이가 계산하기 쉽도록 총합을 항상 200원~900원(1,000원 미만)으로 맞춥니다.
      for (let tries = 0; tries < 40; tries++) {
        const count = level === 0 ? 2 + (turn > 2 ? 1 : 0) : 2
        const picked = shuffle(shop.goods)
          .slice(0, count)
          .map((g) => ({ ...g, n: 1 + Math.floor(Math.random() * (level === 0 ? 3 : 2)) }))
        const s = picked.reduce((acc, g) => acc + g.price * g.n, 0)
        if (level === 0 || (s >= 200 && s <= 900)) return picked
      }
      return [...shop.goods]
        .sort((a, b) => a.price - b.price)
        .slice(0, 2)
        .map((g) => ({ ...g, n: 1 }))
    }
    function serve() {
      const [who, name] = guests[turn]
      const order = makeOrder()
      const total = order.reduce((s, g) => s + g.price * g.n, 0)
      let slips = 0
      const bag = {}
      const says = (text) =>
        `<div class="customer"><span class="visitor">${headIcon(who)}</span><p>${text}</p></div>`
      const slip = (text) => {
        slips++
        ding(260)
        tell(text)
      }
      function pack() {
        frame(
          says(
            order
              .map((g) => `<span class="want">${svg(art(g.id))}${props[g.id].name} ${g.n}개</span>`)
              .join('') + '주세요!',
          ) +
            `<div class="shelf board" style="background:${shop.tint}">${shop.goods.map((g) => `<button data-good="${g.id}">${svg(art(g.id))}<b>${props[g.id].name}</b><small>${won(g.price)}</small></button>`).join('')}</div><div class="cart"></div><button class="primary deliver">담았어요</button>`,
        )
        const basket = root.querySelector('.cart')
        const fill = () => {
          basket.innerHTML =
            Object.entries(bag)
              .filter(([, n]) => n)
              .map(
                ([id, n]) =>
                  `<button data-item="${id}" aria-label="${props[id].name} 하나 빼기">${svg(art(id))} × ${n}</button>`,
              )
              .join('') || '<small>물건을 누르면 바구니에 담겨요</small>'
          basket.querySelectorAll('button').forEach(
            (b) =>
              (b.onclick = () => {
                bag[b.dataset.item]--
                fill()
              }),
          )
        }
        fill()
        root.querySelectorAll('.shelf button').forEach(
          (b) =>
            (b.onclick = () => {
              const id = b.dataset.good
              if ((bag[id] || 0) < 9) bag[id] = (bag[id] || 0) + 1
              fill()
            }),
        )
        root.querySelector('.deliver').onclick = () => {
          const right = shop.goods.every(
            (g) => (bag[g.id] || 0) === (order.find((o) => o.id === g.id)?.n || 0),
          )
          if (!right) return slip('주문이랑 바구니를 다시 비교해 봐!')
          level ? sum() : paid()
        }
      }
      const bill = () =>
        `<div class="bill">${order.map((g) => `<div>${svg(art(g.id))}<span>${props[g.id].name}</span><span>${won(g.price)} × ${g.n}</span></div>`).join('')}</div>`
      function sum() {
        const wrong = shuffle(
          [
            total + 100,
            total - 100,
            total + 200,
            total - 200,
            total + 300,
            total - 300,
          ].filter((v) => v >= 100 && v <= 1000 && v !== total),
        )
        frame(
          says('모두 얼마예요?') +
            bill() +
            `<div class="answers">${shuffle([total, ...[...new Set(wrong)].slice(0, 3)])
              .map((v) => `<button data-sum="${v}">${won(v)}</button>`)
              .join('')}</div>`,
        )
        root.querySelectorAll('.answers button').forEach(
          (b) =>
            (b.onclick = () => {
              if (+b.dataset.sum !== total) {
                b.disabled = true
                return slip('영수증을 한 줄씩 더해 봐!')
              }
              ding(760)
              level === 2 ? change() : paid()
            }),
        )
      }
      function change() {
        const paidWith = total <= 400 ? (Math.random() < 0.7 ? 500 : 1000) : 1000,
          back = paidWith - total
        let tray = []
        frame(
          says(`여기 ${won(paidWith)}이요!`) +
            `<div class="till"><span>받은 돈 <b>${won(paidWith)}</b></span><span>물건값 <b data-total="${total}">${won(total)}</b></span></div><p>거스름돈을 쟁반에 올려 줘!</p><div class="change"></div><div class="coins">${money.map((v) => coin(v)).join('')}</div><div class="row"><button class="clue">힌트</button><button class="primary give">거스름돈 주기</button></div>`,
        )
        root.querySelector('.till').dataset.back = back
        const el = root.querySelector('.change')
        const fill = () => {
          const have = tray.reduce((s, v) => s + v, 0)
          el.innerHTML = `<b>${won(have)}</b><div>${tray.map((v, i) => coin(v, `data-at="${i}"`)).join('')}</div>`
          el.querySelectorAll('button').forEach(
            (b) =>
              (b.onclick = () => {
                tray.splice(+b.dataset.at, 1)
                fill()
              }),
          )
        }
        fill()
        root.querySelectorAll('.coins button').forEach(
          (b) =>
            (b.onclick = () => {
              if (tray.length < 24) tray.push(+b.dataset.value)
              tray.sort((a, c) => c - a)
              fill()
            }),
        )
        root.querySelector('.clue').onclick = () => {
          slips++
          tell(`${won(paidWith)}에서 ${won(total)}을 빼면 ${won(back)}!`)
        }
        root.querySelector('.give').onclick = () => {
          const have = tray.reduce((s, v) => s + v, 0)
          if (have === back) return paid()
          slip(have < back ? '아직 조금 모자라!' : '너무 많이 줬어!')
        }
      }
      function paid() {
        const happy = Math.max(1, 3 - slips)
        income += total
        hearts += happy
        history.push([name, total, happy])
        ding(880)
        const last = turn === 4
        const d = modal(
          `<div class="friendCard small">${headIcon(who, 'smile')}</div><h2>${pick(thanks)}</h2><p>${'♥'.repeat(happy)}${'♡'.repeat(3 - happy)}<br>${won(total)}을 벌었어요</p><button class="primary">${last ? '가게 문 닫기' : '다음 손님'}</button>`,
        )
        d.querySelector('.primary').onclick = () => {
          d.close()
          if (last) return close()
          turn++
          serve()
        }
      }
      pack()
    }
    function close() {
      const total = saved + income,
        fresh = trims.find(([need]) => need > saved && need <= total)
      record('shop', { total, best: Math.max(records('shop').best || 0, income) })
      window.scrollTo(0, 0)
      root.innerHTML = `<h2>오늘 장사 끝!</h2><div class="receipt">${history.map(([n, t, h]) => `<div><span>${n}</span><span>${'♥'.repeat(h)}${'♡'.repeat(3 - h)}</span><span>${won(t)}</span></div>`).join('')}<div class="sum"><span>오늘 번 돈</span><span>♥ ${hearts}</span><span>${won(income)}</span></div></div>${fresh ? `<div class="newTrim">${svg(art(fresh[1]))}<p>새 가게 장식<br><b>${fresh[2]}</b>을 받았어요!</p></div>` : ''}<p>저금통에 모두 ${won(total)}이 있어요</p><div class="row"><button class="streetBtn">다른 가게</button><button class="primary">내일도 열기</button></div>`
      root.querySelector('.streetBtn').onclick = street
      root.querySelector('.primary').onclick = () => day(shop)
      ding(900)
    }
  }
}
