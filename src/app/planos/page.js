'use client'

import { useState } from 'react'
import styles from '@/styles/public-theme.module.css'
import { bricolageGrotesque, instrumentSans } from '@/lib/publicFonts'

const THEME = `${styles.theme} ${bricolageGrotesque.variable} ${instrumentSans.variable}`

const planos = [
  {
    key: 'free',
    nome: 'Free',
    preco: 'Grátis',
    periodo: '30 dias',
    descricao: 'Para testar a plataforma sem compromisso.',
    recursos: [
      '1 loja',
      'Coleta de NPS via QR Code',
      'Dashboard completo durante o teste',
      'Válido por 30 dias',
    ],
    destaque: false,
    cta: 'Começar grátis',
  },
  {
    key: 'pro',
    nome: 'Pro',
    preco: 'R$ 97',
    periodo: '/mês',
    descricao: 'Para pequenas redes que querem crescer.',
    recursos: [
      'Até 5 lojas',
      'Dashboard completo',
      'Múltiplos usuários',
      'NPS por loja e por atendente',
      'Comentários dos clientes',
      'Suporte por e-mail',
    ],
    destaque: true,
    cta: 'Assinar Pro',
  },
  {
    key: 'business',
    nome: 'Business',
    preco: 'R$ 247',
    periodo: '/mês',
    descricao: 'Para redes e franquias sem limites.',
    recursos: [
      'Lojas ilimitadas',
      'Tudo do Pro',
      'Auditoria de ações',
      'Múltiplos gestores',
      'Suporte prioritário',
    ],
    destaque: false,
    cta: 'Assinar Business',
  },
]

export default function PlanosPage() {
  const [loading, setLoading] = useState(null)

  async function handleAssinar(planKey) {
    setLoading(planKey)
    try {
      const res = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planKey }),
      })
      const data = await res.json()
      if (data.url) {
        window.location.assign(data.url)
      } else {
        alert(data.error || 'Erro ao iniciar pagamento')
      }
    } catch {
      alert('Erro ao conectar com o servidor')
    } finally {
      setLoading(null)
    }
  }

  return (
    <div className={`${THEME} ${styles.plp}`} style={{ background: 'var(--bg)', minHeight: '100vh', padding: '64px 16px' }}>
      <div className={styles.w} style={{ textAlign: 'center' }}>
        <h1 style={{ fontSize: 'clamp(2rem,4vw,2.8rem)', fontWeight: 800 }}>Escolha seu plano</h1>
        <p style={{ color: 'var(--muted)', fontSize: '1.1rem', marginTop: 10 }}>
          Comece grátis e escale conforme seu negócio cresce.
        </p>

        <div className={styles.pl} style={{ marginTop: 48, textAlign: 'left' }}>
          {planos.map(plano => (
            <div key={plano.key} className={`${styles.p} ${plano.destaque ? styles.m : ''}`}>
              <h3>{plano.nome}</h3>
              <div className={styles.num}>
                {plano.preco}
                {plano.periodo.startsWith('/') && <small> {plano.periodo}</small>}
              </div>
              <p>{plano.periodo.startsWith('/') ? plano.descricao : `${plano.periodo} — ${plano.descricao}`}</p>
              <ul>
                {plano.recursos.map(r => <li key={r}>{r}</li>)}
              </ul>
              <button
                type="button"
                onClick={() => handleAssinar(plano.key)}
                disabled={loading === plano.key}
                className={`${styles.btn} ${plano.destaque ? styles.y : styles.g}`}
              >
                {loading === plano.key ? 'Aguarde...' : plano.cta}
              </button>
            </div>
          ))}
        </div>

        <p style={{ color: 'var(--muted)', marginTop: 40 }}>
          Dúvidas? Entre em contato:{' '}
          <a href="mailto:suporte@vozcx.com.br" style={{ color: 'var(--blue)', fontWeight: 600, textDecoration: 'underline' }}>
            suporte@vozcx.com.br
          </a>
        </p>
      </div>
    </div>
  )
}
