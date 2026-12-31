import Link from 'next/link'
import styles from '@/styles/public-theme.module.css'

export default function PublicHeader() {
  return (
    <header className={styles.siteHeader}>
      <div className={styles.w}>
        <nav className={styles.navBar} aria-label="Principal">
          <Link className={styles.logo} href="/">
            <img src="/vozcx-logo-branco.svg" alt="VozCX" height={38} />
          </Link>
          <div className={styles.nl}>
            <Link href="/conheca-vozcx">Conheça a VozCX</Link>
            <Link href="/#funcionalidades">Funcionalidades</Link>
            <Link href="/#planos">Planos</Link>
          </div>
          <div className={styles.na}>
            <Link href="/login">Entrar</Link>
            <Link className={`${styles.btn} ${styles.y}`} href="/onboarding">Começar grátis</Link>
          </div>
        </nav>
      </div>
    </header>
  )
}
