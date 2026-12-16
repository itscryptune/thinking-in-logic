import { op, bits, range, half } from './logic.js'
import { btn, sel, table, section, mount, fig, note, change } from './ui.js'
import { text, path, svg, sw, lamp, gate, compare } from './diagrams.js'

let adder = section(
  8,
  'Can a switch do maths?',
  'Back to 1 + 1. A single bulb runs out of answers after 0 and 1. So let’s give the next bulb a different job. It counts twos.</p><p>Click <b>+ 1</b> twice. Watch the ones place go back to 0 as the twos place turns on. Keep counting. When does the next digit change?'
)
mount(
  adder,
  { i: 0 },
  (s) =>
    '<div class="copy controls">' +
    btn('down', '− 1') +
    '<b class="mono"> ' +
    s.i +
    ' = ' +
    bits(s.i, 4).join(' ') +
    ' in binary </b>' +
    btn('up', '+ 1') +
    btn('reset', 'Reset', 'link') +
    '</div>' +
    note(
      s.i === 2
        ? 'In binary, 10 means the twos place is on and the ones place is off. That’s 2.'
        : bits(s.i, 4)
            .map((v, i) => v * 2 ** (3 - i))
            .join(' + ') +
            ' = ' +
            s.i
    ),
  (s, k) => (s.i = Math.max(0, Math.min(15, s.i + (k === 'up' ? 1 : -1))))
)
adder.insertAdjacentHTML(
  'beforeend',
  '<h3>Two lights for one answer</h3><p>The top light shows the ones digit, called the <b>sum</b> bit. The bottom light shows whether there’s a two to <b>carry</b>.</p><p>Look down the Sum column. Its two 1s are in the rows where A and B differ. Which gate does that? Pick a gate for each light and check the four sums.</p>'
)
mount(
  adder,
  { i: 3, x: 'OR', y: 'XOR' },
  (s) => {
    let [a, b] = bits(s.i),
      x = op(s.x, a, b),
      y = op(s.y, a, b),
      ok = s.x === 'XOR' && s.y === 'AND'
    return (
      fig(
        '<div class="split">' +
          compare(s.i, s.x, s.y) +
          table(2, ['A', 'B', 'Sum', 'Carry'], (i) => half(...bits(i)), s.i) +
          '</div>',
        'Target table · select a row'
      ) +
      '<div class="copy controls">Top (sum) ' +
      sel('Sum', ['OR', 'AND', 'XOR'], s.x) +
      ' Bottom (carry) ' +
      sel('Carry', ['OR', 'AND', 'XOR'], s.y) +
      '</div>' +
      note(
        'Your output reads ' +
          y +
          x +
          ' = ' +
          (y * 2 + x) +
          '. ' +
          (ok
            ? 'All four sums work. This pair of gates is called a half adder.'
            : a + b === y * 2 + x
              ? 'This row works. Try ' +
                bits(
                  range(4).find(
                    (i) =>
                      op(s.x, ...bits(i)) + 2 * op(s.y, ...bits(i)) !==
                      bits(i).reduce((a, b) => a + b)
                  )
                ).join('') +
                '.'
              : 'We need ' + (a + b) + '. Check the two columns separately.')
      )
    )
  },
  (s, k, v) => {
    if (v) s[k === 'Sum' ? 'x' : 'y'] = v
    else change(s, k)
  }
)
