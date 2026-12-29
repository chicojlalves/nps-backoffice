import { createServerClient } from '@supabase/ssr'
import { NextResponse } from 'next/server'
import { assinaturaValida } from '@/lib/permissions'
import { rotaProtegida } from '@/lib/rotas'

export async function proxy(request) {
  const { pathname } = request.nextUrl

  // Site, pesquisa, login, pagamento e webhook ficam fora do bloqueio
  if (!rotaProtegida(pathname)) {
    return NextResponse.next({ request })
  }

  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() { return request.cookies.getAll() },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // APIs recebem JSON; páginas são redirecionadas. Preserva a sessão renovada.
  function bloquear(destino, status, error) {
    const resposta = pathname.startsWith('/api/')
      ? NextResponse.json({ error }, { status })
      : NextResponse.redirect(new URL(destino, request.url))
    supabaseResponse.cookies.getAll().forEach(cookie => resposta.cookies.set(cookie))
    return resposta
  }

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return bloquear('/login', 401, 'Não autenticado.')

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('role, companies(subscription_status, stripe_subscription_id, created_at)')
    .eq('id', user.id)
    .single()

  // Falha de consulta não deve derrubar quem paga; páginas e APIs validam o perfil de novo
  if (error) {
    console.error('Proxy: erro ao buscar assinatura:', error.message)
    return supabaseResponse
  }

  // Admin nunca é bloqueado
  if (profile.role === 'admin' || assinaturaValida(profile.companies)) return supabaseResponse

  return bloquear('/planos', 402, 'Assinatura inativa. Escolha um plano para continuar.')
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.png$).*)'],
}
