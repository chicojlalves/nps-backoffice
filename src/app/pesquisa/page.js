import { createClient } from '@/lib/supabase/service'
import { linkGoogleValido } from '@/lib/contato'
import PesquisaClient from './PesquisaClient'
import styles from '@/styles/public-theme.module.css'
import { bricolageGrotesque, instrumentSans } from '@/lib/publicFonts'

export default async function PesquisaPage({ searchParams }) {
  const params = await searchParams
  const store_id = params?.store ?? null
  const company_id = params?.company ?? null

  if (!store_id || !company_id) {
    return (
      <div className={`${styles.theme} ${bricolageGrotesque.variable} ${instrumentSans.variable}`} style={{ background: 'var(--bg)', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p className={styles.mut}>Link inválido. Solicite um novo QR Code.</p>
      </div>
    )
  }

  // O cliente final é anônimo: o servidor busca só o necessário, sem abrir as tabelas ao público
  const supabase = createClient()

  const [{ data: atendentes }, { data: loja }] = await Promise.all([
    supabase
      .from('profiles')
      .select('id, nome')
      .eq('store_id', store_id)
      .eq('company_id', company_id)
      .in('role', ['atendente', 'gerente'])
      .order('nome'),
    supabase
      .from('stores')
      .select('nome, google_review_url, companies(nome)')
      .eq('id', store_id)
      .eq('company_id', company_id)
      .maybeSingle(),
  ])

  return (
    <PesquisaClient
      store_id={store_id}
      company_id={company_id}
      atendentes={atendentes ?? []}
      store_nome={loja?.nome ?? null}
      google_url={linkGoogleValido(loja?.google_review_url)}
      empresa_nome={loja?.companies?.nome ?? null}
    />
  )
}
