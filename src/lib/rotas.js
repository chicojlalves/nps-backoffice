const ROTAS_PROTEGIDAS = [
  '/dashboard', '/lojas', '/usuarios', '/empresas', '/auditoria', '/perfil',
  '/api/dashboard', '/api/usuarios',
]

export function rotaProtegida(pathname) {
  return ROTAS_PROTEGIDAS.some(r => pathname === r || pathname.startsWith(r + '/'))
}
