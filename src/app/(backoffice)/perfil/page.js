import { getProfile } from '@/lib/auth'
import { createClient } from '@/lib/supabase/server'
import { ehDemo } from '@/lib/demo/usuario'
import { canManageAssinatura } from '@/lib/permissions'
import PerfilClient from './PerfilClient'

export default async function PerfilPage() {
  const profile = await getProfile()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const isDemo = ehDemo(user)

  let assinatura = null
  if (!isDemo && profile.company_id && canManageAssinatura(profile.role)) {
    const { data: company } = await supabase
      .from('companies')
      .select('plan, subscription_status, stripe_subscription_id')
      .eq('id', profile.company_id)
      .single()
    assinatura = {
      plano: company?.plan ?? 'free',
      ativaNoStripe: Boolean(company?.stripe_subscription_id) && company.subscription_status !== 'canceled',
    }
  }

  return <PerfilClient profile={profile} isDemo={isDemo} assinatura={assinatura} />
}
