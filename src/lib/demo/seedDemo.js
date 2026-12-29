import { randomUUID } from 'node:crypto'
import { createClient } from '@/lib/supabase/service'
import { limparDemosAntigas } from './limparDemo'
import { PERIODOS_DEMO, dataAleatoria } from './datas'

export async function seedDemo() {
  const supabase = createClient()

  // Cada visitante tem conta e empresa próprias, para uma demo não derrubar a outra
  const email = `demo+${randomUUID()}@vozcx.com.br`
  await limparDemosAntigas(supabase)

  // --- Create demo company ---
  const { data: company, error: companyErr } = await supabase
    .from('companies')
    .insert({ nome: 'Rede Essencial', plan: 'business', subscription_status: 'active' })
    .select('id')
    .single()
  if (companyErr) throw new Error('company: ' + companyErr.message)
  const companyId = company.id

  // --- Create stores ---
  const storeNames = ['Centro', 'Shopping', 'Zona Norte', 'Zona Sul', 'Alphaville']
  const { data: stores, error: storesErr } = await supabase
    .from('stores')
    .insert(storeNames.map(nome => ({ nome, company_id: companyId })))
    .select('id, nome')
  if (storesErr) throw new Error('stores: ' + storesErr.message)

  // --- Create demo auth user ---
  const { data: authData, error: authErr } = await supabase.auth.admin.createUser({
    email,
    password: process.env.DEMO_PASSWORD,
    email_confirm: true,
    app_metadata: { demo: true },
  })
  if (authErr) throw new Error('auth: ' + authErr.message)

  // --- Create proprietario profile ---
  const { error: profileErr } = await supabase.from('profiles').insert({
    id: authData.user.id,
    nome: 'Carlos Mendes',
    role: 'proprietario',
    company_id: companyId,
    store_id: null,
  })
  if (profileErr) throw new Error('profile: ' + profileErr.message)

  // --- Generate 548 responses ---
  const attendants = [
    'Ana Paula', 'Camila Rocha', 'Felipe Souza', 'Bruno Santos',
    'Henrique Costa', 'Daniel Lima', 'Eduarda Alves', 'Gabriela Martins',
  ]

  const promoterComments = [
    'Atendimento excelente, voltarei com certeza!',
    'Superou minhas expectativas. Muito satisfeito.',
    'Atendente muito atencioso e prestativo.',
    'Produto de qualidade e atendimento impecável.',
    'Recomendo a todos. Experiência incrível.',
    'Fui bem atendido e saí satisfeito.',
    'Melhor atendimento que já tive.',
    'Ótima experiência, parabéns à equipe!',
    'Muito profissional e eficiente.',
    'Sempre que venho aqui saio feliz.',
  ]

  const neutralComments = [
    'Atendimento ok, mas poderia melhorar.',
    'Fui atendido, mas demorou um pouco.',
    'Satisfatório, sem reclamações graves.',
    null, null,
  ]

  const detractorComments = [
    'Esperei muito tempo para ser atendido.',
    'O atendimento deixou a desejar.',
    'Produto com defeito e sem solução rápida.',
    'Equipe pouco treinada.',
    null,
  ]

  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)] }

  function scoreForNps(nps) {
    const detractorRate = 0.10
    const promoterRate = (nps / 100) + detractorRate
    const r = Math.random()
    if (r < promoterRate) return 9 + Math.floor(Math.random() * 2)
    if (r < promoterRate + (1 - promoterRate - detractorRate)) return 7 + Math.floor(Math.random() * 2)
    return Math.floor(Math.random() * 7)
  }

  const storeIds = stores.map(s => s.id)
  const rows = []
  const agora = new Date()

  for (const { diasAtras, nps, count } of PERIODOS_DEMO) {
    for (let i = 0; i < count; i++) {
      const score = scoreForNps(nps)
      let comment = null
      if (score >= 9 && Math.random() < 0.45) comment = pick(promoterComments)
      else if (score >= 7 && Math.random() < 0.25) comment = pick(neutralComments)
      else if (score <= 6 && Math.random() < 0.35) comment = pick(detractorComments)

      // Números fictícios: na demo, o painel não abre o WhatsApp
      const deixouContato = score <= 6 && Math.random() < 0.6

      rows.push({
        company_id: companyId,
        store_id: pick(storeIds),
        score,
        attendant: pick(attendants),
        comment,
        contact_phone: deixouContato ? `55119000${String(10000 + rows.length)}` : null,
        contact_consent: deixouContato,
        created_at: dataAleatoria(agora, diasAtras),
      })
    }
  }

  for (let i = 0; i < rows.length; i += 100) {
    const { error } = await supabase.from('responses').insert(rows.slice(i, i + 100))
    if (error) throw new Error('responses: ' + error.message)
  }

  return { email, companyId, stores: storeNames, responses: rows.length }
}
