import test from 'node:test'
import assert from 'node:assert/strict'
import { bits, op } from '../src/logic.js'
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
