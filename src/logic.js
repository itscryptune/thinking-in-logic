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
