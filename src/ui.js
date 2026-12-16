import { bits, range } from './logic.js'

const $ = (s) => document.querySelector(s),
  book = $('#book')
const btn = (k, t, c = '') =>
  '<button data-k="' + k + '" class="' + c + '">' + t + '</button>'
const sel = (k, arr, v) =>
  '<select aria-label="' +
  k +
  '" data-k="' +
  k +
  '">' +
  arr
    .map((t) => '<option ' + (t === v ? 'selected' : '') + '>' + t + '</option>')
    .join('') +
  '</select>'
function table(n, headers, row, current) {
  const line = (a) => a.map((v) => '<span>' + v + '</span>').join('')
  return (
    '<div class="table"><div class="tr">' +
    line(headers) +
    '</div>' +
    range(2 ** n)
      .map((i) =>
        btn(
          'r' + i,
          line([...bits(i, n), ...row(i)]),
          'tr ' + (i === current ? 'sel' : '')
        )
      )
      .join('') +
    '</div>'
  )
}
function section(id, title, copy) {
  let el = document.createElement(id ? 'section' : 'div')
  el.id = 's' + id
  book.append(el)
  el.innerHTML = id ? '<h2>' + title + '</h2><p>' + copy + '</p>' : ''
  return el
}
function mount(el, init, view, action) {
  let state = structuredClone(init),
    key = 'til-v8-' + el.id + '-' + el.childElementCount
  try {
    state = JSON.parse(localStorage.getItem(key)) || state
  } catch {}
  let box = document.createElement('div')
  el.append(box)
  function render() {
    let focus = box.contains(document.activeElement) && document.activeElement.dataset.k
    box.innerHTML = view(state)
    if (focus)
      box.querySelector('[data-k="' + focus + '"]')?.focus({ preventScroll: true })
    try {
      localStorage.setItem(key, JSON.stringify(state))
    } catch {}
  }
  function run(k, v) {
    if (k === 'reset') state = structuredClone(init)
    else action(state, k, v)
    render()
  }
  box.onclick = (e) => {
    let b = e.target.closest('[data-k]')
    if (b && b.tagName !== 'SELECT') run(b.dataset.k)
  }
  box.onchange = (e) => run(e.target.dataset.k, e.target.value)
  box.onkeydown = (e) => {
    if (e.target.closest('svg') && e.target.dataset.k && [' ', 'Enter'].includes(e.key)) {
      e.preventDefault()
      run(e.target.dataset.k)
    }
  }
  render()
  return { box, render, state: () => state, run }
}
const fig = (body, label, extra = '') =>
  '<figure><div class="paper">' +
  body +
  '</div><div class="bar"><span>' +
  label +
  '</span>' +
  extra +
  btn('reset', '↺ Reset', 'link') +
  '</div></figure>'
const note = (t) => '<p class="note" role="status">' + t + '</p>'
const change = (s, k, n = 2) => {
  if (/^r\d+$/.test(k)) s.i = +k.slice(1)
  else if ('ABC'.includes(k)) s.i ^= 1 << (n - 1 - 'ABC'.indexOf(k))
}
export { btn, sel, table, section, mount, fig, note, change }
