import { op, bits } from './logic.js'
import { btn, table, section, mount, fig, note, change } from './ui.js'
import { text, path, svg, sw, lamp, gate, circuit, compare } from './diagrams.js'

for (let [id, g, title, copy] of [
  [
    1,
    'AND',
    'Series becomes AND',
    'Read the diagram from left to right. A and B feed into an <b>AND gate</b>. Just like the switches in series, both have to be on for the bulb to light.</p><p>Each pair of switch settings fills in one row of the <b>truth table</b>. Click a blank row to see what happens for that pair.'
  ],
  [
    2,
    'OR',
    'Parallel becomes OR',
    'The bottom bulb works like the parallel circuit. Its <b>OR gate</b> needs at least one input on. It also lights up when both are on.</p><p>These two gates share the same switches. Can you light just the OR bulb? What about just the AND bulb?'
  ],
  [
    4,
    'XOR',
    'Does “or” include both?',
    'Your breakfast includes one drink, tea or coffee. A stands for tea and B for coffee. Switch both on. The OR gate would let you have both drinks.</p><p><b>XOR</b> is short for <b>exclusive OR</b>. It gives 1 when exactly one input is 1. If both inputs are 0 or both are 1, it gives 0.</p><p>Leave tea on and switch coffee off. Which light changes?'
  ]
]) {
  let el = section(id, title, copy),
    h = id === 2 ? 'AND' : 'OR'
  mount(
    el,
    { i: 0, seen: 1 },
    (s) => {
      let gs = id === 1 ? [g] : [h, g]
      const msg =
        id === 1
          ? [
              'Both switches are open. Try closing one.',
              'B is closed. AND still needs A.',
              'A is closed. AND still needs B.',
              'Both inputs are 1. This is the only row where AND gives 1.'
            ][s.i]
          : id === 2
            ? s.seen === 15
              ? 'The top bulb can never light up alone. If both switches are closed, at least one is closed too.'
              : [
                  'Start with either switch.',
                  'B alone is enough for OR. Try closing A too.',
                  'A alone is enough for OR. Try closing B too.',
                  'Both lights are on. Open either switch and see which light stays on.'
                ][s.i]
            : [
                'Neither switch is on, so both lights are off.',
                'B is the only 1. Both gates accept it.',
                'A is the only 1. Both gates accept it.',
                'Here’s the difference. OR accepts both. XOR needs exactly one.'
              ][s.i]
      return (
        fig(
          '<div class="split">' +
            (id === 1 ? circuit(s.i, g, op(g, ...bits(s.i))) : compare(s.i, h, g)) +
            table(
              2,
              ['A', 'B', ...gs],
              (i) => gs.map((t) => ((s.seen >> i) & 1 ? op(t, ...bits(i)) : '·')),
              s.i
            ) +
            '</div>',
          bits(s.seen, 4).filter(Boolean).length + ' / 4 settings tried'
        ) + note(msg)
      )
    },
    (s, k) => {
      change(s, k)
      s.seen |= 1 << s.i
    }
  )
  if (id === 4)
    el.insertAdjacentHTML(
      'beforeend',
      '<p>Look at the two rows where XOR gives 1. In both, the bits are <b>different</b>. We’ll use that when we add them.</p>'
    )
  if (id === 2) {
    let e = section(
      3,
      'What if off means on?',
      'A streetlight has a sensor that sends 1 during the day and 0 at night. The lamp needs the opposite.</p><p>A <b>NOT gate</b> takes just one input. It turns 1 into 0 and 0 into 1.</p><p>Flip the Day switch. Then add a second NOT gate. When does the light come on now?'
    )
    mount(
      e,
      { i: 0, n: 1 },
      (s) => {
        let v = s.i,
          d = sw(60, 78, v, 'A', 'Day') + path('M99 78H129', v)
        for (let j = 0; j < s.n; j++) {
          let x = 169 + 111 * j
          v ^= 1
          d += gate(x, 78, 'NOT') + path('M' + (x + 40) + ' 78h31', v) + text(x, 139, v)
        }
        let x = 156 + s.n * 111
        return (
          fig(
            svg(d + lamp(x, 78, v), 158, x + 62),
            'NOT × ' + s.n,
            btn('minus', '− Remove') + btn('plus', '+ Add NOT')
          ) +
          note(
            s.n === 1
              ? s.i
                ? 'It’s daytime. NOT turns 1 into 0.'
                : 'It’s dark. NOT turns 0 into 1.'
              : s.n % 2
                ? 'One NOT is left over after you pair them up. The output flips.'
                : 'Each pair flips the bit twice. You’re back where you started.'
          )
        )
      },
      (s, k) => {
        if (k === 'A') s.i ^= 1
        else s.n = Math.max(1, Math.min(6, s.n + (k === 'plus' ? 1 : -1)))
      }
    )
  }
}
const recap = section(
  'Recap',
  'Putting them together',
  'What if we want a light to go out only when both switches are on? AND already spots that one case. We just need to flip its answer.'
)
mount(
  recap,
  { i: 0 },
  (s) => {
    const [a, b] = bits(s.i),
      v = a & b
    const d =
      sw(60, 58, a) +
      sw(60, 168, b, 'B') +
      path('M99 58H130V95H157', a) +
      path('M99 168H130V131H157', b) +
      gate(197, 113, 'AND') +
      path('M237 113H311', v) +
      text(274, 96, v) +
      gate(351, 113, 'NOT') +
      path('M391 113H460', 1 - v) +
      lamp(487, 113, 1 - v)
    return (
      fig(svg(d, 225, 550), 'AND followed by NOT') +
      note('AND gives ' + v + '. NOT changes it to ' + (1 - v) + '.')
    )
  },
  (s, k) => change(s, k)
)
recap.insertAdjacentHTML(
  'beforeend',
  '<p>That pair is so common it has its own name, <b>NAND</b>, short for “not AND”. You can do the same with OR. Follow it with NOT and you get <b>NOR</b>.</p>'
)
