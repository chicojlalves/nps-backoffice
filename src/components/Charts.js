'use client'

import dynamic from 'next/dynamic'

const ReactApexChart = dynamic(() => import('react-apexcharts'), { ssr: false })

const baseOptions = {
  chart: { toolbar: { show: false }, background: 'transparent', animations: { enabled: true } },
  grid: { borderColor: '#d5deea' },
  theme: { mode: 'light' },
  tooltip: { theme: 'light' },
}

// categories já vem como rótulo pronto (ex.: "25 dez"), calculado a partir do dia em
// horário de Brasília — por isso o eixo usa type:'category', nunca 'datetime': um eixo
// datetime reinterpretaria o timestamp no fuso do navegador de quem está vendo o gráfico.
export function LineChart({ series, categories }) {
  const options = {
    ...baseOptions,
    chart: { ...baseOptions.chart, type: 'line' },
    stroke: { width: 3, curve: 'smooth' },
    xaxis: { type: 'category', categories, labels: { style: { colors: '#536179' } } },
    yaxis: { labels: { style: { colors: '#536179' } }, max: 100, min: -100 },
    colors: ['#0E4C92'],
    markers: { size: 4 },
  }
  return <ReactApexChart type="line" options={options} series={series} height={280} />
}
