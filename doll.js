// 옷입히기 인형. 300 × 440 좌표에 그리며, 모든 친구가 같은 몸을 써서 옷이 서로 맞습니다.
import { path, oval, box, at, ink, svg, star, heart, flower } from './art.js'
import { sh, dot, line, art as prop } from './props.js'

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
let serial = 0
// 옷감 무늬. 저장한 그림에도 남도록 각 옷 안에 넣습니다.
function cloth(color, print) {
  if (!print) return { fill: color, defs: '' }
  const id = 'cloth' + ++serial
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
const eyeStyles = {
  round: (x) =>
    dot(x, 128, 7.5, 9.5) +
    dot(x - 2.4, 124, 2.8, 3.2, '#fff') +
    dot(x + 2.6, 131, 1.5, 1.6, '#fff'),
  smile: (x) => line(`M${x - 9} 131Q${x} 119 ${x + 9} 131`, ink, 4),
  star: (x) =>
    dot(x, 128, 9, 10.5) +
    `<g class="sh" stroke="none">${at(x - 6, 120, 0.12, star.replace(/#ffdc62/, '#fff'))}</g>`,
  sleepy: (x) =>
    line(
      `M${x - 9} 126Q${x} 134 ${x + 9} 126M${x - 7} 131l-3 4M${x} 133v4M${x + 7} 131l3 4`,
      ink,
      3.4,
    ),
}
export const looks = [
  ['round', '동그란 눈'],
  ['smile', '웃는 눈'],
  ['star', '반짝 눈'],
  ['sleepy', '졸린 눈'],
]
const mouths = [
  line('M141 147Q150 157 159 147'),
  path('M139 145H161Q160 160 150 160Q140 160 139 145Z', '#f27a7f') + dot(150, 156, 5, 3, '#ffb0b0'),
  line('M144 149Q150 153 156 149'),
  dot(150, 150, 3.6, 4.4, '#e77b7b'),
]
const cheeks = dot(108, 144, 10, 6.5, '#ff9c9c70') + dot(192, 144, 10, 6.5, '#ff9c9c70')
const eyes = (look) => eyeStyles[look](122) + eyeStyles[look](178)
const muzzle = (nose, mouth, c = '#fff8ee') =>
  oval(150, 147, 22, 15, c, 'class="sh" stroke="none"') + nose + mouth
const w = line('M150 146V151M140 150Q145 157 150 151Q155 157 160 150')

const headShape =
  'M88 122C86 78 112 58 150 58C188 58 214 78 212 122C212 160 186 176 150 176C114 176 88 160 88 122Z'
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
      const open = look === 'round' || look === 'star'
      const eye = (x) =>
        open
          ? oval(x, 112, 19, 20, '#f0b45f') +
            dot(x, 112, 9.5, 16) +
            dot(x - 4, 104, 5, 5.6, '#fff') +
            dot(x + 4, 120, 2.6, 2.8, '#fff') +
            (look === 'star'
              ? `<g class="sh" stroke="none">${at(x - 1, 108, 0.1, star.replace('#ffdc62', '#fff'))}</g>`
              : '')
          : oval(x, 112, 19, 20, '#efc48c') +
            line(
              look === 'smile'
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
      (look === 'round' || look === 'star'
        ? oval(122, 128, 10, 12, '#fffaf2', 'class="sh" stroke="none"')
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
const cap = 'M84 122C78 70 112 46 150 46C188 46 222 70 216 122'
const shine = sh(
  'M108 78C118 66 132 62 142 62C130 70 118 80 112 90C106 90 104 84 108 78Z',
  '#fff',
  0.35,
)
const bangs = (c) =>
  path(cap + 'C208 110 202 100 198 92Q180 108 160 90Q140 110 118 92Q104 102 84 122Z', c) + shine
const sweep = (c) => path(cap + 'C206 104 196 94 184 84C160 106 118 106 84 122Z', c) + shine
const parted = (c) =>
  path(cap + 'C210 100 190 88 152 76C116 88 92 98 84 122Z', c) +
  shine +
  line('M151 48L152 74', darker('#8a5a42'), 2)
const nape = (c) =>
  path(
    'M80 116C72 60 110 44 150 44C190 44 228 60 220 116C222 150 214 170 204 176H96C86 170 78 150 80 116Z',
    c,
  )
export const hairs = [
  [
    '단발머리',
    bangs,
    (c) =>
      path(
        'M78 114C70 56 110 42 150 42C190 42 230 56 222 114C228 160 222 184 210 190Q150 198 90 190C78 184 72 160 78 114Z',
        c,
      ),
  ],
  [
    '긴 생머리',
    bangs,
    (c) =>
      path(
        'M78 114C68 54 110 42 150 42C190 42 232 54 222 114C234 200 236 260 222 286Q150 300 78 286C64 260 66 200 78 114Z',
        c,
      ),
  ],
  [
    '양 갈래',
    parted,
    (c) =>
      nape(c) +
      both(
        path('M86 130C54 130 42 190 58 234Q74 240 82 226C92 196 88 160 96 146Z', c) +
          oval(84, 138, 9, 8, '#ff8aa6'),
      ),
  ],
  [
    '땋은 머리',
    bangs,
    (c) =>
      nape(c) +
      both(
        [
          [80, 166, 14],
          [76, 190, 13],
          [74, 212, 12],
          [73, 232, 10],
        ]
          .map(([x, y, r]) => oval(x, y, r, r, c))
          .join('') +
          path('M66 242H80L84 258H62Z', c) +
          oval(73, 242, 8, 5, '#ffd35c'),
      ),
  ],
  [
    '높이 묶기',
    sweep,
    (c) =>
      path('M150 48C150 14 200 4 226 34C252 74 240 130 224 148C214 130 216 84 176 62Z', c) +
      oval(168, 48, 13, 10, '#ff8aa6') +
      nape(c),
  ],
  ['당고머리', bangs, (c) => both(oval(98, 48, 24, 22, c) + line('M86 44Q98 34 108 48')) + nape(c)],
  [
    '곱슬머리',
    (c) =>
      path(
        'M82 124C70 104 78 86 88 84C86 62 108 52 118 58C128 42 150 42 158 52C172 40 196 50 198 64C216 66 226 90 218 124C208 118 204 106 198 104C190 110 180 106 176 98C168 106 156 104 150 96C142 106 130 104 124 98C118 108 104 110 100 106C94 110 90 118 82 124Z',
        c,
      ) + shine,
    (c) =>
      [
        [84, 90],
        [74, 116],
        [74, 146],
        [86, 172],
        [108, 184],
        [216, 90],
        [226, 116],
        [226, 146],
        [214, 172],
        [192, 184],
        [110, 62],
        [190, 62],
        [150, 50],
      ]
        .map(([x, y]) => oval(x, y, 23, 22, c))
        .join('') + path('M80 90H220V170H80Z', c, 'stroke="none"'),
  ],
  [
    '짧은 머리',
    (c) =>
      path(
        'M86 116C74 66 112 38 150 40C196 38 224 72 214 116C208 104 204 96 200 90L186 98L178 82L160 96L148 80L132 98L122 84L108 100L100 92Z',
        c,
      ) + shine,
    () => '',
  ],
  [
    '가르마',
    (c) =>
      path(
        'M86 118C76 64 116 42 156 44C200 46 222 74 214 118C210 100 202 90 190 82C166 88 142 82 126 66C122 88 104 96 86 118Z',
        c,
      ) + shine,
    () => '',
  ],
  [
    '삐죽머리',
    (c) =>
      path(
        'M86 118L74 92L88 86L82 60L104 64L108 38L128 52L144 26L158 48L180 32L186 56L210 52L206 78L226 86L214 118C208 104 202 96 196 90L180 102L168 86L150 102L134 86L118 102L104 90Z',
        c,
      ) + shine,
    () => '',
  ],
  [
    '물결머리',
    parted,
    (c) =>
      path(
        'M80 110C68 54 110 42 150 42C190 42 232 54 220 110C240 130 218 150 236 172C250 196 226 210 240 236C244 262 214 268 206 256H94C86 268 56 262 60 236C74 210 50 196 64 172C82 150 60 130 80 110Z',
        c,
      ),
  ],
  [
    '바가지',
    (c) =>
      path(
        'M82 128C76 66 112 44 150 44C188 44 224 66 218 128Q208 116 202 108Q150 98 98 108Q90 116 82 128Z',
        c,
      ) + shine,
    (c) => path('M82 118C78 66 112 48 150 48C188 48 222 66 218 118V142H82Z', c),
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

const T = (name, draw, tags = '') => ({ name, draw, tags })
export const closet = {
  top: [
    '윗옷',
    [
      T(
        '반팔 티',
        (f) => path(torso, f) + sleeveS(f) + line('M134 186Q150 200 166 186'),
        'sport picnic',
      ),
      T(
        '긴팔 티',
        (f) => path(torso, f) + sleeveL(f) + line('M134 186Q150 200 166 186'),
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
    ],
  ],
  back: [
    '등',
    [
      T(
        '나비 날개',
        (f) =>
          both(
            path('M146 210C110 130 30 130 34 190C36 226 80 242 140 236Z', f) +
              path('M142 234C90 236 50 262 70 300C92 326 132 292 146 246Z', '#ffe7a8') +
              oval(70, 184, 12, 12, '#fff'),
          ),
        'magic party',
      ),
      T(
        '천사 날개',
        () =>
          both(
            path(
              'M142 214C120 160 60 140 22 160Q22 178 40 184Q26 192 34 204Q46 212 58 208Q50 220 62 230Q76 236 86 228Q84 244 100 246Q124 246 144 236Z',
              '#fffdf8',
            ),
          ),
        'magic party',
      ),
      T(
        '책가방',
        (f) =>
          both(path('M128 190Q104 206 108 254L98 268V204Q104 186 126 184Z', f)) +
          path('M92 196H208V278Q208 288 198 288H102Q92 288 92 278Z', f),
        'school camp',
      ),
      T(
        '긴 망토',
        (f) =>
          path(
            'M120 186Q150 196 180 186C212 240 232 320 236 372Q194 388 150 378Q106 388 64 372C68 320 88 240 120 186Z',
            f,
          ),
        'magic stage party',
      ),
      T(
        '풍선 다발',
        () =>
          line('M196 240L226 80M196 240L262 110M196 240L196 60', ink, 2) +
          at(190, -4, 0.7, prop('balloon').replaceAll('#ff8fab', '#8fd0f6')) +
          at(230, 40, 0.68, prop('balloon')) +
          at(158, -16, 0.66, prop('balloon').replaceAll('#ff8fab', '#ffd968')),
        'party picnic',
      ),
      T(
        '로켓 배낭',
        (f) =>
          both(
            box(88, 192, 28, 76, 12, f) +
              path('M92 268H112L116 280H88Z', '#6a5650') +
              path('M92 282Q102 322 112 282Z', '#ffb03f'),
          ),
        'space magic',
      ),
      T(
        '요정 날개',
        () =>
          both(
            path('M144 212C120 150 74 120 56 134C48 160 92 210 140 230Z', '#cdf5e6dd') +
              path('M142 232C100 226 66 246 68 262C84 278 126 262 144 242Z', '#e7dcffdd'),
          ),
        'magic',
      ),
    ],
  ],
  hand: [
    '소품',
    [
      ...[
        ['balloon', '풍선', -20, 158, 0.98, 'party picnic'],
        ['teddy', '곰인형', 48, 232, 0.6, 'sleep picnic'],
        ['icecream', '아이스크림', 62, 214, 0.58, 'beach picnic'],
        ['umbrella', '우산', 24, 128, 1.18, 'rain'],
        ['book', '그림책', 50, 240, 0.56, 'school sleep'],
        ['backpack', '손가방', 58, 262, 0.5, 'school picnic'],
        ['wateringcan', '물뿌리개', 36, 246, 0.6, 'work picnic'],
        ['lantern', '랜턴', 62, 264, 0.5, 'camp'],
        ['bucket', '모래 양동이', 62, 262, 0.5, 'beach'],
        ['guitar', '기타', 40, 206, 0.86, 'stage camp'],
        ['ball', '공', 54, 254, 0.5, 'sport beach'],
        ['camera', '카메라', 54, 242, 0.52, 'camp picnic'],
        ['cupcake', '컵케이크', 62, 228, 0.5, 'party cook'],
        ['gift', '선물', 56, 240, 0.54, 'party holiday'],
        ['spoon', '큰 숟가락', 48, 202, 0.72, 'cook'],
        ['clock', '자명종', 56, 246, 0.54, 'sleep'],
      ].map(([id, name, x, y, k, tags]) => T(name, () => at(x, y, k, prop(id)), tags)),
      T(
        '마이크',
        (f) =>
          at(
            66,
            208,
            1,
            path('M22 34H34L31 74H25Z', '#5b4a52') +
              oval(28, 22, 13, 15, '#dfe6ec') +
              line('M16 22H40M22 10L34 34M34 10L22 34', '#8fa3b3', 2) +
              path('M20 34H36V42H20Z', f),
          ),
        'stage',
      ),
      T(
        '요술봉',
        (f) =>
          line('M96 292L78 214', ink, 9) +
          line('M96 292L78 214', f.startsWith('#') ? f : '#ff9dbb', 5) +
          at(54, 176, 0.48, star),
        'magic party',
      ),
      T(
        '꽃다발',
        () =>
          path('M74 250H112L98 296H88Z', '#fff0f4') +
          at(64, 212, 0.34, flower) +
          at(90, 212, 0.34, prop('rose')) +
          at(78, 200, 0.36, prop('tulip')) +
          at(84, 262, 0.2, prop('bow')),
        'party holiday',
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
  wear: { top: [0, 0, 0], bottom: [0, 6, 0], shoes: [0, 3, 0] },
})
const centers = {
  hat: [150, 60],
  face: [150, 128],
  neck: [150, 200],
  back: [150, 220],
  hand: [92, 268],
}
function garment(slot, worn) {
  const [i, c = 0, p = 0, dx = 0, dy = 0, k = 1] = worn
  const item = closet[slot][1][i]
  if (!item) return ''
  const color = dyes[c][1],
    { fill, defs } = cloth(color, p)
  const drawn = defs + item.draw(fill, color)
  const [x, y] = centers[slot] || [150, 220]
  return dx || dy || k !== 1
    ? `<g data-slot="${slot}" transform="translate(${x + dx} ${y + dy}) scale(${k}) translate(${-x} ${-y})">${drawn}</g>`
    : `<g data-slot="${slot}">${drawn}</g>`
}
// 머리는 크게, 몸은 작게. 옮긴 거리를 계산할 때도 같은 배율을 씁니다.
export const zoomOf = (slot) => (slot === 'hat' || slot === 'face' ? 1.24 : 0.88)
const big = (s) => `<g transform="translate(150 180) scale(1.24) translate(-150 -180)">${s}</g>`
const small = (s) => `<g transform="translate(150 176) scale(.88) translate(-150 -180)">${s}</g>`
export function drawDoll(o) {
  const pet = animal[o.who]
  const skin = pet ? pet.skin : skins[o.skin]
  const hair = hairDyes[o.hairDye][1],
    style = hairs[o.hair]
  const wear = (slot) => (o.wear[slot] ? garment(slot, o.wear[slot]) : '')
  const bare = !o.wear.suit && !o.wear.top,
    bottomless = !o.wear.suit && !o.wear.bottom
  const body =
    both(
      path(
        'M118 262L122 384C108 392 102 398 104 404Q108 410 146 408Q150 398 148 384L151 284Z',
        skin,
      ),
    ) +
    (pet && pet.paws ? '' : '') +
    both(
      path(
        'M122 188C102 192 94 218 84 258C78 274 86 286 96 284C106 282 108 272 110 262C116 242 122 228 130 214Z',
        skin,
      ) + (pet?.paws || ''),
    ) +
    path('M138 168H162V190H138Z', darker(skin, 0.94), 'stroke="none" class="sh"') +
    path('M120 190Q150 180 180 190L184 270Q150 290 116 270Z', skin) +
    (pet ? pet.mark || oval(150, 236, 20, 28, '#fff8ea', 'class="sh" stroke="none"') : '') +
    // 옷을 모두 벗겨도 속옷은 남습니다.
    (!pet && bare ? path('M124 192L136 206Q150 214 164 206L176 192L184 262H116Z', '#fff') : '') +
    (!pet && bottomless
      ? path('M116 254H184L186 288Q168 296 152 286H148Q132 296 114 288Z', '#fff')
      : '')
  const skull = pet
    ? pet.head(o.look)
    : both(oval(86, 128, 10, 13, skin)) +
      path(headShape, skin) +
      eyes(o.look) +
      line('M112 108Q121 102 130 107M170 107Q179 102 188 108', darker(hair, 0.75), 3.4) +
      cheeks +
      mouths[o.mouth]
  const over = layers.map(wear).join('')
  return (
    small(wear('back') + (pet ? pet.back || '' : '')) +
    big(pet ? '' : style[2](hair)) +
    small(body + over) +
    big(skull + (pet ? '' : style[1](hair)) + wear('face') + wear('hat')) +
    small(wear('hand'))
  )
}
export const dollSvg = (o, view = '0 -62 300 446') => svg(drawDoll(o), view, 3.2)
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
  const smaller =
    slot === 'hand' ? '20 170 130 150' : slot === 'back' && i !== 4 ? '14 110 272 290' : views[slot]
  return svg(garment(slot, [i, c, p]), smaller, slot === 'shoes' || slot === 'socks' ? 2.4 : 3.6)
}
export const animalHead = (id, look = 'round') => animal[id].head(look)
export const headIcon = (id, look) =>
  svg(
    id === 'kid' ? drawDoll({ ...blank(), hair: 2 }) : animal[id].head(look || 'round'),
    id === 'kid' ? '56 28 188 164' : '50 -10 200 196',
    3.6,
  )
export const hairIcon = (i, c) =>
  svg(
    hairs[i][2](hairDyes[c][1]) + path(headShape, '#ffe6d3') + hairs[i][1](hairDyes[c][1]),
    '40 0 220 300',
    4,
  )

export function randomOutfit(who) {
  const r = (n) => Math.floor(Math.random() * n)
  const o = {
    ...blank(),
    who: who ?? friends[r(friends.length)][0],
    skin: r(skins.length),
    look: looks[r(3)][0],
    mouth: r(3),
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
