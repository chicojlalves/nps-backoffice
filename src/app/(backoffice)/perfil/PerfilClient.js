'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { User, Lock, CheckCircle, ShieldAlert, CreditCard } from 'lucide-react'
import styles from '@/styles/public-theme.module.css'

const ROLE_LABEL = {
  admin: 'administrador(a)',
  proprietario: 'proprietário(a)',
  supervisor: 'supervisor(a)',
  gerente: 'gerente',
  atendente: 'atendente',
}

const NOME_PLANO = { free: 'Teste grátis', pro: 'Pro', business: 'Business' }

function Assinatura({ plano, ativaNoStripe }) {
  const [loading, setLoading] = useState(false)
  const [erro, setErro] = useState('')

  async function abrirPortal() {
    setErro('')
    setLoading(true)
    try {
      const res = await fetch('/api/stripe/portal', { method: 'POST' })
      const json = await res.json()
      if (json.url) {
        window.location.assign(json.url)
        return
      }
      setErro(json.error || 'Erro ao abrir a assinatura.')
    } catch {
      setErro('Erro de conexão. Tente novamente.')
    }
    setLoading(false)
  }

  return (
    <section className={styles.c} style={{ marginBottom: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
        <CreditCard size={16} />
        <h2>Assinatura</h2>
      </div>
      <p>Plano atual: <b>{NOME_PLANO[plano] ?? plano}</b></p>
      <small style={{ display: 'block', marginTop: 4, marginBottom: 14 }}>
        {ativaNoStripe
          ? 'Troque de plano, atualize o cartão, veja faturas ou cancele.'
          : 'Você não tem cobrança ativa. Escolha um plano quando quiser.'}
      </small>

      {erro && <p style={{ color: 'var(--bad)', background: '#f8e9e7', borderRadius: 10, padding: '12px 14px', marginBottom: 14 }}>{erro}</p>}

      {ativaNoStripe ? (
        <button type="button" onClick={abrirPortal} disabled={loading} className={`${styles.btnS} ${styles.b}`}>
          {loading ? 'Abrindo...' : 'Gerenciar assinatura'}
        </button>
      ) : (
        <a href="/planos" className={`${styles.btnS} ${styles.b}`}>Ver planos</a>
      )}
    </section>
  )
}

export default function PerfilClient({ profile, isDemo = false, assinatura = null }) {
  const router = useRouter()

  const [nome, setNome] = useState(profile.nome)
  const [loadingNome, setLoadingNome] = useState(false)
  const [successNome, setSuccessNome] = useState(false)
  const [erroNome, setErroNome] = useState('')

  const [senhaAtual, setSenhaAtual] = useState('')
  const [novaSenha, setNovaSenha] = useState('')
  const [confirmaSenha, setConfirmaSenha] = useState('')
  const [loadingSenha, setLoadingSenha] = useState(false)
  const [successSenha, setSuccessSenha] = useState(false)
  const [erroSenha, setErroSenha] = useState('')

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  async function handleSaveNome(e) {
    e.preventDefault()
    setErroNome('')
    setSuccessNome(false)

    if (!nome.trim() || nome.trim().length < 2) {
      setErroNome('Nome deve ter pelo menos 2 caracteres.')
      return
    }

    setLoadingNome(true)
    const supabase = createClient()
    const { error } = await supabase
      .from('profiles')
      .update({ nome: nome.trim() })
      .eq('id', profile.id)

    setLoadingNome(false)
    if (error) { setErroNome('Erro ao atualizar nome.'); return }
    setSuccessNome(true)
    setTimeout(() => setSuccessNome(false), 3000)
  }

  async function handleSaveSenha(e) {
    e.preventDefault()
    setErroSenha('')
    setSuccessSenha(false)

    if (!senhaAtual || !novaSenha || !confirmaSenha) {
      setErroSenha('Preencha todos os campos.')
      return
    }
    if (novaSenha.length < 6) {
      setErroSenha('A nova senha deve ter pelo menos 6 caracteres.')
      return
    }
    if (novaSenha !== confirmaSenha) {
      setErroSenha('As senhas não coincidem.')
      return
    }

    setLoadingSenha(true)
    const supabase = createClient()

    // Reautentica para verificar a senha atual
    const { data: { user } } = await supabase.auth.getUser()
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: user.email,
      password: senhaAtual,
    })

    if (signInError) {
      setLoadingSenha(false)
      setErroSenha('Senha atual incorreta.')
      return
    }

    const { error } = await supabase.auth.updateUser({ password: novaSenha })
    setLoadingSenha(false)

    if (error) { setErroSenha('Erro ao atualizar senha.'); return }
    setSuccessSenha(true)
    setSenhaAtual('')
    setNovaSenha('')
    setConfirmaSenha('')
    setTimeout(() => setSuccessSenha(false), 3000)
  }

  const descricaoPerfil = `${profile.nome}, ${ROLE_LABEL[profile.role] ?? profile.role}`
    + (profile.companies?.nome ? ` da ${profile.companies.nome}` : '')
    + (profile.stores?.nome ? ` (${profile.stores.nome})` : '')

  return (
    <div>
      {/* Header */}
      <div className={styles.hd}>
        <div>
          <h1>Meu perfil</h1>
          <p>{descricaoPerfil}</p>
        </div>
        <button type="button" onClick={handleLogout} className={`${styles.btnS} ${styles.ob}`}>
          Sair da conta
        </button>
      </div>

      {/* Aviso demo */}
      {isDemo && (
        <div className={`${styles.banner} ${styles.bannerDemo}`} style={{ borderRadius: 12, marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <ShieldAlert size={16} style={{ flexShrink: 0 }} />
            <p>Esta é uma conta de demonstração. A edição de nome e senha está desabilitada.</p>
          </div>
        </div>
      )}

      {assinatura && <Assinatura {...assinatura} />}

      <div className={styles.twoCol}>
        {/* Alterar nome */}
        <section className={styles.c}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <User size={16} />
            <h2>Alterar nome</h2>
          </div>

          <form onSubmit={handleSaveNome}>
            <div className={styles.campo}>
              <label>Nome completo</label>
              <input
                value={nome}
                onChange={e => setNome(e.target.value)}
                placeholder="Seu nome"
                disabled={isDemo}
              />
            </div>

            {erroNome && <p style={{ color: 'var(--bad)', background: '#f8e9e7', borderRadius: 10, padding: '12px 14px', marginBottom: 18 }}>{erroNome}</p>}

            {successNome && (
              <p style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--good)', background: '#e3f3ee', borderRadius: 10, padding: '12px 14px', marginBottom: 18 }}>
                <CheckCircle size={15} />
                Nome atualizado com sucesso!
              </p>
            )}

            <button type="submit" disabled={loadingNome || nome.trim() === profile.nome || isDemo} className={`${styles.btnS} ${styles.b}`}>
              {loadingNome ? 'Salvando...' : 'Salvar nome'}
            </button>
          </form>
        </section>

        {/* Alterar senha */}
        <section className={styles.c}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Lock size={16} />
            <h2>Alterar senha</h2>
          </div>

          <form onSubmit={handleSaveSenha}>
            {[
              { label: 'Senha atual', value: senhaAtual, set: setSenhaAtual },
              { label: 'Nova senha', value: novaSenha, set: setNovaSenha, hint: 'Mínimo 6 caracteres' },
              { label: 'Confirmar nova senha', value: confirmaSenha, set: setConfirmaSenha },
            ].map(({ label, value, set, hint }) => (
              <div key={label} className={styles.campo}>
                <label>{label}</label>
                <input
                  type="password"
                  value={value}
                  onChange={e => set(e.target.value)}
                  placeholder={hint ?? '••••••••'}
                  disabled={isDemo}
                />
              </div>
            ))}

            {erroSenha && <p style={{ color: 'var(--bad)', background: '#f8e9e7', borderRadius: 10, padding: '12px 14px', marginBottom: 18 }}>{erroSenha}</p>}

            {successSenha && (
              <p style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--good)', background: '#e3f3ee', borderRadius: 10, padding: '12px 14px', marginBottom: 18 }}>
                <CheckCircle size={15} />
                Senha atualizada com sucesso!
              </p>
            )}

            <button type="submit" disabled={loadingSenha || isDemo} className={`${styles.btnS} ${styles.b}`}>
              {loadingSenha ? 'Salvando...' : 'Alterar senha'}
            </button>
          </form>
        </section>
      </div>
    </div>
  )
}
