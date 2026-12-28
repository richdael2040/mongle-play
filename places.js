// 장소 12곳 × 낮과 밤. 400 × 400 좌표이고 숨은그림, 틀린그림, 장면 꾸미기, 퍼즐에서 함께 씁니다.
import { path, oval, box, at, ink, star, flower, cloud, heart } from './art.js'
import { sh, dot, line, art } from './props.js'

const n = (len, f) => Array.from({ length: len }, (_, i) => f(i)).join('')
const soft = (s) => `<g stroke="none">${s}</g>`
const sky = (night, day = '#c4ebff', dark = '#3f4a8c') =>
  box(-4, -4, 408, 408, 0, night ? dark : day) +
  (night
    ? n(26, (i) =>
        dot((i * 83) % 400, (i * 47) % 150, 1.4 + (i % 3) * 0.7, 1.4 + (i % 3) * 0.7, '#fff6c9'),
      ) + at(312, 14, 0.56, art('moon'))
    : at(318, 12, 0.6, art('sun')) + at(34, 20, 0.72, cloud) + at(196, 8, 0.5, cloud))
const pine = (x, y, k, f = '#5fae7d') =>
  `<g transform="translate(${x} ${y}) scale(${k})">${box(-6, 60, 12, 24, 2, '#a8744f')}${path('M0 0L26 34H14L34 62H-34L-14 34H-26Z', f)}</g>`
const tree = (x, y, k, f = '#83cf82') =>
  `<g transform="translate(${x} ${y}) scale(${k})">${path('M-8 40H8L11 84H-11Z', '#b27d55')}${path('M-38 34C-52 10 -30 -6 -22 -4C-18 -28 18 -28 22 -4C36 -8 50 14 38 34C26 50 -26 50 -38 34Z', f)}${sh('M-26 14C-24 2 -14 -6 -6 -8C-14 2 -18 14 -18 24C-24 24 -26 20 -26 14Z')}</g>`
const pane = (x, y, w, h, night, view = '') =>
  box(x, y, w, h, 6, '#fff7e6') +
  box(x + 7, y + 7, w - 14, h - 14, 3, night ? '#46508f' : '#bfe8ff') +
  view +
  (night
    ? at(x + w * 0.58, y + 12, 0.24, art('moon')) +
      dot(x + 22, y + 24, 2, 2, '#fff6c9') +
      dot(x + 34, y + 44, 2, 2, '#fff6c9')
    : at(x + 10, y + 16, 0.28, cloud)) +
  line(`M${x + w / 2} ${y + 7}V${y + h - 7}M${x + 7} ${y + h / 2}H${x + w - 7}`, '#e8c79a', 5)
const shelf = (x, y, w, f = '#d99f6c') => box(x, y, w, 9, 3, f)
const house = (x, y, w, h, wall, roof, night) =>
  box(x, y, w, h, 3, wall) +
  path(`M${x - 10} ${y + 4}L${x + w / 2} ${y - h * 0.62}L${x + w + 10} ${y + 4}Z`, roof) +
  box(x + w * 0.14, y + h * 0.3, w * 0.28, h * 0.32, 2, night ? '#ffe58a' : '#c9efff') +
  box(x + w * 0.56, y + h * 0.36, w * 0.28, h * 0.64, 3, '#a8744f') +
  dot(x + w * 0.62, y + h * 0.7, 2, 2, '#ffe27a')
// 불빛은 어둠 위에 따로 얹습니다.
let lights = []
const glow = (x, y, r) => (
  lights.push(
    n(
      6,
      (i) =>
        `<circle class="sh" stroke="none" cx="${x}" cy="${y}" r="${(r * (6 - i)) / 6}" fill="#ffe27a" opacity=".07"/>`,
    ),
  ),
  ''
)
const grass = (list, f = '#6fb968') =>
  list.map(([x, y]) => line(`M${x} ${y}l-4 -9M${x} ${y}v-12M${x} ${y}l4 -9`, f, 2.4)).join('')

const list = [
  [
    'camp',
    '숲속 캠핑장',
    '#cdeec0',
    (t) =>
      sky(t) +
      path(
        'M-4 168L62 84L118 150L184 66L262 160L318 98L404 172V240H-4Z',
        t ? '#6577ad' : '#a9d3e6',
      ) +
      sh('M184 66L208 96L194 92L184 104L172 90L164 92ZM62 84L78 106L62 102L52 98Z', '#fff', 0.8) +
      path('M-4 182Q100 146 204 176T404 172V404H-4Z', '#a8dd94') +
      path('M236 190Q330 172 404 196V262Q310 278 246 246Q212 214 236 190Z', '#8fd6ee') +
      line('M280 214h36M312 236h44M262 236h20', '#fff', 3) +
      pine(24, 112, 1.05) +
      pine(76, 124, 0.8, '#74c08c') +
      pine(376, 100, 1, '#74c08c') +
      pine(214, 128, 0.62) +
      pine(334, 122, 0.66) +
      path('M-4 290Q130 250 260 286T404 280V404H-4Z', '#93d07e') +
      path('M92 172L178 296H6Z', '#ffb15e') +
      path('M92 172L130 296H54Z', '#ffe0a0') +
      path('M92 208L112 296H72Z', t ? '#ffd86b' : '#8a5d45') +
      line('M92 172L82 158M92 172L102 158') +
      oval(268, 334, 48, 13, '#b58a68') +
      n(7, (i) => oval(226 + i * 14, 338 + (i % 2) * 6 - 2, 9, 7, '#cfd6dc')) +
      line('M246 334L290 314M290 334L246 314', ink, 12) +
      line('M246 334L290 314M290 334L246 314', '#a56c4a', 7) +
      path('M268 260Q300 298 284 320Q268 334 252 320Q238 298 268 260Z', '#ff9a45') +
      path('M268 286Q284 304 276 320Q268 326 260 320Q254 304 268 286Z', '#ffe27a') +
      (t ? glow(268, 306, 70) + glow(92, 262, 50) : '') +
      path('M324 326H386Q398 336 386 348H324Z', '#b98360') +
      oval(324, 337, 9, 11, '#ecc89a') +
      grass([
        [30, 330],
        [196, 316],
        [354, 296],
        [150, 372],
        [306, 384],
        [56, 384],
      ]),
  ],

  [
    'beach',
    '조개 바닷가',
    '#ffe9b3',
    (t) =>
      sky(t) +
      path('M-4 142H404V262H-4Z', t ? '#4f79b9' : '#6fcbe8') +
      line('M30 164h50M130 182h64M250 166h46M330 190h48M70 206h44M200 212h60', '#ffffffb0', 4) +
      path('M296 142L340 96L404 122V142Z', '#9fcf8d') +
      box(336, 48, 26, 62, 2, '#fff') +
      box(336, 66, 26, 14, 0, '#ff8577') +
      box(336, 92, 26, 14, 0, '#ff8577') +
      path('M330 48L349 28L368 48Z', '#ff8577') +
      (t ? path('M336 44L180 20L180 70Z', '#ffe58a66', 'class="sh" stroke="none"') : '') +
      path('M-4 252Q50 232 104 250T212 248T320 252T404 244V404H-4Z', '#fff') +
      path('M-4 266Q50 246 104 264T212 262T320 266T404 258V404H-4Z', '#ffe3a3') +
      path('M34 270C48 210 44 160 32 122L46 118C64 160 66 220 62 272Z', '#c0895c') +
      [
        [-70, 1],
        [-20, 1],
        [20, 1.06],
        [70, 1],
        [130, 0.8],
        [215, 0.9],
      ]
        .map(
          ([r, k]) =>
            `<g transform="translate(40 120) rotate(${r}) scale(${k})">${path('M0 0C18 -26 54 -22 74 4C48 -4 20 4 0 8Z', '#67bf72')}</g>`,
        )
        .join('') +
      oval(38, 128, 7, 7, '#8d5e41') +
      oval(52, 130, 7, 7, '#8d5e41') +
      line('M282 176L262 344', ink, 9) +
      line('M282 176L262 344', '#fff', 4) +
      path(
        'M172 208C190 132 356 138 372 226Q346 210 322 222Q298 204 272 214Q246 196 222 208Q196 192 172 208Z',
        '#ff8da0',
      ) +
      path(
        'M222 208C236 158 262 152 280 152C300 158 322 188 322 222Q298 204 272 214Q246 196 222 208Z',
        '#fff4ea',
      ) +
      path('M206 330L322 318L346 352L222 368Z', '#8fd3f0') +
      line('M226 328L244 365M262 324L282 360M298 320L320 356', '#fff', 7) +
      path('M92 338Q92 318 108 318V304H124V316H136V304H152V318Q170 320 170 338Z', '#f2c878') +
      dot(130, 332, 7, 8, '#b98360') +
      n(9, (i) => dot((i * 71 + 20) % 390, 290 + ((i * 37) % 100), 2.4, 1.6, '#d8ad63')),
  ],

  [
    'reef',
    '바닷속 산호 마을',
    '#c9f1f7',
    (t) =>
      box(-4, -4, 408, 408, 0, t ? '#2f5795' : '#78d2ee') +
      sh(
        'M60 -4L10 260H70L110 -4ZM190 -4L170 240H230L240 -4ZM320 -4L340 260H390L372 -4Z',
        '#fff',
        t ? 0.08 : 0.2,
      ) +
      path('M-4 216Q60 160 128 214T270 196T404 212V404H-4Z', t ? '#3f77a9' : '#5cbadc') +
      path('M-4 304Q100 268 210 298T404 288V404H-4Z', '#fbe0a8') +
      path('M232 288L246 186Q300 170 366 196L352 294Q292 306 232 288Z', '#b98360') +
      path('M238 208Q300 188 366 208L362 232Q300 212 236 232Z', '#d6a06f') +
      line('M296 186V96', ink, 9) +
      line('M296 186V96', '#a8744f', 4) +
      path('M300 100Q352 120 348 172H300Z', '#fff3d8') +
      [264, 296, 330].map((x) => oval(x, 256, 10, 10, t ? '#ffe58a' : '#bfeefb')).join('') +
      [
        [34, 306, '#ff8fa3', 1],
        [186, 310, '#ffb35c', 0.9],
        [378, 330, '#c79af0', 0.9],
      ]
        .map(
          ([x, y, f, k]) =>
            `<g transform="translate(${x} ${y}) scale(${k})">${path('M-10 0C-10 -34 -44 -30 -42 -62Q-34 -72 -28 -60C-26 -46 -14 -48 -10 -58C-12 -84 -18 -96 -6 -104Q6 -104 6 -92C4 -76 6 -66 12 -58C22 -56 26 -72 24 -84Q32 -94 40 -82C42 -54 14 -44 12 0Z', f)}</g>`,
        )
        .join('') +
      [
        [92, 316, '#5fbf7f'],
        [112, 322, '#7fd49a'],
        [214, 306, '#5fbf7f'],
        [356, 306, '#5fbf7f'],
      ]
        .map(([x, y, f]) =>
          path(
            `M${x} ${y}C${x - 22} ${y - 30} ${x + 14} ${y - 54} ${x - 6} ${y - 96}C${x + 26} ${y - 64} ${x + 4} ${y - 34} ${x + 14} ${y}Z`,
            f,
          ),
        )
        .join('') +
      oval(70, 342, 34, 18, '#9fb3c8') +
      oval(106, 350, 22, 12, '#b9c9d9') +
      path('M150 356H206V376Q178 384 150 376Z', '#a8744f') +
      path('M146 358Q152 332 178 332Q204 332 210 358Z', '#c98b5e') +
      box(172, 350, 12, 14, 3, '#ffd35c') +
      (t ? glow(178, 356, 34) : '') +
      n(
        16,
        (i) =>
          `<circle cx="${(i * 97 + 26) % 390}" cy="${(i * 61 + 16) % 260}" r="${3 + (i % 4) * 1.8}" fill="#ffffff66" stroke="#fff" stroke-width="1.6"/>`,
      ),
  ],

  [
    'fair',
    '별별 놀이공원',
    '#ffe0ea',
    (t) =>
      sky(t, '#ffe1ee', '#54478f') +
      path('M-4 220Q90 184 200 214T404 206V404H-4Z', '#b4e0a0') +
      path('M106 128L74 262H92L112 160L132 262H150L118 128Z', '#fff') +
      `<g fill="none">${oval(112, 126, 92, 92, 'none', 'stroke-width="13"')}${oval(112, 126, 92, 92, 'none', 'stroke="#ff9db4" stroke-width="7"')}</g>` +
      n(8, (i) => {
        const a = (i * Math.PI) / 4
        return line(`M112 126L${112 + 92 * Math.cos(a)} ${126 + 92 * Math.sin(a)}`, '#fff', 4)
      }) +
      n(8, (i) => {
        const a = (i * Math.PI) / 4,
          x = 112 + 92 * Math.cos(a),
          y = 126 + 92 * Math.sin(a)
        return (
          path(
            `M${x - 15} ${y + 6}Q${x - 14} ${y - 12} ${x} ${y - 13}Q${x + 14} ${y - 12} ${x + 15} ${y + 6}Z`,
            ['#ffd35c', '#8fd0f6', '#b79bf0', '#7fd6bd'][i % 4],
          ) + path(`M${x - 15} ${y + 6}H${x + 15}L${x + 11} ${y + 18}H${x - 11}Z`, '#fff')
        )
      }) +
      oval(112, 126, 13, 13, '#ffd35c') +
      path('M236 164L310 108L384 164Z', '#ff8da0') +
      path('M284 128L310 108L336 128L346 164H274Z', '#fff') +
      path(
        'M232 164H388V178Q374 192 362 178Q349 192 336 178Q323 192 310 178Q297 192 284 178Q271 192 258 178Q246 192 232 178Z',
        '#ffd35c',
      ) +
      line('M250 186V262M290 186V262M330 186V262M370 186V262', '#e0a84f', 5) +
      box(236, 258, 148, 18, 6, '#ff9db4') +
      oval(310, 104, 7, 7, '#8fd0f6') +
      [
        [270, 226, '#fff'],
        [350, 230, '#ffe0a1'],
      ]
        .map(([x, y, f]) =>
          path(
            `M${x - 18} ${y + 14}Q${x - 20} ${y - 4} ${x} ${y - 2}L${x + 4} ${y - 20}Q${x + 14} ${y - 28} ${x + 22} ${y - 14}L${x + 12} ${y - 6}Q${x + 20} ${y + 4} ${x + 16} ${y + 16}Z`,
            f,
          ),
        )
        .join('') +
      path('M-4 302Q120 262 236 292T404 292V404H-4Z', '#ffe6b8') +
      box(24, 304, 86, 60, 4, '#fff3dc') +
      path('M14 304L28 278H106L120 304Z', '#8fd0f6') +
      n(3, (i) =>
        path(
          `M${36 + i * 28} 278H${50 + i * 28}L${51 + i * 29} 304H${34 + i * 28}Z`,
          '#fff',
          'stroke="none" class="sh"',
        ),
      ) +
      box(34, 320, 66, 24, 3, '#ffb98a') +
      line('M-4 58Q100 104 204 48T404 44', '#fff', 3) +
      n(9, (i) =>
        path(
          `M${18 + i * 44} ${66 + 14 * Math.sin(i)}l9 18l9 -18Z`,
          ['#ffd35c', '#ff9db4', '#8fd0f6', '#a9da7a'][i % 4],
        ),
      ) +
      (t ? glow(112, 126, 120) + glow(310, 210, 90) : ''),
  ],

  [
    'bakery',
    '몽글 빵집',
    '#ffe9cf',
    (t) =>
      box(-4, -4, 408, 408, 0, t ? '#f0cfae' : '#ffeed6') +
      n(10, (i) => soft(box(i * 42, -4, 20, 250, 0, t ? '#e8c29b' : '#ffe4c0'))) +
      path(
        'M-4 -4H404V34Q384 54 362 34Q342 54 320 34Q298 54 278 34Q256 54 236 34Q214 54 194 34Q172 54 152 34Q130 54 110 34Q88 54 68 34Q46 54 26 34Q10 50 -4 36Z',
        '#ff9db4',
      ) +
      pane(16, 72, 112, 116, t) +
      shelf(150, 112, 234) +
      shelf(150, 170, 234) +
      shelf(150, 228, 234) +
      ['bread', 'croissant', 'roll', 'pretzel', 'donut']
        .map((id, i) => at(154 + i * 46, 74, 0.4, art(id)))
        .join('') +
      ['cupcake', 'cake', 'pudding', 'cupcake', 'cookie']
        .map((id, i) => at(156 + i * 46, 132, 0.4, art(id)))
        .join('') +
      ['cookie', 'roll', 'bread', 'donut', 'croissant']
        .map((id, i) => at(154 + i * 46, 190, 0.4, art(id)))
        .join('') +
      box(-6, 252, 412, 20, 5, '#c98b5e') +
      box(-2, 270, 404, 62, 0, '#f3bd8a') +
      n(6, (i) => box(8 + i * 66, 280, 54, 42, 6, '#ffe4c0')) +
      path('M-4 332H404V404H-4Z', '#fff4e2') +
      n(5, (i) =>
        soft(
          path(`M${i * 90 - 20} 332h45l-14 36h-45ZM${i * 90 + 25} 368h45l-14 36h-45Z`, '#ffd9c2'),
        ),
      ) +
      line('M72 -4V48M330 -4V56', ink, 3) +
      path('M54 66Q54 44 72 44Q90 44 90 66Z', '#8fd0f6') +
      path('M312 72Q312 50 330 50Q348 50 348 72Z', '#8fd0f6') +
      (t ? glow(72, 78, 54) + glow(330, 84, 54) : '') +
      box(30, 206, 78, 48, 6, '#9fd9c9') +
      box(40, 214, 34, 20, 3, '#fff') +
      n(6, (i) => dot(82 + (i % 3) * 9, 218 + Math.floor(i / 3) * 12, 3, 3, '#fff')),
  ],

  [
    'toyroom',
    '장난감 방',
    '#e2e0ff',
    (t) =>
      box(-4, -4, 408, 260, 0, t ? '#a9a2d8' : '#dcd8ff') +
      n(
        28,
        (i) =>
          `<g class="sh" stroke="none" opacity=".6">${at((i % 7) * 60 + (Math.floor(i / 7) % 2) * 30 - 8, Math.floor(i / 7) * 62 + 8, 0.12, star.replace(/#ffdc62/, '#fff'))}</g>`,
      ) +
      path('M-4 250H404V404H-4Z', '#f0c595') +
      line(
        'M-4 288H404M-4 334H404M60 250V288M190 250V288M320 250V288M120 288V334M260 288V334M50 334V404M200 334V404M340 334V404',
        '#d9a56e',
        2.6,
      ) +
      box(-6, 244, 412, 11, 0, '#fff') +
      pane(26, 38, 104, 104, t) +
      path('M20 30H136V42H20Z', '#ff9db4') +
      path(
        'M20 40Q44 90 22 150L46 146Q58 90 46 40ZM136 40Q112 90 134 150L110 146Q98 90 110 40Z',
        '#ffc4d3',
      ) +
      box(248, 58, 138, 190, 7, '#e3a56f') +
      [68, 128, 188].map((y) => box(256, y, 122, 52, 3, '#fff0d8')).join('') +
      at(262, 74, 0.44, art('teddy')) +
      at(322, 76, 0.42, art('robot')) +
      at(262, 136, 0.42, art('blocks')) +
      at(326, 136, 0.42, art('duck')) +
      [0, 1, 2, 3, 4, 5]
        .map((i) =>
          box(
            264 + i * 12,
            196 + (i % 2) * 5,
            10,
            43 - (i % 2) * 5,
            2,
            ['#ff8a7c', '#8fd0f6', '#ffd35c', '#7fd6bd', '#b79bf0', '#ff9dbb'][i],
          ),
        )
        .join('') +
      at(338, 198, 0.4, art('ball')) +
      oval(180, 350, 156, 42, '#ffb3c6') +
      oval(180, 350, 122, 30, '#ffe3ea') +
      oval(180, 350, 80, 18, '#ffb3c6') +
      path('M-4 262H28Q104 258 118 284V322H-4Z', '#8fd0f6') +
      path('M-4 254Q36 236 60 258Q64 278 -4 282Z', '#fff') +
      line('M20 300q16 -10 32 0t32 0', '#fff', 5) +
      line('M182 -4V26', ink, 3) +
      path('M156 52Q156 26 182 26Q208 26 208 52Z', '#ffd968') +
      (t ? glow(182, 66, 80) : ''),
  ],

  [
    'school',
    '무지개 교실',
    '#d9f3e2',
    (t) =>
      box(-4, -4, 408, 250, 0, t ? '#b9cfc6' : '#e6f7e9') +
      box(-4, 176, 408, 72, 0, '#c9e9cf') +
      box(108, 40, 190, 118, 7, '#c98b5e') +
      box(117, 49, 172, 100, 3, '#4f8f78') +
      line('M136 78Q150 66 164 78T192 78', '#fff', 3.4) +
      `<g fill="none" stroke="#fff" stroke-width="3">${path('M216 116V88L236 72L256 88V116Z')}${path('M136 104H176M136 116H164M136 128H172')}</g>` +
      at(262, 60, 0.18, star) +
      shelf(150, 154, 96, '#e3a56f') +
      pane(14, 40, 78, 108, t) +
      pane(312, 40, 78, 108, t) +
      box(178, 4, 48, 30, 5, '#fff') +
      line('M202 12V20L210 24') +
      path('M-4 244H404V404H-4Z', '#f2cfa2') +
      n(6, (i) => line(`M${i * 80} 244L${i * 100 - 60} 404`, '#dbae78', 2.4)) +
      [
        [24, 262, 1],
        [156, 256, 1],
        [288, 262, 1],
        [70, 334, 1.1],
        [236, 334, 1.1],
      ]
        .map(
          ([x, y, k]) =>
            `<g transform="translate(${x} ${y}) scale(${k})">${line('M12 16V52M78 16V52', '#8fa3b3', 5)}${path('M4 4H86L92 20H-2Z', '#ffd98a')}${box(20, 20, 50, 13, 2, '#f0b868')}</g>`,
        )
        .join('') +
      n(9, (i) => at(8 + i * 45, 0, 0.18, i % 2 ? heart : star)) +
      [0, 1, 2]
        .map((i) => box(24 + i * 22, 186, 18, 44, 2, ['#ff9db4', '#8fd0f6', '#ffd35c'][i]))
        .join('') +
      at(324, 180, 0.52, art('pot')) +
      (t ? glow(202, 60, 110) : ''),
  ],

  [
    'moonbase',
    '달나라 기지',
    '#dcdcf7',
    (t) =>
      box(-4, -4, 408, 408, 0, t ? '#262b5e' : '#4a4f97') +
      n(34, (i) => dot((i * 71) % 400, (i * 43) % 220, 1 + (i % 3), 1 + (i % 3), '#fff6c9')) +
      oval(74, 72, 42, 42, '#6fb6ea') +
      path(
        'M46 56Q60 38 78 44Q90 56 74 66Q58 72 46 56ZM74 92Q92 78 108 88Q100 106 82 110Z',
        '#8ed690',
      ) +
      sh('M46 54C52 40 64 34 74 34C62 42 54 54 52 68C46 66 44 60 46 54Z', '#fff', 0.4) +
      at(284, 18, 0.8, art('planet')) +
      path('M-4 236Q70 196 150 224T300 210T404 232V404H-4Z', '#d9d7ea') +
      path('M-4 312Q120 276 230 306T404 300V404H-4Z', '#ecebf6') +
      [
        [52, 270, 24],
        [210, 262, 18],
        [340, 334, 32],
        [120, 364, 26],
        [250, 380, 18],
      ]
        .map(([x, y, r]) => oval(x, y, r, r * 0.42, '#bdbad6'))
        .join('') +
      path('M196 246C196 164 336 164 336 246Z', '#c9f1ff') +
      path(
        'M228 246C228 186 250 178 266 178C282 178 304 186 304 246M196 246C204 222 330 222 336 246',
        'none',
      ) +
      box(186, 240, 160, 18, 7, '#ff9db4') +
      at(232, 196, 0.42, art('pot')) +
      at(270, 204, 0.36, art('tulip')) +
      (t ? glow(266, 214, 76) : '') +
      path('M88 238L78 282M136 238L146 282M112 246V282', 'none', 'stroke-width="5"') +
      path('M112 130C140 152 146 200 136 240H88C78 200 84 152 112 130Z', '#fff') +
      path('M112 130C122 138 130 150 134 164H90C94 150 102 138 112 130Z', '#ff8577') +
      oval(112, 190, 13, 13, t ? '#ffe58a' : '#8fd0f6') +
      path('M88 204L66 244L88 240ZM136 204L158 244L136 240Z', '#ff8577') +
      line('M364 300V214', '#8fa3b3', 5) +
      path('M364 214H398L388 226L398 238H364Z', '#ffd35c') +
      at(368, 216, 0.18, heart) +
      path('M22 330L30 312H70L78 330Z', '#ffd35c') +
      box(12, 328, 76, 16, 6, '#8fd0f6') +
      [26, 50, 74].map((x) => oval(x, 348, 9, 9, '#5c4742')).join(''),
  ],

  [
    'snow',
    '눈송이 마을',
    '#e2f1ff',
    (t) =>
      sky(t, '#cfe6fb', '#47549b') +
      path('M-4 186L70 104L150 176L230 96L330 184L404 130V260H-4Z', t ? '#8f9fd0' : '#e8f4ff') +
      path('M-4 222Q100 184 210 216T404 208V404H-4Z', '#fff') +
      pine(36, 142, 0.95, '#78b99a') +
      pine(184, 158, 0.72, '#8cc7aa') +
      pine(378, 142, 0.9, '#78b99a') +
      sh(
        'M36 142L48 158L36 154L24 158ZM184 158L194 170L184 167L174 170ZM378 142L390 158L378 154L366 158Z',
        '#fff',
        0.95,
      ) +
      house(78, 190, 78, 62, '#ffd9b8', '#ff8a7c', t) +
      house(236, 178, 96, 74, '#fff0c9', '#7cb8ea', t) +
      sh(
        'M68 194L117 152L166 194Q150 184 140 192Q128 180 116 192Q104 180 92 190Q80 182 68 194ZM226 182L284 132L342 182Q326 172 312 182Q298 170 284 182Q270 170 256 180Q242 172 226 182Z',
        '#fff',
        1,
      ) +
      path('M300 128V108H316V146', '#d58f70') +
      (t ? glow(114, 214, 50) + glow(282, 210, 60) : '') +
      oval(136, 330, 122, 40, '#bfe8fb') +
      line('M66 330q40 -20 80 0M130 348q36 -14 76 0', '#fff', 4) +
      path('M260 300Q330 270 404 296V404H234Q232 330 260 300Z', '#f1f8ff') +
      path('M264 340H344Q356 338 358 326', 'none', 'stroke-width="6"') +
      box(270, 318, 66, 13, 5, '#ff8a7c') +
      line('M280 331V340M326 331V340', '#a8744f', 5) +
      n(30, (i) => dot((i * 67) % 400, (i * 89) % 390, 2 + (i % 2), 2 + (i % 2), '#fff')),
  ],

  [
    'farm',
    '햇살 농장',
    '#e6f3bf',
    (t) =>
      sky(t) +
      path('M-4 190Q80 130 190 176T404 156V404H-4Z', '#b9e08a') +
      path('M-4 226Q140 180 404 220V404H-4Z', '#9fd57b') +
      path('M62 116L30 154V244H160V154L128 116Z', '#ff8a7c') +
      path('M22 160L56 112H134L168 160L156 164L126 124H64L34 164Z', '#fff') +
      box(72, 184, 46, 60, 2, '#fff4e4') +
      line('M72 184L118 244M118 184L72 244', '#ff8a7c', 5) +
      oval(95, 150, 12, 12, t ? '#ffe58a' : '#fff4e4') +
      (t ? glow(95, 176, 60) : '') +
      path('M178 152Q178 128 198 128Q218 128 218 152V244H178Z', '#dfe7ee') +
      path('M176 154Q178 122 198 120Q218 122 220 154Z', '#8fa9c0') +
      line('M180 176H216M180 200H216M180 224H216', '#a9bccd', 3) +
      tree(294, 154, 1.02) +
      [
        [276, 146],
        [304, 138],
        [312, 166],
        [284, 170],
      ]
        .map(([x, y]) => oval(x, y, 6, 6, '#ff6b6b'))
        .join('') +
      tree(370, 170, 0.8, '#9bd98a') +
      line('M-4 262H404M-4 280H404', '#fff', 7) +
      n(10, (i) =>
        path(`M${8 + i * 43} 290V252L${15 + i * 43} 244L${22 + i * 43} 252V290Z`, '#fff'),
      ) +
      path('M-4 306H404V404H-4Z', '#c58f62') +
      n(4, (i) =>
        path(
          `M-4 ${314 + i * 24}Q100 ${304 + i * 24} 200 ${314 + i * 24}T404 ${314 + i * 24}V${324 + i * 24}Q300 ${334 + i * 24} 200 ${324 + i * 24}T-4 ${324 + i * 24}Z`,
          '#a8744f',
          'class="sh" stroke="none"',
        ),
      ) +
      n(9, (i) => at(8 + i * 44, 300, 0.24, art(i % 2 ? 'pot' : 'carrot'))) +
      n(7, (i) => at(24 + i * 54, 372, 0.26, art('pumpkin'))),
  ],

  [
    'spring',
    '온천 골목',
    '#ffe6d6',
    (t) =>
      sky(t, '#ffe7d8', '#4f4a86') +
      path('M-4 178Q70 96 160 160T330 132T404 158V260H-4Z', t ? '#6b6ba6' : '#f2c3bd') +
      path('M-4 214H404V404H-4Z', '#e9d9bd') +
      box(18, 128, 156, 100, 3, '#fff0d8') +
      path('M0 134Q26 118 36 94H156Q166 118 192 134Z', '#5d7d99') +
      line('M44 108H148M30 122H162', '#8fb0c9', 3) +
      box(32, 156, 40, 44, 2, t ? '#ffe58a' : '#fffaf0') +
      line('M52 156V200M32 178H72', '#b98360', 3) +
      box(88, 148, 70, 80, 2, '#a8744f') +
      path(
        'M86 148H160V178Q148 186 142 176Q132 188 123 176Q112 188 104 176Q96 186 86 178Z',
        '#ff9c8a',
      ) +
      line('M108 164q6 -8 0 -14M123 166q6 -8 0 -14M138 164q6 -8 0 -14', '#fff', 3) +
      box(236, 150, 150, 78, 3, '#ffe1b8') +
      path('M222 156L248 120H374L400 156Z', '#d98a6a') +
      [250, 294, 338].map((x) => box(x, 170, 32, 34, 2, t ? '#ffe58a' : '#fffaf0')).join('') +
      line('M200 214V132M214 214V132', '#d9574f', 6) +
      line('M190 138H224', '#d9574f', 7) +
      [204, 384]
        .map(
          (x) =>
            path(`M${x - 12} 92H${x + 12}L${x + 16} 118Q${x} 128 ${x - 16} 118Z`, '#ffb35c') +
            line(`M${x} 92V80`),
        )
        .join('') +
      (t ? glow(204, 106, 36) + glow(384, 106, 36) + glow(100, 180, 70) + glow(310, 190, 70) : '') +
      path('M60 264Q200 228 340 262Q404 300 344 348Q200 392 58 348Q-2 304 60 264Z', '#c3c9d4') +
      path('M78 278Q200 246 324 276Q372 304 328 336Q200 370 76 336Q30 306 78 278Z', '#9fe0ea') +
      line('M120 296q20 -8 40 0M220 318q24 -8 48 0M140 330q18 -8 36 0', '#fff', 4) +
      [
        [44, 288, 22],
        [30, 322, 20],
        [70, 352, 24],
        [130, 366, 22],
        [270, 366, 24],
        [338, 344, 22],
        [368, 306, 20],
        [340, 270, 20],
      ]
        .map(([x, y, r]) => oval(x, y, r, r * 0.7, '#dfe3ea'))
        .join('') +
      [110, 200, 290]
        .map(
          (x) =>
            `<path class="sh" d="M${x} 262q-14 -18 0 -36t0 -36" fill="none" stroke="#fff" stroke-width="8" opacity=".5"/>`,
        )
        .join('') +
      at(150, 288, 0.24, art('tangerine')) +
      at(232, 282, 0.2, art('tangerine')),
  ],

  [
    'garden',
    '요정의 꽃밭',
    '#f0ddff',
    (t) =>
      sky(t, '#e9defd', '#4a4390') +
      `<g fill="none" stroke-width="9" class="sh">${['#ffb3b3', '#ffdf9a', '#bfeab0', '#b5dcff'].map((c, i) => `<path stroke="${c}" d="M${70 + i * 9} 200A${130 - i * 9} ${130 - i * 9} 0 0 1 ${330 - i * 9} 200"/>`).join('')}</g>` +
      path('M-4 196Q90 150 200 186T404 176V404H-4Z', '#b7e6a6') +
      tree(40, 130, 1, '#ffb9d0') +
      tree(366, 126, 1.05, '#ffb9d0') +
      tree(306, 146, 0.66, '#c9b3f5') +
      path('M132 190H198V256Q166 268 132 256Z', '#fff1d8') +
      path('M104 196C104 134 134 114 166 114C198 114 228 134 228 196Q166 212 104 196Z', '#ff8a9c') +
      [
        [136, 156, 11],
        [176, 138, 13],
        [204, 172, 10],
        [160, 178, 8],
      ]
        .map(([x, y, r]) => oval(x, y, r, r * 0.9, '#fff'))
        .join('') +
      path('M154 260V230Q154 216 166 216Q178 216 178 230V260Z', '#a56c4a') +
      oval(144, 222, 7, 8, t ? '#ffe58a' : '#bdeaff') +
      oval(188, 222, 7, 8, t ? '#ffe58a' : '#bdeaff') +
      path('M260 222H304V262Q282 270 260 262Z', '#fff1d8') +
      path('M242 226C242 184 262 172 282 172C302 172 322 184 322 226Q282 238 242 226Z', '#b79bf0') +
      oval(268, 200, 7, 6, '#fff') +
      oval(296, 206, 8, 7, '#fff') +
      box(275, 240, 14, 26, 5, '#a56c4a') +
      path(
        'M-4 306Q80 268 150 306Q230 350 300 316Q350 294 404 308V346Q340 332 300 354Q220 388 140 342Q70 306 -4 344Z',
        '#94daf0',
      ) +
      line('M30 316q18 -6 36 2M190 344q22 10 44 4M330 324q20 -6 40 0', '#fff', 4) +
      path('M146 350Q176 290 226 366L212 374Q178 316 160 358Z', '#d6a06f') +
      line('M162 326V346M182 322V342M202 334V354', '#a8744f', 4) +
      [
        [16, 262, 0.34],
        [70, 282, 0.26],
        [344, 262, 0.32],
        [230, 282, 0.24],
      ]
        .map(([x, y, k]) => at(x, y, k, flower))
        .join('') +
      [
        [104, 262],
        [326, 280],
        [44, 356],
        [360, 362],
      ]
        .map(([x, y]) => at(x, y, 0.36, art('tulip')))
        .join('') +
      n(8, (i) => dot((i * 53 + 20) % 390, 90 + ((i * 41) % 150), 3, 3, '#fff6c9')) +
      (t ? glow(166, 220, 66) + glow(282, 240, 46) : '') +
      grass([
        [90, 384],
        [270, 390],
        [320, 384],
        [200, 398],
      ]),
  ],
]
const dusk = '<path class="sh" stroke="none" d="M-4 -4H404V404H-4Z" fill="#2c2f86" opacity=".17"/>'
export const places = list.flatMap(([id, name, tint, draw]) =>
  [false, true].map((night) => ({
    id,
    name: name + (night ? ' 밤' : ''),
    tint,
    night,
    // 배경 위에 things를 놓고, 밤이면 어둠과 불빛을 마지막에 덮습니다.
    draw(things = '') {
      lights = []
      const back = draw(night)
      return back + things + (night ? `<g pointer-events="none">${dusk}${lights.join('')}</g>` : '')
    },
  })),
)
// 어떤 물건이 어울리는 장소인지. 장면을 채울 때 먼저 꺼냅니다.
export const locals = {
  camp: 'acorn mushroom lantern backpack guitar maple tent bird cup camera ladybug kite snail lamp',
  beach: 'shell starfish crab bucket ball boat anchor turtle bird icecream umbrella hat watermelon',
  reef: 'fish octopus starfish shell turtle crab whale anchor fish shell',
  fair: 'balloon lollipop icecream teddy candy drum gift duck kite train donut crown',
  bakery: 'bread donut cake cookie milk cupcake cup teapot pretzel spoon honey strawberry',
  toyroom: 'car train robot drum blocks ball teddy duck kite rocket puzzle book gift',
  school: 'pencil book scissors backpack clock puzzle apple guitar drum pot milk lamp',
  moonbase: 'rocket planet ufo star robot camera moon lamp puzzle key cup',
  snow: 'snowman mitten sock snowflake cup gift bell candle lantern bird hat',
  farm: 'pumpkin corn carrot apple sunflower bee wateringcan strawberry grape bird ladybug milk pot',
  spring: 'tangerine teapot cup lantern umbrella maple duck bell candle fish peach',
  garden:
    'butterfly bee snail tulip rose ladybug daisy wateringcan clover mushroomhouse feather sunflower',
}
