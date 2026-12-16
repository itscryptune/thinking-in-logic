import test from 'node:test'
import assert from 'node:assert/strict'
import { bits, op, full, add } from '../src/logic.js'
test('gate outputs in input order 00, 01, 10, 11', () => {
  for (const [gate, expected] of Object.entries({
    AND: '0001',
    OR: '0111',
    XOR: '0110',
    NAND: '1110'
  })) {
    const outputs = [0, 1, 2, 3].map((i) => op(gate, ...bits(i)))
    assert.equal(outputs.join(''), expected, gate)
  }
  assert.deepEqual([op('NOT', 0), op('NOT', 1)], [1, 0])
})
test('full adder includes the incoming carry', () => {
  for (let i = 0; i < 8; i++) {
    const [a, b, c] = bits(i, 3)
    const [sum, carry] = full(a, b, c)
    assert.equal(sum + 2 * carry, a + b + c)
  }
})
test('all four-bit sums include the fifth bit', () => {
  for (let a = 0; a < 16; a++) {
    for (let b = 0; b < 16; b++) assert.equal(add(a, b).total, a + b, a + ' + ' + b)
  }
})
