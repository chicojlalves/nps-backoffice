'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { linkGoogleValido } from '@/lib/contato'
import { Store, Plus, X, QrCode, ExternalLink, Pencil, Trash2, TrendingUp } from 'lucide-react'
import styles from '@/styles/public-theme.module.css'

export default function LojasClient({ lojas: inicial, empresas, profile, limiteLojas, plano, isDemo = false }) {
  const [lojas, setLojas] = useState(inicial)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)
  const [showConfirm, setShowConfirm] = useState(null)
  const [loading, setLoading] = useState(false)
  const [erro, setErro] = useState('')
  const [form, setForm] = useState({ nome: '', company_id: profile.company_id ?? '', google_review_url: '' })

  function handleChange(e) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))
  }

  function openCreate() {
    setEditing(null)
    setForm({ nome: '', company_id: profile.company_id ?? '', google_review_url: '' })
    setErro('')
    setShowForm(true)
  }

  function openEdit(loja) {
    setEditing(loja)
    setForm({ nome: loja.nome, company_id: loja.company_id, google_review_url: loja.google_review_url ?? '' })
    setErro('')
    setShowForm(true)
  }

  const atingiuLimite = limiteLojas !== null && lojas.length >= limiteLojas

  async function handleSubmit(e) {
    e.preventDefault()
    setErro('')

    if (!form.nome || !form.company_id) {
      setErro('Nome e empresa são obrigatórios.')
      return
    }

    const linkGoogle = form.google_review_url.trim()
    if (linkGoogle && !linkGoogleValido(linkGoogle)) {
      setErro('Use o link de avaliação do Google, começando com https://')
      return
    }
    const dados = { nome: form.nome, company_id: form.company_id, google_review_url: linkGoogle || null }

    if (!editing && atingiuLimite) {
      setErro(`Seu plano ${plano} permite no máximo ${limiteLojas} loja${limiteLojas > 1 ? 's' : ''}. Faça upgrade para adicionar mais.`)
      return
    }

    setLoading(true)
    const supabase = createClient()

    if (editing) {
      const { data, error } = await supabase
        .from('stores')
        .update(dados)
        .eq('id', editing.id)
        .select('*, companies(nome)')
        .single()

      setLoading(false)
      if (error) { setErro('Erro ao atualizar loja.'); return }
      setLojas(prev => prev.map(l => l.id === editing.id ? data : l))
    } else {
      const { data, error } = await supabase
        .from('stores')
        .insert(dados)
        .select('*, companies(nome)')
        .single()

      setLoading(false)
      if (error) {
        setErro(error.message.includes('LIMITE_LOJAS') ? 'Limite de lojas do seu plano atingido. Faça upgrade para adicionar mais.' : 'Erro ao cadastrar loja.')
        return
      }
      setLojas(prev => [data, ...prev])
    }

    setShowForm(false)
    setEditing(null)
  }

  async function handleDelete(id) {
    const supabase = createClient()
    const { error } = await supabase.from('stores').delete().eq('id', id)
    if (error) { alert('Erro ao excluir loja.'); return }
    setLojas(prev => prev.filter(l => l.id !== id))
    setShowConfirm(null)
  }

  function qrUrl(loja) {
    return `/pesquisa?store=${loja.id}&company=${loja.company_id}`
  }

  return (
    <div>
      {/* Header */}
      <div className={styles.hd}>
        <div>
          <h1>Lojas</h1>
          <p>
            {lojas.length} loja{lojas.length !== 1 ? 's' : ''} cadastrada{lojas.length !== 1 ? 's' : ''}
            {' '}({limiteLojas !== null ? `${lojas.length}/${limiteLojas} no plano ${plano}` : `plano ${plano} — ilimitado`})
          </p>
        </div>
        <button type="button" onClick={openCreate} disabled={atingiuLimite || isDemo}
          title={isDemo ? 'Indisponível na conta de demonstração' : undefined}
          className={`${styles.btnS} ${styles.y}`}>
          <Plus size={16} />
          Nova loja
        </button>
      </div>

      {/* Banner de limite atingido */}
      {atingiuLimite && (
        <div className={`${styles.banner} ${styles.bannerTrial}`} style={{ marginBottom: 20, borderRadius: 12, border: '1.5px solid #f3d9a8' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <TrendingUp size={18} style={{ flexShrink: 0 }} />
            <div>
              <p style={{ fontWeight: 600 }}>Limite do plano {plano} atingido</p>
              <p style={{ fontSize: '.8rem' }}>Você usou {lojas.length} de {limiteLojas} loja{limiteLojas > 1 ? 's' : ''} disponíveis.</p>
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
          <div className={styles.c} style={{ width: '100%', maxWidth: 440 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2>{editing ? 'Editar loja' : 'Nova loja'}</h2>
              <button type="button" onClick={() => setShowForm(false)} aria-label="Fechar" style={{ background: 'none', border: 0, color: 'var(--muted)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className={styles.campo}>
                <label>Empresa *</label>
                <select name="company_id" value={form.company_id} onChange={handleChange} disabled={!!profile.company_id}>
                  <option value="">Selecione…</option>
                  {empresas.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
                </select>
              </div>

              <div className={styles.campo}>
                <label>Nome da loja *</label>
                <input name="nome" value={form.nome} onChange={handleChange} placeholder="Ex: Unidade Centro" />
              </div>

              <div className={styles.campo}>
                <label htmlFor="google_review_url">Link de avaliação no Google (opcional)</label>
                <input id="google_review_url" name="google_review_url" type="url" value={form.google_review_url} onChange={handleChange}
                  placeholder="https://g.page/r/..." />
                <small>Aparece para todos os clientes após a pesquisa, seja qual for a nota.</small>
              </div>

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
            <h3 style={{ fontWeight: 700, fontSize: '1.1rem' }}>Excluir loja?</h3>
            <p style={{ color: 'var(--muted)', fontSize: '.9rem', marginTop: 6, marginBottom: 20 }}>Todas as respostas vinculadas também serão excluídas. Essa ação não pode ser desfeita.</p>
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
      {lojas.length === 0 ? (
        <div className={`${styles.c} ${styles.vazio}`}>
          <Store size={22} />
          <p style={{ fontWeight: 600, color: 'var(--ink)' }}>Nenhuma loja cadastrada</p>
          <p>Clique em &quot;Nova loja&quot; para começar</p>
        </div>
      ) : (
        <ul className={`${styles.c} ${styles.ls}`}>
          {lojas.map(l => (
            <li key={l.id}>
              <span className={styles.st}><Store size={18} /></span>
              <div>
                <b>{l.nome}</b>
                <small>{l.companies?.nome ?? '–'}</small>
              </div>
              <div className={styles.ac}>
                <a href={`/qrcode?store=${l.id}&company=${l.company_id}`} target="_blank" rel="noreferrer" className={`${styles.btnS} ${styles.b}`}>
                  <QrCode size={14} />
                  QR Code
                </a>
                <a href={qrUrl(l)} target="_blank" rel="noreferrer" className={`${styles.btnS} ${styles.ob}`}>
                  <ExternalLink size={14} />
                  Ver pesquisa
                </a>
                <button type="button" onClick={() => openEdit(l)} disabled={isDemo}
                  title={isDemo ? 'Indisponível na conta de demonstração' : undefined}
                  aria-label={`Editar ${l.nome}`}
                  className={`${styles.btnS} ${styles.ob} ${styles.ic}`}>
                  <Pencil size={14} />
                </button>
                <button type="button" onClick={() => setShowConfirm(l.id)} disabled={isDemo}
                  title={isDemo ? 'Indisponível na conta de demonstração' : undefined}
                  aria-label={`Excluir ${l.nome}`}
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
