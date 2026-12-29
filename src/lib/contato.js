// Devolve 55 + DDD + número, ou null se não for um telefone brasileiro completo.
export function normalizarWhatsApp(valor) {
  let digitos = String(valor ?? '').replace(/\D/g, '')
  if (digitos.length >= 12 && digitos.startsWith('55')) digitos = digitos.slice(2)
  return /^[1-9]\d{9,10}$/.test(digitos) ? `55${digitos}` : null
}

export function linkGoogleValido(valor) {
  try {
    const { protocol, hostname } = new URL(valor)
    const google = ['g.page', 'google.com', 'maps.app.goo.gl'].includes(hostname) || hostname.endsWith('.google.com')
    return protocol === 'https:' && google ? valor : null
  } catch {
    return null
  }
}
