const VIGENTES = ['active', 'trialing', 'past_due', 'unpaid', 'paused']

// Cada empresa deve ter uma só assinatura: se já existe uma vigente, muda-se o plano dela.
export function decidirAssinatura(assinaturas, priceId) {
  const vigentes = assinaturas.filter(a => VIGENTES.includes(a.status))
  if (vigentes.length === 0) return { acao: 'contratar' }

  const [assinatura] = vigentes
  // Pendência de pagamento ou duplicidade precisa ser resolvida antes de trocar
  if (vigentes.length > 1 || !['active', 'trialing'].includes(assinatura.status)) {
    return { acao: 'regularizar', assinatura }
  }
  const mesmoPlano = assinatura.items.data[0].price.id === priceId
  return { acao: mesmoPlano ? 'manter' : 'trocar', assinatura }
}
