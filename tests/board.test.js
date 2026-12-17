import test from 'node:test'
import assert from 'node:assert/strict'
import { validBoard } from '../src/board.js'
const node = (g, w) => ({ g, w, x: 90, y: 80 })
test('accept a complete board and an unfinished board', () => {
  assert.equal(validBoard([node('A', []), node('NOT', [0]), node('Light', [1])]), true)
  assert.equal(validBoard([node('AND', [null, null])]), true)
})
test('reject a missing AND pin', () => {
  assert.equal(validBoard([node('AND', [null])]), false)
})
test('reject loops, missing sources and duplicate switches', () => {
  assert.equal(validBoard([node('NOT', [1]), node('NOT', [0])]), false)
  assert.equal(validBoard([node('Light', [4])]), false)
  assert.equal(validBoard([node('A', []), node('A', [])]), false)
})
