import { test } from 'node:test'
import assert from 'node:assert/strict'
import { diaBrasilia, inicioDoDiaBrasiliaUTC, fimDoDiaBrasiliaUTC } from '../src/lib/fusoHorario.js'

test('20:59 de Brasília (23:59 UTC do mesmo dia) fica no dia de Brasília', () => {
  assert.equal(diaBrasilia('2026-06-15T23:59:00.000Z'), '2026-06-15')
})

test('21:00 de Brasília (00:00 UTC do dia seguinte) ainda fica no dia de Brasília anterior', () => {
  assert.equal(diaBrasilia('2026-06-16T00:00:00.000Z'), '2026-06-15')
})

test('23:59 de Brasília (02:59 UTC do dia seguinte) ainda fica no dia de Brasília anterior', () => {
  assert.equal(diaBrasilia('2026-06-16T02:59:00.000Z'), '2026-06-15')
})

test('00:01 de Brasília (03:01 UTC do mesmo dia UTC) já é o novo dia de Brasília', () => {
  assert.equal(diaBrasilia('2026-06-15T03:01:00.000Z'), '2026-06-15')
})

test('virada de ano: 23:30 de Brasília em 31/dez é 02:30 UTC de 1/jan, mas o dia de Brasília é 31/dez', () => {
  assert.equal(diaBrasilia('2027-01-01T02:30:00.000Z'), '2026-12-31')
})

test('início do dia em Brasília vira 03:00 UTC (UTC-3, sem horário de verão)', () => {
  assert.equal(inicioDoDiaBrasiliaUTC('2026-06-15').toISOString(), '2026-06-15T03:00:00.000Z')
})

test('fim do dia em Brasília vira 02:59:59.999 UTC do dia seguinte', () => {
  assert.equal(fimDoDiaBrasiliaUTC('2026-06-15').toISOString(), '2026-06-16T02:59:59.999Z')
})

test('virada de mês: fim de 31/01 em Brasília cai em 1/fev em UTC', () => {
  assert.equal(fimDoDiaBrasiliaUTC('2026-01-31').toISOString(), '2026-02-01T02:59:59.999Z')
})

test('virada de ano: fim de 31/12 em Brasília cai em 1/jan do ano seguinte em UTC', () => {
  assert.equal(fimDoDiaBrasiliaUTC('2026-12-31').toISOString(), '2027-01-01T02:59:59.999Z')
})
