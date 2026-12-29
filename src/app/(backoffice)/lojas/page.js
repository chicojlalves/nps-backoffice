import { createClient } from '@/lib/supabase/server'
import { ehDemo } from '@/lib/demo/usuario'
import { limiteDoPlano } from '@/lib/planos'
import { getProfile } from '@/lib/auth'
import { canManageStores } from '@/lib/permissions'
import { redirect } from 'next/navigation'
import LojasClient from './LojasClient'

export default async function LojasPage() {
  const profile = await getProfile()
  if (!canManageStores(profile.role)) redirect('/dashboard')

  const supabase = await createClient()

  const [{ data: lojas }, { data: empresas }, { data: company }, { data: { user } }] = await Promise.all([
    supabase.from('stores').select('*, companies(nome)').order('created_at', { ascending: false }),
    supabase.from('companies').select('id, nome').order('nome'),
    supabase.from('companies').select('plan').eq('id', profile.company_id).single(),
    supabase.auth.getUser(),
  ])

  const plano = company?.plan ?? 'free'
  const limiteLojas = profile.role === 'admin' ? null : limiteDoPlano(plano, 'lojas')
  const isDemo = ehDemo(user)

  return (
    <LojasClient
      lojas={lojas ?? []}
      empresas={empresas ?? []}
      profile={profile}
      limiteLojas={limiteLojas}
      plano={plano}
      isDemo={isDemo}
    />
  )
}
