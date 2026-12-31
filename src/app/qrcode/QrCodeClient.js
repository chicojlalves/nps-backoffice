'use client'

import { useEffect, useRef } from 'react'
import { Download, ExternalLink, Printer } from 'lucide-react'
import QRCode from 'qrcode'
import styles from '@/styles/public-theme.module.css'
import { bricolageGrotesque, instrumentSans } from '@/lib/publicFonts'

function iniciais(nome) {
  if (!nome) return '?'
  const partes = nome.trim().split(/\s+/)
  return (partes.length > 1 ? partes[0][0] + partes[partes.length - 1][0] : nome.slice(0, 2)).toUpperCase()
}

export default function QrCodeClient({ loja, pesquisaUrl }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    if (canvasRef.current) {
      QRCode.toCanvas(canvasRef.current, pesquisaUrl, {
        width: 280,
        margin: 2,
        color: { dark: '#0b2545', light: '#ffffff' },
      })
    }
  }, [pesquisaUrl])

  function handleDownload() {
    const canvas = canvasRef.current
    if (!canvas) return
    const link = document.createElement('a')
    link.download = `qrcode-${loja?.nome ?? 'loja'}.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
  }

  function handlePrint() {
    window.print()
  }

  const nomeEmpresa = loja?.companies?.nome

  return (
    <div className={`${styles.theme} ${bricolageGrotesque.variable} ${instrumentSans.variable}`} style={{ background: 'var(--bg)', minHeight: '100vh' }}>
      <main className={styles.qr}>
        <section className={styles.pt}>
          <div className={styles.br} style={{ marginBottom: 20 }}>
            <span className={`${styles.av} ${styles.co}`} aria-hidden="true">{iniciais(nomeEmpresa ?? loja?.nome)}</span>
            <span>
              <b>{nomeEmpresa ?? loja?.nome}</b>
              {nomeEmpresa && <small>{loja?.nome}</small>}
            </span>
          </div>

          <h1>Como foi sua visita?</h1>

          <div style={{ background: '#fff', borderRadius: 16, padding: 16, display: 'inline-block', margin: '0 auto 20px' }}>
            <canvas ref={canvasRef} />
          </div>

          <p>Aponte a câmera do celular e avalie em menos de 1 minuto</p>
        </section>

        <div className={styles.qa}>
          <h2>QR Code da loja {loja?.nome}</h2>
          <p>Coloque no balcão ou na saída, onde o cliente consiga parar.</p>
          <button onClick={handlePrint} className={`${styles.btnS} ${styles.y}`}>
            <Printer size={16} />
            Imprimir
          </button>
          <button onClick={handleDownload} className={`${styles.btnS} ${styles.b}`}>
            <Download size={16} />
            Baixar imagem
          </button>
          <a href={pesquisaUrl} target="_blank" rel="noreferrer" className={`${styles.btnS} ${styles.ob}`}>
            <ExternalLink size={14} />
            Abrir pesquisa
          </a>
        </div>
      </main>
    </div>
  )
}
