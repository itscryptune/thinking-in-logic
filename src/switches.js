import { bits } from './logic.js'
import { section, mount, fig, note, change } from './ui.js'
import { loop } from './diagrams.js'

const firstLesson = section(
  'Start',
  'One switch, one light',
  'Click A. What changes in the wire when the bulb lights up?'
)
firstLesson.className = 'loop'
mount(
  firstLesson,
  { i: 0 },
  (s) =>
    fig(loop(s.i, false, true), 'Green shows where current flows.') +
    note(
      s.i
        ? 'The switch bridges the gap. You can trace a loop from the cell through the bulb and back again.'
        : 'The gap breaks the loop, so the bulb stays dark.'
    ),
  (s, k) => {
    if (k === 'A') s.i ^= 1
  }
)
firstLesson.insertAdjacentHTML(
  'beforeend',
  `
  <p>One light can show 0 or 1. What happens when you add 1 + 1?</p>

  <p>We’ll need two lights for the answer. Let’s wire up one of them.</p>
`
)
for (const parallel of [false, true]) {
  let el = parallel
    ? section(
        'Parallel',
        'Switches in parallel',
        'This time the wire splits. A and B each have their own branch, so they’re <b>in parallel</b>. Close both switches, then open A. Which way can the current still go?'
      )
    : section(
        'Series',
        'Switches in series',
        'A and B sit along the same wire, one after the other. That’s what <b>in series</b> means. Close A. Where does the path break now?'
      )
  el.className = 'loop'
  mount(
    el,
    { i: 0 },
    (s) => {
      let [a, b] = bits(s.i),
        lit = parallel ? a | b : a & b
      let reason = parallel
        ? [
            'Both branches are open. No current flows through the bulb.',
            'B completes the loop even though A is open.',
            'A completes the loop even though B is open.',
            'Both branches carry current. Open either switch and the bulb stays on.'
          ]
        : [
            'There’s just one route, and it has two gaps.',
            'A still breaks the only route. Close A to complete the loop.',
            'B still breaks the only route. Close B to complete the loop.',
            'Both switches are closed. Open either one and the current stops.'
          ]
      return (
        fig(loop(s.i, parallel), 'Green shows where current flows.') +
        note('<b>Light ' + (lit ? 'on' : 'off') + '.</b> ' + reason[s.i])
      )
    },
    changeSwitch
  )
  function changeSwitch(s, k) {
    change(s, k)
  }
}
section(
  'Logic',
  'What is a logic gate?',
  'Imagine you can see the switches and the bulb, but the wires are hidden. How could you tell which circuit you’re looking at?'
).insertAdjacentHTML(
  'beforeend',
  '<p>Close just one switch. If the bulb lights up, you know the switches are in parallel. One test tells you which rule the circuit follows.</p><p>A <b>logic gate</b> is a circuit that follows a rule like this. It takes one or more inputs and produces one output. Each input and output is a <b>bit</b>, either 0 or 1.</p><p>For our switches, 1 means closed and 0 means open. For the light, 1 means on and 0 means off. From here on, the diagrams show how those signals travel from left to right. We’ll leave out the power supply and the return wire.</p>'
)
