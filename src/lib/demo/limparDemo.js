import { ehDemo } from './usuario'

const VALIDADE_MS = 2 * 60 * 60 * 1000
const MAX_DEMOS = 20

export async function removerDemo(service, userId) {
  const { data: profile } = await service
    .from('profiles')
    .select('company_id')
    .eq('id', userId)
    .single()

  if (profile?.company_id) {
    await service.from('responses').delete().eq('company_id', profile.company_id)
    await service.from('stores').delete().eq('company_id', profile.company_id)
    await service.from('profiles').delete().eq('company_id', profile.company_id)
    await service.from('companies').delete().eq('id', profile.company_id)
  }

  await service.auth.admin.deleteUser(userId)
}

// Remove demos com mais de 2 horas e as mais antigas acima do teto, para não acumular dados.
export async function limparDemosAntigas(service) {
  const demos = []
  for (let page = 1; ; page++) {
    const { data, error } = await service.auth.admin.listUsers({ page, perPage: 1000 })
    if (error) throw new Error('listUsers: ' + error.message)
    demos.push(...data.users.filter(ehDemo))
    if (data.users.length < 1000) break
  }

  demos.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
  const vencidas = demos.filter((u, i) =>
    i >= MAX_DEMOS - 1 || Date.now() - new Date(u.created_at).getTime() > VALIDADE_MS)
  for (const u of vencidas) await removerDemo(service, u.id)
}
