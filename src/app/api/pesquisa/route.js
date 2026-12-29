import { after, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/service'
import { validarResposta } from '@/lib/pesquisa'
import { enviarAlerta } from '@/lib/alerta'

export async function POST(request) {
  const { dados, erro } = validarResposta(await request.json().catch(() => null))
  if (erro) return NextResponse.json({ error: erro }, { status: 400 })

  const service = createClient()

  const { data: loja, error: erroLoja } = await service
    .from('stores')
    .select('nome, companies(plan, subscription_status, stripe_subscription_id, created_at)')
    .eq('id', dados.store_id)
    .eq('company_id', dados.company_id)
    .maybeSingle()

  // 22P02: identificador com formato inválido
  if (erroLoja && erroLoja.code !== '22P02') {
    console.error('Pesquisa: erro ao buscar loja:', erroLoja.message)
    return NextResponse.json({ error: 'Erro ao enviar. Tente novamente.' }, { status: 500 })
  }
  if (!loja) return NextResponse.json({ error: 'Link inválido. Solicite um novo QR Code.' }, { status: 400 })

  const { error } = await service.from('responses').insert(dados)
  if (error) {
    console.error('Pesquisa: erro ao salvar resposta:', error.message)
    return NextResponse.json({ error: 'Erro ao enviar. Tente novamente.' }, { status: 500 })
  }

  if (dados.score <= 6) after(() => enviarAlerta(service, dados, loja))

  return NextResponse.json({ ok: true }, { status: 201 })
}
