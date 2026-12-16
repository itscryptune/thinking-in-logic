import { op, bits, range } from './logic.js'
import { btn, sel, table, section, mount, fig, note, change } from './ui.js'
import { text, path, dot, svg, sw, lamp, gate, circuit } from './diagrams.js'

let mystery = section(
  5,
  'Inside the black box',
  'Each box hides a different circuit. Flip the switches and watch the bulb. Can you tell what’s inside before you fill in all four rows?'
)
mount(
  mystery,
  { i: 0, r: 0, seen: 1, msg: '', done: false },
  (s) => {
    let g = ['AND', 'XOR', 'NAND'][s.r],
      opts = [
        ['AND', 'OR', 'XOR'],
        ['OR', 'XOR'],
        ['NOT after AND', 'NOT after OR']
      ][s.r]
    return (
      fig(
        '<div class="split">' +
          circuit(s.i, s.done ? g : '?', op(g, ...bits(s.i))) +
          table(
            2,
            ['A', 'B', 'OUT'],
            (i) => [(s.seen >> i) & 1 ? op(g, ...bits(i)) : '·'],
            s.i
          ) +
          '</div>',
        'Box ' +
          (s.r + 1) +
          ' / 3　·　' +
          bits(s.seen, 4).filter(Boolean).length +
          ' tests'
      ) +
      '<div class="copy controls">' +
      (s.done
        ? s.r < 2
          ? btn('next', 'Next box →', 'primary')
          : 'All three circuits identified.'
        : opts.map((t, j) => btn('guess' + j, t)).join('')) +
      '</div>' +
      note(s.msg)
    )
  },
  (s, k) => {
    if (k === 'next')
      Object.assign(s, { i: 0, r: s.r + 1, seen: 1, done: false, msg: '' })
    else if (k.startsWith('guess')) {
      let g = ['AND', 'XOR', 'NAND'][s.r],
        guess = [
          ['AND', 'OR', 'XOR'],
          ['OR', 'XOR'],
          ['NAND', 'NOR']
        ][s.r][+k.slice(-1)]
      let test = range(4).find(
        (i) =>
          (s.seen >> i) & 1 &&
          op(g, ...bits(i)) !==
            (guess === 'NOR' ? 1 - op('OR', ...bits(i)) : op(guess, ...bits(i)))
      )
      let enough = s.r === 1 ? !!(s.seen & 8) : !!(s.seen & 6)
      if (test !== undefined) {
        s.i = test
        s.msg =
          'Look at ' + bits(test).join('') + '. Your guess predicts the opposite output.'
      } else if (!enough)
        s.msg =
          'That fits so far. Try ' +
          (s.r === 1 ? '11' : '01 or 10') +
          ' to separate the possibilities.'
      else if (guess === g) {
        s.done = true
        s.msg = [
          'AND needs both inputs. One closed switch left the bulb dark. That rules out OR and XOR.',
          'XOR rejects 11. Every other row agrees with OR.',
          'NAND is AND followed by NOT. Only 11 turns it off.'
        ][s.r]
      } else s.msg = 'Try just one switch on. Both inverted gates agree at 11.'
    } else {
      change(s, k)
      s.seen |= 1 << s.i
      if (!s.done) s.msg = ''
    }
  }
)
let tasks = section(
  6,
  'When should the light turn on?',
  'Now you choose what goes inside the box. Pick the gates, then use <b>Test circuit</b> to check every switch setting. If a row fails, click it to see why.'
)
const puzzles = [
  [
    'Garden light',
    'The garden light keeps coming on in broad daylight. A detects daylight and B detects movement. The light should only come on if someone walks past after dark.',
    'Invert daylight first. Then require both darkness and motion.'
  ],
  [
    'Manual switch',
    'You’re sitting outside reading. Every time you sit still, the light goes out. Add a switch C that keeps it on. With C off, it should still respond to movement after dark.',
    'An override is enough by itself. Use OR at the end.'
  ],
  [
    'Repair',
    'This light should come on if a window (A) or a door (B) is open, even if both are open. Sleep mode (C) should keep it off. One gate is wrong. Test the circuit before you change it.',
    'Both sensors can be active together. Check the first gate.'
  ],
  [
    'Build XOR',
    'The top and bottom gates both read A and B. The bottom wire passes through NOT. Choose the three gates so the Out column matches XOR.',
    'Combine “at least one” with “not both”.'
  ]
]
function builder(id, t) {
  let el =
    t === 3
      ? section(
          id,
          'Can you build XOR without XOR?',
          'XOR lights up when exactly one switch is on. OR almost works, but it also lights up when both are on. Which gate could catch that one case?'
        )
      : tasks
  mount(
    el,
    {
      t,
      i: 0,
      g: t === 3 ? ['AND', 'OR', 'AND'] : ['PASS', 'OR', 'AND'],
      tested: false,
      fold: false
    },
    (s) => {
      let t = s.t,
        [, desc, hint] = puzzles[t],
        n = t === 1 || t === 2 ? 3 : 2,
        [a, b, c] = bits(s.i, n),
        [f, g, h] = s.g
      let calc = (i) => {
        let [a, b, c] = bits(i, n),
          x = t < 2 ? (f === 'NOT' ? 1 - a : a) : op(f, a, b),
          y = t < 2 ? op(g, x, b) : t === 2 ? (g === 'NOT' ? 1 - c : c) : op(g, a, b)
        return [
          x,
          y,
          t === 0 ? y : op(h, t === 1 ? y : x, t === 1 ? c : t === 2 ? y : 1 - y),
          [!a & b, (!a & b) | c, (a | b) & !c, a ^ b][t] * 1
        ]
      }
      let [x, y, z] = calc(s.i),
        fail = range(2 ** n).filter((i) => calc(i)[2] !== calc(i)[3]),
        ok = s.tested && !fail.length
      let drawing = sw(60, 62, a) + sw(60, 189, b, 'B'),
        end = t === 0 ? 365 : 535
      if (t < 2)
        drawing +=
          path('M99 62H142', a) +
          gate(182, 62, f) +
          path('M222 62H250V107H295', x) +
          path('M99 189H250V143H295', b) +
          gate(325, 125, g)
      else
        drawing +=
          path('M99 62H144V74H189', a) +
          path('M99 189H165V110H189', b) +
          gate(219, 92, f) +
          path('M259 92H425V147H465', x)
      if (n === 3) drawing += sw(60, 303, c, 'C')
      if (t === 1)
        drawing += path('M365 125H414V147H465', y) + path('M99 303H414V183H465', c)
      if (t === 2)
        drawing +=
          path('M99 303H233', c) + gate(273, 303, g) + path('M313 303H402V183H465', y)
      if (t === 3)
        drawing +=
          path('M144 74V249H189', a) +
          path('M165 189V285H189', b) +
          dot(144, 74, a) +
          dot(165, 189, b) +
          gate(219, 267, g) +
          path('M259 267H287', y) +
          gate(327, 267, 'NOT') +
          path('M367 267H406V183H465', 1 - y)
      if (t) drawing += gate(495, 165, h)
      if (t === 3)
        drawing +=
          text(219, 40, '1', null, 19) +
          text(219, 217, '2', null, 19) +
          text(495, 115, '3', null, 19)
      drawing +=
        path('M' + end + ' ' + (t ? 165 : 125) + 'h65', z) +
        lamp(end + 92, t ? 165 : 125, z)
      let two = ['AND', 'OR', ...(t === 3 ? [] : ['XOR'])],
        one = ['PASS', 'NOT']
      return (
        (t !== 3
          ? '<div class="controls copy">' +
            puzzles
              .slice(0, 3)
              .map(([v], i) => btn('p' + i, v, i === t ? 'sel' : ''))
              .join('') +
            '</div>'
          : '') +
        '<p>' +
        desc +
        '</p>' +
        fig(
          (t === 3 && !s.tested ? '<div class="split reference">' : '') +
            (s.fold ? circuit(s.i, 'XOR') : svg(drawing, t ? 375 : 254, end + 150)) +
            (t === 3 && !s.tested
              ? table(2, ['A', 'B', 'XOR', 'Out'], (i) => [calc(i)[3], calc(i)[2]], s.i) +
                '</div>'
              : ''),
          'A = ' + a + '　B = ' + b + (n === 3 ? '　C = ' + c : '')
        ) +
        '<div class="copy"><div class="controls">' +
        (s.fold
          ? ''
          : s.g
              .slice(0, t ? 3 : 2)
              .map(
                (v, i) =>
                  '<label class="mono">' +
                  (i + 1) +
                  ' ' +
                  sel(
                    'Gate ' + (i + 1),
                    [t < 2 ? one : two, t === 2 ? one : two, two][i],
                    v
                  ) +
                  '</label>'
              )
              .join('')) +
        btn('test', 'Test circuit', 'primary') +
        (t === 3 && ok ? btn('fold', s.fold ? 'Expand XOR' : 'Collapse into XOR') : '') +
        '</div>' +
        (s.fold || t === 3
          ? ''
          : '<small>' +
            [
              'Gate 1 is on the left. PASS leaves A unchanged.',
              'Gate 1 is on the left. PASS leaves A unchanged.',
              'Gate 1 reads the sensors. Gate 2 reads C.',
              'Gate 1 is at the top, 2 is at the bottom and 3 is on the right.'
            ][t] +
            '</small>') +
        (s.tested
          ? note(
              ok
                ? t === 3
                  ? 'You’ve built XOR using AND, OR and NOT. Collapse the circuit to see it as a single gate.'
                  : 'All ' + 2 ** n + ' settings work.'
                : 2 ** n -
                    fail.length +
                    ' of ' +
                    2 ** n +
                    ' correct. Click a × row to see where the rule breaks.'
            ) +
            table(
              n,
              [...'ABC'.slice(0, n), t === 3 ? 'XOR' : 'Goal', 'Out', ''],
              (i) => [calc(i)[3], calc(i)[2], fail.includes(i) ? '×' : '✓'],
              s.i
            )
          : '') +
        '<details><summary>Hint</summary>' +
        hint +
        '</details></div>'
      )
    },
    (s, k, v) => {
      if (k[0] === 'p') {
        s.t = +k[1]
        s.g = s.t === 2 ? ['XOR', 'NOT', 'AND'] : ['PASS', 'OR', 'AND']
        s.i = 0
        s.tested = false
      } else if (k.startsWith('Gate')) {
        s.g[+k.slice(-1) - 1] = v
        s.tested = false
      } else if (k === 'test') s.tested = true
      else if (k === 'fold') s.fold = !s.fold
      else change(s, k, [2, 3, 3, 2][s.t])
    }
  )
}
builder(6, 0)
builder(7, 3)
