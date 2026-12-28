// Illustration helpers. Each drawing is a group in a 100 × 100 coordinate system.
export const ink = '#603f3a'
export const path = (d, f = 'none', more = '') => `<path d="${d}" fill="${f}" ${more}/>`
export const oval = (x, y, w, h, f, more = '') =>
  `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${f}" ${more}/>`
export const box = (x, y, w, h, r, f) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`
export const at = (x, y, k, art, rot = 0) =>
  `<g transform="translate(${x} ${y}) scale(${k}) rotate(${rot} 50 50)">${art}</g>`
export const svg = (art, view = '0 0 100 100', width = 3) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view}" stroke="${ink}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${art}</svg>`
const plain = (s) => `<g stroke="none">${s}</g>`
export const heart = path('M50 90C-32 40 25 -6 50 29C75 -6 132 40 50 90Z', '#ff8194')
export const star = path(
  'M44 12Q50 1 56 12L67 32L90 36Q100 38 93 47L76 64L80 86Q82 97 72 92L50 81L28 92Q18 97 20 86L24 63L7 47Q0 38 10 36L33 32Z',
  '#ffdc62',
)
export const flower =
  Array.from({ length: 6 }, (_, i) =>
    oval(50, 25, 15, 21, '#fffdf8', `transform="rotate(${i * 60} 50 50)"`),
  ).join('') + oval(50, 50, 18, 18, '#ffca46')
export const cloud = path(
  'M16 72C-6 71 -5 39 17 40C19 9 61 10 66 34C82 24 93 41 89 49C106 51 102 73 85 72Z',
  '#fff',
)
const face = plain(
  oval(28, 70, 8, 5, '#ffb0a5') +
    oval(72, 70, 8, 5, '#ffb0a5') +
    oval(34, 61, 3.4, 4.5, ink) +
    oval(66, 61, 3.4, 4.5, ink),
)
export const bunny =
  path(
    'M28 38C3 -6 42 -10 44 34Q50 33 56 34C58 -10 97 -6 72 38C105 53 103 96 50 96C-3 96 -5 53 28 38Z',
    '#fffdf9',
  ) +
  plain(path('M30 32Q18 10 30 12Q36 15 37 30Z M63 30Q64 10 73 12Q80 15 70 32Z', '#ffb9bc')) +
  face +
  path('M43 68Q46 74 50 68Q54 74 57 68')
export const chick =
  path('M42 28C25 10 43 5 50 21C63 1 74 21 59 28C99 34 109 96 50 96C-9 96 1 34 42 28Z', '#ffe16b') +
  face +
  oval(50, 68, 7, 4, '#ff9c4a')
export const bear =
  oval(22, 35, 17, 17, '#d8925e') +
  oval(78, 35, 17, 17, '#d8925e') +
  oval(50, 61, 42, 35, '#f2b77b') +
  face +
  plain(oval(50, 72, 13, 11, '#fff0d9')) +
  oval(50, 68, 4, 2, ink) +
  path('M50 70V75')
export const carrot =
  path('M42 33C15 5 44 -4 48 21C54 -9 77 6 59 26C88 12 84 40 55 39Z', '#71c98b') +
  path('M26 50C18 19 82 19 74 50L56 91Q50 101 44 91Z', '#ff9b44') +
  path('M27 53H42M65 71H52')
const bow =
  path('M48 47Q3 7 8 52T48 58Q98 95 92 49T48 47Z', '#ff7897') + oval(50, 52, 12, 12, '#ffbec8')
const dress =
  path(
    'M37 10Q50 26 63 10Q80 10 92 32L76 43L69 36L66 45Q84 64 89 84Q51 101 11 84Q18 60 34 45L31 36L24 43L8 32Q16 12 37 10Z',
    '#ff90b0',
  ) +
  path('M32 45H68M19 78Q50 90 81 78', '#ffc7d9') +
  at(32, 26, 0.36, bow) +
  plain(at(41, 56, 0.18, flower))
const palette =
  path('M57 16C15 2 -9 64 26 84C47 98 75 91 64 71Q59 60 77 62C107 66 92 24 57 16Z', '#ffe1ad') +
  oval(48, 69, 7, 8, '#fff9ef') +
  ['#ff7777', '#ffcc42', '#72d39d', '#68bbff', '#be8df1']
    .map((c, i) => oval([68, 47, 29, 23, 29][i], [35, 29, 39, 57, 73][i], 7, 7, c))
    .join('') +
  path('M69 58L87 12Q94 2 97 14L80 62Z', '#75c4ff') +
  path('M69 54L82 59L76 71L64 66Z', '#fff') +
  path('M64 66Q49 69 48 88Q75 87 76 71Z', '#ff717d')
const maze =
  box(8, 10, 83, 82, 12, '#fffefa') +
  path(
    'M30 11V32H69V10M9 51H32V72M54 91V52H71V70H91',
    'none',
    'stroke="#67b791" stroke-width="6"',
  ) +
  at(7, 5, 0.32, bunny) +
  at(56, 51, 0.5, carrot, 31)
const puzzle =
  path(
    'M14 26H36C23 0 66 0 54 26H76V47C102 33 102 77 76 64V86H54C66 60 23 60 36 86H14V64C40 77 40 33 14 47Z',
    '#7fbef4',
  ) +
  path(
    'M14 26H36C23 0 66 0 54 26H76V47C102 33 102 77 76 64V86H54C66 60 23 60 36 86H14V64C40 77 40 33 14 47Z',
    '#72d7bb',
    'transform="translate(0 -5)"',
  ) +
  at(31, 31, 0.3, heart)
const cards =
  at(-4, 0, 1, box(17, 16, 46, 66, 8, '#ac9ef4') + at(20, 28, 0.39, star), -16) +
  at(3, 3, 1, box(37, 16, 46, 66, 8, '#fff') + at(39, 27, 0.42, heart), 13)
const glass =
  path('M59 66L82 92Q94 95 92 82L68 58Z', '#fa9465') +
  oval(42, 41, 33, 33, '#79d1d9') +
  oval(42, 41, 25, 25, '#e5fbff') +
  at(21, 20, 0.42, bear)
const shop =
  box(15, 32, 70, 55, 5, '#ffdd92') +
  box(24, 51, 24, 22, 2, '#bdeaff') +
  box(56, 51, 20, 36, 3, '#db9769') +
  path('M7 34L19 13H81L93 34Z', '#ff8177') +
  Array.from({ length: 5 }, (_, i) =>
    at(7 + i * 17.2, 0, 1, path('M0 34H17.2V38C17.2 50 0 50 0 38Z', i % 2 ? '#fff7df' : '#ff8177')),
  ).join('') +
  plain(path('M31 14H41L38 34H24ZM59 14H69L76 34H62Z', '#fff7df')) +
  at(22, 51, 0.27, heart)
const pics =
  box(7, 13, 65, 58, 6, '#fff') +
  box(14, 20, 51, 44, 2, '#bfe5ff') +
  oval(29, 34, 7, 7, '#ffcb5d') +
  path('M14 53L29 43L47 57V64H14Z', '#8ace81') +
  box(29, 32, 65, 58, 6, '#fff') +
  box(36, 39, 51, 44, 2, '#bfe5ff') +
  at(40, 43, 0.19, star) +
  path('M36 72L51 62L67 73L80 62L87 69V83H36Z', '#85cf84')
const words =
  box(5, 14, 57, 48, 14, '#fff') +
  box(42, 44, 53, 44, 14, '#ffd25c') +
  path(
    'M20 29H33V47M43 26V51M43 36H50 M57 58V74H70M78 55V78M78 66H85',
    'none',
    'stroke-width="4.5"',
  )
export const icons = [palette, maze, dress, puzzle, cards, glass, pics, shop, words]
export const gallery =
  box(7, 22, 86, 67, 8, '#fff') +
  box(15, 30, 70, 51, 3, '#bcecff') +
  oval(68, 45, 8, 8, '#ffe075') +
  path('M15 68L36 46L56 65L69 57L85 69V81H15Z', '#89d393') +
  at(30, -5, 0.4, heart)
export function landscape() {
  const rainbow = ['#ff968f', '#ffce63', '#fff390', '#91dcaa', '#91c4fa']
    .map((c, i) =>
      path(
        `M${19 + i * 6} 80a${48 - 6 * i} ${48 - 6 * i} 0 0 1 ${96 - 12 * i} 0`,
        'none',
        `stroke="${c}" stroke-width="6.5"`,
      ),
    )
    .join('')
  return svg(
    plain(
      rainbow +
        at(-15, 36, 0.74, cloud) +
        at(74, 52, 0.47, cloud) +
        at(266, 15, 0.62, cloud) +
        at(327, 38, 0.8, cloud),
    ) +
      at(129, 0, 0.37, star, -14) +
      at(246, 25, 0.26, heart, 14) +
      at(321, 2, 0.28, star, 14) +
      at(111, 22, 1.04, bunny, -8) +
      at(189, 45, 0.81, chick, 10) +
      plain(
        path('M0 83Q66 62 130 110Q225 151 316 87Q350 66 390 73V150H0Z', '#a9dfa8') +
          path('M0 111Q67 87 137 112Q190 122 262 106Q350 81 390 107V150H0Z', '#fff9ec') +
          at(28, 81, 0.21, flower) +
          at(330, 80, 0.19, flower) +
          at(362, 75, 0.13, flower),
      ) +
      oval(141, 112, 10, 7, 'white') +
      oval(187, 115, 10, 7, 'white'),
    '0 0 390 130',
    2.6,
  )
}
export const decor = [star, heart, flower, carrot, bear, bunny, chick, bow]
