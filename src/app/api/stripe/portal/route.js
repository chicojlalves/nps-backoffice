import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { stripe } from '@/lib/stripe'
import { canManageAssinatura } from '@/lib/permissions'

export async function POST() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

    const { data: profile } = await supabase
      .from('profiles')
      .select('role, companies(stripe_customer_id)')
      .eq('id', user.id)
      .single()

    if (!canManageAssinatura(profile?.role)) {
      return NextResponse.json({ error: 'Só o proprietário da conta pode alterar a assinatura.' }, { status: 403 })
    }

    const customerId = profile?.companies?.stripe_customer_id
    if (!customerId) {
      return NextResponse.json({ error: 'Sem assinatura ativa' }, { status: 400 })
    }

    const session = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: `${process.env.NEXT_PUBLIC_APP_URL}/perfil`,
    })

    return NextResponse.json({ url: session.url })
  } catch (error) {
    console.error('Portal error:', error)
    return NextResponse.json({ error: 'Erro ao abrir portal' }, { status: 500 })
  }
}
