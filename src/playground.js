import { gates, op, bits, range, half } from './logic.js'
import { btn, sel, table, section, mount, fig, note } from './ui.js'
import { text, path, svg, group } from './diagrams.js'
import { input, pins } from './board.js'

let lab = section(
  10,
  'Make your own circuit',
  'The first circuit here tells you when A and B differ. Can you change it to light up when they match? Choose <b>A and B match</b> to check your work.<br><br>Click a right pin, then a left pin to join them. Click a connected left pin to unplug it. Drag a part by its label to move it.'
)
const demo = () => [
  { g: 'A', x: 70, y: 80, w: [] },
  { g: 'B', x: 70, y: 222, w: [] },
  { g: 'XOR', x: 270, y: 150, w: [0, 1] },
  { g: 'Light', x: 462, y: 150, w: [2] }
]
function evaluate(nodes, i) {
  let memo = {},
    stack = new Set()
  function get(j) {
    if (j == null || stack.has(j)) return null
    if (j in memo) return memo[j]
    let { g, w } = nodes[j]
    stack.add(j)
    let v = w.map(get)
    stack.delete(j)
    return (memo[j] = input(g)
      ? (i >> (3 - 'ABCD'.indexOf(g))) & 1
      : v.includes(null)
        ? null
        : g === 'Light'
          ? v[0]
          : op(g, ...v))
  }
  return nodes.map((_, j) => get(j))
}
let historyBack = [],
  forward = [],
  drag = null
function record(s) {
  historyBack.push(JSON.stringify(s.nodes))
  if (historyBack.length > 60) historyBack.shift()
  forward = []
}
function pin(x, y, k, v, name) {
  return group(
    x,
    y,
    '<g role="button" tabindex="0" aria-label="' +
      name +
      '" data-k="' +
      k +
      '"><circle class="hit" r="20" fill="transparent"/><circle r="8" stroke="var(--i)" stroke-width="2" fill="' +
      (v == null ? 'white' : v ? 'var(--b)' : '#999') +
      '"/></g>'
  )
}
const start = { nodes: demo(), i: 0, src: null, pick: 2, msg: '', goal: 0, table: false }
let editor = mount(
  lab,
  start,
  (s) => {
    let nodes = s.nodes,
      vals = evaluate(nodes, s.i),
      wires = '',
      parts = '',
      lights = [],
      h = Math.max(350, ...nodes.map((n) => n.y + 80))
    nodes.forEach(({ g, x, y, w }, j) => {
      let v = vals[j],
        sel = s.pick === j
      if (g === 'Light') lights.push(j)
      w.forEach((from, l) => {
        let dy = w.length === 1 ? 0 : l ? 22 : -22
        if (from != null) {
          let a = nodes[from],
            u = a.x + 55,
            b = x - 55
          wires += path(
            'M' +
              u +
              ' ' +
              a.y +
              'C' +
              (u + 65) +
              ' ' +
              a.y +
              ' ' +
              (b - 65) +
              ' ' +
              (y + dy) +
              ' ' +
              b +
              ' ' +
              (y + dy),
            vals[from]
          )
        }
        parts += pin(
          x - 55,
          y + dy,
          'in' + j + '-' + l,
          vals[from],
          'Input ' + (l + 1) + ' of ' + g + ' ' + (j + 1)
        )
      })
      if (g !== 'Light')
        parts += pin(x + 55, y, 'out' + j, v, 'Connect from ' + g + ' ' + (j + 1))
      parts += group(
        x,
        y,
        `<g role="button" tabindex="0" aria-label="${g} ${j + 1}" data-k="node${j}"><rect class="hit" x="-44" y="-36" width="88" height="72" rx="4" fill="${s.src === j ? '#ffda48' : sel ? '#e9f5ef' : 'var(--p)'}" stroke="${sel ? 'var(--b)' : '#333'}" stroke-width="2"/>${text(0, -6, g, '', 19)}${g === 'Light' ? '<circle cy="15" r="14" fill="' + (v ? '#ffda48' : 'white') + '" stroke="#333"/>' : ''}${text(0, 21, v ?? '?', v ? 'var(--b)' : '', 18)}</g>`
      )
    })
    return (
      '<div class="controls">' +
      ['Switch', ...gates, 'Light'].map((g) => btn('add' + g, '+ ' + g)).join('') +
      '</div>' +
      fig(
        svg(wires + parts, h, 540),
        s.src != null
          ? 'Choose an input pin.'
          : 'Click a switch to flip it. A ? means a wire is missing.',
        btn('undo', 'Undo', 'link') + btn('redo', 'Redo', 'link')
      ) +
      '<div class="controls">' +
      btn('delete', 'Delete selected') +
      btn('clear', 'Clear') +
      '</div>' +
      note(s.msg)
    )
  },
  (s, k, v) => {
    let ns = s.nodes
    s.msg = ''
    if (k.startsWith('node')) {
      s.pick = +k.slice(4)
      let g = ns[s.pick].g
      if (input(g)) s.i ^= 8 >> 'ABCD'.indexOf(g)
      s.src = null
    } else if (k.startsWith('out')) {
      let j = +k.slice(3)
      s.src = s.src === j ? null : j
      s.pick = j
    } else if (k.startsWith('in')) {
      let [j, l] = k.slice(2).split('-').map(Number)
      function loop(i) {
        return i != null && (i === j || ns[i].w.some(loop))
      }
      if (loop(s.src)) {
        s.msg = 'That connection loops back on itself. Use a different source.'
        s.src = null
        return
      }
      record(s)
      ns[j].w[l] = s.src
      s.src = null
      s.pick = j
    } else if (k.startsWith('add')) {
      let g = k.slice(3)
      if (g === 'Switch') g = [...'ABCD'].find((a) => !ns.some((n) => n.g === a))
      if (!g || ns.length >= 24) {
        s.msg = 'This board fits four switches and 24 parts.'
        return
      }
      record(s)
      let x, y
      for (let m = 0; m < 60; m++) {
        x = [70, 270, 462][m % 3]
        y = 80 + Math.floor(m / 3) * 132
        if (!ns.some((n) => Math.abs(n.x - x) < 132 && Math.abs(n.y - y) < 95)) break
      }
      s.pick = ns.length
      ns.push({ g, x, y, w: Array(pins(g)).fill(null) })
      s.src = null
    } else if (k === 'delete' && ns[s.pick]) {
      record(s)
      ns.splice(s.pick, 1)
      for (let n of ns)
        n.w = n.w.map((i) => (i === s.pick ? null : i > s.pick ? i - 1 : i))
      s.pick = s.src = null
    } else if (k === 'clear') {
      record(s)
      s.nodes = []
      s.src = s.pick = null
    } else if (k === 'undo' || k === 'redo') {
      let [a, b] = k === 'undo' ? [historyBack, forward] : [forward, historyBack]
      if (a.length) {
        b.push(JSON.stringify(ns))
        s.nodes = JSON.parse(a.pop())
        s.src = s.pick = null
      }
    }
  }
)
function moveNode(n, x, y) {
  n.x = Math.min(473, Math.max(67, x))
  n.y = Math.min(1200, Math.max(62, y))
}
editor.box.addEventListener('keydown', (e) => {
  let k = e.target.dataset.k
  if (k?.startsWith('node') && e.key.startsWith('Arrow')) {
    e.preventDefault()
    let s = editor.state(),
      n = s.nodes[+k.slice(4)]
    record(s)
    moveNode(
      n,
      n.x + 12 * ((e.key === 'ArrowRight') - (e.key === 'ArrowLeft')),
      n.y + 12 * ((e.key === 'ArrowDown') - (e.key === 'ArrowUp'))
    )
    editor.render()
  }
})
editor.box.onpointerdown = (e) => {
  let k = e.target.closest('[data-k]')?.dataset.k
  if (!k?.startsWith('node')) return
  let s = editor.state(),
    j = +k.slice(4),
    n = s.nodes[j]
  drag = {
    j,
    x: e.clientX,
    y: e.clientY,
    a: n.x,
    b: n.y,
    scale: 540 / editor.box.querySelector('svg').getBoundingClientRect().width
  }
}
window.addEventListener('pointermove', (e) => {
  if (!drag) return
  let d = drag,
    s = editor.state(),
    dx = e.clientX - d.x,
    dy = e.clientY - d.y
  if (!d.moved && Math.hypot(dx, dy) < 6) return
  if (!d.moved) record(s)
  d.moved = true
  s.pick = d.j
  moveNode(s.nodes[d.j], d.a + dx * d.scale, d.b + dy * d.scale)
  editor.render()
})
window.addEventListener('pointerup', () => (drag = null))
window.addEventListener('pointercancel', () => (drag = null))
