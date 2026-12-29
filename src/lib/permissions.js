const DIAS_TESTE = 30

function testeEmAndamento(company, agora) {
  const fim = new Date(company.created_at).getTime() + DIAS_TESTE * 24 * 60 * 60 * 1000
  return agora.getTime() < fim
}

// Durante os 30 dias de teste, o Free enxerga os mesmos relatórios do Pro.
export function planoParaRelatorios(company, agora = new Date()) {
  const plan = company?.plan ?? 'free'
  if (plan !== 'free' || company?.subscription_status !== 'trialing') return plan

  return testeEmAndamento(company, agora) ? 'pro' : 'free'
}

export function assinaturaValida(company, agora = new Date()) {
  if (company?.subscription_status === 'active') return true
  if (company?.subscription_status !== 'trialing') return false
  // Com assinatura no Stripe, o webhook encerra o teste; sem ela, vale a data de criação
  return Boolean(company.stripe_subscription_id) || testeEmAndamento(company, agora)
}

export function canManageCompanies(role) {
  return role === 'admin'
}

export function canViewAuditoria(role, plan) {
  if (role === 'admin') return true
  if (role === 'proprietario' && plan === 'business') return true
  return false
}

export function canViewRelatorioAtendente(role, plan) {
  if (role === 'admin') return true
  if (['pro', 'business'].includes(plan)) return true
  return false
}

export function canViewRelatorioLoja(role, plan) {
  if (role === 'admin') return true
  if (['pro', 'business'].includes(plan)) return true
  return false
}

export function canViewComentarios(role, plan) {
  if (role === 'admin') return true
  if (['pro', 'business'].includes(plan)) return true
  return false
}

// Contratar, trocar ou cancelar o plano da empresa
export function canManageAssinatura(role) {
  return ['admin', 'proprietario'].includes(role)
}

export function canManageStores(role) {
  return ['admin', 'proprietario'].includes(role)
}

export function canManageUsers(role) {
  return ['admin', 'proprietario', 'supervisor'].includes(role)
}

const ROLES_GERENCIAVEIS = {
  admin: ['proprietario', 'supervisor', 'gerente', 'atendente'],
  proprietario: ['supervisor', 'gerente', 'atendente'],
  supervisor: ['gerente', 'atendente'],
}

// Admin atua em qualquer empresa; os demais, só na própria (e na própria loja, se tiverem uma).
export function podeGerenciarUsuario(ator, alvo) {
  if (!alvo || !(ROLES_GERENCIAVEIS[ator.role] ?? []).includes(alvo.role)) return false
  if (ator.role === 'admin') return true
  if (!ator.company_id || alvo.company_id !== ator.company_id) return false
  return !ator.store_id || alvo.store_id === ator.store_id
}

// Telefone do cliente final: só para quem pode agir na recuperação
export function canViewContatos(role) {
  return ['admin', 'proprietario', 'supervisor', 'gerente'].includes(role)
}
