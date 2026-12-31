'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import styles from '@/styles/public-theme.module.css'
import { bricolageGrotesque, instrumentSans } from '@/lib/publicFonts'

const THEME = `${styles.theme} ${bricolageGrotesque.variable} ${instrumentSans.variable}`

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function handleSubmit(e) {
    e.preventDefault()
    setErro('')
    setLoading(true)

    const supabase = createClient()
    const { error } = await supabase.auth.signInWithPassword({ email, password: senha })

    if (error) {
      setErro('E-mail ou senha inválidos.')
      setLoading(false)
      return
    }

    router.push('/dashboard')
    router.refresh()
  }

  return (
    <div className={THEME}>
      <div className={styles.lgPage}>
        {/* Painel esquerdo decorativo */}
        <div className={styles.lgL}>
          <img src="/vozcx-logo-branco.svg" alt="VozCX" />
          <div>
            <h1>Quem saiu insatisfeito hoje?</h1>
            <p>Entre para ver as avaliações das suas lojas e falar com quem precisa de atenção.</p>
          </div>
          <small style={{ color: '#dbe7f5' }}>© {new Date().getFullYear()} VozCX</small>
        </div>

        {/* Formulário */}
        <div className={styles.lgR}>
          <form onSubmit={handleSubmit} className={styles.fm}>
            <h1>Entrar</h1>
            <p>Acesse com seu e-mail e senha</p>

            <div className={styles.campo}>
              <label>E-mail</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                placeholder="exemplo@empresa.com"
              />
            </div>

            <div className={styles.campo}>
              <label>Senha</label>
              <input
                type="password"
                value={senha}
                onChange={e => setSenha(e.target.value)}
                required
                placeholder="••••••••"
              />
            </div>

            {erro && (
              <p style={{ color: 'var(--bad)', background: '#f8e9e7', borderRadius: 10, padding: '12px 14px', marginBottom: 18 }}>
                {erro}
              </p>
            )}

            <button type="submit" disabled={loading} className={`${styles.btnS} ${styles.b}`}>
              {loading ? 'Entrando...' : 'Entrar'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
