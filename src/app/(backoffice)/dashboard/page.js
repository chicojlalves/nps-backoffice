import { createClient } from '@/lib/supabase/server'
import { ehDemo } from '@/lib/demo/usuario'
import { getProfile } from '@/lib/auth'
import { canViewRelatorioAtendente, canViewRelatorioLoja, canViewComentarios, canViewContatos, planoParaRelatorios } from '@/lib/permissions'
import DashboardClient from './DashboardClient'

export default async function DashboardPage() {
  const profile = await getProfile()
  const supabase = await createClient()

  const [{ data: lojas }, { data: company }, { data: { user } }] = await Promise.all([
    supabase.from('stores').select('id, nome').order('nome'),
    supabase.from('companies').select('plan, subscription_status, created_at').eq('id', profile.company_id).single(),
    supabase.auth.getUser(),
  ])

  const plan = company?.plan ?? 'free'
  const planoRelatorios = planoParaRelatorios(company)
  const isDemo = ehDemo(user)

  return (
    <DashboardClient
      profile={profile}
      lojas={lojas ?? []}
      verRelatorioAtendente={canViewRelatorioAtendente(profile.role, planoRelatorios)}
      verRelatorioLoja={canViewRelatorioLoja(profile.role, planoRelatorios)}
      verComentarios={canViewComentarios(profile.role, planoRelatorios)}
      verRecuperar={canViewComentarios(profile.role, planoRelatorios) && canViewContatos(profile.role)}
      plan={plan}
      isDemo={isDemo}
    />
  )
}
