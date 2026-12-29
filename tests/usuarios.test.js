import { test } from 'node:test'
import assert from 'node:assert/strict'
import { podeGerenciarUsuario } from '../src/lib/permissions.js'
import { limiteDoPlano } from '../src/lib/planos.js'

const dono = { role: 'proprietario', company_id: 'A', store_id: null }
const supervisor = { role: 'supervisor', company_id: 'A', store_id: 'loja1' }

test('proprietário só gerencia a equipe da própria empresa', () => {
  assert.equal(podeGerenciarUsuario(dono, { role: 'gerente', company_id: 'A', store_id: 'loja1' }), true)
  assert.equal(podeGerenciarUsuario(dono, { role: 'gerente', company_id: 'B', store_id: 'loja9' }), false)
})

test('ninguém cria nem altera admin, ou alguém do próprio nível', () => {
  for (const ator of [dono, supervisor, { role: 'admin', company_id: null }]) {
    assert.equal(podeGerenciarUsuario(ator, { role: 'admin', company_id: 'A' }), false)
  }
  assert.equal(podeGerenciarUsuario(dono, { role: 'proprietario', company_id: 'A' }), false)
})

test('supervisor fica restrito à própria loja', () => {
  assert.equal(podeGerenciarUsuario(supervisor, { role: 'atendente', company_id: 'A', store_id: 'loja1' }), true)
  assert.equal(podeGerenciarUsuario(supervisor, { role: 'atendente', company_id: 'A', store_id: 'loja2' }), false)
})

test('atendente, gerente, perfil sem empresa e alvo inexistente são recusados', () => {
  const alvo = { role: 'atendente', company_id: 'A', store_id: 'loja1' }
  assert.equal(podeGerenciarUsuario({ role: 'atendente', company_id: 'A' }, alvo), false)
  assert.equal(podeGerenciarUsuario({ role: 'gerente', company_id: 'A', store_id: 'loja1' }, alvo), false)
  assert.equal(podeGerenciarUsuario({ role: 'proprietario', company_id: null }, { role: 'gerente', company_id: null }), false)
  assert.equal(podeGerenciarUsuario(dono, null), false)
})

test('limites por plano', () => {
  assert.equal(limiteDoPlano('free', 'usuarios'), 3)
  assert.equal(limiteDoPlano('pro', 'lojas'), 5)
  assert.equal(limiteDoPlano('business', 'usuarios'), null)
  assert.equal(limiteDoPlano('desconhecido', 'lojas'), 1)
})
