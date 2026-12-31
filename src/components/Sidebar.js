'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { canManageCompanies, canManageStores, canManageUsers, canViewAuditoria } from '@/lib/permissions'
import styles from '@/styles/public-theme.module.css'
import {
  LayoutDashboard, Building2, Store, Users,
  LogOut, Menu, X, ShieldCheck,
} from 'lucide-react'

function NavItems({ links, pathname, profile, initials, onNavigate, onLogout }) {
  return (
    <>
      {links.map(({ href, label, icon: Icon }) => {
        const active = pathname === href
        return (
          <Link key={href} href={href} onClick={onNavigate}
            className={`${styles.navLink}${active ? ` ${styles.on}` : ''}`}>
            <Icon size={20} />
            <span>{label}</span>
          </Link>
        )
      })}
      <Link href="/perfil" onClick={onNavigate}
        className={`${styles.navLink} ${styles.me}${pathname === '/perfil' ? ` ${styles.on}` : ''}`}>
        <span className={styles.av}>{initials}</span>
        <span>
          {profile.nome}
          <small>{profile.role}</small>
        </span>
      </Link>
      <button type="button" onClick={onLogout} className={styles.navLink}>
        <LogOut size={20} />
        <span>Sair</span>
      </button>
    </>
  )
}

export default function Sidebar({ profile }) {
  const pathname = usePathname()
  const router = useRouter()
  const [mobileOpen, setMobileOpen] = useState(false)

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  const links = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, show: true },
    { href: '/empresas', label: 'Empresas', icon: Building2, show: canManageCompanies(profile.role) },
    { href: '/lojas', label: 'Lojas', icon: Store, show: canManageStores(profile.role) },
    { href: '/usuarios', label: 'Usuários', icon: Users, show: canManageUsers(profile.role) },
    { href: '/auditoria', label: 'Auditoria', icon: ShieldCheck, show: canViewAuditoria(profile.role, profile.companies?.plan) },
  ].filter(l => l.show)

  const initials = profile.nome
    .split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase()

  return (
    <>
      {/* ===== DESKTOP sidebar ===== */}
      <aside className={styles.side}>
        <img src="/vozcx-logo-branco.svg" alt="VozCX" className={styles.sideLogo} />
        <NavItems links={links} pathname={pathname} profile={profile} initials={initials}
          onLogout={handleLogout} />
      </aside>

      {/* ===== MOBILE topbar ===== */}
      <div className={styles.topbar}>
        <img src="/vozcx-logo-branco.svg" alt="VozCX" height={26} />
        <button type="button" onClick={() => setMobileOpen(true)} aria-label="Abrir menu"
          style={{ background: 'none', border: 0, color: '#fff' }}>
          <Menu size={24} />
        </button>
      </div>

      {/* ===== MOBILE drawer ===== */}
      {mobileOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex' }}>
          <div style={{ position: 'absolute', inset: 0, background: '#0b254599' }}
            onClick={() => setMobileOpen(false)} />
          <div style={{ position: 'relative', width: 260, marginLeft: 'auto', height: '100%' }}>
            <div className={styles.drawerPanel}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
                <img src="/vozcx-logo-branco.svg" alt="VozCX" height={26} />
                <button type="button" onClick={() => setMobileOpen(false)} aria-label="Fechar menu"
                  style={{ background: 'none', border: 0, color: '#fff' }}>
                  <X size={22} />
                </button>
              </div>
              <NavItems links={links} pathname={pathname} profile={profile} initials={initials}
                onNavigate={() => setMobileOpen(false)}
                onLogout={() => { setMobileOpen(false); handleLogout() }} />
            </div>
          </div>
        </div>
      )}
    </>
  )
}
