import { test } from 'node:test'
import assert from 'node:assert/strict'
import { assinaturaValida } from '../src/lib/permissions.js'
import { rotaProtegida } from '../src/lib/rotas.js'

const agora = new Date('2026-12-28T12:00:00Z')
const empresa = (subscription_status, dias, stripe_subscription_id = null) => ({
  subscription_status, stripe_subscription_id,
  created_at: new Date(agora.getTime() - dias * 86400000).toISOString(),
})

test('assinatura ativa e teste em andamento têm acesso', () => {
  assert.equal(assinaturaValida(empresa('active', 400, 'sub_1'), agora), true)
  assert.equal(assinaturaValida(empresa('trialing', 29), agora), true)
  // Com assinatura no Stripe, é ele quem encerra o teste
  assert.equal(assinaturaValida(empresa('trialing', 40, 'sub_1'), agora), true)
})

test('teste vencido, cancelado e inadimplente não têm acesso', () => {
  for (const e of [empresa('trialing', 30), empresa('canceled', 5), empresa('past_due', 5, 'sub_1'), null]) {
    assert.equal(assinaturaValida(e, agora), false)
  }
})

test('protege só o backoffice', () => {
  for (const r of ['/dashboard', '/lojas', '/usuarios/1', '/perfil', '/api/dashboard', '/api/usuarios']) {
    assert.equal(rotaProtegida(r), true, r)
  }
  for (const r of ['/', '/login', '/planos', '/onboarding/loja', '/pesquisa', '/contato', '/faq', '/sitemap.xml',
    '/lojas-parceiras', '/api/stripe/checkout', '/api/stripe/webhook', '/api/auth/demo', '/api/auth/demo-logout']) {
    assert.equal(rotaProtegida(r), false, r)
  }
})
