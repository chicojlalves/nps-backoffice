'use client'

import { useState } from 'react'
import { normalizarWhatsApp } from '@/lib/contato'
import { CheckCircle } from 'lucide-react'
import styles from '@/styles/public-theme.module.css'
import { bricolageGrotesque, instrumentSans } from '@/lib/publicFonts'

const SCORES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
const THEME = `${styles.theme} ${bricolageGrotesque.variable} ${instrumentSans.variable}`

function iniciais(nome) {
  if (!nome) return '?'
  const partes = nome.trim().split(/\s+/)
  return (partes.length > 1 ? partes[0][0] + partes[partes.length - 1][0] : nome.slice(0, 2)).toUpperCase()
}

export default function PesquisaClient({ store_id, company_id, atendentes, store_nome, empresa_nome, google_url }) {
  const [score, setScore] = useState(null)
  const [attendant, setAttendant] = useState('')
  const [comment, setComment] = useState('')
  const [whatsapp, setWhatsapp] = useState('')
  const [consentimento, setConsentimento] = useState(false)
  const [loading, setLoading] = useState(false)
  const [enviado, setEnviado] = useState(false)
  const [erro, setErro] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    if (score === null) {
      setErro('Por favor, selecione uma nota.')
      return
    }

    const telefone = whatsapp.trim() ? normalizarWhatsApp(whatsapp) : null
    if (whatsapp.trim() && !telefone) {
      setErro('Digite o WhatsApp com DDD ou deixe o campo em branco.')
      return
    }
    if (telefone && !consentimento) {
      setErro('Marque a autorização de contato ou apague o WhatsApp.')
      return
    }

    setErro('')
    setLoading(true)

    try {
      const res = await fetch('/api/pesquisa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          store_id,
          company_id,
          score,
          attendant,
          comment,
          ...(telefone && { contact_phone: telefone, contact_consent: true }),
        }),
      })
      if (!res.ok) {
        const json = await res.json().catch(() => ({}))
        setErro(json.error || 'Erro ao enviar. Tente novamente.')
        return
      }
    } catch {
      setErro('Sem conexão. Tente novamente.')
      return
    } finally {
      setLoading(false)
    }

    setEnviado(true)
  }

  const nomeExibido = empresa_nome ?? store_nome ?? 'Avalie sua experiência'

  if (enviado) {
    return (
      <div className={THEME} style={{ background: 'var(--bg)', minHeight: '100vh' }}>
        <main className={styles.sv}>
          <div className={`${styles.c}`} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, textAlign: 'center' }}>
            <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'var(--sky)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <CheckCircle size={38} color="var(--good)" />
            </div>
            <div>
              <h1>Obrigado!</h1>
              <p className={styles.mut} style={{ lineHeight: 1.5 }}>
                Sua avaliação foi registrada com sucesso.<br />
                Sua opinião é muito importante para nós.
              </p>
            </div>
            {google_url && (
              <a href={google_url} target="_blank" rel="noreferrer" className={`${styles.btnS} ${styles.b}`} style={{ width: '100%' }}>
                Avaliar também no Google
              </a>
            )}
          </div>
          <p className={styles.ft}><small>Pesquisa por VozCX</small></p>
        </main>
      </div>
    )
  }

  return (
    <div className={THEME} style={{ background: 'var(--bg)', minHeight: '100vh' }}>
      <main className={styles.sv}>
        <div className={styles.br}>
          <span className={`${styles.av} ${styles.co}`} aria-hidden="true">{iniciais(nomeExibido)}</span>
          <span>
            <b>{nomeExibido}</b>
            {empresa_nome && store_nome && <small>Unidade: {store_nome}</small>}
          </span>
        </div>

        <section className={styles.c}>
          <h1>Como foi sua experiência?</h1>
          <p className={styles.mut}>Em uma escala de 0 a 10, o quanto você nos recomendaria a um amigo ou familiar?</p>

          <div className={styles.notas} role="group" aria-label="Nota de 0 a 10">
            {SCORES.map(n => (
              <button
                key={n}
                type="button"
                aria-pressed={score === n}
                aria-label={`Nota ${n}`}
                onClick={() => setScore(n)}
              >
                {n}
              </button>
            ))}
          </div>

          <div className={styles.ends}>
            <small>Muito improvável</small>
            <small>Muito provável</small>
          </div>

          <form onSubmit={handleSubmit}>
            {atendentes.length > 0 && (
              <div className={styles.campo}>
                <label htmlFor="attendant">Quem te atendeu? <small>(opcional)</small></label>
                <select id="attendant" value={attendant} onChange={e => setAttendant(e.target.value)}>
                  <option value="">Selecione…</option>
                  {atendentes.map(a => (
                    <option key={a.id} value={a.nome}>{a.nome}</option>
                  ))}
                </select>
              </div>
            )}

            <div className={styles.campo}>
              <label htmlFor="cm">Comentário <small>(opcional)</small></label>
              <textarea
                id="cm"
                value={comment}
                onChange={e => setComment(e.target.value)}
                placeholder="Conte-nos mais sobre sua experiência..."
                rows={3}
                maxLength={2000}
              />
            </div>

            <div className={styles.campo}>
              <label htmlFor="whatsapp">Seu WhatsApp <small>(opcional)</small></label>
              <input
                id="whatsapp"
                type="tel"
                inputMode="tel"
                autoComplete="tel-national"
                value={whatsapp}
                onChange={e => setWhatsapp(e.target.value)}
                placeholder="(11) 91234-5678"
              />
              {whatsapp.trim() && (
                <label className={styles.ck} style={{ marginTop: 10 }}>
                  <input type="checkbox" checked={consentimento} onChange={e => setConsentimento(e.target.checked)} />
                  <span>
                    Autorizo {empresa_nome ?? 'a loja'} a me chamar no WhatsApp sobre esta avaliação.{' '}
                    <a href="/politica-de-privacidade" target="_blank">Privacidade</a>
                  </span>
                </label>
              )}
            </div>

            {erro && (
              <p style={{ color: 'var(--bad)', background: '#f8e9e7', border: '1.5px solid var(--bad)', borderRadius: 10, padding: '12px 14px', marginBottom: 18, fontSize: '.92rem' }}>
                {erro}
              </p>
            )}

            <button type="submit" disabled={loading || score === null} className={`${styles.btnS} ${styles.b}`}>
              {loading ? 'Enviando...' : 'Enviar avaliação'}
            </button>
          </form>
        </section>

        <p className={styles.ft}><small>Pesquisa por VozCX</small></p>
      </main>
    </div>
  )
}
