'use client'

import { useState } from 'react'
import { Users, Plus, X, Pencil, Trash2, TrendingUp } from 'lucide-react'
import { iniciais } from '@/lib/iniciais'
import styles from '@/styles/public-theme.module.css'

const TODOS_ROLES = [
  { value: 'proprietario', label: 'Proprietário(a)', needsStore: false },
  { value: 'supervisor',   label: 'Supervisor(a)',   needsStore: true },
  { value: 'gerente',      label: 'Gerente',         needsStore: true },
  { value: 'atendente',   label: 'Atendente',        needsStore: true },
]

const ROLES_PERMITIDOS = {
  admin:        ['proprietario', 'supervisor', 'gerente', 'atendente'],
  proprietario: ['supervisor', 'gerente', 'atendente'],
  supervisor:   ['gerente', 'atendente'],
  gerente:      ['atendente'],
}

const roleColors = {
  admin:        { background: 'var(--sky)', color: 'var(--blue)' },
  proprietario: { background: '#e4e9f5', color: 'var(--deep)' },
  supervisor:   { background: '#fdf3e2', color: 'var(--mid)' },
  gerente:      { background: '#e3f3ee', color: 'var(--good)' },
  atendente:    { background: '#eef1f5', color: 'var(--muted)' },
}

const EMPTY_FORM = { nome: '', email: '', senha: '', role: '', company_id: '', store_id: '' }

export default function UsuariosClient({ usuarios: inicial, empresas, lojas, profile, limiteUsuarios, plano, isDemo = false }) {
  const [usuarios, setUsuarios] = useState(inicial)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)
  const [showConfirm, setShowConfirm] = useState(null)
  const [loading, setLoading] = useState(false)
  const [erro, setErro] = useState('')
  const [form, setForm] = useState({ ...EMPTY_FORM, company_id: profile.company_id ?? '', store_id: profile.store_id ?? '' })

  const rolesPermitidos = TODOS_ROLES.filter(r =>
    (ROLES_PERMITIDOS[profile.role] ?? []).includes(r.value)
  )
  const lojasFiltradas = lojas.filter(l => l.company_id === form.company_id)
  const roleAtual = TODOS_ROLES.find(r => r.value === form.role)
  const precisaLoja = roleAtual?.needsStore ?? true

  function handleChange(e) {
    const { name, value } = e.target
    setForm(f => ({ ...f, [name]: value, ...(name === 'company_id' ? { store_id: '' } : {}) }))
  }

  function openCreate() {
    setEditing(null)
    setForm({ ...EMPTY_FORM, company_id: profile.company_id ?? '', store_id: profile.store_id ?? '' })
    setErro('')
    setShowForm(true)
  }

  function openEdit(u) {
    setEditing(u)
    setForm({
      nome: u.nome ?? '',
      email: '',
      senha: '',
      role: u.role ?? '',
      company_id: u.company_id ?? '',
      store_id: u.store_id ?? '',
    })
    setErro('')
    setShowForm(true)
  }

  const atingiuLimite = limiteUsuarios !== null && usuarios.length >= limiteUsuarios

  async function handleSubmit(e) {
    e.preventDefault()
    setErro('')

    if (!form.nome || !form.role || !form.company_id) {
      setErro('Preencha todos os campos obrigatórios.')
      return
    }
    if (!editing && (!form.email || !form.senha)) {
      setErro('E-mail e senha são obrigatórios para novos usuários.')
      return
    }
    if (!editing && form.senha.length < 6) {
      setErro('A senha deve ter pelo menos 6 caracteres.')
      return
    }
    if (!editing && atingiuLimite) {
      setErro(`Seu plano ${plano} permite no máximo ${limiteUsuarios} usuários. Faça upgrade para adicionar mais.`)
      return
    }
    if (precisaLoja && !form.store_id) {
      setErro('Selecione uma loja para este perfil.')
      return
    }

    setLoading(true)

    if (editing) {
      const res = await fetch('/api/usuarios', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: editing.id, nome: form.nome, role: form.role, company_id: form.company_id, store_id: form.store_id }),
      })
      const json = await res.json()
      setLoading(false)
      if (!res.ok) { setErro(json.error || 'Erro ao atualizar.'); return }
      setUsuarios(prev => prev.map(u => u.id === editing.id ? json.usuario : u))
    } else {
      const res = await fetch('/api/usuarios', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const json = await res.json()
      setLoading(false)
      if (!res.ok) { setErro(json.error || 'Erro ao cadastrar.'); return }
      setUsuarios(prev => [json.usuario, ...prev])
    }

    setShowForm(false)
    setEditing(null)
  }

  async function handleDelete(id) {
    const res = await fetch('/api/usuarios', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    })
    if (!res.ok) {
      const json = await res.json().catch(() => ({}))
      alert(json.error || 'Erro ao excluir usuário.')
      return
    }
    setUsuarios(prev => prev.filter(u => u.id !== id))
    setShowConfirm(null)
  }

  return (
    <div>
      {/* Header */}
      <div className={styles.hd}>
        <div>
          <h1>Usuários</h1>
          <p>
            {usuarios.length} usuário{usuarios.length !== 1 ? 's' : ''} cadastrado{usuarios.length !== 1 ? 's' : ''}
            {' '}({limiteUsuarios !== null ? `${usuarios.length}/${limiteUsuarios} no plano ${plano}` : `plano ${plano} — ilimitado`})
          </p>
        </div>
        <button type="button" onClick={openCreate} disabled={atingiuLimite || isDemo}
          title={isDemo ? 'Indisponível na conta de demonstração' : undefined}
          className={`${styles.btnS} ${styles.y}`}>
          <Plus size={16} />
          Novo usuário
        </button>
      </div>

      {/* Banner de limite atingido */}
      {atingiuLimite && (
        <div className={`${styles.banner} ${styles.bannerTrial}`} style={{ marginBottom: 20, borderRadius: 12, border: '1.5px solid #f3d9a8' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <TrendingUp size={18} style={{ flexShrink: 0 }} />
            <div>
              <p style={{ fontWeight: 600 }}>Limite do plano {plano} atingido</p>
              <p style={{ fontSize: '.8rem' }}>Você usou {usuarios.length} de {limiteUsuarios} usuário{limiteUsuarios > 1 ? 's' : ''} disponíveis.</p>
            </div>
          </div>
          <a href="/planos" className={`${styles.btnS} ${styles.b}`}>
            <TrendingUp size={13} />
            Fazer upgrade
          </a>
        </div>
      )}

      {/* Modal criar/editar */}
      {showForm && (
        <div className={styles.modalOverlay}>
          <div className={styles.c} style={{ width: '100%', maxWidth: 440, maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2>{editing ? 'Editar usuário' : 'Novo usuário'}</h2>
              <button type="button" onClick={() => setShowForm(false)} aria-label="Fechar" style={{ background: 'none', border: 0, color: 'var(--muted)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className={styles.campo}>
                <label>Nome *</label>
                <input name="nome" value={form.nome} onChange={handleChange} placeholder="Nome completo" />
              </div>

              {!editing && (
                <>
                  <div className={styles.campo}>
                    <label>E-mail *</label>
                    <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="usuario@empresa.com" />
                  </div>
                  <div className={styles.campo}>
                    <label>Senha *</label>
                    <input name="senha" type="password" value={form.senha} onChange={handleChange} placeholder="Mínimo 6 caracteres" />
                  </div>
                </>
              )}

              <div className={styles.campo}>
                <label>Perfil *</label>
                <select name="role" value={form.role} onChange={handleChange}>
                  <option value="">Selecione…</option>
                  {rolesPermitidos.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                </select>
              </div>

              <div className={styles.campo}>
                <label>Empresa *</label>
                <select name="company_id" value={form.company_id} onChange={handleChange} disabled={!!profile.company_id}>
                  <option value="">Selecione…</option>
                  {empresas.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
                </select>
              </div>

              {precisaLoja && (
                <div className={styles.campo}>
                  <label>Loja *</label>
                  <select name="store_id" value={form.store_id} onChange={handleChange} disabled={!!profile.store_id}>
                    <option value="">Selecione…</option>
                    {lojasFiltradas.map(l => <option key={l.id} value={l.id}>{l.nome}</option>)}
                  </select>
                </div>
              )}

              {erro && <p style={{ color: 'var(--bad)', background: '#f8e9e7', borderRadius: 10, padding: '12px 14px', marginBottom: 18 }}>{erro}</p>}

              <div style={{ display: 'flex', gap: 12 }}>
                <button type="button" onClick={() => setShowForm(false)} className={`${styles.btnS} ${styles.ob}`} style={{ flex: 1 }}>
                  Cancelar
                </button>
                <button type="submit" disabled={loading} className={`${styles.btnS} ${styles.b}`} style={{ flex: 1 }}>
                  {loading ? 'Salvando...' : editing ? 'Salvar alterações' : 'Salvar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal confirmação exclusão */}
      {showConfirm && (
        <div className={styles.modalOverlay}>
          <div className={styles.c} style={{ width: '100%', maxWidth: 380, textAlign: 'center' }}>
            <div style={{ width: 48, height: 48, borderRadius: '50%', background: '#f8e9e7', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
              <Trash2 size={20} style={{ color: 'var(--bad)' }} />
            </div>
            <h3 style={{ fontWeight: 700, fontSize: '1.1rem' }}>Excluir usuário?</h3>
            <p style={{ color: 'var(--muted)', fontSize: '.9rem', marginTop: 6, marginBottom: 20 }}>O acesso deste usuário será revogado imediatamente. Essa ação não pode ser desfeita.</p>
            <div style={{ display: 'flex', gap: 12 }}>
              <button type="button" onClick={() => setShowConfirm(null)} className={`${styles.btnS} ${styles.ob}`} style={{ flex: 1 }}>
                Cancelar
              </button>
              <button type="button" onClick={() => handleDelete(showConfirm)} className={`${styles.btnS} ${styles.dgSolid}`} style={{ flex: 1 }}>
                Excluir
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Lista */}
      {usuarios.length === 0 ? (
        <div className={`${styles.c} ${styles.vazio}`}>
          <Users size={22} />
          <p style={{ fontWeight: 600, color: 'var(--ink)' }}>Nenhum usuário cadastrado</p>
          <p>Clique em &quot;Novo usuário&quot; para começar</p>
        </div>
      ) : (
        <ul className={`${styles.c} ${styles.ls} ${styles.us}`}>
          {usuarios.map(u => (
            <li key={u.id}>
              <span className={styles.av} style={{ width: 44, height: 44, lineHeight: '44px', background: 'var(--sky)', color: 'var(--blue)' }}>{iniciais(u.nome)}</span>
              <div>
                <b>{u.nome}</b>
                <small>
                  <span className={styles.pill} style={roleColors[u.role] ?? roleColors.atendente}>{u.role}</span>
                  {' · '}{u.companies?.nome ?? '–'}{u.stores?.nome ? ` · ${u.stores.nome}` : ''}
                </small>
              </div>
              <div className={styles.ac}>
                <button type="button" onClick={() => openEdit(u)} disabled={isDemo}
                  title={isDemo ? 'Indisponível na conta de demonstração' : undefined}
                  aria-label={`Editar ${u.nome}`}
                  className={`${styles.btnS} ${styles.ob} ${styles.ic}`}>
                  <Pencil size={14} />
                </button>
                <button type="button" onClick={() => setShowConfirm(u.id)} disabled={isDemo}
                  title={isDemo ? 'Indisponível na conta de demonstração' : undefined}
                  aria-label={`Excluir ${u.nome}`}
                  className={`${styles.btnS} ${styles.ob} ${styles.ic} ${styles.dg}`}>
                  <Trash2 size={14} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
