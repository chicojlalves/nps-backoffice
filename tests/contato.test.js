import { test } from 'node:test'
import assert from 'node:assert/strict'
import { normalizarWhatsApp, linkGoogleValido } from '../src/lib/contato.js'
import { buscarTodas } from '../src/lib/paginacao.js'

test('normaliza WhatsApp brasileiro', () => {
  assert.equal(normalizarWhatsApp('(11) 91234-5678'), '5511912345678')
  assert.equal(normalizarWhatsApp('+55 11 91234-5678'), '5511912345678')
  assert.equal(normalizarWhatsApp('(55) 91234-5678'), '5555912345678')
  for (const ruim of ['', '912345678', '123', '11 1234 5678 9999 0']) assert.equal(normalizarWhatsApp(ruim), null, ruim)
})

test('aceita só links https do Google', () => {
  for (const u of ['https://g.page/r/abc/review', 'https://search.google.com/local/writereview?placeid=x', 'https://maps.app.goo.gl/abc']) {
    assert.equal(linkGoogleValido(u), u)
  }
  for (const u of ['javascript:alert(1)', 'http://g.page/r/abc', 'https://google.com.golpe.com/x', 'https://exemplo.com', '', null]) {
    assert.equal(linkGoogleValido(u), null)
  }
})

test('busca todas as páginas, inclusive em múltiplos exatos', async () => {
  for (const total of [0, 5, 1000, 2000, 2500]) {
    const linhas = Array.from({ length: total }, (_, i) => i)
    const { data } = await buscarTodas((de, ate) => ({ data: linhas.slice(de, ate + 1), error: null }))
    assert.deepEqual(data, linhas)
  }
})

test('repassa o erro da consulta', async () => {
  const r = await buscarTodas(() => ({ data: null, error: { message: 'falhou' } }))
  assert.equal(r.error.message, 'falhou')
})
