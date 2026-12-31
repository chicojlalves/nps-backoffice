// created_at continua gravado em UTC no banco — estas funções só mudam leitura, filtro e
// agrupamento, usando o nome do fuso (Intl), nunca um desconto fixo de horas.
export const FUSO_BRASILIA = 'America/Sao_Paulo'

// Dia de calendário (YYYY-MM-DD) em Brasília para um instante qualquer.
export function diaBrasilia(instante) {
  return new Date(instante).toLocaleDateString('sv-SE', { timeZone: FUSO_BRASILIA })
}

function partesEm(instanteUTC, timeZone) {
  const partes = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour12: false,
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  }).formatToParts(instanteUTC)
  const obj = Object.fromEntries(partes.map(p => [p.type, p.value]))
  // 'hour' pode vir '24' em alguns runtimes para meia-noite — normaliza para 0
  const hora = obj.hour === '24' ? 0 : Number(obj.hour)
  return { ano: Number(obj.year), mes: Number(obj.month), dia: Number(obj.day), hora, minuto: Number(obj.minute), segundo: Number(obj.second) }
}

// Instante UTC correspondente a 00:00:00 do dia informado (YYYY-MM-DD) em Brasília.
export function inicioDoDiaBrasiliaUTC(diaYYYYMMDD) {
  const chute = new Date(`${diaYYYYMMDD}T00:00:00.000Z`)
  const p = partesEm(chute, FUSO_BRASILIA)
  const horarioDeParedeComoUTC = Date.UTC(p.ano, p.mes - 1, p.dia, p.hora, p.minuto, p.segundo)
  const diferenca = horarioDeParedeComoUTC - chute.getTime()
  return new Date(chute.getTime() - diferenca)
}

// Instante UTC correspondente a 23:59:59.999 do dia informado (YYYY-MM-DD) em Brasília.
export function fimDoDiaBrasiliaUTC(diaYYYYMMDD) {
  const inicioDoDia = inicioDoDiaBrasiliaUTC(diaYYYYMMDD)
  const inicioDoDiaSeguinte = new Date(inicioDoDia.getTime() + 25 * 60 * 60 * 1000) // chute generoso, corrigido abaixo
  const diaSeguinteYYYYMMDD = diaBrasilia(inicioDoDiaSeguinte)
  return new Date(inicioDoDiaBrasiliaUTC(diaSeguinteYYYYMMDD).getTime() - 1)
}
