'use client'
import styles from '@/styles/public-theme.module.css'

export default function BrandNameInput() {
  function handleInput(e) {
    const nome = e.target.value.trim() || 'Rede Essencial'
    const partes = nome.split(/\s+/)
    const iniciais = (partes.length > 1 ? partes[0][0] + partes[partes.length - 1][0] : nome.slice(0, 2)).toUpperCase()
    document.querySelectorAll('[data-brand-name]').forEach(el => { el.textContent = nome })
    document.querySelectorAll('[data-brand-initials]').forEach(el => { el.textContent = iniciais })
  }

  return (
    <div className={styles.nf}>
      <label htmlFor="nome-rede">Veja com o nome da sua rede</label>
      <input id="nome-rede" maxLength={24} placeholder="Rede Essencial" autoComplete="off" onInput={handleInput} />
    </div>
  )
}
