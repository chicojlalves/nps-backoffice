// Fonte única dos limites. null = ilimitado.
// O limite de lojas também é aplicado no banco: supabase/migrations/20261228_recuperacao_e_limites.sql
const LIMITES = {
  free: { lojas: 1, usuarios: 3 },
  pro: { lojas: 5, usuarios: 15 },
  business: { lojas: null, usuarios: null },
}

export function limiteDoPlano(plano, recurso) {
  return (LIMITES[plano] ?? LIMITES.free)[recurso]
}
