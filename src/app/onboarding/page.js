'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Eye, EyeOff } from 'lucide-react'
import styles from '@/styles/public-theme.module.css'
import { bricolageGrotesque, instrumentSans } from '@/lib/publicFonts'

const THEME = `${styles.theme} ${bricolageGrotesque.variable} ${instrumentSans.variable}`

export default function OnboardingPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [erro, setErro] = useState('')
  const [showSenha, setShowSenha] = useState(false)

  const [form, setForm] = useState({
    nome: '',
    email: '',
    senha: '',
    nomeEmpresa: '',
  })

  function handleChange(e) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
    setErro('')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setErro('')

    try {
      // 1. Cria conta + empresa via API
      const res = await fetch('/api/onboarding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })

      const data = await res.json()

      if (!res.ok) {
        setErro(data.error || 'Erro ao criar conta.')
        setLoading(false)
        return
      }

      // 2. Faz login automaticamente
      const supabase = createClient()
      const { error: loginError } = await supabase.auth.signInWithPassword({
        email: form.email,
        password: form.senha,
      })

      if (loginError) {
        setErro('Conta criada! Faça login para continuar.')
        router.push('/login')
        return
      }

      // 3. Redireciona para escolha de plano
      router.push('/planos')
    } catch {
      setErro('Erro de conexão. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={THEME}>
      <div className={styles.lgPage}>
        {/* Painel esquerdo decorativo */}
        <div className={styles.lgL}>
          <img src="/vozcx-logo-branco.svg" alt="VozCX" />
          <div>
            <h1>Comece a ouvir seus clientes</h1>
            <p>30 dias de teste, sem cartão. Em poucos minutos você imprime o QR Code da primeira loja.</p>
          </div>
          <small style={{ color: '#dbe7f5' }}>© {new Date().getFullYear()} VozCX</small>
        </div>

        {/* Formulário */}
        <div className={styles.lgR}>
          <form onSubmit={handleSubmit} className={styles.fm}>
            <ol className={styles.stp}>
              <li className={styles.on} aria-current="step">1. Sua conta</li>
              <li>2. Plano</li>
              <li>3. Primeira loja</li>
            </ol>

            <h1>Crie sua conta</h1>
            <p>Comece grátis, sem cartão de crédito.</p>

            <div className={styles.campo}>
              <label>Seu nome</label>
              <input type="text" name="nome" value={form.nome} onChange={handleChange} placeholder="João Silva" required />
            </div>

            <div className={styles.campo}>
              <label>Nome da empresa</label>
              <input type="text" name="nomeEmpresa" value={form.nomeEmpresa} onChange={handleChange} placeholder="Minha Rede de Lojas" required />
            </div>

            <div className={styles.campo}>
              <label>E-mail</label>
              <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="joao@empresa.com" required />
            </div>

            <div className={styles.campo}>
              <label>Senha</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showSenha ? 'text' : 'password'}
                  name="senha"
                  value={form.senha}
                  onChange={handleChange}
                  placeholder="Mínimo 6 caracteres"
                  required
                  style={{ paddingRight: 44 }}
                />
                <button
                  type="button"
                  onClick={() => setShowSenha(v => !v)}
                  aria-label={showSenha ? 'Ocultar senha' : 'Mostrar senha'}
                  style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 0, color: 'var(--muted)', cursor: 'pointer', display: 'flex' }}
                >
                  {showSenha ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {erro && (
              <p style={{ color: 'var(--bad)', background: '#f8e9e7', borderRadius: 10, padding: '12px 14px', marginBottom: 18 }}>
                {erro}
              </p>
            )}

            <button type="submit" disabled={loading} className={`${styles.btnS} ${styles.y}`}>
              {loading ? 'Criando conta...' : 'Criar conta e escolher plano'}
            </button>

            <p style={{ marginTop: 18, textAlign: 'center' }}>
              Já tem uma conta?{' '}
              <Link href="/login" style={{ color: 'var(--blue)', fontWeight: 650, textDecoration: 'underline' }}>
                Entrar
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  )
}
