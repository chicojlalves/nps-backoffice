// Escala -100 a 100, nunca "%". Sem respostas no período, não há NPS a mostrar.
export function calcularNps({ promoters, detractors, total }) {
  if (total === 0) return null
  return Math.round(((promoters - detractors) / total) * 100)
}
