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
