'use client'

import { useState, useEffect, useCallback } from 'react'
import { RefreshCw, MessageCircle } from 'lucide-react'
import { LineChart } from '@/components/Charts'
import DemoTour from '@/components/DemoTour'
import { iniciais } from '@/lib/iniciais'
import { diaBrasilia, FUSO_BRASILIA } from '@/lib/fusoHorario'
import styles from '@/styles/public-theme.module.css'

function BloqueioUpgrade({ titulo, descricao }) {
  return (
    <div className={styles.c} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, marginBottom: 16 }}>
      <div>
        <p style={{ fontWeight: 600, marginBottom: 4 }}>{titulo}</p>
        <p style={{ color: 'var(--muted)', fontSize: '.85rem' }}>{descricao}</p>
      </div>
      <a href="/planos" className={`${styles.btnS} ${styles.b}`} style={{ flexShrink: 0 }}>
        Fazer upgrade
      </a>
    </div>
  )
}

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
function formatarDiaCurto(diaYYYYMMDD) {
  const [, m, d] = diaYYYYMMDD.split('-')
  return `${Number(d)} ${MESES[Number(m) - 1]}`
}

function formatarDataHora(timestamp) {
  return new Date(timestamp).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short', timeZone: FUSO_BRASILIA })
}

const PRESETS = [
  { label: 'Hoje', days: 0 },
  { label: '7 dias', days: 6 },
  { label: '30 dias', days: 29 },
  { label: '90 dias', days: 89 },
]

function dateAgo(days) {
  return diaBrasilia(new Date(new Date() - days * 24 * 60 * 60 * 1000))
}

function textoFraseTopo(totalRecuperar, byStore) {
  if (totalRecuperar === 0) {
    return { titulo: 'Nenhum cliente esperando contato', subtitulo: 'Sem notas baixas com contato autorizado no período.' }
  }
  const titulo = totalRecuperar === 1 ? '1 cliente espera um contato seu' : `${totalRecuperar} clientes esperam um contato seu`
  if (byStore && byStore.length > 1) {
    const pior = Math.min(...byStore.map(l => l.nps))
    const piores = byStore.filter(l => l.nps === pior).map(l => l.store)
    const verbo = piores.length > 1 ? 'têm' : 'tem'
    return { titulo, subtitulo: `${piores.join(' e ')} ${verbo} o menor NPS do período.` }
  }
  return { titulo, subtitulo: 'Veja quem está esperando contato abaixo.' }
}

function BarraDivergente({ label, nps, total }) {
  const poucas = total < 10
  const largura = Math.min(Math.abs(nps), 100) / 2
  return (
    <div className={`${styles.barDiv}${poucas ? ` ${styles.barLowDiv}` : ''}`}>
      <span>
        {label}
        <small>{total} resposta{total === 1 ? '' : 's'}{poucas ? ' (poucas)' : ''}</small>
      </span>
      <div className={styles.trDiv}>
        <i className={nps < 0 ? styles.ng : undefined} style={{ width: `${largura}%` }} />
      </div>
      <span className={`${styles.num}${nps < 0 ? ` ${styles.ng}` : ''}`}>
        {nps < 0 ? `−${-nps}` : nps}
      </span>
    </div>
  )
}

export default function DashboardClient({ profile, lojas, verRelatorioAtendente, verRelatorioLoja, verComentarios, verRecuperar, plan, isDemo = false }) {
  const today = diaBrasilia(new Date())

  const [from, setFrom] = useState(dateAgo(6))
  const [to, setTo] = useState(today)
  const [preset, setPreset] = useState('7 dias')
  const [storeId, setStoreId] = useState('0')
  const hasUpgrade = typeof window !== 'undefined'
    && new URLSearchParams(window.location.search).get('upgrade') === '1'
  const [showUpgradeBanner, setShowUpgradeBanner] = useState(hasUpgrade)

  useEffect(() => {
    if (hasUpgrade) window.history.replaceState({}, '', '/dashboard')
  }, [hasUpgrade])

  function applyPreset(p) {
    setPreset(p.label)
    setFrom(dateAgo(p.days))
    setTo(today)
  }
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [lastUpdate, setLastUpdate] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams({ from, to })
    if (storeId !== '0') params.append('store', storeId)

    const res = await fetch(`/api/dashboard?${params}`)
    const json = await res.json()
    setData(json)
    setLastUpdate(new Date().toLocaleString('pt-BR', { timeZone: FUSO_BRASILIA }))
    setLoading(false)
  }, [from, to, storeId])

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { load() }, [load])

  const s = data?.summary ?? {}
  const totalRecuperar = data?.recuperar?.length ?? 0
  const { titulo: tituloTopo, subtitulo: subtituloTopo } = textoFraseTopo(totalRecuperar, data?.byStore)
  const planoLabel = plan === 'business' ? 'Plano Business' : plan === 'pro' ? 'Plano Pro' : 'Plano Free'

  return (
    <div id="tour-dashboard">
      {/* Banner de upgrade concluído */}
      {showUpgradeBanner && (
        <div className={styles.c} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderColor: 'var(--good)', marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: '1.2rem' }}>🎉</span>
            <div>
              <p style={{ fontWeight: 600, color: 'var(--good)' }}>Alteração de plano confirmada!</p>
              <p style={{ fontSize: '.8rem', color: 'var(--muted)', marginTop: 2 }}>Mudanças para um plano maior valem em instantes. Se o novo plano for menor, ele pode começar só na próxima renovação.</p>
            </div>
          </div>
          <button onClick={() => setShowUpgradeBanner(false)} aria-label="Fechar aviso"
            style={{ background: 'none', border: 0, color: 'var(--muted)', fontSize: '1.1rem', cursor: 'pointer' }}>✕</button>
        </div>
      )}

      {/* Header */}
      <div className={styles.hd}>
        <div>
          <h1>{verRecuperar ? tituloTopo : `Olá, ${profile.nome}`}</h1>
          <p>{verRecuperar ? subtituloTopo : 'Confira os resultados do período selecionado.'}</p>
        </div>
        {profile.companies?.nome && (
          <div className={styles.coL}>
            <span className={`${styles.av} ${styles.co}`}>{iniciais(profile.companies.nome)}</span>
            <span>
              {profile.companies.nome}
              <small style={{ display: 'block', fontWeight: 400, color: 'var(--muted)' }}>{planoLabel}</small>
            </span>
          </div>
        )}
      </div>

      {/* Filtros */}
      <div className={styles.fl}>
        <div className={styles.seg} role="group" aria-label="Período">
          {PRESETS.map(p => (
            <button key={p.label} type="button" aria-pressed={preset === p.label} onClick={() => applyPreset(p)}>
              {p.label}
            </button>
          ))}
        </div>
        <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '.85rem', color: 'var(--muted)' }}>
          De
          <input type="date" value={from} onChange={e => { setFrom(e.target.value); setPreset('') }}
            style={{ border: '1.5px solid var(--line)', borderRadius: 10, padding: '0 10px', minHeight: 40, font: 'inherit', color: 'var(--ink)' }} />
        </label>
        <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '.85rem', color: 'var(--muted)' }}>
          Até
          <input type="date" value={to} onChange={e => { setTo(e.target.value); setPreset('') }}
            style={{ border: '1.5px solid var(--line)', borderRadius: 10, padding: '0 10px', minHeight: 40, font: 'inherit', color: 'var(--ink)' }} />
        </label>
        {lojas.length > 0 && (
          <select aria-label="Loja" value={storeId} onChange={e => setStoreId(e.target.value)}>
            <option value="0">Todas as lojas</option>
            {lojas.map(l => <option key={l.id} value={l.id}>{l.nome}</option>)}
          </select>
        )}
        <button type="button" onClick={load} disabled={loading} className={`${styles.btnS} ${styles.b}`} style={{ opacity: loading ? .6 : 1 }}>
          <RefreshCw size={14} className={loading ? styles.spin : undefined} />
          Atualizar
        </button>
        {lastUpdate && <small style={{ marginLeft: 'auto', color: 'var(--muted)' }}>Atualizado às {lastUpdate}</small>}
      </div>

      {/* Clientes para recuperar + NPS da rede */}
      {verRecuperar ? (
        <div className={styles.g2}>
          <section className={styles.c}>
            <div className={styles.ct}>
              <h2>Clientes para recuperar</h2>
              <small style={{ color: 'var(--muted)' }}>Nota de 0 a 6, com contato autorizado</small>
            </div>
            {loading ? (
              <p style={{ color: 'var(--muted)', marginTop: 14 }}>Carregando...</p>
            ) : totalRecuperar === 0 ? (
              <p style={{ color: 'var(--muted)', marginTop: 14 }}>Nenhum cliente esperando contato no período.</p>
            ) : (
              <ul className={styles.rc}>
                {data.recuperar.map(c => (
                  <li key={c.id}>
                    <span className={styles.num}>{c.score}</span>
                    <div>
                      <p>{c.comment || <span className={styles.mut}>Não deixou comentário</span>}</p>
                      <small style={{ color: 'var(--muted)' }}>{c.store} · {c.attendant} · {formatarDataHora(c.timestamp)}</small>
                    </div>
                    {isDemo ? (
                      <span className={styles.mut} style={{ fontSize: '.8rem' }}>Contato fictício</span>
                    ) : (
                      <a href={`https://wa.me/${c.phone}?text=${encodeURIComponent(`Olá! Aqui é da ${profile.companies?.nome ?? 'loja'}. Recebemos sua avaliação e queremos resolver o que aconteceu. Pode nos contar mais?`)}`}
                        target="_blank" rel="noreferrer" className={`${styles.btnS} ${styles.wa}`}>
                        <MessageCircle size={14} />
                        Chamar no WhatsApp
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section id="tour-kpis" className={`${styles.c} ${styles.np}`}>
            <h2>NPS da rede</h2>
            {loading ? (
              <small>Carregando...</small>
            ) : s.nps != null ? (
              <>
                <div className={`${styles.num} ${styles.npBig}`}>{s.nps}</div>
                <small>{s.total} resposta{s.total === 1 ? '' : 's'} no período{s.total < 10 ? ' (poucas)' : ''}</small>
                <div style={{ marginTop: 'auto', paddingTop: 26 }}>
                  <div className={styles.dist} aria-hidden="true">
                    <i style={{ flex: s.promoters, background: '#5fd0ae' }} />
                    <i style={{ flex: s.passives, background: 'var(--yellow)' }} />
                    <i style={{ flex: s.detractors, background: '#ff8f82' }} />
                  </div>
                  <div className={styles.lgd}>
                    <small><b>{s.promoters}</b>promotores</small>
                    <small><b>{s.passives}</b>neutros</small>
                    <small><b>{s.detractors}</b>detratores</small>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className={`${styles.num} ${styles.npBig}`} style={{ fontSize: '3.2rem' }}>—</div>
                <small>Sem respostas no período</small>
              </>
            )}
          </section>
        </div>
      ) : (
        <section id="tour-kpis" className={`${styles.c} ${styles.np}`} style={{ marginBottom: 16 }}>
          <h2>NPS da rede</h2>
          {loading ? (
            <small>Carregando...</small>
          ) : s.nps != null ? (
            <>
              <div className={`${styles.num} ${styles.npBig}`}>{s.nps}</div>
              <small>{s.total} resposta{s.total === 1 ? '' : 's'} no período{s.total < 10 ? ' (poucas)' : ''}</small>
            </>
          ) : (
            <>
              <div className={`${styles.num} ${styles.npBig}`} style={{ fontSize: '3.2rem' }}>—</div>
              <small>Sem respostas no período</small>
            </>
          )}
        </section>
      )}

      {/* Evolução do NPS + NPS por loja */}
      <div className={styles.g2}>
        <section id="tour-evolucao" className={styles.c}>
          <h2>Evolução do NPS</h2>
          {!loading && data?.timeseries?.length > 0 ? (
            <LineChart
              series={[{ name: 'NPS', data: data.timeseries.map(t => t.nps) }]}
              categories={data.timeseries.map(t => formatarDiaCurto(t.date))}
            />
          ) : (
            <div style={{ height: 280, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--muted)', fontSize: '.9rem' }}>
              {loading ? 'Carregando...' : 'Sem respostas no período'}
            </div>
          )}
        </section>

        {verRelatorioLoja && (
          <section id="tour-loja" className={styles.c}>
            <h2>NPS por loja</h2>
            {!loading && data?.byStore?.length > 0 ? (
              <div className={styles.bars}>
                {data.byStore.map(l => <BarraDivergente key={l.store} label={l.store} nps={l.nps} total={l.total} />)}
              </div>
            ) : (
              <p style={{ color: 'var(--muted)', marginTop: 14, fontSize: '.9rem' }}>{loading ? 'Carregando...' : 'Sem respostas no período'}</p>
            )}
          </section>
        )}
      </div>

      {/* Bloqueio de upgrade — NPS por loja, por atendente e comentários */}
      {!loading && !verRelatorioAtendente && (
        <BloqueioUpgrade titulo="NPS por loja, por atendente e comentários" descricao="Disponível nos planos Pro e Business." />
      )}

      {/* NPS por atendente + últimos comentários */}
      {(verRelatorioAtendente || verComentarios) && (
        <div className={styles.g2} style={{ gridTemplateColumns: '1fr 1.55fr' }}>
          {verRelatorioAtendente && (
            <section id="tour-atendente" className={styles.c}>
              <h2>NPS por atendente</h2>
              {!loading && data?.byAttendant?.length > 0 ? (
                <div className={styles.bars}>
                  {data.byAttendant.map(a => <BarraDivergente key={a.attendant} label={a.attendant} nps={a.nps} total={a.total} />)}
                </div>
              ) : (
                <p style={{ color: 'var(--muted)', marginTop: 14, fontSize: '.9rem' }}>{loading ? 'Carregando...' : 'Sem respostas no período'}</p>
              )}
            </section>
          )}

          {verComentarios && (
            <section id="tour-comentarios" className={styles.c}>
              <h2>Últimos comentários</h2>
              {!loading && data?.comments?.length > 0 ? (
                <ul className={styles.cm}>
                  {data.comments.map((c, i) => {
                    const corNota = c.score >= 9 ? styles.scoreP : c.score >= 7 ? styles.scoreX : styles.scoreR
                    return (
                      <li key={i}>
                        <span className={`${styles.num} ${corNota}`}>{c.score}</span>
                        <span>{c.comment}</span>
                        <small style={{ color: 'var(--muted)' }}>{c.attendant}, {formatarDataHora(c.timestamp)}</small>
                      </li>
                    )
                  })}
                </ul>
              ) : (
                <p style={{ color: 'var(--muted)', marginTop: 14, fontSize: '.9rem' }}>{loading ? 'Carregando...' : 'Sem comentários no período'}</p>
              )}
            </section>
          )}
        </div>
      )}

      {isDemo && !loading && <DemoTour />}
    </div>
  )
}
