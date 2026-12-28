// 옷입히기 인형. 300 × 440 좌표에 그리며, 모든 친구가 같은 몸을 써서 옷이 서로 맞습니다.
import { path as flat, oval as disc, box, at, ink, svg, star, heart, flower } from './art.js'
import { sh, dot, line, art as prop } from './props.js'

// 그림을 저장했다가 다시 열어도 id가 겹치지 않도록 실행할 때마다 다른 이름을 씁니다.
const tag = 'd' + Math.random().toString(36).slice(2, 7)
let serial = 0
// 넓은 면의 오른쪽 아래에 그림자를, 왼쪽 위에 밝은 테를 넣습니다. .sh라서 색칠 도안에서는 빠집니다.
function lit(d) {
  const id = tag + ++serial
  return `<g class="sh" clip-path="url(#${id})" fill="none"><clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" transform="translate(-6 -5)" stroke="#5b2350" stroke-opacity=".13" stroke-width="13"/><path d="${d}" transform="translate(5 5)" stroke="#fff" stroke-opacity=".42" stroke-width="3.4"/></g>`
}
// 대문자 명령만 쓴 도형의 너비와 높이. 나머지는 0으로 보고 명암을 넣지 않습니다.
function extent(d) {
  if (/[a-y]/.test(d)) return [0, 0]
  const xs = [],
    ys = []
  for (const [, c, rest] of d.matchAll(/([A-Z])([^A-Z]*)/g)) {
    const n = (rest.match(/-?[\d.]+/g) || []).map(Number)
    if (c === 'H') xs.push(...n)
    else if (c === 'V') ys.push(...n)
    else n.forEach((v, i) => (i % 2 ? ys : xs).push(v))
  }
  const span = (a) => (a.length ? Math.max(...a) - Math.min(...a) : 0)
  return [span(xs), span(ys)]
}
const path = (d, f = 'none', more = '') => {
  const [w, h] = f === 'none' || more ? [0, 0] : extent(d)
  return flat(d, f, more) + (Math.min(w, h) > 13 && w * h > 480 ? lit(d) : '')
}
const oval = (x, y, w, h, f, more = '') =>
  disc(x, y, w, h, f, more) +
  (!more && Math.min(w, h) > 11
    ? lit(`M${x - w} ${y}A${w} ${h} 0 1 0 ${x + w} ${y}A${w} ${h} 0 1 0 ${x - w} ${y}Z`)
    : '')

const flip = (s) => `<g transform="translate(300 0) scale(-1 1)">${s}</g>`
const both = (s) => s + flip(s)
const lift = (y, s) => `<g transform="translate(0 ${y})">${s}</g>`

export const skins = ['#ffe6d3', '#ffd4b0', '#edb98a', '#c98d62', '#8f5e43']
export const dyes = [
  ['분홍', '#ff9dbb'],
  ['빨강', '#f26d6d'],
  ['살구', '#ffb98a'],
  ['노랑', '#ffd968'],
  ['연두', '#a9da7a'],
  ['민트', '#7fd6bd'],
  ['하늘', '#8fd0f6'],
  ['파랑', '#6c93e4'],
  ['보라', '#b79bf0'],
  ['갈색', '#b98360'],
  ['검정', '#5b4a52'],
  ['하양', '#fffdf8'],
]
export const hairDyes = [
  ['밤색', '#8a5a42'],
  ['검정', '#4b3a3f'],
  ['금빛', '#f6cf73'],
  ['주황', '#ee9455'],
  ['분홍', '#ffa9c6'],
  ['보라', '#b697ec'],
  ['하늘', '#8ccaf0'],
  ['민트', '#85d8c0'],
  ['은빛', '#dfe3ec'],
  ['빨강', '#d9605c'],
]
export const prints = ['민무늬', '물방울', '줄무늬', '체크', '하트', '별', '꽃']
// 옷감 무늬. 저장한 그림에도 남도록 각 옷 안에 넣습니다.
function cloth(color, print) {
  if (!print) return { fill: color, defs: '' }
  const id = tag + ++serial
  const pale = ['#fffdf8', '#ffd968'].includes(color)
  const c = pale ? '#ff9dbb' : '#ffffff'
  const drawing = [
    '',
    `<circle cx="6" cy="6" r="3" fill="${c}"/><circle cx="17" cy="17" r="3" fill="${c}"/>`,
    `<rect width="22" height="8" fill="${c}" opacity=".75"/>`,
    `<rect width="22" height="9" fill="${c}" opacity=".45"/><rect width="9" height="22" fill="${c}" opacity=".45"/>`,
    `<path d="M11 18C0 9 4 3 11 8C18 3 22 9 11 18Z" fill="${c}"/>`,
    `<g transform="scale(.19) translate(8 8)">${star.replace(/fill="[^"]+"/, `fill="${c}"`)}</g>`,
    `<g fill="${c}"><circle cx="11" cy="5" r="3.4"/><circle cx="17" cy="11" r="3.4"/><circle cx="11" cy="17" r="3.4"/><circle cx="5" cy="11" r="3.4"/></g><circle cx="11" cy="11" r="2.6" fill="${pale ? '#ffb347' : '#ffe27a'}"/>`,
  ][print]
  return {
    fill: `url(#${id})`,
    defs: `<pattern id="${id}" width="22" height="22" patternUnits="userSpaceOnUse"><g stroke="none"><rect width="22" height="22" fill="${color}"/>${drawing}</g></pattern>`,
  }
}
const darker = (hex, k = 0.82) =>
  '#' +
  [1, 3, 5]
    .map((i) =>
      Math.round(parseInt(hex.slice(i, i + 2), 16) * k)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')

// ---------- 얼굴 ----------
export const irises = [
  ['밤색', '#6d4030', '#d39a68'],
  ['파랑', '#34559f', '#86cdf8'],
  ['초록', '#2c7257', '#93e0a0'],
  ['보라', '#5f42a6', '#cbaaff'],
  ['분홍', '#a83c6e', '#ffacc9'],
  ['호박', '#a35a12', '#ffd76a'],
]
const glint = `<g class="sh" stroke="none">${at(-5.5, -5.5, 0.11, star.replace('#ffdc62', '#fff'))}</g>`
const tinyHeart = (x, y, k, f = '#ff6f92') =>
  `<g class="sh" stroke="none">${at(x - 50 * k, y - 46 * k, k, heart.replace('#ff8194', f))}</g>`
// 동물 친구의 눈
const eyeStyles = {
  round: (x) =>
    dot(x, 128, 9, 11.4) +
    dot(x, 134, 5.4, 4, '#a0705c') +
    dot(x - 3, 123.4, 3.6, 4.2, '#fff') +
    dot(x + 3.2, 132, 1.8, 2, '#fff'),
  smile: (x) => line(`M${x - 10} 131Q${x} 117 ${x + 10} 131`, ink, 4),
  star: (x) => dot(x, 128, 10, 11.6) + `<g transform="translate(${x} 127)">${glint}</g>`,
  sleepy: (x) =>
    line(
      `M${x - 9} 126Q${x} 134 ${x + 9} 126M${x - 7} 131l-3 4M${x} 133v4M${x + 7} 131l3 4`,
      ink,
      3.4,
    ),
  heart: (x) => tinyHeart(x, 128, 0.25),
}
export const looks = [
  ['round', '반짝이는 눈'],
  ['smile', '웃는 눈'],
  ['star', '별 눈'],
  ['sleepy', '졸린 눈'],
  ['wink', '윙크'],
  ['heart', '하트 눈'],
]
const pair = (style, look) =>
  look === 'wink' ? style.round(122) + style.smile(178) : style[look](122) + style[look](178)
const eyes = (look) => pair(eyeStyles, look)

// 아이의 눈: 흰자, 두 가지 색 눈동자, 반짝임, 속눈썹
const outer = (x) => (x < 150 ? -1 : 1)
const lashes = (x) => {
  const s = outer(x)
  return (
    line(`M${x - 13 * s} 124Q${x - 2 * s} 111 ${x + 14 * s} 127L${x + 20 * s} 122`, ink, 4.6) +
    line(`M${x + 14 * s} 128L${x + 19.5 * s} 129`, ink, 3) +
    line(`M${x - 7 * s} 151.5Q${x + 2 * s} 154 ${x + 9 * s} 150`, ink, 2) +
    line(`M${x - 9 * s} 113Q${x + 2 * s} 107 ${x + 12 * s} 114`, '#60403a88', 1.8)
  )
}
const kidEyes = ([, dark, light]) => {
  const open = (x) =>
    dot(x, 135, 14, 17, '#fff') +
    // 눈동자는 색칠 도안에서도 테두리가 남아 색을 고를 수 있습니다.
    disc(x, 136, 11, 14.6, dark, 'stroke-width="1.8"') +
    dot(x, 143, 8.4, 7, light) +
    dot(x, 134, 5.4, 7.4)
  return {
    round: (x) =>
      open(x) +
      lashes(x) +
      dot(x - 4, 128, 4.3, 5.2, '#fff') +
      dot(x + 4.6, 142, 2.4, 2.8, '#fff') +
      dot(x - 4.6, 144, 1.3, 1.4, '#fff'),
    smile: (x) =>
      line(`M${x - 13} 139Q${x} 120 ${x + 13} 139`, ink, 4.6) +
      line(`M${x + 12 * outer(x)} 136L${x + 18 * outer(x)} 132`, ink, 3),
    star: (x) =>
      open(x) +
      lashes(x) +
      `<g transform="translate(${x - 1} 133) scale(1.5)">${glint}</g>` +
      dot(x + 5, 145, 2, 2.2, '#fff'),
    sleepy: (x) =>
      line(`M${x - 13} 134Q${x} 145 ${x + 13} 134`, ink, 4.6) +
      line(`M${x - 8} 140l-3 5M${x} 142v5.4M${x + 8} 140l3 5`, ink, 2.8),
    heart: (x) => tinyHeart(x, 134, 0.34) + dot(x - 5, 129, 3, 3.6, '#fff') + lashes(x),
  }
}
const mouths = [
  line('M140 157Q150 167 160 157', ink, 3),
  path('M138 155Q150 159 162 155Q161 172 150 172Q139 172 138 155Z', '#e4566a') +
    dot(150, 167, 6, 3.6, '#ffa3ab'),
  line('M144 159Q150 163 156 159', ink, 3),
  oval(150, 161, 4.4, 5.4, '#e4566a'),
  line('M139 156Q144.5 164 150 157Q155.5 164 161 156', ink, 3),
  line('M139 156Q150 164 161 156', ink, 3) + path('M146 160V166Q150 172 155 166V160Z', '#ff8a9a'),
]
export const mouthNames = ['방긋', '활짝', '빙그레', '오!', '냐옹', '메롱']
const blush =
  dot(103, 153, 12, 7, '#ff7f9455') +
  dot(197, 153, 12, 7, '#ff7f9455') +
  `<path class="sh" d="M99 150l-2.4 5M105 150l-2.4 5M196 150l-2.4 5M202 150l-2.4 5" fill="none" stroke="#ef7488" stroke-width="1.8" opacity=".6"/>`
const cheeks = dot(106, 144, 11, 7, '#ff9c9c80') + dot(194, 144, 11, 7, '#ff9c9c80')
const muzzle = (nose, mouth, c = '#fff8ee') =>
  oval(150, 147, 22, 15, c, 'class="sh" stroke="none"') + nose + mouth
const w = line('M150 146V151M140 150Q145 157 150 151Q155 157 160 150')

const headShape =
  'M88 122C86 78 112 58 150 58C188 58 214 78 212 122C212 160 186 176 150 176C114 176 88 160 88 122Z'
// 아이 얼굴은 턱이 조금 더 갸름합니다.
const faceShape =
  'M88 120C86 80 112 58 150 58C188 58 214 80 212 120C211 150 184 173 150 177C116 173 89 150 88 120Z'
const animal = {
  gecko: {
    name: '크레스티드 게코',
    skin: '#f7d9aa',
    // 넓은 세모 머리, 눈 위에서 등으로 이어지는 속눈썹 돌기, 세로 동공
    head: (look) => {
      const crest = ([x, y, r, k]) =>
        `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">${path('M-7 4Q-3 -13 1 -13Q5 -11 7 4Z', '#ffe9bd')}</g>`
      const spikes = [
        [82, 98, -66, 0.8],
        [83, 87, -54, 0.95],
        [89, 77, -40, 1.05],
        [98, 69, -28, 1.05],
        [109, 64, -16, 0.95],
        [120, 61, -6, 0.8],
      ]
        .map(crest)
        .join('')
      const open = !['smile', 'sleepy'].includes(look)
      const eye = (x) =>
        look === 'heart'
          ? oval(x, 112, 19, 20, '#f0b45f') + tinyHeart(x, 112, 0.26)
          : open && !(look === 'wink' && x > 150)
            ? oval(x, 112, 19, 20, '#f0b45f') +
              dot(x, 112, 9.5, 16) +
              dot(x - 4, 104, 5, 5.6, '#fff') +
              dot(x + 4, 120, 2.6, 2.8, '#fff') +
              (look === 'star'
                ? `<g class="sh" stroke="none">${at(x - 1, 108, 0.1, star.replace('#ffdc62', '#fff'))}</g>`
                : '')
            : oval(x, 112, 19, 20, '#efc48c') +
              line(
                look !== 'sleepy'
                  ? `M${x - 11} 116Q${x} 103 ${x + 11} 116`
                  : `M${x - 11} 110Q${x} 121 ${x + 11} 110`,
                ink,
                4,
              )
      return (
        spikes +
        flip(spikes) +
        path(
          'M78 112C78 76 112 62 150 62C188 62 222 76 222 112C222 140 192 176 150 176C108 176 78 140 78 112Z',
          '#f7d9aa',
        ) +
        path(
          'M108 70Q150 54 192 70Q182 94 164 94Q156 108 150 124Q144 108 136 94Q118 94 108 70Z',
          '#e5a267',
          'class="sh" stroke="none"',
        ) +
        [
          [124, 76],
          [137, 72],
          [150, 70],
          [163, 72],
          [176, 76],
          [137, 84],
          [150, 82],
          [163, 84],
          [150, 95],
        ]
          .map(([x, y]) => dot(x, y, 2.7, 2.5, '#fff0cf'))
          .join('') +
        eye(108) +
        eye(192) +
        dot(145, 138, 1.9, 2.2) +
        dot(155, 138, 1.9, 2.2) +
        dot(104, 143, 9, 6, '#ff8f7b80') +
        dot(196, 143, 9, 6, '#ff8f7b80') +
        (open
          ? path('M132 148Q150 158 168 148Q166 166 150 167Q134 166 132 148Z', '#f27a7f') +
            dot(150, 161, 7, 4, '#ffb3b3')
          : line('M130 149Q150 163 170 149')) +
        line('M132 148Q124 146 121 142M168 148Q176 146 179 142', ink, 3)
      )
    },
    back:
      path(
        'M186 262C232 272 252 318 226 342C204 358 190 336 206 326C220 316 206 292 176 290Z',
        '#f7d9aa',
      ) +
      [
        [212, 278],
        [226, 292],
        [234, 310],
        [230, 328],
      ]
        .map(([x, y]) => dot(x, y, 3.4, 3, '#e5a267'))
        .join(''),
    paws: [82, 92, 102].map((x) => oval(x, 280, 6, 6, '#f8dfb8')).join(''),
    mark: path(
      'M136 192L150 182L164 192L160 250L150 262L140 250Z',
      '#fff0cf',
      'class="sh" stroke="none"',
    ),
  },
  puppy: {
    name: '강아지',
    skin: '#f3c78f',
    head: (look) =>
      path(headShape, '#f3c78f') +
      path(
        'M136 59Q150 90 132 116Q150 104 168 116Q150 90 164 59Z',
        '#fff3df',
        'class="sh" stroke="none"',
      ) +
      both(
        path(
          'M108 64C74 58 62 104 72 146C82 164 100 152 102 124C104 100 104 82 108 64Z',
          '#d5945a',
        ),
      ) +
      eyes(look) +
      cheeks +
      muzzle(
        oval(150, 140, 8, 5.6, ink),
        line('M150 146V151M140 150Q145 157 150 151Q155 157 160 150'),
      ),
    back: path('M184 270C214 262 226 236 218 222C240 230 240 280 186 292Z', '#d5945a'),
  },
  kitty: {
    name: '고양이',
    skin: '#f9b266',
    head: (look) =>
      both(
        path('M94 98L92 40Q96 34 102 38L138 66Z', '#f9b266') +
          path('M102 82L101 54L122 70Z', '#ffc3c0'),
      ) +
      path(headShape, '#f9b266') +
      line(
        'M150 62V82M136 64L139 78M164 64L161 78M90 118H102M91 130H102M210 118H198M209 130H198',
        '#d97b34',
        5,
      ) +
      eyes(look) +
      cheeks +
      muzzle(path('M144 138H156L150 145Z', '#f58b8b'), w) +
      line('M80 140L62 136M80 149L64 152M220 140L238 136M220 149L236 152', ink, 2),
    back:
      path(
        'M184 276C222 282 236 240 214 220C206 210 222 202 232 216C254 250 232 304 186 294Z',
        '#f9b266',
      ) + line('M222 238l14 -5M224 256l14 2', '#d97b34', 5),
  },
  capy: {
    name: '카피바라',
    skin: '#c99a68',
    head: (look) =>
      both(oval(102, 66, 12, 13, '#a87649')) +
      path(
        'M90 122C88 78 116 60 150 60C184 60 212 78 210 122C214 164 186 178 150 178C114 178 86 164 90 122Z',
        '#c99a68',
      ) +
      `<g transform="translate(0 -14)">${eyes(look)}</g>` +
      dot(104, 138, 9, 6, '#ff8f7b80') +
      dot(196, 138, 9, 6, '#ff8f7b80') +
      path(
        'M126 126Q126 112 150 112Q174 112 174 126V148Q172 166 150 166Q128 166 126 148Z',
        '#a87649',
      ) +
      dot(141, 126, 3.2, 4) +
      dot(159, 126, 3.2, 4) +
      line('M150 138V148M141 148Q150 160 159 148') +
      at(128, 22, 0.44, prop('tangerine')),
    back: '',
  },
  piggy: {
    name: '돼지',
    skin: '#ffbcc3',
    head: (look) =>
      both(path('M98 88C82 62 78 48 92 46C112 46 128 56 132 68Z', '#ff9ca9')) +
      path(headShape, '#ffbcc3') +
      eyes(look) +
      cheeks +
      oval(150, 143, 17, 12, '#ff9ca9') +
      dot(144, 143, 2.8, 4.4) +
      dot(156, 143, 2.8, 4.4) +
      line('M142 160Q150 167 158 160'),
    back:
      line('M190 280C214 274 214 252 202 254C190 258 204 276 220 264', ink, 10) +
      line('M190 280C214 274 214 252 202 254C190 258 204 276 220 264', '#ff9ca9', 5),
  },
  cow: {
    name: '소',
    skin: '#fffaf2',
    head: (look) =>
      both(
        path('M112 66C100 58 100 42 108 38C112 50 124 52 130 60Z', '#f0cf8c') +
          path('M92 92C70 76 52 84 54 98C62 112 80 112 92 106Z', '#6a5650') +
          path('M86 96C74 88 66 90 66 98C72 104 80 104 88 102Z', '#ffc3c0'),
      ) +
      path(headShape, '#fffaf2') +
      path('M92 92C100 66 126 58 136 62C142 84 130 112 108 118Q92 114 92 92Z', '#6a5650') +
      path('M134 58Q150 40 166 58Q158 76 150 68Q142 76 134 58Z', '#fff') +
      (['round', 'star', 'wink'].includes(look)
        ? oval(122, 128, 12, 14, '#fffaf2', 'class="sh" stroke="none"')
        : dot(122, 129, 14, 10, '#fffaf2')) +
      eyes(look) +
      cheeks +
      oval(150, 150, 28, 17, '#ffc3c0') +
      dot(140, 147, 3, 4) +
      dot(160, 147, 3, 4) +
      line('M142 158Q150 164 158 158'),
    back:
      line('M188 276Q226 276 222 232', ink, 8) +
      line('M188 276Q226 276 222 232', '#fffaf2', 4) +
      path('M214 236Q214 214 224 212Q234 222 230 238Z', '#6a5650'),
  },
  rabbit: {
    name: '토끼',
    skin: '#fffaf4',
    head: (look) =>
      both(
        path('M104 80C78 20 92 -8 112 0C132 10 140 44 138 70Z', '#fffaf4') +
          path('M112 64C98 28 102 12 112 14C122 20 126 44 127 62Z', '#ffc3cb'),
      ) +
      path(headShape, '#fffaf4') +
      eyes(look) +
      cheeks +
      path('M145 138H155L150 144Z', '#ff9aa5') +
      w,
    back: oval(196, 272, 17, 16, '#fff'),
  },
  bear: {
    name: '곰',
    skin: '#c98e60',
    head: (look) =>
      both(oval(102, 70, 20, 20, '#c98e60') + oval(102, 71, 11, 11, '#f0c69b')) +
      path(headShape, '#c98e60') +
      eyes(look) +
      cheeks +
      muzzle(oval(150, 139, 8, 5.6, ink), w, '#ffeed8'),
    back: '',
  },
  chick: {
    name: '병아리',
    skin: '#ffe173',
    head: (look) =>
      path('M146 62C128 44 140 32 150 46C156 28 172 36 158 62Z', '#ffe173') +
      path(headShape, '#ffe173') +
      eyes(look) +
      cheeks +
      path('M134 142Q150 130 166 142Q150 160 134 142Z', '#ffa049') +
      line('M136 143Q150 147 164 143'),
    back: path('M184 270C210 262 220 268 224 262C222 286 204 292 186 288Z', '#ffd24f'),
  },
}
// ---------- 머리 모양: [이름, 앞머리(c), 뒷머리(c)] ----------
const strands = (d, c, w = 2) => line(d, darker(c, 0.8), w)
const halo = sh(
  'M101 92C112 76 132 69 150 69C168 69 188 76 199 92L193 96Q186 86 178 85L172 90L164 80Q150 77 138 80L130 89L124 84Q114 87 107 96Z',
  '#fff',
  0.36,
)
const top = 'M84 136C68 72 108 42 150 42C192 42 232 72 216 136C213 142 207 140 206 132'
const end = '94 132C93 140 87 142 84 136Z'
const bangs = (c) =>
  path(
    top +
      'C206 119 203 109 198 101C196 111 190 118 181 120C184 112 183 104 180 97C174 109 162 117 148 119C152 112 153 105 151 98C142 111 126 119 108 119C112 113 113 107 112 101C102 109 96 119 ' +
      end,
    c,
  ) +
  strands(
    'M150 45C146 62 148 80 151 97M130 48C114 62 109 80 112 100M172 48C182 62 183 80 180 96M192 60C201 74 202 88 198 100',
    c,
  ) +
  halo
const sweep = (c) =>
  path(
    top +
      'C206 112 200 97 188 84C176 105 140 121 98 118C103 114 106 110 107 106C98 113 95 123 ' +
      end,
    c,
  ) +
  strands('M186 60C182 82 150 104 112 106M168 48C160 70 136 90 108 96', c) +
  halo
const parted = (c) =>
  path(top + 'C208 112 190 104 156 68Q150 62 144 68C110 104 92 112 ' + end, c) +
  strands('M150 44V64M140 48C124 74 104 92 95 116M160 48C176 74 196 92 205 116', c) +
  both(sh('M100 96C106 80 118 68 132 62L134 70C122 76 113 86 108 98Z', '#fff', 0.36))
// 얼굴 옆으로 내려오는 옆머리
const side = (c, y = 206) =>
  both(
    path(
      `M86 112C80 146 80 ${y - 28} 88 ${y}C97 ${y - 8} 101 ${y - 40} 97 146C96 132 97 122 99 112Z`,
      c,
    ) + strands(`M91 126C88 150 88 ${y - 30} 90 ${y - 14}`, c),
  )
const nape = (c) =>
  path(
    'M78 118C68 60 108 42 150 42C192 42 232 60 222 118C226 152 218 178 206 186Q198 178 190 184H110Q102 178 94 186C82 178 74 152 78 118Z',
    c,
  )
const scrunchy = (x, y, f = '#ff8aa6') => oval(x, y, 10, 9, f)
const ribbon = (x, y, k, f = '#ff7897') =>
  at(x, y, k, prop('bow').replaceAll('#ff7897', f).replaceAll('#ff8aa6', f))
const curl = (x, y, r, c) =>
  oval(x, y, r, r * 0.96, c) +
  strands(`M${x - r * 0.4} ${y + 2}q${r * 0.2} ${-r * 0.6} ${r * 0.7} ${-r * 0.2}`, c)
export const hairs = [
  [
    '단발머리',
    (c) => side(c, 188) + bangs(c),
    (c) =>
      path(
        'M76 118C66 58 108 40 150 40C192 40 234 58 224 118C234 158 234 186 224 206C216 198 208 200 202 208C192 198 182 202 174 208H126C118 202 108 198 98 208C92 200 84 198 76 206C66 186 66 158 76 118Z',
        c,
      ) +
      strands(
        'M80 150Q76 176 80 196M94 160Q90 184 96 200M220 150Q224 176 220 196M206 160Q210 184 204 200',
        c,
      ),
  ],
  [
    '긴 생머리',
    (c) => side(c, 214) + bangs(c),
    (c) =>
      path(
        'M76 118C66 56 108 40 150 40C192 40 234 56 224 118C238 188 242 250 234 294C226 286 217 290 209 302C197 290 181 296 170 302H130C119 296 103 290 91 302C83 290 74 286 66 294C58 250 62 188 76 118Z',
        c,
      ) +
      strands(
        'M78 150C70 200 68 250 72 284M92 160C84 210 84 260 90 290M222 150C230 200 232 250 228 284M208 160C216 210 216 260 210 290',
        c,
      ),
  ],
  [
    '양 갈래',
    (c) => side(c, 176) + parted(c),
    (c) =>
      nape(c) +
      both(
        path(
          'M88 122C44 112 26 176 38 232C42 248 51 254 57 244C61 236 66 238 70 246C86 228 96 190 98 150Z',
          c,
        ) +
          strands('M74 134C52 160 48 200 54 236M88 146C76 172 68 204 68 236', c) +
          scrunchy(84, 134),
      ),
  ],
  [
    '땋은 머리',
    (c) => side(c, 170) + bangs(c),
    (c) =>
      nape(c) +
      both(
        [
          [80, 168, 15],
          [76, 190, 14],
          [74, 211, 13],
          [73, 231, 11],
        ]
          .map(
            ([x, y, r]) =>
              path(
                `M${x} ${y + r}C${x - r * 1.5} ${y + r * 0.6} ${x - r * 1.3} ${y - r} ${x} ${y - r * 0.4}C${x + r * 1.3} ${y - r} ${x + r * 1.5} ${y + r * 0.6} ${x} ${y + r}Z`,
                c,
              ) + strands(`M${x} ${y - r * 0.3}V${y + r * 0.8}`, c),
          )
          .join('') +
          path('M66 246H80L86 266Q73 258 60 266Z', c) +
          ribbon(58, 230, 0.3),
      ),
  ],
  [
    '높이 묶기',
    (c) => side(c, 170) + sweep(c),
    (c) =>
      path(
        'M154 54C156 6 218 2 240 44C258 84 250 138 228 172C226 160 221 154 214 155C222 120 214 86 182 66Z',
        c,
      ) +
      strands('M176 40C214 40 232 90 224 150M172 52C204 58 222 100 218 146', c) +
      nape(c) +
      ribbon(146, 22, 0.5),
  ],
  [
    '당고머리',
    (c) => side(c, 170) + bangs(c),
    (c) =>
      both(
        oval(98, 50, 26, 25, c) +
          strands('M84 46Q98 32 112 48M86 58Q98 44 108 60', c) +
          scrunchy(114, 66, '#ffd35c'),
      ) + nape(c),
  ],
  [
    '곱슬머리',
    (c) =>
      [
        [96, 100, 15],
        [112, 86, 17],
        [134, 78, 18],
        [156, 76, 18],
        [178, 82, 17],
        [198, 96, 16],
        [90, 122, 11],
        [208, 120, 11],
      ]
        .map((v) => curl(...v, c))
        .join(''),
    (c) =>
      path('M80 84H220V180H80Z', c, 'stroke="none"') +
      [
        [84, 88],
        [72, 116],
        [70, 148],
        [82, 178],
        [106, 192],
        [216, 88],
        [228, 116],
        [230, 148],
        [218, 178],
        [194, 192],
        [104, 62],
        [196, 62],
        [128, 48],
        [172, 48],
        [150, 44],
      ]
        .map(([x, y]) => curl(x, y, 24, c))
        .join(''),
  ],
  [
    '짧은 머리',
    (c) =>
      path(
        'M84 124C68 66 108 38 150 38C194 38 232 68 216 124C212 116 209 110 204 104L198 114C196 104 192 98 186 92L178 108C174 98 168 92 160 88L150 108C144 98 138 92 130 90L122 110C118 104 114 100 108 98L102 116L96 106C91 112 88 118 84 124Z',
        c,
      ) +
      strands(
        'M132 46C126 60 126 76 130 88M160 42C158 58 158 74 160 86M186 52C188 66 188 80 186 90',
        c,
      ) +
      halo,
    (c) => path('M82 122C74 62 112 44 150 44C188 44 226 62 218 122L212 150H88Z', c),
  ],
  [
    '가르마',
    (c) =>
      path(
        'M84 126C68 64 112 38 156 40C204 42 232 74 216 126C212 108 204 94 190 84C170 96 140 92 122 70C120 92 104 104 84 126Z',
        c,
      ) +
      strands('M128 50Q122 60 122 70M150 44C156 64 176 78 192 82M172 46C186 58 200 72 208 92', c) +
      halo,
    (c) => path('M82 122C74 62 112 44 150 44C188 44 226 62 218 122L212 146H88Z', c),
  ],
  [
    '삐죽머리',
    (c) =>
      path(
        'M84 126L64 100L84 92L68 62L98 66L96 32L124 50L142 18L160 46L190 22L192 54L224 48L212 80L236 92L216 126C210 110 204 102 198 96L182 112L170 92L152 112L136 92L120 112L104 96Z',
        c,
      ) +
      strands('M124 52L132 84M160 48L158 86M192 56L182 90M98 68L112 92', c) +
      halo,
    (c) => path('M82 122C74 62 112 44 150 44C188 44 226 62 218 122L212 146H88Z', c),
  ],
  [
    '물결머리',
    (c) => side(c, 200) + parted(c),
    (c) =>
      path(
        'M76 114C64 56 108 40 150 40C192 40 236 56 224 114C246 134 224 154 242 176C258 198 232 212 246 238C252 266 220 276 208 262C198 274 182 270 172 262H128C118 270 102 274 92 262C80 276 48 266 54 238C68 212 42 198 58 176C76 154 54 134 76 114Z',
        c,
      ) +
      strands(
        'M74 140C64 160 78 180 68 204C62 222 70 236 74 250M226 140C236 160 222 180 232 204C238 222 230 236 226 250M92 200Q84 224 92 246M208 200Q216 224 208 246',
        c,
      ),
  ],
  [
    '바가지',
    (c) =>
      path(
        'M82 134C70 66 110 42 150 42C190 42 230 66 218 134Q208 122 204 114Q150 104 96 114Q92 122 82 134Z',
        c,
      ) +
      strands('M150 45V106M126 48C118 66 116 88 118 108M174 48C182 66 184 88 182 108', c) +
      halo,
    (c) => path('M80 124C74 62 110 44 150 44C190 44 226 62 220 124V152Q150 160 80 152Z', c),
  ],
  [
    '리본 반묶음',
    (c) => side(c, 218) + bangs(c),
    (c) =>
      path(
        'M76 118C66 56 108 40 150 40C192 40 234 56 224 118C240 170 226 200 238 236C246 262 224 280 206 270C196 282 180 276 170 268H130C120 276 104 282 94 270C76 280 54 262 62 236C74 200 60 170 76 118Z',
        c,
      ) +
      strands('M76 156C68 196 78 220 72 254M224 156C232 196 222 220 228 254', c) +
      both(ribbon(56, 40, 0.5)),
  ],
  [
    '돌돌 양 갈래',
    (c) => side(c, 172) + bangs(c),
    (c) =>
      nape(c) +
      both(
        [
          [72, 142, 24],
          [62, 172, 23],
          [60, 202, 20],
          [64, 228, 16],
          [70, 248, 11],
        ]
          .map(
            ([x, y, r]) =>
              oval(x, y, r, r * 0.8, c) +
              strands(`M${x - r * 0.8} ${y - 2}Q${x} ${y + r * 0.7} ${x + r * 0.8} ${y - 4}`, c),
          )
          .join('') + ribbon(68, 96, 0.4, '#b79bf0'),
      ),
  ],
  [
    '옆으로 땋기',
    (c) => side(c, 176) + sweep(c),
    (c) =>
      nape(c) +
      [
        [218, 170, 17],
        [226, 194, 16],
        [230, 217, 15],
        [230, 239, 13],
      ]
        .map(
          ([x, y, r]) =>
            path(
              `M${x} ${y + r}C${x - r * 1.5} ${y + r * 0.6} ${x - r * 1.3} ${y - r} ${x} ${y - r * 0.4}C${x + r * 1.3} ${y - r} ${x + r * 1.5} ${y + r * 0.6} ${x} ${y + r}Z`,
              c,
            ) + strands(`M${x} ${y - r * 0.3}V${y + r * 0.8}`, c),
        )
        .join('') +
      path('M222 254H238L246 278Q230 268 214 278Z', c) +
      at(216, 238, 0.28, flower),
  ],
  [
    '구름 단발',
    (c) => bangs(c),
    (c) =>
      path(
        'M76 114C66 58 108 40 150 40C192 40 234 58 224 114C240 128 240 146 228 156C240 176 226 198 206 194C196 206 180 204 172 196H128C120 204 104 206 94 194C74 198 60 176 72 156C60 146 60 128 76 114Z',
        c,
      ) +
      strands(
        'M78 130Q66 142 80 154M222 130Q234 142 220 154M84 170Q80 184 96 186M216 170Q220 184 204 186',
        c,
      ),
  ],
]
export const friends = [['kid', '아이'], ...Object.entries(animal).map(([id, a]) => [id, a.name])]

// ---------- 옷장 ----------
const torso = 'M118 190Q150 176 182 190L188 274Q150 288 112 274Z'
const sleeveS = (f) => both(path('M122 187C102 190 94 208 90 228Q104 238 116 230L126 206Z', f))
const sleeveL = (f) =>
  both(path('M122 187C100 190 92 218 82 260Q94 270 106 264C112 244 120 226 128 214Z', f))
const puff = (f) =>
  both(path('M124 187C98 180 84 204 90 222Q104 236 118 226Z', f) + line('M90 222Q104 234 118 224'))
const collar = (f = '#fff') =>
  both(path('M150 188C140 180 128 182 126 188C128 202 144 202 150 190Z', f))
const buttons = (c = '#fff') => [210, 230, 250].map((y) => dot(150, y, 3.4, 3.4, c)).join('')
const skirt = (f, d = 330, wide = 44) =>
  path(
    `M122 254H178C188 280 ${198 + wide / 3} ${d - 26} ${150 + wide + 24} ${d}Q150 ${d + 18} ${126 - wide} ${d}C${102 - wide / 3} ${d - 26} 112 280 122 254Z`,
    f,
  )
const trousers = (f, y = 378, out = 0) =>
  path(
    `M116 252H184L${182 + out} ${y}Q${168 + out / 2} ${y + 7} ${154 - out / 3} ${y}L150 296L${146 + out / 3} ${y}Q${132 - out / 2} ${y + 7} ${118 - out} ${y}Z`,
    f,
  )
const belt = (f) => path('M116 250H184L185 262H115Z', f)
const gown = (f, d = 372, wide = 62) =>
  path(
    `M120 188Q150 178 180 188L178 246C194 280 ${212 + wide / 3} ${d - 40} ${150 + wide + 30} ${d}Q150 ${d + 22} ${120 - wide} ${d}C${88 - wide / 3} ${d - 40} 106 280 122 246Z`,
    f,
  )

// 물결 모양 레이스. 두 점을 잇는 처진 곡선을 따라 n개의 주름을 답니다.
const frill = (x1, y1, x2, y2, sag, n, h, f = '#fff') => {
  const p = (t, down = 0) => {
    const u = 1 - t
    return [
      u * u * x1 + 2 * u * t * ((x1 + x2) / 2) + t * t * x2,
      u * u * y1 + 2 * u * t * ((y1 + y2) / 2 + sag) + t * t * y2 + down,
    ].map((v) => Math.round(v * 10) / 10)
  }
  let d = `M${x1} ${y1}Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + sag} ${x2} ${y2}L${p(1, h).join(' ')}`
  for (let i = n; i > 0; i--)
    d += `Q${p((i - 0.5) / n, h * 1.75).join(' ')} ${p((i - 1) / n, h).join(' ')}`
  const pleats = Array.from({ length: n - 1 }, (_, i) => {
    const t = (i + 1) / n
    return `M${p(t, h * 0.35).join(' ')}L${p(t, h * 0.95).join(' ')}`
  }).join('')
  return (
    flat(d + 'Z', f) +
    `<path class="sh" d="${pleats}" fill="none" stroke="#5b2350" stroke-opacity=".28" stroke-width="1.6"/>`
  )
}
const stitch = (d, c = '#ffffffcc') =>
  `<path class="sh" d="${d}" fill="none" stroke="${c}" stroke-width="1.7" stroke-dasharray="4 3.4"/>`
const hem = stitch('M116 266Q150 279 184 266')
const bowOf = (x, y, k, f = '#ff7897') =>
  at(x - 50 * k, y - 50 * k, k, prop('bow').replaceAll('#ff7897', f).replaceAll('#ff8aa6', f))
const starAt = (x, y, k, f = '#ffdc62') => at(x - 50 * k, y - 50 * k, k, star.replace('#ffdc62', f))
const heartAt = (x, y, k, f = '#ff8194') =>
  at(x - 50 * k, y - 46 * k, k, heart.replace('#ff8194', f))
const gem = (x, y, r, f) =>
  flat(`M${x} ${y - r}L${x + r} ${y}L${x} ${y + r * 1.2}L${x - r} ${y}Z`, f) +
  sh(`M${x} ${y - r}L${x - r} ${y}H${x}Z`)
// 몸에 붙는 윗부분과 소매 없는 어깨끈
const bodice = (f, y = 254) =>
  path(`M122 200Q136 208 150 200Q164 208 178 200L181 ${y}Q150 ${y + 12} 119 ${y}Z`, f)
const straps = (f) => both(flat('M123 203L128 186L135 185L132 206Z', f))
// more: dye 처음 색, front 몸 앞에 그릴 부분, over 뒷머리보다 앞에 놓기
const T = (name, draw, tags = '', more = {}) => ({ name, draw, tags, ...more })
// 손에 쥐는 물건: 소품의 (gx, gy)가 손 (92, 274)에 오도록 놓습니다.
const hold = (id, gx, gy, k, side = 1) =>
  `<g transform="translate(92 274) scale(${k * side} ${k}) translate(${-gx} ${-gy})">${prop(id)}</g>`
export const closet = {
  top: [
    '윗옷',
    [
      T(
        '반팔 티',
        (f) =>
          path(torso, f) +
          sleeveS(f) +
          line('M134 186Q150 200 166 186') +
          hem +
          both(stitch('M93 224Q104 232 114 226')),
        'sport picnic',
      ),
      T(
        '긴팔 티',
        (f) =>
          path(torso, f) +
          sleeveL(f) +
          line('M134 186Q150 200 166 186') +
          hem +
          both(stitch('M87 254Q97 261 105 257')),
        'winter picnic',
      ),
      T(
        '별 티셔츠',
        (f) =>
          path(torso, f) + sleeveS(f) + line('M134 186Q150 200 166 186') + at(131, 212, 0.38, star),
        'party stage picnic',
      ),
      T('동글 깃 블라우스', (f) => path(torso, f) + puff(f) + collar() + buttons(), 'party school'),
      T(
        '셔츠와 넥타이',
        (f, c) =>
          path(torso, f) +
          sleeveL(f) +
          collar() +
          path('M144 192H156L160 238L150 250L140 238Z', darker(c, 0.65)),
        'school work',
      ),
      T(
        '후드티',
        (f, c) =>
          path('M112 200C106 170 194 170 188 200Q150 216 112 200Z', darker(c)) +
          path(torso, f) +
          sleeveL(f) +
          line('M140 194V214M160 194V214', '#fff', 3) +
          path('M128 244H172L180 266H120Z', darker(c, 0.92)),
        'sport winter camp',
      ),
      T(
        '꽈배기 니트',
        (f, c) =>
          path(torso, f) +
          sleeveL(f) +
          box(130, 178, 40, 13, 6, f) +
          line(
            'M136 200q8 8 0 16t0 16t0 16t0 16M150 200v68M164 200q-8 8 0 16t0 16t0 16t0 16',
            darker(c),
            3,
          ) +
          path('M112 266Q150 280 188 266V276Q150 290 112 276Z', darker(c, 0.92)),
        'winter camp',
      ),
      T(
        '프릴 민소매',
        (f) =>
          path('M126 190Q150 200 174 190L188 274Q150 288 112 274Z', f) +
          path(
            'M116 194Q122 184 130 188Q136 200 144 196Q150 206 158 196Q166 200 170 188Q178 184 184 194Q178 214 166 206Q158 216 150 208Q142 216 134 206Q122 214 116 194Z',
            '#fff',
          ),
        'beach party',
      ),
      T(
        '세일러 셔츠',
        (f) =>
          path(torso, f) +
          sleeveS(f) +
          path('M120 188L150 224L180 188L188 206L150 236L112 206Z', '#6c93e4') +
          at(134, 216, 0.32, prop('bow')),
        'beach school',
      ),
      T(
        '야구 셔츠',
        (f) =>
          path(torso, '#fffdf8') +
          sleeveL(f) +
          line('M134 186Q150 200 166 186') +
          buttons('#6c93e4') +
          line('M124 218H142', '#f26d6d', 5),
        'sport',
      ),
      T(
        '어깨 리본 티',
        (f) =>
          path('M122 200Q150 190 178 200L188 274Q150 288 112 274Z', f) +
          both(at(110, 176, 0.24, prop('bow'))),
        'beach party',
      ),
      T(
        '조끼 셔츠',
        (f) =>
          path(torso, '#fffdf8') +
          sleeveL('#fffdf8') +
          collar() +
          path('M122 192L150 232L178 192L188 274Q150 288 112 274Z', f) +
          [246, 262].map((y) => dot(150, y, 3, 3, '#fff')).join(''),
        'school work party',
      ),
      T(
        '리본 프릴 블라우스',
        (f) =>
          path(torso, f) +
          puff(f) +
          both(frill(88, 222, 119, 224, 8, 4, 7)) +
          frill(124, 190, 176, 190, 18, 7, 9) +
          line('M150 214V270') +
          [228, 244, 260].map((y) => dot(150, y, 2.8, 2.8, '#fff')).join('') +
          bowOf(150, 206, 0.4),
        'party school stage',
        { dye: 0 },
      ),
      T(
        '줄무늬 티',
        (f) =>
          path(torso, '#fffdf8') +
          sleeveL('#fffdf8') +
          line(
            'M117 212Q150 224 183 212M116 230Q150 242 184 230M114 248Q150 260 186 248',
            f.startsWith('#') ? f : '#6c93e4',
            6,
          ) +
          both(
            line(
              'M100 214L116 220M94 230L111 236M89 246L105 252',
              f.startsWith('#') ? f : '#6c93e4',
              6,
            ),
          ) +
          line('M134 186Q150 200 166 186'),
        'beach picnic school',
        { dye: 7 },
      ),
      T(
        '하트 니트',
        (f, c) =>
          path(torso, f) +
          sleeveL(f) +
          box(130, 178, 40, 13, 6, f) +
          heartAt(150, 230, 0.44, '#fff') +
          both(heartAt(100, 236, 0.13, '#fff')) +
          path('M112 266Q150 280 188 266V276Q150 290 112 276Z', darker(c, 0.92)),
        'winter party sleep',
        { dye: 1 },
      ),
      T(
        '진주 단추 볼레로 티',
        (f, c) =>
          path(torso, '#fffdf8') +
          both(
            path('M122 187L143 192Q142 224 120 238L114 232Z', f) +
              path('M122 187C98 180 84 204 88 226Q104 238 118 228Z', f) +
              frill(88, 226, 118, 228, 6, 4, 6),
          ) +
          at(141, 236, 0.18, flower) +
          bowOf(150, 194, 0.3, darker(c, 0.9)),
        'party picnic',
        { dye: 8 },
      ),
    ],
  ],
  bottom: [
    '아래옷',
    [
      T(
        '긴 바지',
        (f) => trousers(f) + line('M150 264V284M122 266Q126 278 116 280M178 266Q174 278 184 280'),
        'school work camp winter',
      ),
      T('반바지', (f) => trousers(f, 318, 8) + line('M150 264V284'), 'sport beach picnic'),
      T(
        '주름치마',
        (f) => skirt(f, 318, 38) + line('M134 262L122 322M150 262V326M166 262L178 322') + belt(f),
        'school picnic',
      ),
      T(
        '플레어 치마',
        (f) => skirt(f, 334, 52) + line('M92 320Q150 346 208 320', '#fff', 4),
        'party picnic',
      ),
      T(
        '발레 튀튀',
        (f) =>
          path(
            'M118 256H182C214 262 238 282 238 296Q226 306 214 298Q202 312 188 302Q170 316 150 304Q130 316 112 302Q98 312 86 298Q74 306 62 296C62 282 86 262 118 256Z',
            f,
            'opacity=".95"',
          ) + line('M92 274Q150 296 208 274', '#fff', 4),
        'party stage',
      ),
      T(
        '멜빵바지',
        (f, c) =>
          trousers(f) +
          path('M124 214H176L182 262H118Z', f) +
          both(path('M126 218L122 188L132 184L138 218Z', f) + dot(131, 220, 3.6, 3.6, '#ffd35c')) +
          box(136, 228, 28, 20, 5, darker(c, 0.9)),
        'picnic work camp',
      ),
      T(
        '주머니 바지',
        (f, c) =>
          trousers(f) +
          belt('#a8744f') +
          box(110, 312, 22, 26, 4, darker(c, 0.88)) +
          box(168, 312, 22, 26, 4, darker(c, 0.88)),
        'camp work',
      ),
      T(
        '나팔바지',
        (f) =>
          trousers(f, 384, 16) +
          belt('#fff') +
          line('M104 372Q124 380 142 374M158 374Q176 380 196 372', '#fff', 3),
        'stage party',
      ),
      T(
        '운동 바지',
        (f) =>
          trousers(f) +
          line('M121 268L122 374M179 268L178 374', '#fff', 5) +
          line('M144 258V272M156 258V272', '#fff', 3),
        'sport',
      ),
      T(
        '풍선 치마',
        (f) =>
          path('M122 254H178C214 272 214 322 184 326Q150 334 116 326C86 322 86 272 122 254Z', f) +
          line('M136 262Q124 292 132 326M164 262Q176 292 168 326'),
        'party stage',
      ),
      T(
        '층층 프릴 치마',
        (f, c) =>
          skirt(f, 324, 46) +
          frill(94, 312, 206, 312, 22, 10, 10, f) +
          frill(103, 292, 197, 292, 18, 9, 10, '#fff') +
          frill(113, 272, 187, 272, 14, 7, 10, f) +
          belt(darker(c)) +
          bowOf(126, 262, 0.34),
        'party stage',
        { dye: 0 },
      ),
      T(
        '체크 주름치마',
        (f, c) =>
          skirt(f, 316, 38) +
          line('M112 282Q150 294 188 282M102 302Q150 316 198 302', '#ffffffb0', 4) +
          line('M134 262L121 320M150 262V325M166 262L179 320', darker(c), 2.4) +
          line('M126 262L108 316M142 262L136 324M158 262L164 324M174 262L192 316', '#ffffff80', 3) +
          belt('#5b4a52') +
          box(143, 249, 14, 14, 3, '#ffd35c'),
        'school stage',
        { dye: 1 },
      ),
      T(
        '별 청바지',
        (f, c) =>
          trousers(f) +
          line('M150 264V284') +
          both(stitch('M121 270Q124 282 114 284') + stitch('M126 290L128 370')) +
          starAt(130, 318, 0.2) +
          starAt(170, 342, 0.16) +
          both(path('M117 364H145V376Q130 382 118 376Z', '#fff7ec')) +
          belt('#a8744f'),
        'picnic school camp',
        { dye: 7 },
      ),
      T(
        '멜빵 치마',
        (f) =>
          skirt(f, 322, 42) +
          belt(f) +
          both(flat('M121 252L124 190L133 188L132 252Z', f) + dot(127, 246, 3.4, 3.4, '#ffd35c')) +
          stitch('M96 310Q150 332 204 310') +
          heartAt(176, 288, 0.2, '#fff'),
        'school picnic',
        { dye: 9 },
      ),
    ],
  ],
  suit: [
    '한벌옷',
    [
      T(
        '데이지 원피스',
        (f) =>
          gown(f, 336, 38) +
          sleeveS(f) +
          collar() +
          [
            [118, 306],
            [150, 316],
            [182, 306],
          ]
            .map(([x, y]) => at(x - 9, y - 9, 0.18, flower))
            .join(''),
        'picnic party',
      ),
      T(
        '리본 드레스',
        (f, c) =>
          gown(f, 374, 62) +
          puff(f) +
          path(
            'M60 360Q74 340 92 352Q106 332 126 348Q150 328 174 348Q194 332 208 352Q226 340 240 360L240 374Q150 398 60 374Z',
            '#fff',
          ) +
          path('M122 242H178V256H122Z', darker(c)) +
          at(128, 226, 0.44, prop('bow')),
        'party stage',
      ),
      T(
        '별밤 드레스',
        (f) =>
          gown(f, 380, 66) +
          both(path('M124 190Q104 186 98 204Q110 214 124 208Z', '#fff')) +
          [
            [110, 330, 0.2],
            [146, 298, 0.16],
            [180, 336, 0.22],
            [142, 350, 0.18],
            [204, 352, 0.14],
            [82, 358, 0.13],
          ]
            .map(([x, y, k]) => at(x, y, k, star))
            .join('') +
          path('M122 242H178V252H122Z', '#ffd35c'),
        'party stage magic',
      ),
      T(
        '치마 한복',
        (f, c) =>
          path('M118 216H182C214 270 226 330 232 374Q150 398 68 374C74 330 86 270 118 216Z', f) +
          line('M134 222Q112 300 108 380M150 222V386M166 222Q188 300 192 380', darker(c), 2.4) +
          path('M118 188Q150 178 182 188L184 226Q150 234 116 226Z', '#fff3c9') +
          both(
            path(
              'M122 187C98 190 82 226 74 254Q90 274 108 262C114 240 122 228 128 214Z',
              '#fff3c9',
            ) + path('M76 246Q90 264 111 254L108 262Q90 274 74 254Z', '#ff8aa6'),
          ) +
          path('M138 184L150 206L162 184L168 190L152 218L132 190Z', '#fff') +
          path('M150 210C144 226 140 250 142 268L150 266C150 244 154 228 158 216Z', '#ff8aa6'),
        'holiday party',
      ),
      T(
        '바지 한복',
        (f, c) =>
          path(
            'M112 252H188C200 300 200 350 188 374Q170 382 154 372L150 304L146 372Q130 382 112 374C100 350 100 300 112 252Z',
            '#fff6df',
          ) +
          path('M118 188Q150 178 182 188L188 268Q150 280 112 268Z', f) +
          both(
            path('M122 187C98 190 82 226 74 254Q90 274 108 262C114 240 122 228 128 214Z', f) +
              path('M108 364H144V374H110Z', darker(c)),
          ) +
          path('M138 184L150 206L162 184L168 190L152 222L132 190Z', '#fff') +
          path('M150 212C144 226 142 240 142 254L150 252C150 240 154 228 158 218Z', darker(c, 0.7)),
        'holiday',
      ),
      T(
        '노란 비옷',
        (f) =>
          path('M112 196C104 166 196 166 188 196Q150 214 112 196Z', f) +
          path('M118 190Q150 180 182 190L200 340Q150 356 100 340Z', f) +
          sleeveL(f) +
          line('M150 196V348') +
          [218, 250, 282].map((y) => oval(160, y, 4.6, 4.6, '#fff')).join('') +
          box(110, 292, 28, 22, 5, f) +
          box(166, 292, 28, 22, 5, f),
        'rain',
      ),
      T(
        '구름 잠옷',
        (f, c) =>
          path(torso, f) +
          trousers(f) +
          sleeveL(f) +
          collar() +
          at(134, 218, 0.32, prop('cloud')) +
          buttons(darker(c)) +
          line('M112 268Q150 282 188 268'),
        'sleep',
      ),
      T(
        '우주복',
        (f) =>
          trousers('#f4f8fc', 380, 4) +
          path('M112 190Q150 172 188 190L192 276Q150 292 108 276Z', '#f4f8fc') +
          sleeveL('#f4f8fc') +
          both(path('M88 238L112 246L110 256L85 248Z', f) + path('M116 340H148V352H115Z', f)) +
          box(126, 210, 48, 34, 8, f) +
          dot(138, 222, 5, 5, '#ff7d7d') +
          dot(150, 222, 5, 5, '#ffe27a') +
          dot(162, 222, 5, 5, '#8ce28c') +
          line('M134 235H166', '#fff', 4),
        'space work',
      ),
      T(
        '요리사 옷',
        (f) =>
          path(torso, '#fffdf8') +
          sleeveL('#fffdf8') +
          trousers(f) +
          path('M122 240H178L186 330Q150 344 114 330Z', '#fffdf8') +
          both([206, 224].map((y) => dot(140, y, 3.4, 3.4, '#5b4a52')).join('')) +
          path('M132 184L150 200L168 184L172 196L150 212L128 196Z', f) +
          box(134, 276, 32, 22, 5, f),
        'work cook',
      ),
      T(
        '마법 로브',
        (f) =>
          path('M116 190Q150 176 184 190L212 372Q150 394 88 372Z', f) +
          both(path('M122 187C96 190 74 240 62 270Q86 288 108 270C114 246 122 228 128 214Z', f)) +
          path('M150 190L138 382H162Z', '#ffe7a8') +
          [
            [108, 330],
            [184, 310],
            [112, 264],
            [178, 244],
          ]
            .map(([x, y]) => at(x - 8, y - 8, 0.17, star))
            .join(''),
        'magic party',
      ),
      T(
        '아기 공룡 옷',
        (f, c) =>
          both(path('M104 214L88 206L98 228ZM98 246L78 246L94 262Z', '#ffe27a')) +
          trousers(f, 378, 4) +
          path(torso, f) +
          sleeveL(f) +
          path('M130 206Q150 194 170 206L172 292Q150 304 128 292Z', '#fff3c9') +
          line('M130 230H170M129 252H171M129 274H171', darker(c), 2.6),
        'sleep magic',
      ),
      T(
        '튼튼 소방복',
        (f) =>
          trousers(f, 378, 3) +
          path('M116 190Q150 178 184 190L192 290Q150 304 108 290Z', f) +
          sleeveL(f) +
          line('M150 190V294') +
          line('M112 270Q150 284 190 270M120 226H146M154 226H180', '#fff3a8', 8) +
          both(line('M90 240L112 248', '#fff3a8', 7) + line('M118 350H146', '#fff3a8', 8)),
        'work',
      ),
      T(
        '의사 가운',
        (f) =>
          path(torso, f) +
          trousers(f) +
          path('M118 190L144 196L140 330Q118 334 104 326Z', '#fffdf8') +
          path('M182 190L156 196L160 330Q182 334 196 326Z', '#fffdf8') +
          sleeveL('#fffdf8') +
          box(110, 282, 24, 20, 4, '#fff') +
          line('M134 190Q132 226 150 228Q168 226 166 190', '#5b7ea8', 4) +
          oval(150, 234, 7, 7, '#d7e4ee'),
        'work',
      ),
      T(
        '운동복',
        (f) =>
          trousers(f) +
          path(torso, f) +
          sleeveL(f) +
          both(line('M116 196Q100 220 92 258', '#fff', 5) + line('M121 280V374', '#fff', 5)) +
          line('M150 188V276', '#fff', 4) +
          box(132, 178, 36, 12, 5, f),
        'sport',
      ),
      T(
        '물방울 수영복',
        (f) =>
          path(
            'M126 192L136 208Q150 216 164 208L174 192L182 268Q168 292 150 286Q132 292 118 268Z',
            f,
          ) +
          path(
            'M112 256Q124 270 136 258Q150 274 164 258Q176 270 188 256L192 276Q178 288 166 276Q150 292 134 276Q122 288 108 276Z',
            '#fff',
          ),
        'beach',
        { dye: 0 },
      ),
      T(
        '반짝 무대옷',
        (f, c) =>
          path(torso, f) +
          trousers(f, 384, 14) +
          sleeveL(f) +
          path('M118 190L150 236L182 190L190 214L150 262L110 214Z', '#fff') +
          at(133, 212, 0.34, star) +
          both(path('M84 250L108 258L104 274L76 266Z', '#ffe27a') + at(112, 336, 0.22, star)) +
          belt('#ffe27a'),
        'stage party',
      ),
      T(
        '층층 공주 드레스',
        (f, c) =>
          gown(f, 380, 68) +
          frill(57, 366, 243, 366, 24, 14, 12) +
          frill(76, 326, 224, 326, 24, 11, 12, f) +
          frill(96, 288, 204, 288, 20, 8, 11) +
          bodice(f, 252) +
          puff(f) +
          both(frill(89, 222, 119, 224, 8, 4, 7)) +
          frill(124, 198, 176, 198, 8, 6, 7) +
          path('M118 246Q150 258 182 246V258Q150 270 118 258Z', darker(c)) +
          bowOf(150, 258, 0.44) +
          both(bowOf(96, 304, 0.2)) +
          gem(150, 212, 5, '#ffe27a'),
        'party stage',
        { dye: 0 },
      ),
      T(
        '인어 드레스',
        (f, c) =>
          path(
            'M120 200Q136 208 150 200Q164 208 180 200L182 250C194 280 192 316 176 338C196 344 214 362 226 388Q206 380 188 388Q170 376 150 390Q130 376 112 388Q94 380 74 388C86 362 104 344 124 338C108 316 106 280 118 250Z',
            f,
          ) +
          line(
            'M119 262Q127 270 135 262Q143 270 150 262Q157 270 165 262Q173 270 181 262M116 280Q124 288 133 280Q142 288 150 280Q158 288 167 280Q176 288 184 280M116 298Q124 306 133 298Q142 306 150 298Q158 306 167 298Q176 306 184 298M120 316Q128 324 135 316Q143 324 150 316Q157 324 165 316Q172 324 180 316',
            darker(c),
            2.2,
          ) +
          line('M130 346L112 380M150 346V382M170 346L188 380', darker(c), 2.2) +
          straps(f) +
          both(at(116, 194, 0.3, prop('shell'))) +
          [130, 143, 157, 170].map((x) => oval(x, 246, 4, 4, '#fffaf2')).join('') +
          at(138, 326, 0.24, prop('starfish')),
        'beach magic party',
        { dye: 5 },
      ),
      T(
        '눈꽃 드레스',
        (f) =>
          gown(f, 380, 60) +
          sleeveL('#f3fbff') +
          both(frill(82, 258, 108, 264, 4, 3, 6)) +
          line('M150 262V388M126 258Q108 320 100 380M174 258Q192 320 200 380', '#ffffffa0', 3) +
          [
            [96, 342, 0.26],
            [136, 356, 0.2],
            [176, 336, 0.28],
            [122, 306, 0.16],
            [208, 364, 0.18],
          ]
            .map(([x, y, k]) => at(x - 50 * k, y - 50 * k, k, prop('snowflake')))
            .join('') +
          path(
            'M112 196Q108 184 122 184Q150 174 178 184Q192 184 188 196Q194 206 184 210Q178 220 168 214Q160 222 150 216Q140 222 132 214Q122 220 116 210Q106 206 112 196Z',
            '#fff',
          ) +
          gem(150, 224, 6, '#8fd0f6'),
        'winter party magic',
        { dye: 6 },
      ),
      T(
        '발레리나 드레스',
        (f) =>
          path(
            'M118 252H182C222 260 252 284 250 300Q240 310 226 302Q214 316 198 304Q180 318 162 306Q150 316 138 306Q120 318 102 304Q86 316 74 302Q60 310 50 300C48 284 78 260 118 252Z',
            '#fff',
          ) +
          path(
            'M118 250H182C216 258 238 276 236 288Q222 298 210 288Q196 302 180 290Q164 302 150 292Q136 302 120 290Q104 302 90 288Q78 298 64 288C62 276 84 258 118 250Z',
            f,
          ) +
          bodice(f, 256) +
          straps(f) +
          line('M136 208L150 246L164 208', '#fff', 3) +
          bowOf(150, 206, 0.28) +
          [96, 122, 178, 204].map((x, i) => gem(x, i % 3 ? 276 : 280, 4, '#fff')).join(''),
        'stage party',
        { dye: 0 },
      ),
      T(
        '꽃잎 요정 드레스',
        (f, c) =>
          [-52, 52, -28, 28, 0]
            .map(
              (r) =>
                `<g transform="rotate(${r} 150 246)">${path('M132 246C112 290 128 330 150 346C172 330 188 290 168 246Z', Math.abs(r) === 28 ? '#ffd3e2' : f)}${line('M150 262V326', darker(c), 2)}</g>`,
            )
            .join('') +
          bodice(f, 252) +
          both(path('M124 206C104 208 90 196 92 180C110 176 126 186 132 200Z', '#8fd694')) +
          path(
            'M118 246Q134 236 150 248Q166 236 182 246Q168 262 150 256Q132 262 118 246Z',
            '#8fd694',
          ) +
          at(140, 194, 0.2, flower),
        'magic picnic',
        { dye: 0 },
      ),
      T(
        '별빛 아이돌 세트',
        (f, c) =>
          skirt('#fffdf8', 318, 42) +
          frill(100, 298, 200, 298, 22, 9, 11, f) +
          frill(110, 276, 190, 276, 16, 8, 11, '#fff') +
          path('M118 190Q150 176 182 190L186 250Q150 264 114 250Z', '#fffdf8') +
          both(path('M122 187L142 192L138 250Q124 252 114 248L112 220Z', f)) +
          sleeveL(f) +
          both(line('M86 246L108 252', '#ffe27a', 5) + starAt(127, 224, 0.17)) +
          line('M116 262Q150 278 184 262', '#ffd35c', 4) +
          starAt(168, 278, 0.2) +
          bowOf(150, 204, 0.36, darker(c, 0.9)),
        'stage party',
        { dye: 8 },
      ),
      T(
        '하트 아이돌 세트',
        (f, c) =>
          path(
            'M120 254H180C204 270 222 300 226 318Q206 328 192 318Q172 334 150 322Q128 334 108 318Q94 328 74 318C78 300 96 270 120 254Z',
            f,
          ) +
          frill(92, 294, 208, 294, 20, 10, 11) +
          frill(106, 272, 194, 272, 14, 8, 10, darker(c, 0.92)) +
          bodice('#fffdf8', 254) +
          straps(f) +
          path('M128 206L150 226L172 206L176 252Q150 262 124 252Z', f) +
          both(
            path('M100 224Q112 222 120 230L108 262Q94 266 84 258Z', f) +
              frill(96, 224, 122, 232, -2, 3, 6),
          ) +
          bowOf(150, 214, 0.52, darker(c, 0.86)) +
          heartAt(150, 214, 0.14, '#fff'),
        'stage party',
        { dye: 1 },
      ),
      T(
        '행진 악단 옷',
        (f) =>
          trousers('#fffdf8') +
          both(line('M121 272V370', f.startsWith('#') ? f : '#6c93e4', 5)) +
          path('M116 190Q150 176 184 190L190 278Q168 288 150 270Q132 288 110 278Z', f) +
          sleeveL(f) +
          [206, 222, 238, 254]
            .map(
              (y) =>
                line(`M130 ${y}Q150 ${y + 7} 170 ${y}`, '#ffe27a', 4) +
                dot(130, y, 3, 3, '#fff3b8') +
                dot(170, y, 3, 3, '#fff3b8'),
            )
            .join('') +
          both(
            path('M96 196Q108 180 126 186L122 200Q108 198 98 206Z', '#ffd35c') +
              line('M100 206V214M107 203V211M114 201V209', '#ffd35c', 3) +
              line('M84 248L107 255', '#ffe27a', 4),
          ) +
          box(132, 178, 36, 12, 5, '#fff'),
        'stage party',
        { dye: 1 },
      ),
      T(
        '태권도 도복',
        (f, c) =>
          trousers('#fffdf8', 380, 6) +
          path('M116 190Q150 176 184 190L196 296Q150 312 104 296Z', '#fffdf8') +
          both(
            path(
              'M122 187C96 190 78 226 70 252Q88 270 106 260C114 240 122 228 128 214Z',
              '#fffdf8',
            ),
          ) +
          line('M134 184L150 212L166 184', '#3f3a48', 8) +
          path('M112 250Q150 262 188 250V263Q150 275 112 263Z', f) +
          path('M146 258L128 304L138 308L152 264L160 306L170 303L156 256Z', f) +
          line('M118 284Q112 290 110 300M182 284Q188 290 190 300', '#d8cfd8', 2.4) +
          line('M131 298L141 302', darker(c, 0.6), 2.4),
        'sport',
        { dye: 10 },
      ),
      T(
        '축구 유니폼',
        (f) =>
          trousers('#fffdf8', 316, 10) +
          path(torso, f) +
          sleeveS(f) +
          both(
            line('M93 224L115 229', '#fff', 5) +
              line('M108 270V312', f.startsWith('#') ? f : '#f26d6d', 4),
          ) +
          path('M134 185L150 204L166 185L160 182Q150 188 140 182Z', '#fff') +
          line('M140 222H160L148 252', '#fff', 7),
        'sport',
        { dye: 1 },
      ),
      T(
        '토끼 잠옷',
        (f) =>
          trousers(f, 380, 8) +
          path('M112 190Q150 172 188 190L194 290Q150 308 106 290Z', f) +
          sleeveL(f) +
          oval(150, 246, 27, 36, '#fff8f2') +
          both(
            path('M126 190C116 172 118 158 128 160C138 164 140 178 138 192Z', '#fff8f2') +
              heartAt(130, 356, 0.14, '#fff'),
          ) +
          line('M150 214V278', '#e9d6d0', 2.4) +
          [224, 244, 264].map((y) => heartAt(150, y, 0.1)).join(''),
        'sleep winter',
        { dye: 0 },
      ),
      T(
        '꼬마 해적',
        (f) =>
          path(
            'M116 252H184L190 338L182 332L174 342L166 332L156 340L150 296L144 340L134 332L126 342L118 332L110 338Z',
            '#7b5a50',
          ) +
          path(torso, '#fffdf8') +
          both(path('M122 187C98 184 82 214 84 244Q98 254 112 244Z', '#fffdf8')) +
          line('M118 214Q150 226 182 214M116 236Q150 248 184 236', '#e8606c', 6) +
          both(
            path('M120 188L140 193L136 268Q122 270 110 264L114 220Z', f) +
              dot(132, 228, 3, 3, '#ffd35c') +
              dot(131, 246, 3, 3, '#ffd35c'),
          ) +
          path('M110 254Q150 268 190 254V270Q150 284 110 270Z', '#ffcf54') +
          path('M176 266L196 310L182 306L176 318L166 270Z', '#ffcf54'),
        'beach magic party',
        { dye: 1 },
      ),
      T(
        '기사 갑옷',
        (f) =>
          trousers('#aab8c8', 378) +
          both(path('M116 318H148V346Q132 354 116 346Z', '#dfe7ef')) +
          skirt(f, 304, 30) +
          sleeveL('#aab8c8') +
          path('M114 194Q150 178 186 194L186 252Q150 270 114 252Z', '#e4ebf2') +
          line('M150 190V262M122 226Q150 238 178 226', '#a9b7c7', 2.6) +
          both(
            path('M94 210C92 188 112 178 128 188L124 216Q108 224 94 210Z', '#dfe7ef') +
              dot(108, 202, 2.6, 2.6, '#8fa3b3'),
          ) +
          heartAt(150, 222, 0.28) +
          belt('#ffd35c'),
        'magic',
        { dye: 7 },
      ),
      T(
        '꼬마 경찰관',
        (f, c) =>
          trousers(darker(c, 0.72)) +
          path(torso, f) +
          sleeveL(f) +
          collar(f) +
          path('M145 194H155L158 234L150 244L142 234Z', darker(c, 0.6)) +
          at(162, 208, 0.2, star) +
          box(120, 214, 18, 16, 3, f) +
          path('M112 252Q150 264 188 252V264Q150 276 112 264Z', '#4b3f49') +
          box(142, 254, 16, 14, 3, '#ffd35c') +
          both(line('M100 200L118 194', '#ffd35c', 4)),
        'work',
        { dye: 6 },
      ),
      T(
        '체크 리본 원피스',
        (f, c) =>
          sleeveL('#fffdf8') +
          path('M118 190Q150 178 182 190L180 240H120Z', '#fffdf8') +
          path(
            'M122 196H178L178 248C192 280 204 306 214 330Q150 350 86 330C96 306 108 280 122 248Z',
            f,
          ) +
          line('M108 274Q150 288 192 274M98 300Q150 316 202 300', '#ffffffa8', 5) +
          line('M132 200L120 330M150 200V338M168 200L180 330', '#ffffffa8', 5) +
          line('M120 250Q150 262 180 250', darker(c), 4) +
          collar() +
          bowOf(150, 202, 0.42, darker(c, 0.85)),
        'school picnic party',
        { dye: 1 },
      ),
      T(
        '꿀벌 옷',
        (f) =>
          trousers('#5b4a52') +
          both(
            path(
              'M122 187C100 190 92 218 82 260Q94 270 106 264C112 244 120 226 128 214Z',
              '#5b4a52',
            ),
          ) +
          path(
            'M114 194Q150 176 186 194C206 224 206 268 184 292Q150 308 116 292C94 268 94 224 114 194Z',
            f,
          ) +
          line(
            'M106 220Q150 236 194 220M101 246Q150 262 199 246M107 272Q150 288 193 272',
            '#5b4a52',
            11,
          ) +
          path('M130 184Q150 172 170 184L162 200Q150 206 138 200Z', '#fff'),
        'picnic magic',
        { dye: 3 },
      ),
    ],
  ],
  outer: [
    '겉옷',
    [
      T(
        '가디건',
        (f) =>
          both(
            path('M122 188L142 194L138 288Q122 290 110 284L114 220Z', f) +
              path('M122 187C100 190 92 218 82 260Q94 270 106 264C112 244 120 226 128 214Z', f) +
              dot(132, 232, 3, 3, '#fff') +
              dot(131, 256, 3, 3, '#fff'),
          ),
        'school picnic',
      ),
      T(
        '패딩 조끼',
        (f) =>
          both(
            path('M120 186L146 194V284Q126 292 106 282L110 220Z', f) +
              line('M112 216H146M109 240H146M107 264H146') +
              path('M124 184Q128 172 144 176L146 194L128 190Z', f),
          ),
        'winter camp sport',
      ),
      T(
        '떡볶이 코트',
        (f) =>
          both(
            path('M118 186L148 194V338Q120 346 98 334L110 220Z', f) +
              path('M122 185C98 190 88 220 78 260Q92 274 108 266C114 244 122 228 128 214Z', f) +
              path('M126 178Q138 172 150 182V198L122 194Z', '#fff6df') +
              box(108, 286, 26, 22, 4, f),
          ) + [220, 248, 276].map((y) => box(134, y, 32, 8, 4, '#a8744f')).join(''),
        'winter school',
      ),
      T(
        '청재킷',
        (f) =>
          both(
            path('M120 186L144 194L142 256Q124 262 112 254L114 220Z', f) +
              path('M122 187C100 190 92 218 82 260Q94 270 106 264C112 244 120 226 128 214Z', f) +
              path('M124 184L146 192L136 208L120 198Z', f) +
              box(118, 216, 18, 16, 3, f) +
              dot(139, 220, 2.6, 2.6, '#ffd35c') +
              dot(139, 240, 2.6, 2.6, '#ffd35c'),
          ),
        'picnic stage',
      ),
      T(
        '어깨 망토',
        (f) =>
          path(
            'M122 186Q150 176 178 186C204 206 214 246 214 262Q184 276 150 270Q116 276 86 262C86 246 96 206 122 186Z',
            f,
          ) +
          line('M88 252Q118 264 150 258Q182 264 212 252', '#fff', 5) +
          at(134, 180, 0.32, prop('bow')),
        'party winter magic',
      ),
      T(
        '탐험 조끼',
        (f, c) =>
          both(
            path('M122 188L142 194L140 278Q122 282 112 276L114 220Z', f) +
              box(116, 212, 20, 16, 3, darker(c, 0.9)) +
              box(115, 244, 22, 22, 3, darker(c, 0.9)),
          ),
        'camp work',
      ),
      T(
        '앞치마',
        (f) =>
          line('M130 206Q128 184 140 180M170 206Q172 184 160 180', '#fff', 5) +
          path('M128 204H172L188 256L192 336Q150 350 108 336L112 256Z', f) +
          box(128, 270, 44, 30, 8, '#fff') +
          at(140, 274, 0.2, heart),
        'cook work',
      ),
      T(
        '볼레로',
        (f) =>
          both(
            path('M124 186L144 194Q138 226 116 232Q108 206 124 186Z', f) +
              path('M124 187C98 180 84 204 90 222Q104 236 118 226Z', f),
          ) + at(139, 188, 0.22, prop('bow')),
        'party',
      ),
      T(
        '후드 집업',
        (f, c) =>
          path('M110 200C104 168 196 168 190 200Q168 214 150 200Q132 214 110 200Z', darker(c)) +
          both(
            path('M120 186L147 194L146 284Q124 290 108 282L112 220Z', f) +
              path('M122 187C98 190 90 218 80 260Q92 272 107 265C112 244 120 226 128 214Z', f) +
              path('M116 244L140 238V268H112Z', darker(c, 0.92)) +
              line('M138 196V222', '#fff', 3),
          ) +
          stitch('M150 200V282', '#fff'),
        'sport camp winter',
        { dye: 5 },
      ),
      T(
        '반짝 무대 재킷',
        (f) =>
          both(
            path('M120 186L143 193L138 252Q122 256 110 248L113 220Z', f) +
              path('M122 187C98 190 90 218 80 260Q92 272 107 265C112 244 120 226 128 214Z', f) +
              path('M122 184L146 193L132 226L122 206Z', '#fff') +
              line('M83 250L106 257', '#ffe27a', 5) +
              [
                [122, 236],
                [130, 244],
                [104, 214],
                [98, 232],
              ]
                .map(([x, y]) => gem(x, y, 3.4, '#fff'))
                .join(''),
          ),
        'stage party',
        { dye: 8 },
      ),
      T(
        '폭신 털 망토',
        (f) =>
          path(
            'M122 188Q150 178 178 188C206 206 220 262 224 300Q186 316 150 310Q114 316 76 300C80 262 94 206 122 188Z',
            f,
          ) +
          frill(76, 296, 224, 296, 24, 12, 9) +
          line('M150 200V310') +
          path(
            'M112 194Q110 180 124 182Q150 172 176 182Q190 180 188 194Q192 206 180 208Q170 216 160 208Q150 216 140 208Q130 216 120 208Q108 206 112 194Z',
            '#fff',
          ) +
          both(oval(142, 226, 7, 7, '#fff') + line('M146 210L142 220', ink, 2)),
        'winter party',
        { dye: 1 },
      ),
    ],
  ],
  socks: [
    '양말',
    [
      T('짧은 양말', (f) => both(path('M122 368H148L148 386H122Z', f)), 'sport picnic'),
      T(
        '무릎 양말',
        (f) => both(path('M120 326H149L148 388H122Z', f) + path('M119 324H150V334H119Z', '#fff')),
        'school',
      ),
      T(
        '줄무늬 양말',
        (f) =>
          both(
            path('M120 330H149L148 388H122Z', f) +
              line('M122 344H148M122 358H148M123 372H147', '#fff', 5),
          ),
        'party winter',
      ),
      T('스타킹', (f) => both(path('M118 270L122 388H148L149 280Z', f)), 'party winter stage'),
      T(
        '레그워머',
        (f, c) =>
          both(
            path('M116 336Q112 356 116 376H152Q156 356 152 336Z', f) +
              line('M126 340V372M134 340V374M142 340V372', darker(c), 2.4),
          ),
        'stage sport winter',
      ),
      T(
        '프릴 양말',
        (f) =>
          both(
            path('M122 360H148V388H122Z', f) +
              path(
                'M116 358Q121 350 126 356Q130 348 135 354Q140 348 144 356Q150 350 154 358Q150 368 144 364Q140 370 135 366Q130 370 126 364Q120 368 116 358Z',
                '#fff',
              ),
          ),
        'party picnic',
      ),
      T(
        '별 양말',
        (f) =>
          both(
            path('M120 332H149L148 388H122Z', f) +
              path('M119 330H150V340H119Z', '#fff') +
              starAt(134, 356, 0.15) +
              starAt(130, 376, 0.1),
          ),
        'party stage sleep',
        { dye: 7 },
      ),
      T(
        '레이스 무릎 양말',
        (f) =>
          both(
            path('M119 318H149L148 388H122Z', f) +
              frill(117, 310, 151, 310, 4, 5, 8) +
              bowOf(134, 322, 0.22),
          ),
        'party stage school',
        { dye: 11 },
      ),
    ],
  ],
  shoes: [
    '신발',
    [
      T(
        '운동화',
        (f) =>
          both(
            path('M118 380H150V400Q150 408 142 408H106Q98 406 102 396Q116 392 118 380Z', f) +
              path('M100 400H150V408Q126 414 102 410Z', '#fff') +
              line('M116 388L124 392M112 393L120 397', '#fff', 3),
          ),
        'sport picnic school camp',
      ),
      T(
        '구두',
        (f) =>
          both(
            path(
              'M104 394Q106 384 118 386Q132 396 148 386Q154 396 150 408H106Q98 404 104 394Z',
              f,
            ) +
              line('M116 382Q134 372 149 382') +
              dot(134, 378, 3, 3, '#ffe27a'),
          ),
        'school party',
      ),
      T(
        '겨울 부츠',
        (f) =>
          both(
            path('M116 350H152V404Q152 410 144 410H106Q98 408 102 396Q116 390 116 376Z', f) +
              path('M112 344H156V360H112Z', '#fff8ec'),
          ),
        'winter camp',
      ),
      T(
        '장화',
        (f) =>
          both(
            path('M116 342H152V404Q152 410 144 410H106Q98 408 102 396Q116 390 116 376Z', f) +
              line('M116 354H152', '#fff', 5) +
              sh('M122 362H128V388H122Z'),
          ),
        'rain',
      ),
      T(
        '샌들',
        (f) =>
          both(
            path('M104 402H152V410H104Z', f) +
              line('M112 402Q124 384 142 402M122 388L146 384', '#a8744f', 5),
          ),
        'beach picnic',
      ),
      T(
        '롤러스케이트',
        (f) =>
          both(
            path('M116 356H152V398H104Q100 390 110 386Q116 384 116 372Z', f) +
              line('M120 370H142M120 380H142', '#fff', 3) +
              box(102, 397, 50, 6, 2, '#fff') +
              [112, 127, 142].map((x) => oval(x, 408, 6, 6, '#ffd35c')).join(''),
          ),
        'sport stage',
      ),
      T(
        '곰돌이 슬리퍼',
        (f) =>
          both(
            path('M102 402Q102 382 126 382Q152 382 152 402Q152 410 126 410Q102 410 102 402Z', f) +
              oval(112, 382, 6, 6, f) +
              oval(140, 382, 6, 6, f) +
              dot(118, 394, 2, 2.6) +
              dot(134, 394, 2, 2.6) +
              dot(126, 399, 3, 2),
          ),
        'sleep',
      ),
      T(
        '발레 슈즈',
        (f) =>
          both(
            path('M106 398Q112 386 130 392L148 388Q152 400 148 408H112Q104 406 106 398Z', f) +
              line('M124 390L148 366M148 390L122 366', f.startsWith('#') ? f : '#ff9dbb', 5),
          ),
        'stage party',
      ),
      T(
        '유리 구두',
        () =>
          both(
            path(
              'M102 396Q106 384 120 392Q136 400 148 384Q154 392 151 409H143L141 402Q124 412 106 409Q98 406 102 396Z',
              '#d5f1ff',
            ) +
              heartAt(118, 393, 0.13) +
              sh('M108 398Q112 393 118 396L112 403Z', '#fff', 0.9),
          ),
        'party magic',
      ),
      T(
        '리본 부츠',
        (f) =>
          both(
            path('M115 340H152V404Q152 410 144 410H106Q98 408 102 396Q116 390 116 376Z', f) +
              frill(113, 336, 154, 336, 3, 5, 8) +
              line(
                'M124 356L144 366M144 356L124 366M124 370L144 380M144 370L124 380',
                '#fff',
                2.6,
              ) +
              bowOf(134, 352, 0.24),
          ),
        'stage party winter',
        { dye: 0 },
      ),
      T(
        '날개 운동화',
        (f) =>
          both(
            path('M108 378C88 378 84 364 88 356Q98 360 112 370Z', '#fff') +
              path('M116 366H151V400Q150 408 142 408H106Q98 406 102 394Q116 390 116 366Z', f) +
              path('M100 399H151V408Q126 414 102 410Z', '#fff') +
              line('M120 380L132 384M118 388L130 392', '#fff', 3) +
              starAt(141, 384, 0.14),
          ),
        'sport stage magic',
        { dye: 6 },
      ),
      T(
        '하트 구두',
        (f) =>
          both(
            path(
              'M104 394Q108 384 120 388Q134 396 149 384Q154 394 151 409H106Q98 404 104 394Z',
              f,
            ) +
              line('M118 381Q134 372 149 381', ink, 3) +
              heartAt(116, 392, 0.18, '#fff'),
          ),
        'party school',
        { dye: 1 },
      ),
    ],
  ],
  hat: [
    '모자',
    [
      T(
        '큰 리본',
        (f) => at(124, 20, 0.54, prop('bow').replaceAll('#ff7897', f).replaceAll('#ff8aa6', f)),
        'party picnic school',
      ),
      T(
        '꽃 화관',
        () =>
          [
            [92, 84],
            [106, 64],
            [128, 52],
            [150, 47],
            [172, 52],
            [194, 64],
            [208, 84],
          ]
            .map(([x, y], i) =>
              at(x - 14, y - 14, 0.28, i % 2 ? flower : flower.replaceAll('#fffdf8', '#ffb3cc')),
            )
            .join(''),
        'picnic party',
      ),
      T('왕관', () => at(112, 4, 0.76, prop('crown')), 'party stage'),
      T(
        '베레모',
        (f) =>
          path('M88 74C82 34 190 20 212 60C218 76 200 82 192 76Q140 62 96 84Z', f) +
          line('M156 34L160 24'),
        'school picnic',
      ),
      T(
        '야구모자',
        (f) =>
          path('M94 80C92 30 208 30 206 80Q150 64 94 80Z', f) +
          path('M90 84Q150 58 210 84Q218 98 204 98Q150 78 96 98Q82 98 90 84Z', f) +
          at(137, 40, 0.26, star),
        'sport beach',
      ),
      T(
        '방울 털모자',
        (f) =>
          path('M90 86C84 26 216 26 210 86Z', f) +
          path('M84 78Q150 64 216 78V96Q150 82 84 96Z', '#fff8ec') +
          oval(150, 32, 15, 14, '#fff8ec'),
        'winter camp',
      ),
      T('밀짚모자', () => at(76, -14, 1.48, prop('hat')), 'beach picnic'),
      T(
        '마법 모자',
        (f) =>
          path('M104 74Q132 36 134 2Q138 -14 160 -4L146 4Q162 40 196 74Z', f) +
          oval(150, 77, 72, 14, f) +
          at(134, 34, 0.3, star) +
          at(120, 58, 0.14, star),
        'magic',
      ),
      T(
        '요리사 모자',
        () =>
          path(
            'M108 56C84 50 88 18 114 22C122 0 178 0 186 22C212 18 216 50 192 56L188 82Q150 72 112 82Z',
            '#fffdf8',
          ) + line('M112 66Q150 56 188 66'),
        'cook work',
      ),
      T(
        '토끼 머리띠',
        (f) =>
          line('M92 92C92 40 208 40 208 92', f.startsWith('#') ? f : '#ff9dbb', 8) +
          both(
            path('M116 58C96 14 104 -10 118 -8C134 0 138 32 136 50Z', '#fff') +
              path('M121 46C110 18 112 4 119 6C127 14 128 32 128 44Z', '#ffc3cb'),
          ),
        'party magic',
      ),
      T(
        '헤드폰',
        (f) =>
          line('M82 116C76 34 224 34 218 116', ink, 14) +
          line('M82 116C76 34 224 34 218 116', f.startsWith('#') ? f : '#8fd0f6', 8) +
          both(box(68, 98, 24, 42, 11, f)),
        'stage',
      ),
      T(
        '생일 고깔',
        (f) =>
          path('M116 66L150 -10L184 66Q150 78 116 66Z', f) +
          oval(150, -8, 10, 9, '#ffe27a') +
          line('M130 40L166 26M122 58L178 44', '#fff', 5),
        'party',
      ),
      T(
        '안전모',
        (f) =>
          path('M92 84C88 28 212 28 208 84Z', f) +
          path('M138 36Q150 26 162 36V84H138Z', '#fff') +
          path('M82 80H218Q222 92 210 94H90Q78 92 82 80Z', f),
        'work',
      ),
      T(
        '비옷 모자',
        (f) =>
          path('M96 76C94 34 206 34 204 76Z', f) +
          path('M76 84Q96 62 150 62Q204 62 224 84Q226 100 208 96Q150 78 92 96Q74 100 76 84Z', f) +
          line('M100 64Q150 50 200 64', '#fff', 5),
        'rain',
      ),
      T(
        '유리 헬멧',
        () =>
          `<g class="sh"><ellipse cx="150" cy="112" rx="92" ry="86" fill="#cfefff55" stroke="#8fb8d8" stroke-width="5"/></g>` +
          sh('M84 88C90 62 108 48 122 44C108 58 98 76 96 98C86 100 82 96 84 88Z') +
          path('M104 182Q150 200 196 182L202 194Q150 214 98 194Z', '#dce8f2'),
        'space',
      ),
      T(
        '티아라',
        () =>
          path(
            'M98 78Q100 58 112 62L118 44L130 56L138 34L150 48L162 34L170 56L182 44L188 62Q200 58 202 78Q150 54 98 78Z',
            '#ffe08a',
          ) +
          heartAt(150, 50, 0.2) +
          both(
            oval(138, 32, 4, 4, '#fffaf2') +
              oval(118, 43, 3.6, 3.6, '#fffaf2') +
              gem(127, 62, 4, '#8fd0f6'),
          ),
        'party stage',
      ),
      T(
        '유니콘 머리띠',
        (f, c) =>
          line('M90 96C90 38 210 38 210 96', c, 8) +
          path('M138 56L150 -8L162 56Q150 62 138 56Z', '#ffe9a8') +
          line('M140 42L160 34M143 26L157 20M146 10L154 6', '#f0b94a', 3) +
          both(
            path('M104 62C92 40 96 22 104 18C118 26 126 40 126 54Z', '#fff') +
              path('M106 54C100 40 101 32 105 28C113 34 117 42 118 50Z', '#ffc3cb') +
              at(120, 46, 0.2, flower),
          ),
        'magic party',
        { dye: 8 },
      ),
      T(
        '고양이 귀 머리띠',
        (f, c) =>
          line('M90 98C90 40 210 40 210 98', c, 8) +
          both(
            path('M96 66L94 18Q98 12 104 16L136 46Z', f) +
              path('M104 54L103 30L121 45Z', '#ffc3cb'),
          ),
        'party stage',
        { dye: 10 },
      ),
      T(
        '해적 모자',
        (f, c) =>
          path(
            'M70 78C84 60 96 30 120 26Q150 4 180 26C204 30 216 60 230 78Q218 90 200 82Q150 66 100 82Q82 90 70 78Z',
            c === '#fffdf8' ? f : darker(c, 0.62),
          ) +
          stitch('M84 76Q100 62 150 60Q200 62 216 76', '#ffe27a') +
          heartAt(150, 42, 0.26, '#fff') +
          line('M132 58L168 50M132 50L168 58', '#fff', 3),
        'magic beach party',
        { dye: 7 },
      ),
      T(
        '해바라기 핀',
        () =>
          Array.from({ length: 10 }, (_, i) =>
            disc(196, 58, 7, 15, '#ffcb3f', `transform="rotate(${i * 36} 196 76)"`),
          ).join('') + oval(196, 76, 12, 12, '#9a6440'),
        'picnic beach',
      ),
      T(
        '더듬이 머리띠',
        (f, c) =>
          line('M90 96C90 38 210 38 210 96', c, 8) +
          both(line('M130 52Q122 24 108 12', ink, 3.4) + starAt(104, 6, 0.3)),
        'magic picnic',
        { dye: 3 },
      ),
      T('양쪽 리본', (f, c) => both(bowOf(98, 62, 0.5, c)), 'party stage school', { dye: 0 }),
    ],
  ],
  face: [
    '얼굴',
    [
      T(
        '동그란 안경',
        (f) =>
          `<g fill="#ffffff55" stroke="${f.startsWith('#') ? f : '#6c93e4'}" stroke-width="5"><circle cx="121" cy="128" r="19"/><circle cx="179" cy="128" r="19"/><path fill="none" d="M140 126Q150 120 160 126M102 124L90 118M198 124L210 118"/></g>`,
        'school work',
      ),
      T(
        '하트 안경',
        (f) =>
          both(
            at(98, 104, 0.46, heart.replace(/#ff8194/, f.startsWith('#') ? f + 'bb' : '#ff9dbbbb')),
          ) + line('M142 122H158'),
        'party stage beach',
      ),
      T(
        '선글라스',
        () =>
          both(
            path('M98 116H142Q144 142 122 144Q100 142 98 116Z', '#4b3a4e') +
              sh('M106 122H116L108 134Z'),
          ) + line('M142 120H158M98 118L88 114M202 118L212 114'),
        'beach stage',
      ),
      T('별 볼 스티커', () => both(at(98, 136, 0.18, star)), 'stage party'),
      T('하트 볼 스티커', () => both(at(98, 136, 0.18, heart)), 'party picnic'),
      T(
        '주근깨',
        () =>
          both(
            [
              [102, 140],
              [110, 146],
              [112, 137],
            ]
              .map(([x, y]) => dot(x, y, 2, 2, '#b06b46'))
              .join(''),
          ),
        'picnic',
      ),
      T(
        '탐험 고글',
        (f) =>
          path('M84 74Q150 50 216 74L214 88Q150 64 86 88Z', '#8d5f45') +
          both(oval(126, 74, 20, 17, f) + oval(126, 74, 13, 11, '#d7f3ff')),
        'camp magic space',
      ),
      T(
        '콧수염',
        () =>
          path(
            'M150 146C140 136 120 142 110 150C124 160 142 158 150 150C158 158 176 160 190 150C180 142 160 136 150 146Z',
            '#6a4a3c',
          ),
        'party stage',
      ),
      T(
        '별 안경',
        (f, c) =>
          both(at(97, 109, 0.5, star.replace('#ffdc62', c + 'aa'))) +
          line('M143 132Q150 128 157 132M100 126L89 122M200 126L211 122', ink, 3),
        'stage party',
        { dye: 3 },
      ),
      T(
        '반짝 보석 스티커',
        () =>
          both(
            gem(106, 150, 4.4, '#8fd0f6') +
              gem(98, 142, 3, '#ff9dbb') +
              gem(115, 157, 3, '#ffe27a'),
          ),
        'stage party magic',
      ),
      T(
        '고양이 수염',
        () =>
          both(line('M108 146L82 140M108 152L80 153M109 158L84 166', ink, 2.4)) +
          flat('M145 146H155L150 152Z', '#ff8a9a'),
        'party magic',
      ),
    ],
  ],
  neck: [
    '목',
    [
      T(
        '목도리',
        (f, c) =>
          path('M112 178Q150 200 188 178Q196 194 186 202Q150 218 114 202Q104 194 112 178Z', f) +
          path('M160 200L186 196L194 252L170 256Z', f) +
          line('M170 246L192 242', darker(c), 4),
        'winter camp',
      ),
      T(
        '진주 목걸이',
        () =>
          [
            [122, 190],
            [130, 197],
            [139, 202],
            [150, 204],
            [161, 202],
            [170, 197],
            [178, 190],
          ]
            .map(([x, y]) => oval(x, y, 5, 5, '#fffaf2'))
            .join(''),
        'party',
      ),
      T(
        '하트 목걸이',
        () => line('M122 188Q150 226 178 188', '#ffc83f', 3) + at(139, 203, 0.22, heart),
        'party stage',
      ),
      T(
        '나비넥타이',
        (f) => path('M150 194L126 182V210ZM150 194L174 182V210Z', f) + oval(150, 195, 6, 7, f),
        'party school stage',
      ),
      T(
        '삼각 스카프',
        (f) =>
          path('M116 184Q150 200 184 184L186 192L152 228L114 192Z', f) +
          oval(150, 200, 6, 5, '#ffe27a'),
        'camp picnic',
      ),
      T(
        '금메달',
        () =>
          line('M126 186L150 226L174 186', '#6c93e4', 6) +
          oval(150, 236, 15, 15, '#ffd35c') +
          at(141, 227, 0.18, star),
        'sport',
      ),
      T(
        '방울',
        (f) =>
          line('M114 186Q150 206 186 186', ink, 11) +
          line('M114 186Q150 206 186 186', f.startsWith('#') ? f : '#f26d6d', 6) +
          oval(150, 204, 9, 9, '#ffd35c') +
          dot(150, 207, 2),
        'picnic sleep',
      ),
      T(
        '꽃 목걸이',
        () =>
          [
            [116, 192],
            [124, 208],
            [136, 220],
            [150, 224],
            [164, 220],
            [176, 208],
            [184, 192],
          ]
            .map(([x, y], i) =>
              at(
                x - 11,
                y - 11,
                0.22,
                flower.replaceAll('#fffdf8', ['#ffb3cc', '#fff3a8', '#b7e3ff'][i % 3]),
              ),
            )
            .join(''),
        'beach party',
      ),
      T('큰 리본 타이', (f, c) => bowOf(150, 206, 0.62, c), 'stage school party', { dye: 1 }),
      T(
        '별 목걸이',
        () =>
          line('M120 188Q150 232 180 188', '#f3b93a', 3) +
          starAt(150, 214, 0.26) +
          both(oval(130, 201, 3.4, 3.4, '#fffaf2')),
        'stage magic',
      ),
    ],
  ],
  back: [
    '등',
    [
      T(
        '나비 날개',
        (f) =>
          both(
            path('M144 212C116 126 20 92 2 136C-8 190 48 238 140 238Z', f) +
              path('M142 236C90 232 40 262 58 304C82 336 132 300 148 248Z', '#ffe7a8') +
              oval(44, 158, 17, 16, '#fff') +
              oval(84, 194, 10, 9, '#fff') +
              oval(86, 280, 11, 10, '#fff'),
          ),
        'magic party',
        { over: 1 },
      ),
      T(
        '천사 날개',
        () =>
          both(
            path(
              'M142 220C118 150 44 104 -6 128Q-14 150 10 160Q-8 170 2 186Q18 198 36 194Q24 208 38 220Q54 228 70 220Q66 238 86 242Q116 246 144 238Z',
              '#fffdf8',
            ) +
              line(
                'M22 150Q70 156 112 200M46 186Q80 190 116 216M78 214Q100 216 124 228',
                '#d9d2ea',
                2.6,
              ),
          ),
        'magic party',
        { over: 1 },
      ),
      T(
        '책가방',
        (f, c) =>
          both(box(56, 232, 26, 44, 9, darker(c, 0.9))) +
          path(
            'M72 206Q74 186 96 186H204Q226 186 228 206V280Q226 294 210 294H90Q74 294 72 280Z',
            f,
          ),
        'school camp',
        {
          dye: 7,
          front: (f) =>
            both(
              flat('M122 187L134 185Q134 216 124 250L113 248Q122 216 122 187Z', f) +
                stitch('M128 192Q128 218 119 244') +
                box(114, 226, 12, 9, 2, '#ffd35c'),
            ),
        },
      ),
      T(
        '긴 망토',
        (f, c) =>
          path(
            'M120 186Q150 196 180 186C216 236 244 316 252 372Q200 392 150 380Q100 392 48 372C56 316 84 236 120 186Z',
            f,
          ) + line('M84 270Q68 320 64 370M216 270Q232 320 236 370', darker(c), 2.6),
        'magic stage party',
        {
          dye: 1,
          front: (f) =>
            path('M118 186Q150 204 182 186L184 196Q150 216 116 196Z', f) +
            gem(150, 204, 7, '#ffe27a'),
        },
      ),
      T(
        '풍선 다발',
        () =>
          line('M208 272L236 96M208 272L268 74M208 272L286 122', ink, 2) +
          at(212, 6, 0.86, prop('balloon').replaceAll('#ff8fab', '#ffd968')) +
          at(238, -34, 0.86, prop('balloon').replaceAll('#ff8fab', '#8fd0f6')) +
          at(252, 34, 0.86, prop('balloon')),
        'party picnic',
        { over: 1 },
      ),
      T(
        '로켓 배낭',
        (f) =>
          both(
            path('M56 296Q50 334 68 352Q90 330 84 296Z', '#ff9f45') +
              path('M62 296Q60 318 69 330Q80 316 78 296Z', '#ffe27a') +
              path('M44 206Q46 170 70 158Q94 170 96 206V286H44Z', f) +
              path('M48 284H92L98 300H42Z', '#6a5650') +
              oval(70, 212, 12, 12, '#d7f3ff'),
          ) + path('M92 200H208V262H92Z', '#8d7f8a'),
        'space magic',
        {
          dye: 1,
          front: () =>
            both(flat('M121 187L133 185Q134 218 124 254L112 252Q122 218 121 187Z', '#6a5650')) +
            box(136, 226, 28, 18, 5, '#ffd35c') +
            line('M126 236H136M164 236H174', '#6a5650', 7),
        },
      ),
      T(
        '요정 날개',
        (f) =>
          both(
            path('M142 214C118 140 52 76 14 94C-6 140 50 220 138 236Z', f) +
              path('M142 236C92 226 34 262 40 292C66 316 124 278 146 246Z', '#e9deff') +
              line(
                'M130 214Q84 160 36 116M126 226Q82 206 44 172M126 246Q88 256 60 284',
                '#ffffff',
                2.6,
              ) +
              dot(52, 128, 4, 4, '#fff') +
              dot(78, 168, 3, 3, '#fff'),
          ),
        'magic',
        { dye: 5, over: 1 },
      ),
      T(
        '무지개 날개',
        () =>
          both(
            path('M140 214C116 150 40 112 -4 134C-10 190 50 236 140 238Z', '#ffb7cd') +
              path(
                'M140 218C120 170 62 138 22 152C22 194 66 228 140 236Z',
                '#ffe08a',
                'stroke-width="2"',
              ) +
              path(
                'M140 222C124 186 84 164 50 172C54 202 88 226 140 234Z',
                '#9fe0c0',
                'stroke-width="2"',
              ) +
              path('M140 238C96 232 44 258 48 292C70 322 124 292 146 248Z', '#c9b4fb'),
          ),
        'magic party stage',
        { over: 1 },
      ),
      T(
        '큰 등 리본',
        (f, c) =>
          both(
            path('M150 232C112 186 36 176 24 206C16 240 38 284 62 288C96 288 132 260 150 240Z', f) +
              path('M146 244L92 372L112 362L124 380L152 256Z', darker(c, 0.9)) +
              line('M140 236Q90 224 50 230', darker(c), 2.6),
          ),
        'party stage',
        { dye: 0, over: 1 },
      ),
      T(
        '공룡 꼬리',
        (f, c) =>
          path(
            'M168 250C214 254 252 286 284 268C290 300 262 332 224 328C194 324 176 306 162 286Z',
            f,
          ) +
          [
            [204, 262, 10],
            [226, 276, 24],
            [250, 280, 14],
          ]
            .map(
              ([x, y, r]) =>
                `<g transform="translate(${x} ${y}) rotate(${r})">${flat('M-9 4L0 -14L9 4Z', '#ffe27a')}</g>`,
            )
            .join('') +
          line('M190 310Q220 318 244 310', darker(c), 2.4),
        'magic sleep',
        { dye: 4 },
      ),
    ],
  ],
  hand: [
    '소품',
    [
      T(
        '풍선',
        () =>
          line('M92 274Q56 226 30 178', ink, 2.4) +
          at(-24, 84, 1.04, prop('balloon').replace(/<path d="M50 70[^>]+>/, '')),
        'party picnic',
      ),
      T('곰인형', () => hold('teddy', 84, 62, 1.02), 'sleep picnic'),
      T('아이스크림', () => hold('icecream', 50, 78, 0.86), 'beach picnic'),
      T(
        '우산',
        (f) =>
          line('M98 300L34 70', ink, 8) +
          line('M98 300L34 70', '#ffd35c', 3.6) +
          line('M98 300Q104 316 92 318', ink, 8) +
          `<g transform="translate(37 72) rotate(-16) scale(.88)">${path('M-74 8C-70 -68 70 -68 74 8Q61 -7 49 8Q37 -9 25 8Q12 -9 0 8Q-12 -9 -25 8Q-37 -9 -49 8Q-61 -7 -74 8Z', f)}${line('M0 -48Q-24 -26 -25 6M0 -48Q24 -26 25 6M0 -48V-60', ink, 2.6)}</g>`,
        'rain',
        { dye: 1, tint: 1 },
      ),
      T('그림책', () => hold('book', 86, 56, 0.9), 'school sleep'),
      T('손가방', () => hold('backpack', 50, 4, 0.7), 'school picnic'),
      T('물뿌리개', () => hold('wateringcan', 90, 60, 0.92), 'work picnic'),
      T('랜턴', () => hold('lantern', 50, 6, 0.8), 'camp'),
      T('모래 양동이', () => hold('bucket', 50, 16, 0.76), 'beach'),
      T('기타', () => at(66, 178, 1.34, prop('guitar')), 'stage camp', { grip: [116, 262] }),
      T('공', () => hold('ball', 78, 46, 0.9), 'sport beach'),
      T('카메라', () => hold('camera', 86, 62, 0.8), 'camp picnic'),
      T('컵케이크', () => hold('cupcake', 50, 82, 0.8), 'party cook'),
      T('선물', () => hold('gift', 84, 70, 0.9), 'party holiday'),
      T('큰 숟가락', () => hold('spoon', 26, 78, 1.25, -1), 'cook'),
      T('자명종', () => hold('clock', 86, 58, 0.82), 'sleep'),
      T(
        '마이크',
        (f) =>
          `<g transform="translate(92 274) rotate(-18) scale(1.35) translate(-28 -56)">${flat('M22 34H34L31 74H25Z', '#5b4a52') + oval(28, 22, 13, 15, '#dfe6ec') + line('M16 22H40M22 10L34 34M34 10L22 34', '#8fa3b3', 2) + flat('M20 34H36V42H20Z', f)}</g>`,
        'stage',
        { dye: 0, tint: 1 },
      ),
      T(
        '요술봉',
        (f, c) =>
          line('M104 312L62 196', ink, 10) +
          line('M104 312L62 196', c, 5.6) +
          bowOf(66, 206, 0.3, c) +
          starAt(54, 170, 0.68) +
          sh('M40 164Q46 154 54 156L46 168Z', '#fff', 0.8),
        'magic party',
        { dye: 0, tint: 1 },
      ),
      T(
        '꽃다발',
        () =>
          at(40, 186, 0.5, flower) +
          at(74, 188, 0.48, prop('rose')) +
          at(56, 168, 0.5, prop('tulip')) +
          at(28, 208, 0.36, flower.replaceAll('#fffdf8', '#ffd3e2')) +
          path('M52 226H120L98 300H84Z', '#fff0f4') +
          bowOf(92, 268, 0.4),
        'party holiday',
      ),
      T(
        '솜사탕',
        (f) =>
          line('M96 310L80 226', ink, 7) +
          line('M96 310L80 226', '#fff3df', 3.4) +
          path(
            'M80 236C52 246 32 228 42 210C24 200 34 172 54 176C58 154 92 150 98 172C122 168 132 196 116 208C124 230 102 244 80 236Z',
            f,
          ) +
          line('M58 200Q74 190 82 204Q92 216 104 202', '#ffffffb0', 4),
        'party picnic',
        { dye: 0, tint: 1 },
      ),
      T(
        '응원 술',
        (f, c) =>
          Array.from({ length: 14 }, (_, i) => {
            const a = (i / 14) * Math.PI * 2
            return flat(
              `M92 262L${Math.round(92 + Math.cos(a) * 46)} ${Math.round(262 + Math.sin(a) * 42)}L${Math.round(92 + Math.cos(a + 0.34) * 40)} ${Math.round(262 + Math.sin(a + 0.34) * 37)}Z`,
              i % 2 ? '#fff' : f,
            )
          }).join('') + oval(92, 262, 13, 12, darker(c, 0.92)),
        'sport stage',
        { dye: 1, tint: 1 },
      ),
      T(
        '바람개비',
        (f) =>
          line('M100 314L66 196', ink, 7) +
          line('M100 314L66 196', '#fff', 3.2) +
          [0, 90, 180, 270]
            .map(
              (r, i) =>
                `<g transform="rotate(${r} 64 190)">${flat('M64 190V146Q92 150 96 172Z', i % 2 ? '#ffe27a' : f)}</g>`,
            )
            .join('') +
          oval(64, 190, 6, 6, '#fff'),
        'picnic beach',
        { dye: 6, tint: 1 },
      ),
      T(
        '하트 요술봉',
        (f, c) =>
          line('M104 312L64 200', ink, 10) +
          line('M104 312L64 200', '#ffe08a', 5.6) +
          path(
            'M58 214C20 204 20 176 34 178Q48 182 60 200Q70 184 84 182C98 184 92 208 58 214Z',
            '#fff',
          ) +
          heartAt(56, 172, 0.62, c) +
          sh('M36 164Q40 152 50 154L42 168Z', '#fff', 0.8),
        'magic stage party',
        { dye: 0, tint: 1 },
      ),
    ],
  ],
}
export const slots = Object.keys(closet)
export const movable = ['hat', 'face', 'neck', 'back', 'hand']
const layers = ['socks', 'shoes', 'bottom', 'top', 'suit', 'outer', 'neck']

// outfit: { who, skin, look, mouth, hair, hairDye, wear: { slot: [번호, 색, 무늬, dx, dy, 크기] } }
export const blank = () => ({
  who: 'kid',
  skin: 0,
  look: 'round',
  mouth: 0,
  hair: 0,
  hairDye: 0,
  iris: 0,
  wear: { top: [12, 0, 0], bottom: [10, 8, 0], socks: [7, 11, 0], shoes: [11, 0, 0] },
})
// 옷마다 처음 보여 줄 색
const firstDye = {
  '발레 튀튀': 0,
  '풍선 치마': 8,
  '셔츠와 넥타이': 6,
  주름치마: 7,
  야구모자: 7,
  '토끼 머리띠': 0,
  레그워머: 8,
  '어깨 망토': 1,
  '멜빵 치마': 3,
  '삼각 스카프': 1,
  '줄무늬 양말': 1,
  '긴 바지': 7,
  '노란 비옷': 3,
  '비옷 모자': 3,
  '별밤 드레스': 7,
  장화: 3,
}
export const dyeOf = (slot, i) => {
  const g = closet[slot][1][i]
  return g.dye ?? firstDye[g.name] ?? (i * 5 + 1) % dyes.length
}
// 색을 바꿀 수 있는 옷인지: 소품은 표시한 것만
export const dyeable = (slot, i) => slot !== 'hand' || Boolean(closet.hand[1][i].tint)
const centers = {
  hat: [150, 60],
  face: [150, 128],
  neck: [150, 200],
  back: [150, 220],
  hand: [92, 268],
}
export const placeOf = (slot, [, , , dx = 0, dy = 0, k = 1]) => {
  const [x, y] = centers[slot] || [150, 220]
  return `translate(${x + dx} ${y + dy}) scale(${k}) translate(${-x} ${-y})`
}
function garment(slot, worn, part = 'draw') {
  const [i, c = 0, p = 0, dx = 0, dy = 0, k = 1] = worn
  const item = closet[slot][1][i]
  if (!item?.[part]) return ''
  const color = dyes[c][1],
    { fill, defs } = cloth(color, p)
  const moved = dx || dy || k !== 1
  // 자리를 옮긴 가방은 어깨끈을 떼어 냅니다.
  if (part === 'front' && moved) return ''
  return `<g data-slot="${slot}" ${part === 'front' ? 'class="strap"' : ''} ${moved ? `transform="${placeOf(slot, worn)}"` : ''}>${defs}${item[part](fill, color)}</g>`
}
// 머리는 크게, 몸은 작게. 옮긴 거리를 계산할 때도 같은 배율을 씁니다.
export const zoomOf = (slot) => (slot === 'hat' || slot === 'face' ? 1.24 : 0.88)
const big = (s) => `<g transform="translate(150 180) scale(1.24) translate(-150 -180)">${s}</g>`
const small = (s) => `<g transform="translate(150 176) scale(.88) translate(-150 -180)">${s}</g>`
const arm = (skin, paws = '') =>
  path(
    'M122 188C102 192 94 218 86 252C81 260 77 268 80 277C84 287 95 288 100 280C104 274 103 268 108 258C114 240 122 228 130 214Z',
    skin,
  ) + (paws || line('M88 285Q90 280 90 276M94 286Q96 281 95 277', ink, 1.8))
// 물건을 쥔 손
const fist = (skin, [x, y] = [92, 274]) =>
  `<g class="fist" transform="translate(${x - 92} ${y - 274})">${flat('M81 270Q84 261 94 263Q105 265 104 276Q102 287 91 286Q79 283 81 270Z', skin)}${line('M83 271H93M82 277H92', ink, 1.8)}</g>`
export function drawDoll(o) {
  const pet = animal[o.who]
  const skin = pet ? pet.skin : skins[o.skin]
  const hair = hairDyes[o.hairDye][1],
    style = hairs[o.hair]
  const wear = (slot, part) => (o.wear[slot] ? garment(slot, o.wear[slot], part) : '')
  const bare = !o.wear.suit && !o.wear.top,
    bottomless = !o.wear.suit && !o.wear.bottom
  const body =
    both(
      path(
        'M118 262C116 300 120 330 123 356C125 374 122 384 112 391C101 397 101 409 112 409H142C150 409 150 401 149 391C147 370 150 340 151 284Z',
        skin,
      ),
    ) +
    both(arm(skin, pet?.paws)) +
    path('M138 168H162V190H138Z', darker(skin, 0.92), 'stroke="none" class="sh"') +
    path('M120 190Q150 180 180 190L184 270Q150 290 116 270Z', skin) +
    (pet
      ? pet.mark || oval(150, 236, 20, 28, '#fff8ea', 'class="sh" stroke="none"')
      : both(dot(134, 332, 6, 3.4, '#ff8f9c40'))) +
    // 옷을 모두 벗겨도 속옷은 남습니다.
    (!pet && bare
      ? path('M124 194L135 207Q150 215 165 207L176 194L184 264Q150 274 116 264Z', '#fff4f8') +
        stitch('M136 212Q150 220 164 212', '#ff9dbb') +
        bowOf(150, 214, 0.16)
      : '') +
    (!pet && bottomless
      ? path('M115 256Q150 266 185 256L188 292Q168 302 152 288H148Q132 302 112 292Z', '#fff4f8') +
        stitch('M116 288Q132 296 146 284M154 284Q168 296 184 288', '#ff9dbb')
      : '')
  const skull = pet
    ? pet.head(o.look)
    : both(oval(87, 134, 10, 12, skin)) +
      path(faceShape, skin) +
      blush +
      pair(kidEyes(irises[o.iris || 0]), o.look) +
      line('M110 104Q120 98 131 103M169 103Q180 98 190 104', darker(hair, 0.72), 3) +
      line('M148 148Q150 150 152 148', darker(skin, 0.72), 2.4) +
      mouths[o.mouth]
  const over = layers.map((slot) => wear(slot)).join('')
  // 날개처럼 큰 것은 긴 머리에 가리지 않게 뒷머리보다 앞에 놓습니다.
  const wide = o.wear.back && closet.back[1][o.wear.back[0]]?.over
  const behind = small(wear('back')),
    held = o.wear.hand
  const grip =
    held && !held[3] && !held[4] && (held[5] ?? 1) === 1
      ? fist(skin, closet.hand[1][held[0]]?.grip)
      : ''
  return (
    (wide ? '' : behind) +
    big(pet ? '' : style[2](hair)) +
    (wide ? behind : '') +
    small((pet?.back || '') + body + over + wear('back', 'front')) +
    big(skull + (pet ? '' : style[1](hair)) + wear('face') + wear('hat')) +
    small(wear('hand') + grip)
  )
}
export const dollSvg = (o, view = '-6 -62 312 448') => svg(drawDoll(o), view, 2.6)
export function garmentIcon(slot, i, c = 0, p = 0) {
  const views = {
    top: '70 168 160 128',
    bottom: '50 206 200 190',
    suit: '46 162 208 232',
    outer: '70 164 160 188',
    socks: '100 262 100 136',
    shoes: '88 336 124 84',
    hat: '64 -28 172 150',
    face: '76 40 148 128',
    neck: '94 166 112 100',
    back: '8 -20 288 400',
    hand: '-10 130 170 210',
  }
  return svg(
    garment(slot, [i, c, p]),
    views[slot],
    slot === 'shoes' || slot === 'socks' ? 2.4 : 3.6,
  )
}
export const animalHead = (id, look = 'round') => animal[id].head(look)
export const headIcon = (id, look) =>
  svg(
    id === 'kid' ? drawDoll({ ...blank(), hair: 2 }) : animal[id].head(look || 'round'),
    id === 'kid' ? '40 0 220 210' : '50 -10 200 196',
    3.6,
  )
export const hairIcon = (i, c) =>
  svg(
    hairs[i][2](hairDyes[c][1]) + path(faceShape, '#ffe6d3') + hairs[i][1](hairDyes[c][1]),
    '10 0 280 300',
    4,
  )

export function randomOutfit(who) {
  const r = (n) => Math.floor(Math.random() * n)
  const o = {
    ...blank(),
    who: who ?? friends[r(friends.length)][0],
    skin: r(skins.length),
    look: looks[r(looks.length)][0],
    mouth: r(mouths.length),
    iris: r(irises.length),
    hair: r(hairs.length),
    hairDye: r(hairDyes.length),
    wear: {},
  }
  const palette = [r(12), r(12), r(12)]
  const put = (slot, p = 1) => {
    if (Math.random() < p)
      o.wear[slot] = [
        r(closet[slot][1].length),
        palette[r(3)],
        Math.random() < 0.4 ? r(prints.length) : 0,
      ]
  }
  if (Math.random() < 0.45) put('suit')
  else {
    put('top')
    put('bottom')
    put('outer', 0.3)
  }
  put('socks', 0.5)
  put('shoes')
  put('hat', 0.6)
  put('face', 0.25)
  put('neck', 0.35)
  put('back', 0.2)
  put('hand', 0.55)
  return o
}
