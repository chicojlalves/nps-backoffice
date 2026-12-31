import { createClient } from '@/lib/supabase/server'
import { headers } from 'next/headers'
import QrCodeClient from './QrCodeClient'
import styles from '@/styles/public-theme.module.css'
import { bricolageGrotesque, instrumentSans } from '@/lib/publicFonts'

export default async function QrCodePage({ searchParams }) {
  const params = await searchParams
  const store_id = params?.store ?? null
  const company_id = params?.company ?? null

  if (!store_id || !company_id) {
    return (
      <div className={`${styles.theme} ${bricolageGrotesque.variable} ${instrumentSans.variable}`} style={{ background: 'var(--bg)', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p className={styles.mut}>Link inválido.</p>
      </div>
    )
  }

  const supabase = await createClient()
  const { data: loja } = await supabase
    .from('stores')
    .select('nome, companies(nome)')
    .eq('id', store_id)
    .single()

  // Pega a URL base dos headers da requisição — funciona em qualquer ambiente
  const headersList = await headers()
  const host = headersList.get('host')
  const proto = headersList.get('x-forwarded-proto') ?? 'https'
  const baseUrl = `${proto}://${host}`

  const pesquisaUrl = `${baseUrl}/pesquisa?store=${store_id}&company=${company_id}`

  return (
    <QrCodeClient
      loja={loja}
      pesquisaUrl={pesquisaUrl}
    />
  )
}
