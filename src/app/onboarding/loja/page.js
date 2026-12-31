'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Store, QrCode, ArrowRight, Check } from 'lucide-react'
import styles from '@/styles/public-theme.module.css'
import { bricolageGrotesque, instrumentSans } from '@/lib/publicFonts'

const THEME = `${styles.theme} ${bricolageGrotesque.variable} ${instrumentSans.variable}`

export default function OnboardingLojaPage() {
  const router = useRouter()
  const [nomeLoja, setNomeLoja] = useState('')
  const [loading, setLoading] = useState(false)
  const [erro, setErro] = useState('')
  const [lojaCriada, setLojaCriada] = useState(null)
  const [qrUrl, setQrUrl] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setErro('')

    if (!nomeLoja.trim()) {
      setErro('Digite o nome da loja.')
      return
    }

    setLoading(true)
    const supabase = createClient()

    // Busca company_id do usuário logado
    const { data: { user } } = await supabase.auth.getUser()
    const { data: profile } = await supabase
      .from('profiles')
      .select('company_id')
      .eq('id', user.id)
      .single()

    if (!profile?.company_id) {
      setErro('Empresa não encontrada. Contate o suporte.')
      setLoading(false)
      return
    }

    // Cria a loja
    const { data: loja, error } = await supabase
      .from('stores')
      .insert({ nome: nomeLoja.trim(), company_id: profile.company_id })
      .select('id, nome, company_id')
      .single()

    setLoading(false)

    if (error) {
      setErro('Erro ao criar loja. Tente novamente.')
      return
    }

    const url = `${window.location.origin}/pesquisa?store=${loja.id}&company=${loja.company_id}`
    setLojaCriada(loja)
    setQrUrl(url)
  }

  function irParaDashboard() {
    router.push('/dashboard')
  }

  return (
    <div className={THEME}>
      <div className={styles.lgPage}>
        {/* Painel esquerdo decorativo */}
        <div className={styles.lgL}>
          <img src="/vozcx-logo-branco.svg" alt="VozCX" />
          <div>
            <h1>Falta só a primeira loja</h1>
            <p>Depois de criar, você já pode imprimir o QR Code e começar a ouvir seus clientes.</p>
          </div>
          <small style={{ color: '#dbe7f5' }}>© {new Date().getFullYear()} VozCX</small>
        </div>

        {/* Formulário */}
        <div className={styles.lgR}>
          <div className={styles.fm}>
            <ol className={styles.stp}>
              <li>1. Sua conta</li>
              <li>2. Plano</li>
              <li className={styles.on} aria-current="step">3. Primeira loja</li>
            </ol>

            {!lojaCriada ? (
              <>
                <h1>Crie sua primeira loja</h1>
                <p>Você poderá adicionar mais depois.</p>

                <form onSubmit={handleSubmit}>
                  <div className={styles.campo}>
                    <label>Nome da loja</label>
                    <input
                      type="text"
                      value={nomeLoja}
                      onChange={e => { setNomeLoja(e.target.value); setErro('') }}
                      placeholder="Ex: Loja Centro, Unidade SP, Filial 01"
                      required
                    />
                  </div>

                  {erro && (
                    <p style={{ color: 'var(--bad)', background: '#f8e9e7', borderRadius: 10, padding: '12px 14px', marginBottom: 18 }}>
                      {erro}
                    </p>
                  )}

                  <button type="submit" disabled={loading} className={`${styles.btnS} ${styles.b}`} style={{ gap: 8 }}>
                    {loading ? 'Criando...' : (
                      <>Criar loja e gerar QR Code <ArrowRight size={16} /></>
                    )}
                  </button>
                </form>
              </>
            ) : (
              <>
                <div style={{ textAlign: 'center', marginBottom: 24 }}>
                  <div style={{ width: 48, height: 48, borderRadius: '50%', background: '#e3f3ee', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
                    <Check size={24} style={{ color: 'var(--good)' }} />
                  </div>
                  <h1>Tudo pronto!</h1>
                  <p>Loja <b style={{ color: 'var(--ink)' }}>{lojaCriada.nome}</b> criada com sucesso.</p>
                </div>

                <div className={styles.c} style={{ marginBottom: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                    <QrCode size={16} />
                    <small style={{ fontWeight: 600 }}>Link da pesquisa</small>
                  </div>
                  <p style={{ fontSize: '.8rem', color: 'var(--muted)', wordBreak: 'break-all', marginBottom: 12 }}>{qrUrl}</p>
                  <a
                    href={`/qrcode?store=${lojaCriada.id}&company=${lojaCriada.company_id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${styles.btnS} ${styles.ob}`}
                    style={{ width: '100%' }}
                  >
                    <QrCode size={15} /> Ver e imprimir QR Code
                  </a>
                </div>

                <button type="button" onClick={irParaDashboard} className={`${styles.btnS} ${styles.b}`} style={{ gap: 8 }}>
                  Ir para o dashboard <ArrowRight size={16} />
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
