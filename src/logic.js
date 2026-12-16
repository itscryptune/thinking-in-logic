export const gates = ['AND', 'OR', 'NOT', 'XOR', 'NAND']
export function op(gate, a, b) {
  switch (gate) {
    case 'AND':
      return a & b
    case 'OR':
      return a | b
    case 'NOT':
      return 1 - a
    case 'XOR':
      return a ^ b
    case 'NAND':
      return 1 - (a & b)
    default:
      throw new Error('Unknown gate: ' + gate)
  }
}
export const bits = (number, width = 2) =>
  number.toString(2).padStart(width, '0').split('').map(Number)
export const range = (count) => Array.from({ length: count }, (_, index) => index)
export function half(a, b) {
  return [a ^ b, a & b]
}
export function full(a, b, carryIn) {
  const [partial, first] = half(a, b)
  const [sum, second] = half(partial, carryIn)
  return [sum, first | second, partial, first, second]
}
export function add(a, b) {
  const cols = []
  let carry = 0,
    total = 0
  for (let place = 0; place < 4; place++) {
    const left = (a >> place) & 1
    const right = (b >> place) & 1
    const result = full(left, right, carry)
    cols.push([left, right, carry, ...result])
    total += result[0] << place
    carry = result[1]
  }
  return { cols, total: total + 16 * carry }
}
