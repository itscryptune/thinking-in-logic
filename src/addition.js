import { op, bits, range, half, add } from './logic.js'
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
let calc = section(
  9,
  'Where does the carry go?',
  'A <b>half adder</b> adds two bits. But what happens when the next column already has two bits of its own? Let’s add 3 and 1. In binary that’s 11 + 01.'
)
mount(
  calc,
  { step: 0 },
  (s) => {
    const j = s.step
    const cells = (label, values) =>
      '<span>' +
      label +
      '</span>' +
      values
        .map((v, k) => '<b class="' + (k === 2 - j ? 'current' : '') + '">' + v + '</b>')
        .join('')
    return (
      '<div class="worked">' +
      cells('Place', [4, 2, 1]) +
      cells('Carry', [j >= 2 ? 1 : '', j >= 1 ? 1 : '', '']) +
      cells('3', ['', 1, 1]) +
      cells('+ 1', ['', 0, 1]) +
      cells('Sum', [j === 3 ? 1 : '·', j >= 2 ? 0 : '·', j >= 1 ? 0 : '·']) +
      '</div>' +
      note(
        [
          'Start on the right. Both ones are on. Where will the extra bit go?',
          '1 + 1 makes 10 in binary. Write 0 under the ones and carry 1 to the twos.',
          'The twos column now has three inputs. 1 + 0 + the carry makes 10 again. Write 0 and carry 1 to the fours.',
          'The last carry is worth 4. Read the bottom row from left to right. 100 in binary means 4.'
        ][j]
      ) +
      '<div class="controls">' +
      btn(
        'step',
        ['Add the ones', 'Add the twos', 'Bring down the carry', 'Start again'][j],
        'primary'
      ) +
      (j ? btn('back', 'Back', 'link') : '') +
      '</div>'
    )
  },
  (s, k) => (s.step = k === 'back' ? Math.max(0, s.step - 1) : (s.step + 1) % 4)
)
calc.insertAdjacentHTML(
  'beforeend',
  '<h3>Adding four bits at a time</h3><p>Choose 7 + 1 below. How far does the carry travel this time? Select a place value above the switches to look inside that column.</p>'
)
mount(
  calc,
  { a: 5, b: 3, j: 0, open: false },
  (s) => {
    let { cols, total } = add(s.a, s.b),
      [a, b, c, sum, carry, p, q, t] = cols[s.j],
      order = [3, 2, 1, 0]
    let row = (k, n) =>
      '<span>' +
      k.toUpperCase() +
      '</span><span></span>' +
      order.map((j) => btn(k + j, (n >> j) & 1, (n >> j) & 1 ? 'on' : '')).join('') +
      '<b>' +
      n +
      '</b>'
    let inner = svg(
      sw(60, 60, a) +
        sw(60, 171, b, 'B') +
        (s.j ? sw(60, 284, c, 'C', 'Cin') : text(60, 290, 'Cin 0')) +
        path('M99 60H123V82H147', a) +
        path('M99 171H123V118H147', b) +
        gate(187, 100, 'HA 1') +
        path('M227 88H306', p) +
        path('M99 284H283V124H306', c) +
        gate(346, 106, 'HA 2') +
        path('M386 94H501', sum) +
        lamp(528, 94, sum, 'Sum') +
        path('M227 112H249V230H381', q) +
        path('M386 118H395V180H331V266H381', t) +
        gate(421, 248, 'OR') +
        path('M461 248H501', carry) +
        lamp(528, 248, carry, 'Carry'),
      355,
      600
    )
    return (
      '<div class="controls copy">' +
      ['7 + 1', '15 + 1', '15 + 15'].map((v, i) => btn('preset' + i, v)).join('') +
      '</div>' +
      fig(
        '<div class="calc"><small>Place</small><span>16</span>' +
          order.map((j) => btn('j' + j, 2 ** j, j === s.j ? 'sel' : '')).join('') +
          '<small>Dec.</small>' +
          row('a', s.a) +
          row('b', s.b) +
          '<small>In</small><span>←</span>' +
          order.map((j) => '<span class="blue">' + cols[j][2] + '</span>').join('') +
          '<span></span><span>=</span>' +
          bits(total, 5)
            .map((v) => '<b>' + v + '</b>')
            .join('') +
          '<b>' +
          total +
          '</b></div>',
        'Carry travels ← left. In = incoming carry.'
      ) +
      note(
        'At the ' +
          2 ** s.j +
          's place, ' +
          a +
          ' + ' +
          b +
          ' + ' +
          c +
          ' gives ' +
          sum +
          ' here and sends ' +
          carry +
          ' left.' +
          (total >= 16 ? ' A fifth bit holds the extra 16.' : '')
      ) +
      '<p>This is a <b>full adder</b>. The first half adder (HA 1) adds A and B. The second (HA 2) adds the carry coming in, labelled Cin. If either half produces a carry, OR sends it to the next column.</p>' +
      fig(
        inner,
        s.j
          ? 'Changing Cin also changes the lower bits.'
          : 'The ones place has no incoming carry. Select 2, 4 or 8 to try Cin.',
        btn('open', s.open ? 'Hide gates' : 'See inside', 'link')
      ) +
      (s.open
        ? '<div class="copy mono">HA 1　' +
          a +
          ' XOR ' +
          b +
          ' = ' +
          p +
          '　·　' +
          a +
          ' AND ' +
          b +
          ' = ' +
          q +
          '<br>HA 2　' +
          p +
          ' XOR ' +
          c +
          ' = ' +
          sum +
          '　·　' +
          p +
          ' AND ' +
          c +
          ' = ' +
          t +
          '<br>Carry　' +
          q +
          ' OR ' +
          t +
          ' = ' +
          carry +
          '</div>'
        : '')
    )
  },
  (s, k) => {
    if (k.startsWith('preset'))
      [s.a, s.b] = [
        [7, 1],
        [15, 1],
        [15, 15]
      ][+k.slice(-1)]
    else if (k === 'open') s.open = !s.open
    else if (k === 'C') {
      if (!s.j) s.j = 1
      let m = (1 << s.j) - 1,
        v = add(s.a, s.b).cols[s.j][2]
      s.a = (s.a & ~m) | (v ? 0 : m)
      s.b = (s.b & ~m) | (v ? 0 : 1)
    } else if (k[0] === 'j') s.j = +k[1]
    else s[k[0].toLowerCase()] ^= 1 << (k.length === 1 ? s.j : +k[1])
  }
)
calc.insertAdjacentHTML(
  'beforeend',
  '<p>Try 15 + 1. All four sum bits go dark, but the answer isn’t zero. Look at the carry in the 16 column.</p>'
)
