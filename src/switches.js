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
    fig(loop(s.i), 'Green shows where current flows.') +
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
