import { getProfile } from '@/lib/auth'
import { createClient } from '@/lib/supabase/server'
import { ehDemo } from '@/lib/demo/usuario'
import Sidebar from '@/components/Sidebar'
import styles from '@/styles/public-theme.module.css'
import { bricolageGrotesque, instrumentSans } from '@/lib/publicFonts'
import { AlertTriangle, Zap, ArrowRight } from 'lucide-react'

async function getTrialInfo(companyId) {
  if (!companyId) return null
  const supabase = await createClient()
  const { data } = await supabase
    .from('companies')
    .select('subscription_status, plan, created_at')
    .eq('id', companyId)
    .single()

  if (!data || data.subscription_status !== 'trialing') return null

  const createdAt = new Date(data.created_at)
  const expiraEm = new Date(createdAt.getTime() + 30 * 24 * 60 * 60 * 1000)
  const hoje = new Date()
  const diasRestantes = Math.ceil((expiraEm - hoje) / (1000 * 60 * 60 * 24))

  if (diasRestantes > 5) return null
  return { diasRestantes: Math.max(diasRestantes, 0) }
}

async function getIsDemo() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  return ehDemo(user)
}

export default async function BackofficeLayout({ children }) {
  const profile = await getProfile()
  const [trialInfo, isDemo] = await Promise.all([
    getTrialInfo(profile.company_id),
    getIsDemo(),
  ])

  const THEME = `${styles.theme} ${bricolageGrotesque.variable} ${instrumentSans.variable}`

  return (
    <div className={`${THEME} ${styles.app}`}>
      <Sidebar profile={profile} />
      <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {isDemo && (
          <div className={`${styles.banner} ${styles.bannerDemo}`}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
              <Zap size={15} style={{ flexShrink: 0 }} />
              <p style={{ minWidth: 0 }}>
                Você está explorando uma conta de demonstração. Os dados são fictícios e reiniciados a cada acesso.
              </p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
              <a href="/api/auth/demo-logout" className={styles.link}>
                Finalizar demo
              </a>
              <a href="/onboarding" className={styles.cta} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                Criar minha conta grátis <ArrowRight size={12} />
              </a>
            </div>
          </div>
        )}
        {trialInfo && (
          <div className={`${styles.banner} ${styles.bannerTrial}`}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <AlertTriangle size={15} style={{ flexShrink: 0 }} />
              <p>
                {trialInfo.diasRestantes === 0
                  ? 'Seu período de teste expira hoje!'
                  : `Seu período de teste expira em ${trialInfo.diasRestantes} dia${trialInfo.diasRestantes > 1 ? 's' : ''}.`}
                {' '}Escolha um plano para continuar usando.
              </p>
            </div>
            <a href="/planos" className={styles.link}>
              Ver planos
            </a>
          </div>
        )}
        <main className={styles.main}>
          {children}
        </main>
      </div>
    </div>
  )
}
