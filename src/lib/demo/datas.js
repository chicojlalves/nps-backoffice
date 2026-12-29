const DIA_MS = 24 * 60 * 60 * 1000

// Seis blocos de 30 dias, do mais antigo ao mais recente, sempre relativos a hoje.
// Datas fixas deixavam a demo vazia conforme os meses passavam.
export const PERIODOS_DEMO = [
  { diasAtras: 150, nps: 68, count: 82 },
  { diasAtras: 120, nps: 70, count: 88 },
  { diasAtras: 90, nps: 72, count: 92 },
  { diasAtras: 60, nps: 74, count: 96 },
  { diasAtras: 30, nps: 75, count: 95 },
  { diasAtras: 0, nps: 76, count: 95 },
]

// Data em horário comercial de Brasília (8h às 18h59, UTC-3), nunca no futuro.
export function dataAleatoria(agora, diasAtras) {
  const data = new Date(agora.getTime() - (diasAtras + Math.floor(Math.random() * 30)) * DIA_MS)
  data.setUTCHours(11 + Math.floor(Math.random() * 11), Math.floor(Math.random() * 60), 0, 0)
  if (data > agora) data.setTime(data.getTime() - DIA_MS)
  return data.toISOString()
}
