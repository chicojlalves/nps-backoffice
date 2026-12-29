const TAMANHO = 1000

// O Supabase corta cada consulta em 1.000 linhas por padrão, sem avisar.
export async function buscarTodas(buscarPagina) {
  const data = []
  for (let de = 0; ; de += TAMANHO) {
    const pagina = await buscarPagina(de, de + TAMANHO - 1)
    if (pagina.error) return { data: null, error: pagina.error }
    data.push(...pagina.data)
    if (pagina.data.length < TAMANHO) return { data, error: null }
  }
}
