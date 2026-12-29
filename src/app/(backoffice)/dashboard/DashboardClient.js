'use client'

import { useState, useEffect, useCallback } from 'react'
import { TrendingUp, Users, ThumbsUp, ThumbsDown, RefreshCw, MessageCircle } from 'lucide-react'
import { LineChart, BarChart, DonutChart } from '@/components/Charts'
import DemoTour from '@/components/DemoTour'

function BloqueioUpgrade({ titulo, descricao }) {
  return (
    <div className="bg-[#151820] border border-white/5 rounded-2xl p-6 mb-6 flex items-center justify-between">
      <div>
        <p className="text-sm font-semibold text-slate-300 mb-1">{titulo}</p>
        <p className="text-xs text-slate-500">{descricao}</p>
      </div>
      <a href="/planos"
        className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition flex-shrink-0 ml-4">
        Fazer upgrade
      </a>
    </div>
  )
}

const scoreClass = {
  promotor: 'text-emerald-400',
  neutro: 'text-amber-400',
  detrator: 'text-rose-400',
}

function npsColor(nps) {
  if (nps >= 75) return 'text-emerald-400'
  if (nps >= 50) return 'text-blue-400'
  if (nps >= 0) return 'text-amber-400'
  return 'text-rose-400'
}

const PRESETS = [
  { label: 'Hoje', days: 0 },
  { label: '7 dias', days: 6 },
  { label: '30 dias', days: 29 },
  { label: '90 dias', days: 89 },
]

function dateAgo(days) {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
}

export default function DashboardClient({ profile, lojas, verRelatorioAtendente, verRelatorioLoja, verComentarios, plan, isDemo = false }) {
  const today = new Date().toISOString().slice(0, 10)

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
    setLastUpdate(new Date().toLocaleString('pt-BR'))
    setLoading(false)
  }, [from, to, storeId])

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { load() }, [load])

  const s = data?.summary ?? {}
  const kpis = [
    { label: 'NPS', value: s.nps != null ? `${s.nps}%` : '–', sub: 'Score do período', icon: TrendingUp, color: 'blue' },
    { label: 'Respostas', value: s.total ?? '–', sub: 'Total no período', icon: Users, color: 'violet' },
    { label: 'Promotores', value: s.promoters ?? '–', sub: 'Nota 9 ou 10', icon: ThumbsUp, color: 'emerald' },
    { label: 'Detratores', value: s.detractors ?? '–', sub: 'Nota 0 a 6', icon: ThumbsDown, color: 'rose' },
  ]

  const colorMap = {
    blue:    { bg: 'bg-blue-500/10',    icon: 'text-blue-400',    border: 'border-blue-500/20' },
    violet:  { bg: 'bg-violet-500/10',  icon: 'text-violet-400',  border: 'border-violet-500/20' },
    emerald: { bg: 'bg-emerald-500/10', icon: 'text-emerald-400', border: 'border-emerald-500/20' },
    rose:    { bg: 'bg-rose-500/10',    icon: 'text-rose-400',    border: 'border-rose-500/20' },
  }

  return (
    <div id="tour-dashboard">
      {/* Banner de upgrade concluído */}
      {showUpgradeBanner && (
        <div className="flex items-center justify-between bg-green-500/10 border border-green-500/20 rounded-xl px-4 py-3 mb-6">
          <div className="flex items-center gap-3">
            <span className="text-green-400 text-lg">🎉</span>
            <div>
              <p className="text-sm font-medium text-green-300">Alteração de plano confirmada!</p>
              <p className="text-xs text-green-400/70 mt-0.5">Mudanças para um plano maior valem em instantes. Se o novo plano for menor, ele pode começar só na próxima renovação.</p>
            </div>
          </div>
          <button onClick={() => setShowUpgradeBanner(false)} className="text-green-400/50 hover:text-green-300 text-lg ml-4">✕</button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-slate-500 text-sm mt-1 flex items-center flex-wrap gap-2">
            Bem vindo(a), {profile.nome}
            {profile.companies?.nome && (
              <span className="text-xs bg-indigo-600/20 text-indigo-400 border border-indigo-600/30 px-2 py-0.5 rounded-full">
                {profile.companies.nome}
              </span>
            )}
            {plan && (
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${
                plan === 'business' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                plan === 'pro'      ? 'bg-violet-500/10 text-violet-400 border-violet-500/20' :
                                     'bg-slate-500/10 text-slate-400 border-slate-500/20'
              }`}>
                {plan === 'business' ? '★ Business' : plan === 'pro' ? '◆ Pro' : 'Free'}
              </span>
            )}
          </p>
        </div>
        {lastUpdate && (
          <p className="text-xs text-slate-600">Atualizado: {lastUpdate}</p>
        )}
      </div>

      {/* Filtros */}
      <div className="bg-[#151820] border border-white/5 rounded-2xl p-4 mb-6 flex flex-col gap-4">
        {/* Presets */}
        <div className="flex items-center gap-2 flex-wrap">
          {PRESETS.map(p => (
            <button
              key={p.label}
              onClick={() => applyPreset(p)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                preset === p.label
                  ? 'bg-blue-600 text-white'
                  : 'bg-[#0f1117] border border-white/10 text-slate-400 hover:text-white'
              }`}
            >
              {p.label}
            </button>
          ))}
          <span className="text-slate-700 text-xs ml-1">ou escolha um período</span>
        </div>

        {/* Datas + loja + botão */}
        <div className="flex flex-wrap gap-3 items-end">
          <div className="flex flex-col gap-1">
            <label className="text-xs text-slate-500">De</label>
            <input
              type="date"
              value={from}
              onChange={e => { setFrom(e.target.value); setPreset('') }}
              className="bg-[#0f1117] border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs text-slate-500">Até</label>
            <input
              type="date"
              value={to}
              onChange={e => { setTo(e.target.value); setPreset('') }}
              className="bg-[#0f1117] border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          {lojas.length > 0 && (
            <div className="flex flex-col gap-1">
              <label className="text-xs text-slate-500">Loja</label>
              <select
                value={storeId}
                onChange={e => setStoreId(e.target.value)}
                className="bg-[#0f1117] border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="0">Todas</option>
                {lojas.map(l => <option key={l.id} value={l.id}>{l.nome}</option>)}
              </select>
            </div>
          )}
          <button
            onClick={load}
            disabled={loading}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-sm font-medium px-4 py-2 rounded-xl transition-colors"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            Atualizar
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div id="tour-kpis" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {kpis.map(({ label, value, sub, icon: Icon, color }) => {
          const c = colorMap[color]
          return (
            <div key={label} className={`bg-[#151820] rounded-2xl border ${c.border} p-5 flex flex-col gap-4`}>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-400">{label}</span>
                <div className={`w-9 h-9 rounded-xl ${c.bg} flex items-center justify-center`}>
                  <Icon size={18} className={c.icon} />
                </div>
              </div>
              <div>
                <p className={`text-3xl font-bold ${color === 'blue' && s.nps != null ? npsColor(s.nps) : 'text-white'}`}>
                  {loading ? '...' : value}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">{sub}</p>
              </div>
            </div>
          )
        })}
      </div>

      {/* Clientes insatisfeitos que deixaram contato */}
      {!loading && data?.recuperar?.length > 0 && (
        <div className="bg-[#151820] border border-rose-500/20 rounded-2xl overflow-hidden mb-6">
          <div className="px-6 py-4 border-b border-white/5">
            <h3 className="text-sm font-semibold text-white">Clientes para recuperar</h3>
            <p className="text-xs text-slate-500 mt-0.5">Deram nota de 0 a 6 e autorizaram contato pelo WhatsApp.</p>
          </div>
          <ul className="max-h-96 overflow-y-auto divide-y divide-white/5">
            {data.recuperar.map(c => (
              <li key={c.id} className="px-6 py-4 flex flex-col sm:flex-row sm:items-center gap-3">
                <span className="text-lg font-bold text-rose-400 w-8 flex-shrink-0">{c.score}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-slate-300 break-words">{c.comment || 'Sem comentário'}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {c.store} · {c.attendant} · {new Date(c.timestamp).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}
                  </p>
                </div>
                {isDemo ? (
                  <span className="text-xs text-slate-500 flex-shrink-0">Contato fictício</span>
                ) : (
                  <a href={`https://wa.me/${c.phone}?text=${encodeURIComponent(`Olá! Aqui é da ${profile.companies?.nome ?? 'loja'}. Recebemos sua avaliação e queremos resolver o que aconteceu. Pode nos contar mais?`)}`}
                    target="_blank" rel="noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold px-3 py-2 rounded-lg transition flex-shrink-0">
                    <MessageCircle size={14} />
                    Chamar no WhatsApp
                  </a>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Gráficos linha + donut */}
      <div id="tour-evolucao" className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <div className="lg:col-span-2 bg-[#151820] border border-white/5 rounded-2xl p-6">
          <h3 className="text-sm font-semibold text-slate-300 mb-4">Evolução do NPS</h3>
          {!loading && data?.timeseries?.length > 0 ? (
            <LineChart
              series={[{ name: 'NPS', data: data.timeseries.map(t => ({ x: new Date(t.date).getTime(), y: t.nps })) }]}
            />
          ) : (
            <div className="h-[280px] flex items-center justify-center text-slate-600 text-sm">
              {loading ? 'Carregando...' : 'Sem dados no período'}
            </div>
          )}
        </div>

        <div className="bg-[#151820] border border-white/5 rounded-2xl p-6">
          <h3 className="text-sm font-semibold text-slate-300 mb-4">Distribuição</h3>
          {!loading && s.total > 0 ? (
            <DonutChart
              promoters={s.promoters ?? 0}
              passives={s.passives ?? 0}
              detractors={s.detractors ?? 0}
            />
          ) : (
            <div className="h-[280px] flex items-center justify-center text-slate-600 text-sm">
              {loading ? 'Carregando...' : 'Sem dados no período'}
            </div>
          )}
        </div>
      </div>

      {/* NPS por atendente — Pro, Business e teste grátis */}
      {!loading && verRelatorioAtendente && data?.byAttendant?.length > 0 && (
        <div id="tour-atendente" className="bg-[#151820] border border-white/5 rounded-2xl p-6 mb-6">
          <h3 className="text-sm font-semibold text-slate-300 mb-4">NPS por atendente</h3>
          <BarChart
            series={[{ name: 'NPS', data: data.byAttendant.map(a => a.nps) }]}
            categories={data.byAttendant.map(a => a.attendant)}
          />
        </div>
      )}

      {/* NPS por loja — Pro, Business e teste grátis */}
      {!loading && verRelatorioLoja && data?.byStore?.length > 0 && (
        <div id="tour-loja" className="bg-[#151820] border border-white/5 rounded-2xl p-6 mb-6">
          <h3 className="text-sm font-semibold text-slate-300 mb-4">NPS por loja</h3>
          <BarChart
            series={[{ name: 'NPS', data: data.byStore.map(s => s.nps) }]}
            categories={data.byStore.map(s => s.store)}
          />
        </div>
      )}

      {/* Bloqueios de upgrade */}
      {!loading && !verRelatorioAtendente && (
        <BloqueioUpgrade titulo="NPS por loja, por atendente e comentários" descricao="Disponível nos planos Pro e Business." />
      )}

      {/* Comentários — Pro, Business e teste grátis */}
      {!loading && verComentarios && data?.comments?.length > 0 && (
        <div id="tour-comentarios" className="bg-[#151820] border border-white/5 rounded-2xl overflow-hidden mb-6">
          <div className="px-6 py-4 border-b border-white/5">
            <h3 className="text-sm font-semibold text-slate-300">Últimos comentários</h3>
          </div>
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/5">
                <th className="text-left text-xs font-medium text-slate-500 px-6 py-3">Data</th>
                <th className="text-left text-xs font-medium text-slate-500 px-6 py-3 hidden sm:table-cell">Atendente</th>
                <th className="text-center text-xs font-medium text-slate-500 px-6 py-3">Nota</th>
                <th className="text-left text-xs font-medium text-slate-500 px-6 py-3">Comentário</th>
              </tr>
            </thead>
            <tbody>
              {data.comments.map((c, i) => {
                const scoreType = c.score >= 9 ? 'promotor' : c.score >= 7 ? 'neutro' : 'detrator'
                return (
                  <tr key={i} className={`${i !== data.comments.length - 1 ? 'border-b border-white/5' : ''} hover:bg-white/[0.02]`}>
                    <td className="px-6 py-3 text-xs text-slate-500 whitespace-nowrap">
                      {new Date(c.timestamp).toLocaleString('pt-BR', { hour12: false })}
                    </td>
                    <td className="px-6 py-3 text-sm text-slate-400 hidden sm:table-cell">{c.attendant}</td>
                    <td className={`px-6 py-3 text-center font-bold text-sm ${scoreClass[scoreType]}`}>{c.score}</td>
                    <td className="px-6 py-3 text-sm text-slate-300 max-w-xs truncate">{c.comment}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {isDemo && !loading && <DemoTour />}
    </div>
  )
}
