const book = document.querySelector('#book')
book.innerHTML = '<button>Switch A</button> <output>Off</output>'
const button = book.querySelector('button')
const light = book.querySelector('output')
let on = false
button.setAttribute('aria-pressed', 'false')
button.onclick = () => {
  on = !on
  light.style.background = on ? '#ffda48' : 'transparent'
  button.setAttribute('aria-pressed', String(on))
  light.textContent = on ? 'On' : 'Off'
}
