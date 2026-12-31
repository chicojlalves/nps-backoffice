import Link from 'next/link'
import styles from '@/styles/public-theme.module.css'

export default function PublicFooter() {
  return (
    <footer className={styles.siteFooter}>
      <div className={styles.w}>
        <nav className={styles.footerNav} aria-label="Rodapé">
          <Link href="/conheca-vozcx">Conheça a VozCX</Link>
          <Link href="/#planos">Planos</Link>
          <Link href="/contato">Contato</Link>
          <Link href="/faq">FAQ</Link>
          <Link href="/termos-de-uso">Termos de Uso</Link>
          <Link href="/politica-de-privacidade">Política de Privacidade</Link>
        </nav>
        <span>© {new Date().getFullYear()} VozCX</span>
      </div>
    </footer>
  )
}
