import { gates } from './logic.js'
export const input = (name) => ['A', 'B', 'C', 'D'].includes(name)
export function pins(name) {
  if (input(name)) return 0
  if (name === 'NOT' || name === 'Light') return 1
  return 2
}
