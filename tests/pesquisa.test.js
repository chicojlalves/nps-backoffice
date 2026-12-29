import { test } from 'node:test'
import assert from 'node:assert/strict'
import { validarResposta, montarEmailAlerta, MAX_ALERTAS_HORA } from '../src/lib/pesquisa.js'

const ok = { store_id: 'l', company_id: 'e', score: 3 }

test('aceita resposta válida e limpa os campos opcionais', () => {
  assert.deepEqual(validarResposta({ ...ok, attendant: ' ', comment: ' Demorou ', created_at: '2020-01-01' }).dados,
    { store_id: 'l', company_id: 'e', score: 3, attendant: null, comment: 'Demorou' })
})

test('recusa nota, tamanho e identificadores inválidos', () => {
  for (const score of [-1, 11, 3.5, '3', null, undefined]) assert.ok(validarResposta({ ...ok, score }).erro)
  for (const ruim of [null, 'x', {}, { ...ok, store_id: '' }, { ...ok, company_id: 1 },
    { ...ok, comment: 'a'.repeat(2001) }, { ...ok, attendant: 'a'.repeat(201) }]) {
    assert.ok(validarResposta(ruim).erro)
  }
})

test('WhatsApp só entra com número válido e autorização', () => {
  const comZap = { ...ok, contact_phone: '(11) 91234-5678' }
  assert.ok(validarResposta(comZap).erro)
  assert.ok(validarResposta({ ...comZap, contact_consent: 'sim' }).erro)
  assert.ok(validarResposta({ ...ok, contact_phone: '123', contact_consent: true }).erro)
  const { dados } = validarResposta({ ...comZap, contact_consent: true })
  assert.equal(dados.contact_phone, '5511912345678')
  assert.equal(dados.contact_consent, true)
})

test('e-mail escapa HTML, não quebra o assunto e não expõe o telefone', () => {
  const { subject, html, text } = montarEmailAlerta({
    loja: 'Centro\r\nBcc: x@y.com', resposta: { score: 2, attendant: 'Ana', comment: '<img src=x onerror=alert(1)>', contact_phone: '5511912345678' },
    link: 'https://vozcx.com.br/dashboard', totalNaHora: 1,
  })
  assert.doesNotMatch(subject, /[\r\n]/)
  assert.doesNotMatch(html, /<img/)
  assert.match(html, /&lt;img/)
  assert.doesNotMatch(html + text, /5511912345678/)
  assert.match(text, /autorizou contato/)
})

test('avisa no último alerta que haverá pausa', () => {
  const base = { loja: 'Centro', resposta: { score: 2 }, link: 'https://x' }
  assert.doesNotMatch(montarEmailAlerta({ ...base, totalNaHora: 1 }).text, /pausados/)
  assert.match(montarEmailAlerta({ ...base, totalNaHora: MAX_ALERTAS_HORA }).text, /pausados/)
})
