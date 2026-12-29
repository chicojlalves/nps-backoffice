import { NextResponse } from 'next/server'
import { createClient as createServerClient } from '@/lib/supabase/server'
import { createClient as createServiceClient } from '@/lib/supabase/service'
import { ehDemo } from '@/lib/demo/usuario'
import { removerDemo } from '@/lib/demo/limparDemo'

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://vozcx.com.br'

export async function GET() {
  const supabase = await createServerClient()
  const { data: { user } } = await supabase.auth.getUser()

  // Limpa os dados da demo antes de sair
  if (ehDemo(user)) await removerDemo(createServiceClient(), user.id)

  await supabase.auth.signOut()
  return NextResponse.redirect(new URL('/', SITE_URL))
}
