import { op, bits } from './logic.js'
import { btn, table, section, mount, fig, note, change } from './ui.js'
import { text, path, svg, sw, lamp, gate, circuit } from './diagrams.js'

const lesson = section(1, 'Series becomes AND', 'Close A, then B.')
mount(
  lesson,
  { i: 0, seen: 1 },
  (s) =>
    fig(
      circuit(s.i, 'AND') +
        table(2, ['A', 'B', 'AND'], (i) =>
          [s.seen & (1 << i) ? op('AND', ...bits(i)) : '·'], s.i),
      'Click any row'
    ),
  (s, key) => {
    change(s, key)
    s.seen |= 1 << s.i
  }
)
