import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { stripe, PLANS } from '@/lib/stripe'
import { assinaturaValida, canManageAssinatura } from '@/lib/permissions'
import { decidirAssinatura } from '@/lib/assinatura'

export async function POST(request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

    const { planKey } = await request.json()
    const plan = PLANS[planKey]
    if (!plan) return NextResponse.json({ error: 'Plano inválido' }, { status: 400 })

    // Busca company do usuário
    const { data: profile } = await supabase
      .from('profiles')
      .select('role, company_id, companies(nome, email, stripe_customer_id, subscription_status, stripe_subscription_id, created_at)')
      .eq('id', user.id)
      .single()

    if (!canManageAssinatura(profile?.role)) {
      return NextResponse.json({ error: 'Só o proprietário da conta pode alterar a assinatura.' }, { status: 403 })
    }

    if (!profile.company_id) {
      return NextResponse.json({ error: 'Empresa não encontrada' }, { status: 400 })
    }

    const company = profile.companies
    const appUrl = process.env.NEXT_PUBLIC_APP_URL

    // Verifica se empresa já tem lojas — define o próximo passo
    const { count } = await supabase
      .from('stores')
      .select('id', { count: 'exact', head: true })
      .eq('company_id', profile.company_id)

    // O teste grátis começa na criação da conta: não passa pelo Stripe nem pede cartão
    if (planKey === 'free') {
      if (!assinaturaValida(company)) {
        return NextResponse.json({ error: 'Seu teste grátis terminou. Escolha o plano Pro ou Business para continuar.' }, { status: 403 })
      }
      return NextResponse.json({ url: count === 0 ? `${appUrl}/onboarding/loja` : `${appUrl}/dashboard` })
    }

    let customerId = company.stripe_customer_id

    // Cria customer no Stripe se não existir
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: company.email || user.email,
        name: company.nome,
        metadata: { company_id: profile.company_id },
      })
      customerId = customer.id

      // Salva o customer_id na empresa
      const { createClient: createServiceClient } = await import('@/lib/supabase/service')
      const serviceSupabase = createServiceClient()
      await serviceSupabase
        .from('companies')
        .update({ stripe_customer_id: customerId })
        .eq('id', profile.company_id)
    }

    // Consulta o Stripe, e não o banco, porque o webhook pode atrasar
    const { data: assinaturas } = await stripe.subscriptions.list({
      customer: customerId,
      status: 'all',
      limit: 100,
    })
    const { acao, assinatura } = decidirAssinatura(assinaturas, plan.priceId)

    if (acao === 'manter') return NextResponse.json({ url: `${appUrl}/dashboard` })

    if (acao !== 'contratar') {
      const portal = { customer: customerId, return_url: `${appUrl}/planos` }

      // O cliente vê a diferença proporcional e confirma no portal do Stripe
      if (acao === 'trocar') {
        portal.flow_data = {
          type: 'subscription_update_confirm',
          subscription_update_confirm: {
            subscription: assinatura.id,
            items: [{ id: assinatura.items.data[0].id, price: plan.priceId, quantity: 1 }],
          },
          after_completion: {
            type: 'redirect',
            redirect: { return_url: `${appUrl}/dashboard?upgrade=1` },
          },
        }
      }

      const session = await stripe.billingPortal.sessions.create(portal)
      return NextResponse.json({ url: session.url })
    }

    const successUrl = count === 0
      ? `${appUrl}/onboarding/loja`
      : `${appUrl}/dashboard?upgrade=1`

    const sessionParams = {
      customer: customerId,
      mode: 'subscription',
      line_items: [{ price: plan.priceId, quantity: 1 }],
      success_url: successUrl,
      cancel_url: `${appUrl}/planos`,
      metadata: { company_id: profile.company_id, plan: planKey },
    }

    const session = await stripe.checkout.sessions.create(sessionParams)

    return NextResponse.json({ url: session.url })
  } catch (error) {
    console.error('Stripe checkout error:', error)
    return NextResponse.json({ error: 'Erro ao criar sessão de pagamento' }, { status: 500 })
  }
}
