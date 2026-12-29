import { test } from 'node:test'
import assert from 'node:assert/strict'
import { decidirAssinatura } from '../src/lib/assinatura.js'

const sub = (status, price, id = 'sub_1') => ({ id, status, items: { data: [{ id: 'si_1', price: { id: price } }] } })

test('sem assinatura vigente, contrata uma nova', () => {
  assert.equal(decidirAssinatura([], 'pro').acao, 'contratar')
  assert.equal(decidirAssinatura([sub('canceled', 'pro'), sub('incomplete_expired', 'pro'), sub('incomplete', 'pro')], 'business').acao, 'contratar')
})

test('com assinatura vigente, troca o plano dela em vez de criar outra', () => {
  for (const status of ['active', 'trialing']) {
    const r = decidirAssinatura([sub('canceled', 'x', 'sub_0'), sub(status, 'pro')], 'business')
    assert.equal(r.acao, 'trocar')
    assert.equal(r.assinatura.id, 'sub_1')
  }
})

test('mesmo plano não gera nova cobrança', () => {
  assert.equal(decidirAssinatura([sub('active', 'pro')], 'pro').acao, 'manter')
})

test('pagamento pendente ou assinatura duplicada vai para o portal', () => {
  for (const s of ['past_due', 'unpaid', 'paused']) assert.equal(decidirAssinatura([sub(s, 'pro')], 'business').acao, 'regularizar')
  assert.equal(decidirAssinatura([sub('active', 'pro'), sub('active', 'business', 'sub_2')], 'business').acao, 'regularizar')
})
