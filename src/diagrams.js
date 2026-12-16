import { bits, range } from './logic.js'

const text = (x, y, t, c = '', size = 16) =>
  '<text x="' +
  x +
  '" y="' +
  y +
  '" style="font-size:' +
  size +
  'px;fill:' +
  (c || 'var(--i)') +
  '">' +
  t +
  '</text>'
const path = (d, v) => '<path class="trace ' + (v ? 'live' : '') + '" d="' + d + '"/>'
const dot = (x, y, v) =>
  '<circle cx="' +
  x +
  '" cy="' +
  y +
  '" r="5" fill="' +
  (v ? 'var(--b)' : '#858981') +
  '"/>'
const svg = (body, h = 220, w = 540) =>
  '<svg viewBox="0 0 ' + w + ' ' + h + '">' + body + '</svg>'
const group = (x, y, s) => '<g transform="translate(' + x + ' ' + y + ')">' + s + '</g>'
function sw(x, y, v, k = 'A', name = k) {
  return group(
    x,
    y,
    `<g role="switch" aria-label="${name}" aria-checked="${!!v}" tabindex="0" data-k="${k}"><rect class="hit" x="-58" y="-52" width="116" height="104" fill="transparent"/>
<rect class="device" x="-39" y="-19" rx="19" width="78" height="38" style="fill:${v ? 'var(--b)' : '#e4e5df'}"/>
<circle class="device" cx="${v ? 20 : -20}" r="14"/>${text(0, 43, name + ' ' + v, '', 18)}</g>`
  )
}
function lamp(x, y, v, name = 'OUT') {
  return group(
    x,
    y,
    `<g class="device" style="fill:${v ? '#ffda48' : 'var(--p)'}"><path d="M-12 19 C-12 10 -27 7 -27 -10 A27 27 0 1 1 27 -10 C27 7 12 10 12 19 Z"/><path d="M-12 25H12M-10 31H10M-5 37H5M-5 18L-10 -6L0 1L10 -6L5 18" fill="none"/>${
      v
        ? range(7)
            .map(
              (i) =>
                '<path transform="translate(0 -10) rotate(' +
                (i * 40 - 120) +
                ')" d="M0 -35V-45"/>'
            )
            .join('')
        : ''
    }</g>` + text(0, 60, name + ' ' + v, '', 17)
  )
}
function contact(x, y, k, v, live) {
  let color = live ? 'var(--b)' : '#383b3a'
  return group(
    x,
    y,
    `<g role="switch" tabindex="0" aria-label="Switch ${k}" aria-checked="${!!v}" data-k="${k}">
<rect class="hit" x="-65" y="-48" width="130" height="92" rx="5" fill="transparent"/>
<g stroke="${color}" fill="white" stroke-width="3">
<path d="M-32 0L${v ? '32 0' : '23 -31'}" stroke-width="5" stroke-linecap="round"/>
<circle cx="-32" r="5"/><circle cx="32" r="5"/></g>
${text(0, 31, k + (v ? ' closed' : ' open'), color, 18)}</g>`
  )
}
function loop(i, parallel, single = false) {
  let [a, b] = bits(i),
    lit = single ? i : parallel ? a | b : a & b
  let d = path('M52 145V94H105M375 94H438V145M438 195V227H52V161', lit)
  d +=
    path('M30 145H74M40 161H64', lit) +
    text(16, 150, '+') +
    text(16, 168, '−') +
    text(95, 177, 'Cell')
  if (single) d += path('M105 94H208M272 94H375', lit) + contact(240, 94, 'A', i, lit)
  else if (parallel) {
    d +=
      path('M105 94V46H208M272 46H375V94', a) + path('M105 94V150H208M272 150H375V94', b)
    d +=
      dot(105, 94, lit) +
      dot(375, 94, lit) +
      contact(240, 46, 'A', a, a) +
      contact(240, 150, 'B', b, b)
  } else
    d +=
      path('M105 94H130M194 94H286M350 94H375', lit) +
      contact(162, 94, 'A', a, lit) +
      contact(318, 94, 'B', b, lit)
  d +=
    group(
      438,
      170,
      '<circle class="device" r="25" style="fill:' +
        (lit ? '#ffda48' : 'white') +
        '"/><path class="device" d="M-17 -17L17 17M-17 17L17 -17"/>'
    ) + text(378, 177, lit ? 'On' : 'Off', '', 18)
  return parallel ? svg(d, 245, 490) : svg(group(0, -44, d), 201, 490)
}
export { loop }
