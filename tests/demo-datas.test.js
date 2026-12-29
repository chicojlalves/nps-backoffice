import { test } from 'node:test'
import assert from 'node:assert/strict'
import { PERIODOS_DEMO, dataAleatoria } from '../src/lib/demo/datas.js'

const DIA = 86400000

test('as respostas da demo cobrem os últimos 180 dias e nunca caem no futuro', () => {
  for (const iso of ['2026-12-28T00:05:00Z', '2026-12-28T15:00:00Z', '2027-03-01T23:59:00Z']) {
    const agora = new Date(iso)
    for (const { diasAtras } of PERIODOS_DEMO) {
      for (let i = 0; i < 2000; i++) {
        const idade = agora - new Date(dataAleatoria(agora, diasAtras))
        assert.ok(idade >= 0, 'data no futuro')
        assert.ok(idade <= (diasAtras + 31) * DIA, 'data fora do período')
      }
    }
  }
})

test('há respostas em 7 e em 90 dias', () => {
  const agora = new Date('2026-12-28T15:00:00Z')
  const idades = PERIODOS_DEMO.flatMap(({ count, diasAtras }) =>
    Array.from({ length: count }, () => (agora - new Date(dataAleatoria(agora, diasAtras))) / DIA))
  assert.equal(idades.length, 548)
  assert.ok(idades.filter(d => d <= 7).length > 0)
  assert.ok(idades.filter(d => d <= 90).length > 200)
})
