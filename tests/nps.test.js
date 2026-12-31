import { test } from 'node:test'
import assert from 'node:assert/strict'
import { calcularNps } from '../src/lib/nps.js'

test('25 promotores, 2 neutros e 3 detratores = 73', () => {
  assert.equal(calcularNps({ promoters: 25, detractors: 3, total: 30 }), 73)
})

test('só neutros = 0', () => {
  assert.equal(calcularNps({ promoters: 0, detractors: 0, total: 5 }), 0)
})

test('só detratores = -100', () => {
  assert.equal(calcularNps({ promoters: 0, detractors: 5, total: 5 }), -100)
})

test('só promotores = 100', () => {
  assert.equal(calcularNps({ promoters: 5, detractors: 0, total: 5 }), 100)
})

test('nenhuma resposta = sem valor', () => {
  assert.equal(calcularNps({ promoters: 0, detractors: 0, total: 0 }), null)
})
