import { createClient } from '@/lib/supabase/server'
import { createClient as createServiceClient } from '@/lib/supabase/service'
import { buscarTodas } from '@/lib/paginacao'
import {
  canViewComentarios, canViewContatos, canViewRelatorioAtendente, canViewRelatorioLoja, planoParaRelatorios,
} from '@/lib/permissions'
import { calcularNps } from '@/lib/nps'
import { diaBrasilia, inicioDoDiaBrasiliaUTC, fimDoDiaBrasiliaUTC } from '@/lib/fusoHorario'

// contact_phone fica de fora: o banco não o entrega ao usuário logado
const COLUNAS = 'id, created_at, store_id, score, attendant, comment, contact_consent'

export async function GET(request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return Response.json({ error: 'Não autenticado.' }, { status: 401 })

    const { data: profile } = await supabase
      .from('profiles')
      .select('role, companies(plan, subscription_status, created_at)')
      .eq('id', user.id)
      .single()
    if (!profile) return Response.json({ error: 'Perfil não encontrado.' }, { status: 403 })

    const plano = planoParaRelatorios(profile.companies)

    const { searchParams } = new URL(request.url)
    const from = searchParams.get('from')
    const to = searchParams.get('to')
    const store_id = searchParams.get('store')

    // Monta query base
    function buscarPagina(de, ate) {
      let query = supabase.from('responses').select(COLUNAS)
      if (from) query = query.gte('created_at', inicioDoDiaBrasiliaUTC(from).toISOString())
      if (to) query = query.lte('created_at', fimDoDiaBrasiliaUTC(to).toISOString())
      if (store_id && store_id !== '0') query = query.eq('store_id', store_id)
      return query
        .order('created_at', { ascending: true })
        .order('id', { ascending: true })
        .range(de, ate)
    }

    const { data: responses, error } = await buscarTodas(buscarPagina)
    if (error) return Response.json({ error: error.message }, { status: 500 })

    const total = responses.length
    const promoters = responses.filter(r => r.score >= 9).length
    const detractors = responses.filter(r => r.score <= 6).length
    const passives = total - promoters - detractors
    const nps = calcularNps({ promoters, detractors, total })

    // NPS por atendente
    const byAttendant = {}
    responses.forEach(r => {
      if (!r.attendant) return
      if (!byAttendant[r.attendant]) byAttendant[r.attendant] = { promoters: 0, detractors: 0, total: 0 }
      byAttendant[r.attendant].total++
      if (r.score >= 9) byAttendant[r.attendant].promoters++
      if (r.score <= 6) byAttendant[r.attendant].detractors++
    })
    const byAttendantArr = Object.entries(byAttendant).map(([name, v]) => ({
      attendant: name,
      nps: calcularNps(v),
      total: v.total,
    })).sort((a, b) => b.nps - a.nps)

    // Timeseries — agrupa por dia de calendário em Brasília (não UTC: uma resposta às 21h-23h59
    // de Brasília já é 00h-02h59 UTC do dia seguinte, e ainda precisa cair no dia de Brasília certo)
    const byDay = {}
    responses.forEach(r => {
      const day = diaBrasilia(r.created_at)
      if (!byDay[day]) byDay[day] = { promoters: 0, detractors: 0, total: 0 }
      byDay[day].total++
      if (r.score >= 9) byDay[day].promoters++
      if (r.score <= 6) byDay[day].detractors++
    })
    const timeseries = Object.entries(byDay).map(([date, v]) => ({
      date,
      nps: calcularNps(v),
    }))

    // NPS por loja
    const byStore = {}
    responses.forEach(r => {
      if (!r.store_id) return
      if (!byStore[r.store_id]) byStore[r.store_id] = { promoters: 0, detractors: 0, total: 0, nome: r.store_id }
      byStore[r.store_id].total++
      if (r.score >= 9) byStore[r.store_id].promoters++
      if (r.score <= 6) byStore[r.store_id].detractors++
    })

    // Busca nomes das lojas
    const storeIds = Object.keys(byStore)
    let storeNames = {}
    if (storeIds.length > 0) {
      const { data: stores } = await supabase.from('stores').select('id, nome').in('id', storeIds)
      stores?.forEach(s => { storeNames[s.id] = s.nome })
    }

    const byStoreArr = Object.entries(byStore).map(([id, v]) => ({
      store: storeNames[id] ?? id,
      nps: calcularNps(v),
      total: v.total,
    })).sort((a, b) => b.nps - a.nps)

    // Últimos 50 comentários
    const comments = responses
      .filter(r => r.comment)
      .slice(-50)
      .reverse()
      .map(r => ({
        timestamp: r.created_at,
        attendant: r.attendant ?? '–',
        score: r.score,
        comment: r.comment,
      }))

    // Clientes insatisfeitos que autorizaram contato. O RLS já limitou as respostas ao que
    // o usuário pode ver; a service role só busca o telefone dessas mesmas respostas.
    const verRecuperar = canViewComentarios(profile.role, plano) && canViewContatos(profile.role)
    const candidatos = verRecuperar
      ? responses.filter(r => r.score <= 6 && r.contact_consent).slice(-50).reverse()
      : []
    const telefones = {}
    if (candidatos.length > 0) {
      const { data: contatos, error: erroContatos } = await createServiceClient()
        .from('responses')
        .select('id, contact_phone')
        .in('id', candidatos.map(r => r.id))
      if (erroContatos) console.error('Dashboard: erro ao buscar contatos:', erroContatos.message)
      contatos?.forEach(c => { telefones[c.id] = c.contact_phone })
    }
    const recuperar = candidatos
      .filter(r => telefones[r.id])
      .map(r => ({
        id: r.id,
        timestamp: r.created_at,
        store: storeNames[r.store_id] ?? '–',
        attendant: r.attendant ?? '–',
        score: r.score,
        comment: r.comment,
        phone: telefones[r.id],
      }))

    return Response.json({
      summary: { nps, total, promoters, detractors, passives },
      byAttendant: canViewRelatorioAtendente(profile.role, plano) ? byAttendantArr : [],
      byStore: canViewRelatorioLoja(profile.role, plano) ? byStoreArr : [],
      timeseries,
      comments: canViewComentarios(profile.role, plano) ? comments : [],
      recuperar,
    })
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 })
  }
}
