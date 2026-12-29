import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  canManageAssinatura, canViewAuditoria, canViewComentarios, canViewRelatorioAtendente,
  canViewRelatorioLoja, planoParaRelatorios,
} from '../src/lib/permissions.js'

const agora = new Date('2026-12-28T12:00:00Z')
const diasAtras = d => new Date(agora.getTime() - d * 86400000).toISOString()
const free = (dias, subscription_status = 'trialing') =>
  ({ plan: 'free', subscription_status, created_at: diasAtras(dias) })

test('Pro vê NPS por loja, mas não auditoria', () => {
  assert.equal(canViewRelatorioLoja('proprietario', 'pro'), true)
  assert.equal(canViewAuditoria('proprietario', 'pro'), false)
})

test('Free dentro dos 30 dias vê todos os relatórios', () => {
  const plano = planoParaRelatorios(free(29), agora)
  for (const pode of [canViewComentarios, canViewRelatorioAtendente, canViewRelatorioLoja]) {
    assert.equal(pode('proprietario', plano), true)
  }
})

test('Free volta a ser limitado após 30 dias ou sem teste ativo', () => {
  for (const empresa of [free(30), free(31), free(5, 'canceled'), free(5, 'past_due'), null]) {
    const plano = planoParaRelatorios(empresa, agora)
    assert.equal(plano, 'free')
    assert.equal(canViewComentarios('proprietario', plano), false)
    assert.equal(canViewRelatorioLoja('proprietario', plano), false)
  }
})

test('só proprietário e admin mexem na assinatura', () => {
  assert.deepEqual(
    ['admin', 'proprietario', 'supervisor', 'gerente', 'atendente'].filter(canManageAssinatura),
    ['admin', 'proprietario'],
  )
})

test('planos pagos não mudam', () => {
  assert.equal(planoParaRelatorios({ plan: 'pro', subscription_status: 'active' }, agora), 'pro')
  assert.equal(planoParaRelatorios({ plan: 'business', subscription_status: 'active' }, agora), 'business')
})
