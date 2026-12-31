'use client'

import { useState } from 'react'
import { Zap, Loader2 } from 'lucide-react'
import styles from '@/styles/public-theme.module.css'

export default function DemoButton() {
  const [loading, setLoading] = useState(false)

  function handleClick() {
    setLoading(true)
    window.location.href = '/api/auth/demo'
  }

  return (
    <button
      onClick={handleClick}
      disabled={loading}
      className={`${styles.btn} ${styles.o}`}
    >
      {loading ? (
        <>
          <Loader2 size={15} className="animate-spin" />
          Criando sua demonstração...
        </>
      ) : (
        <>
          <Zap size={15} />
          Ver demonstração
        </>
      )}
    </button>
  )
}
