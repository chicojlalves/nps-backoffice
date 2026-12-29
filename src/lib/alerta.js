import { ehDemo } from '@/lib/demo/usuario'
import { assinaturaValida, planoParaRelatorios } from '@/lib/permissions'
import { MAX_ALERTAS_HORA, montarEmailAlerta } from '@/lib/pesquisa'

const REMETENTE = 'VozCX <alertas@vozcx.com.br>'
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://vozcx.com.br'

function exigir({ data, count, error }, etapa) {
  if (error) throw new Error(`${etapa}: ${error.message}`)
  return data ?? count
}

async function buscarDestinatarios(service, { company_id, store_id }) {
  const perfis = exigir(await service
    .from('profiles')
    .select('id, role, store_id')
    .eq('company_id', company_id)
    .in('role', ['proprietario', 'gerente']), 'perfis')

  const responsaveis = perfis.filter(p => p.role === 'proprietario' || p.store_id === store_id)
  const usuarios = await Promise.all(responsaveis.map(p => service.auth.admin.getUserById(p.id)))
  return usuarios
    .map(({ data }) => data?.user)
    .filter(user => user?.email && !ehDemo(user))
    .map(user => user.email)
}

// Roda depois da resposta ao cliente: uma falha aqui nunca pode impedir o registro da avaliação.
export async function enviarAlerta(service, resposta, loja) {
  try {
    const empresa = loja.companies
    if (!assinaturaValida(empresa) || planoParaRelatorios(empresa) === 'free') return

    // Rota pública: o teto por loja evita que respostas falsas encham a caixa do cliente
    const umaHoraAtras = new Date(Date.now() - 60 * 60 * 1000).toISOString()
    const totalNaHora = exigir(await service
      .from('responses')
      .select('id', { count: 'exact', head: true })
      .eq('store_id', resposta.store_id)
      .lte('score', 6)
      .gte('created_at', umaHoraAtras), 'contagem')
    if (totalNaHora > MAX_ALERTAS_HORA) return

    const to = await buscarDestinatarios(service, resposta)
    if (to.length === 0) return
    if (!process.env.RESEND_API_KEY) throw new Error('RESEND_API_KEY não configurada')

    const email = montarEmailAlerta({ loja: loja.nome, resposta, link: `${SITE_URL}/dashboard`, totalNaHora })
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ from: REMETENTE, to: to.slice(0, 50), ...email }),
      signal: AbortSignal.timeout(10000),
    })
    if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`)
  } catch (err) {
    console.error('Alerta de nota baixa não enviado:', err.message)
  }
}
