import { normalizarWhatsApp } from './contato.js'

export const MAX_ALERTAS_HORA = 5
const MAX_COMENTARIO = 2000
const MAX_ATENDENTE = 200

function textoOpcional(valor) {
  return typeof valor === 'string' && valor.trim() ? valor.trim() : null
}

// Só os campos listados aqui chegam ao banco: a rota é pública e usa a service role.
export function validarResposta(corpo) {
  const { store_id, company_id, score } = corpo ?? {}
  if (typeof store_id !== 'string' || !store_id || typeof company_id !== 'string' || !company_id) {
    return { erro: 'Link inválido. Solicite um novo QR Code.' }
  }
  if (!Number.isInteger(score) || score < 0 || score > 10) return { erro: 'Selecione uma nota de 0 a 10.' }

  const attendant = textoOpcional(corpo.attendant)
  const comment = textoOpcional(corpo.comment)
  if (attendant?.length > MAX_ATENDENTE) return { erro: 'Atendente inválido.' }
  if (comment?.length > MAX_COMENTARIO) return { erro: `O comentário pode ter até ${MAX_COMENTARIO} caracteres.` }

  const dados = { store_id, company_id, score, attendant, comment }
  if (corpo.contact_phone) {
    const telefone = normalizarWhatsApp(corpo.contact_phone)
    if (!telefone) return { erro: 'Digite o WhatsApp com DDD ou deixe o campo em branco.' }
    if (corpo.contact_consent !== true) return { erro: 'Marque a autorização de contato ou apague o WhatsApp.' }
    dados.contact_phone = telefone
    dados.contact_consent = true
  }
  return { dados }
}

function escapar(texto) {
  return String(texto).replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
}

// O telefone fica fora do e-mail de propósito: só aparece no dashboard, para quem tem permissão.
export function montarEmailAlerta({ loja, resposta, link, totalNaHora }) {
  const nomeLoja = String(loja).replace(/\s+/g, ' ').trim()
  const linhas = [
    `Loja: ${nomeLoja}`,
    `Nota: ${resposta.score}`,
    `Atendente: ${resposta.attendant ?? 'não informado'}`,
    `Comentário: ${resposta.comment ?? 'sem comentário'}`,
    resposta.contact_phone
      ? 'O cliente autorizou contato pelo WhatsApp. Abra o dashboard para chamar.'
      : 'O cliente não deixou contato.',
  ]
  if (totalNaHora >= MAX_ALERTAS_HORA) {
    linhas.push('Esta loja recebeu várias notas baixas na última hora. Novos avisos ficam pausados por um tempo; veja todas no dashboard.')
  }

  return {
    subject: `Nota ${resposta.score} em ${nomeLoja}`,
    text: `${linhas.join('\n')}\n\nAbrir dashboard: ${link}`,
    html: `<div style="font-family:Arial,sans-serif;font-size:16px;line-height:1.5;color:#1e293b;max-width:560px">
${linhas.map(l => `<p style="margin:0 0 12px;white-space:pre-line">${escapar(l)}</p>`).join('\n')}
<p style="margin:24px 0"><a href="${escapar(link)}" style="background:#4f46e5;color:#ffffff;padding:12px 20px;border-radius:8px;text-decoration:none;display:inline-block">Abrir dashboard</a></p>
<p style="margin:0;font-size:13px;color:#64748b">Aviso automático da VozCX para notas de 0 a 6.</p>
</div>`,
  }
}
