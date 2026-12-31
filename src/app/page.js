import Link from 'next/link'
import PublicHeader from '@/components/PublicHeader'
import PublicFooter from '@/components/PublicFooter'
import DemoButton from '@/components/DemoButton'
import BrandNameInput from '@/components/BrandNameInput'
import { bricolageGrotesque, instrumentSans } from '@/lib/publicFonts'
import styles from '@/styles/public-theme.module.css'

export const metadata = {
  title: 'VozCX: A voz do cliente transformada em resultados',
  description: 'Plataforma de NPS para redes de lojas e franquias. Colete avaliações via QR Code e transforme o feedback dos clientes em decisões inteligentes.',
}

// Logo da empresa ainda não aparece na pesquisa nem no dashboard reais — seção "marca" oculta até existir.
const MARCA_DISPONIVEL = false

const clientesParaRecuperar = [
  { nota: 3, comentario: 'Esperei muito tempo para ser atendido.', local: 'Centro, com Daniel' },
  { nota: 5, comentario: 'Não tinha o meu tamanho e ninguém ofereceu buscar em outra loja.', local: 'Shopping, com Camila' },
  { nota: 6, comentario: 'A troca demorou mais do que a compra.', local: 'Zona Sul, com Bruno' },
]

const npsPorLoja = [
  { loja: 'Centro', nota: 82 },
  { loja: 'Shopping', nota: 71 },
  { loja: 'Alphaville', nota: 64 },
  { loja: 'Zona Sul', nota: 18, baixo: true },
]

const planos = [
  {
    key: 'free',
    nome: 'Free',
    preco: 'Grátis',
    periodo: '30 dias para testar',
    recursos: ['1 loja', 'Até 3 usuários', 'NPS por loja e atendente', 'Comentários dos clientes', 'Aviso por e-mail de nota baixa'],
    cta: 'Começar grátis',
    variante: 'g',
  },
  {
    key: 'pro',
    nome: 'Pro',
    preco: 'R$ 97',
    periodo: '/mês',
    descricao: 'Para pequenas redes',
    recursos: ['Até 5 lojas', 'Até 15 usuários', 'NPS por loja e atendente', 'Comentários dos clientes', 'Aviso por e-mail de nota baixa'],
    cta: 'Assinar Pro',
    destaque: true,
    variante: 'y',
  },
  {
    key: 'business',
    nome: 'Business',
    preco: 'R$ 247',
    periodo: '/mês',
    descricao: 'Para redes e franquias',
    recursos: ['Lojas e usuários ilimitados', 'Tudo do Pro', 'Auditoria de ações', 'Suporte prioritário'],
    cta: 'Assinar Business',
    variante: 'g',
  },
]

const comparativo = [
  { recurso: 'Lojas', free: '1', pro: '5', business: 'Ilimitadas' },
  { recurso: 'Usuários', free: '3', pro: '15', business: 'Ilimitados' },
  { recurso: 'QR Code por loja', free: true, pro: true, business: true },
  { recurso: 'KPIs gerais de NPS', free: true, pro: true, business: true },
  { recurso: 'Gráfico de evolução', free: true, pro: true, business: true },
  { recurso: 'NPS por atendente', free: true, pro: true, business: true },
  { recurso: 'Comentários dos clientes', free: true, pro: true, business: true },
  { recurso: 'NPS por loja', free: true, pro: true, business: true },
  { recurso: 'Aviso por e-mail de nota baixa', free: true, pro: true, business: true },
  { recurso: 'Auditoria de ações', free: false, pro: false, business: true },
  { recurso: 'Suporte prioritário', free: false, pro: false, business: true },
]

export default function LandingPage() {
  return (
    <div className={`${styles.theme} ${bricolageGrotesque.variable} ${instrumentSans.variable}`}>

      <PublicHeader />

      {/* ===== HERO ===== */}
      <section className={styles.hero}>
        <div className={styles.w}>
          <div className={styles.hg}>
            <div className={styles.hc}>
              <h1 className={styles.title}>Quem saiu insatisfeito hoje?</h1>
              <p className={styles.sub}>
                Seu cliente avalia pelo QR Code no balcão. Você vê a nota de cada loja e fala pelo WhatsApp com quem autorizou, antes de perder o cliente.
              </p>
              <div className={styles.cta}>
                <Link href="/onboarding" className={`${styles.btn} ${styles.y}`}>Começar grátis</Link>
                <DemoButton />
              </div>
              <p className={styles.fine}>30 dias de teste, sem cartão. Cancele quando quiser.</p>
            </div>

            <div
              className={styles.scene}
              role="img"
              aria-label="Exemplo ilustrativo: placa de QR Code no balcão, pesquisa no celular com nota 3 e aviso de nota baixa"
            >
              <div className={styles.stand}>
                <b>Como foi sua visita?</b>
                <svg viewBox="0 0 25 25" aria-hidden="true">
                  <path
                    stroke="#0b2545"
                    d="M0 0.5h7m1 0h1m1 0h2m1 0h4m1 0h7m-25 1h1m5 0h1m2 0h7m2 0h1m5 0h1m-25 1h1m1 0h3m1 0h1m1 0h1m3 0h1m5 0h1m1 0h3m1 0h1m-25 1h1m1 0h3m1 0h1m1 0h3m1 0h1m1 0h1m3 0h1m1 0h3m1 0h1m-25 1h1m1 0h3m1 0h1m6 0h4m1 0h1m1 0h3m1 0h1m-25 1h1m5 0h1m1 0h2m4 0h3m1 0h1m5 0h1m-25 1h7m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h7m-17 1h1m1 0h3m-12 1h1m1 0h1m1 0h4m1 0h2m1 0h7m1 0h2m1 0h1m-25 1h2m1 0h2m2 0h1m1 0h1m2 0h3m1 0h3m5 0h1m-24 1h6m1 0h2m2 0h1m1 0h1m1 0h2m1 0h1m3 0h2m-23 1h1m1 0h2m1 0h1m2 0h1m2 0h2m2 0h2m1 0h1m-21 1h1m2 0h1m1 0h3m1 0h4m1 0h1m1 0h4m1 0h1m1 0h2m-23 1h1m4 0h2m2 0h2m5 0h2m1 0h2m1 0h1m-25 1h1m1 0h2m1 0h4m2 0h1m1 0h2m1 0h2m1 0h2m1 0h1m1 0h1m-24 1h1m3 0h1m1 0h3m1 0h2m3 0h3m1 0h1m2 0h1m-24 1h4m2 0h1m1 0h1m2 0h1m1 0h10m-15 1h1m2 0h1m3 0h2m3 0h2m2 0h1m-25 1h7m1 0h2m2 0h2m1 0h2m1 0h1m1 0h2m1 0h2m-25 1h1m5 0h1m1 0h2m1 0h1m1 0h1m1 0h2m3 0h4m-24 1h1m1 0h3m1 0h1m2 0h3m1 0h2m1 0h6m2 0h1m-25 1h1m1 0h3m1 0h1m1 0h2m1 0h5m3 0h4m-23 1h1m1 0h3m1 0h1m4 0h1m4 0h1m2 0h2m1 0h1m1 0h1m-25 1h1m5 0h1m1 0h2m1 0h1m4 0h1m4 0h1m-22 1h7m2 0h1m1 0h2m1 0h4m1 0h1m3 0h2"
                  />
                </svg>
                <small>Aponte a câmera e avalie</small>
              </div>

              <div className={styles.phone}>
                <div className={styles.scr}>
                  <div className={styles.s} data-brand-name="true">Rede Essencial</div>
                  <div className={styles.u}>Unidade: Centro</div>
                  <h3>Como foi sua experiência?</h3>
                  <div className={styles.sc} aria-hidden="true">
                    {Array.from({ length: 11 }).map((_, i) => (
                      <i key={i} className={i === 3 ? styles.scOn : undefined}>{i}</i>
                    ))}
                  </div>
                  <div className={styles.fld}>
                    <span>Comentário</span>
                    Esperei muito tempo para ser atendido.
                  </div>
                  <div className={styles.fld}>
                    <span>Seu WhatsApp (opcional)</span>
                    (11) 9••••-••••
                  </div>
                  <div className={styles.send}>Enviar avaliação</div>
                </div>
              </div>

              <div className={styles.toast}>
                <span className={styles.num}>3</span>
                <div>
                  <b>Nota baixa na loja Centro</b>
                  <small>O cliente autorizou contato pelo WhatsApp.</small>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <div className={`${styles.edge} ${styles.hero}`}>
        <p className={`${styles.w} ${styles.ex}`}>Telas com exemplos ilustrativos</p>
      </div>

      <main className={styles.mainArea}>
        {/* ===== CLIENTES PARA RECUPERAR ===== */}
        <section className={styles.sec} id="funcionalidades">
          <div className={`${styles.w} ${styles.two}`}>
            <div>
              <h2>Uma lista de quem ainda dá para recuperar</h2>
              <p className={styles.lead}>
                Cada nota de 0 a 6 com contato autorizado aparece aqui, com a loja, o atendente e o motivo. É só chamar.
              </p>
            </div>
            <div className={styles.panel}>
              <div className={styles.ph}>
                <div>
                  <b data-brand-name="true">Rede Essencial</b>
                  <small>Clientes para recuperar</small>
                </div>
                <span className={styles.ex}>Exemplo ilustrativo</span>
              </div>
              {clientesParaRecuperar.map((c, i) => (
                <div
                  key={c.local}
                  className={styles.cl}
                  style={i === clientesParaRecuperar.length - 1 ? { borderBottom: 0 } : undefined}
                >
                  <span className={styles.num}>{c.nota}</span>
                  <div>
                    <p>{c.comentario}</p>
                    <small>{c.local}</small>
                  </div>
                  <span className={styles.wa}>Chamar no WhatsApp</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ===== NPS POR LOJA ===== */}
        <section className={`${styles.sec} ${styles.lo}`}>
          <div className={`${styles.w} ${styles.two}`}>
            <div aria-label="Exemplo ilustrativo de NPS por loja">
              {npsPorLoja.map(l => (
                <div key={l.loja} className={`${styles.bar} ${l.baixo ? styles.barLow : ''}`}>
                  <span>{l.loja}</span>
                  <div><i style={{ width: `${l.nota}%` }} /></div>
                  <span className={styles.num}>{l.nota}</span>
                </div>
              ))}
              <p className={styles.ex}>NPS por loja, exemplo ilustrativo</p>
            </div>
            <div>
              <h2>Veja qual loja precisa de você primeiro</h2>
              <p className={styles.lead}>
                Compare o NPS de cada unidade e de cada atendente, no período que quiser, sem esperar o relatório do fim do mês.
              </p>
            </div>
          </div>
        </section>

        {/* ===== MARCA =====
            Oculta: o logo enviado pela empresa ainda não aparece na pesquisa nem no dashboard reais.
            Reative (remova a condição abaixo) quando o upload de logo existir nos dois lugares. */}
        {MARCA_DISPONIVEL && (
        <section className={styles.sec} id="marca">
          <div className={styles.w}>
            <div className={styles.mt}>
              <div>
                <h2>Sua marca na pesquisa, no app e no dashboard</h2>
                <p className={styles.lead}>
                  Seu cliente responde a uma pesquisa com o logo da sua empresa. Sua equipe também trabalha com ele na tela.
                </p>
              </div>
              <BrandNameInput />
            </div>

            <div className={styles.mb}>
              <figure className={styles.mp}>
                <figcaption>Pesquisa</figcaption>
                <div className={styles.tl}>
                  <div className={styles.br}>
                    <i className={styles.lg} data-brand-initials="true" aria-hidden="true">RE</i>
                    <span>
                      <b data-brand-name="true">Rede Essencial</b>
                      <small>Unidade: Centro</small>
                    </span>
                  </div>
                  <h3>Como foi sua experiência?</h3>
                  <div className={styles.sc} aria-hidden="true">
                    {Array.from({ length: 11 }).map((_, i) => <i key={i}>{i}</i>)}
                  </div>
                </div>
              </figure>

              <figure className={styles.mp}>
                <figcaption>App</figcaption>
                <div className={styles.tl}>
                  <div className={styles.br}>
                    <i className={styles.lg} data-brand-initials="true" aria-hidden="true">RE</i>
                    <span>
                      <b data-brand-name="true">Rede Essencial</b>
                      <small>Loja Centro</small>
                    </span>
                  </div>
                  <h3>Clientes para recuperar</h3>
                  <ul className={styles.mi}>
                    <li><span className={styles.num}>3</span>Esperei muito tempo</li>
                    <li><span className={styles.num}>6</span>A troca demorou</li>
                  </ul>
                </div>
              </figure>

              <figure className={styles.ds}>
                <figcaption>Dashboard</figcaption>
                <div className={styles.tl}>
                  <div className={styles.br}>
                    <i className={styles.lg} data-brand-initials="true" aria-hidden="true">RE</i>
                    <span>
                      <b data-brand-name="true">Rede Essencial</b>
                      <small>Todas as lojas</small>
                    </span>
                  </div>
                  <div className={styles.kp}>
                    <div><small>NPS</small><span className={styles.num}>56</span></div>
                    <div><small>Respostas</small><span className={styles.num}>200</span></div>
                  </div>
                  <div className={styles.kb}>
                    <i style={{ flex: 68, background: 'var(--good)' }} />
                    <i style={{ flex: 20, background: '#e0a32e' }} />
                    <i style={{ flex: 12, background: 'var(--bad)' }} />
                  </div>
                  <div className={styles.mbr}>
                    <span>Centro</span><i style={{ '--v': '82%' }} /><b>82</b>
                    <span>Shopping</span><i style={{ '--v': '71%' }} /><b>71</b>
                  </div>
                </div>
              </figure>
            </div>
            <p className={`${styles.ex} ${styles.mx}`}>Exemplos ilustrativos</p>
          </div>
        </section>
        )}

        {/* ===== AVISO POR E-MAIL ===== */}
        <section className={styles.mail}>
          <div className={styles.w}>
            <h2>Nota baixa?<br />O dono e o gerente ficam sabendo.</h2>
            <div>
              <p>
                Quando chega uma nota de 0 a 6, a VozCX envia um e-mail para o dono da rede e para o gerente daquela loja, para agirem logo.
              </p>
              <small>Incluído no teste de 30 dias e nos planos Pro e Business.</small>
            </div>
          </div>
        </section>

        {/* ===== PLANOS ===== */}
        <section className={styles.sec} id="planos">
          <div className={styles.w}>
            <h2>Planos simples e transparentes</h2>
            <div className={styles.pl}>
              {planos.map(plano => (
                <div key={plano.key} className={`${styles.p} ${plano.destaque ? styles.m : ''}`}>
                  <h3>{plano.nome}</h3>
                  <div className={styles.num}>
                    {plano.preco}
                    {plano.periodo.startsWith('/') && <small> {plano.periodo}</small>}
                  </div>
                  <p>{plano.periodo.startsWith('/') ? plano.descricao : plano.periodo}</p>
                  <ul>
                    {plano.recursos.map(r => <li key={r}>{r}</li>)}
                  </ul>
                  <Link href="/onboarding" className={`${styles.btn} ${styles[plano.variante]}`}>{plano.cta}</Link>
                </div>
              ))}
            </div>

            <div className={styles.compareWrap}>
              <table className={styles.compareTable}>
                <thead>
                  <tr>
                    <th>Recurso</th>
                    <th>Free (30 dias)</th>
                    <th>Pro</th>
                    <th>Business</th>
                  </tr>
                </thead>
                <tbody>
                  {comparativo.map(row => (
                    <tr key={row.recurso}>
                      <td>{row.recurso}</td>
                      {['free', 'pro', 'business'].map(p => (
                        <td key={p}>
                          {typeof row[p] === 'boolean' ? (
                            row[p] ? <span className={styles.compareCheck}>✓</span> : <span className={styles.compareDash}>—</span>
                          ) : (
                            row[p]
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* ===== CTA FINAL ===== */}
        <section className={styles.end}>
          <div className={styles.w}>
            <h2>Coloque o QR Code no balcão e comece a ouvir.</h2>
            <div className={styles.cta}>
              <Link href="/onboarding" className={`${styles.btn} ${styles.y}`}>Criar minha conta grátis</Link>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />

    </div>
  )
}
