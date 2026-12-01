import { useEffect, useState } from 'react'

export type Theme = 'auto' | 'light' | 'dark'

const KEY = 'kantong-theme'
const order: Theme[] = ['auto', 'light', 'dark']

function stored(): Theme {
  const v = localStorage.getItem(KEY)
  return v === 'light' || v === 'dark' ? v : 'auto'
}

// 'auto' membiarkan CSS mengikuti prefers-color-scheme; pilihan manual memasang data-theme.
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(stored)

  useEffect(() => {
    const root = document.documentElement
    if (theme === 'auto') {
      root.removeAttribute('data-theme')
      localStorage.removeItem(KEY)
    } else {
      root.setAttribute('data-theme', theme)
      localStorage.setItem(KEY, theme)
    }
  }, [theme])

  const next = () => setTheme(order[(order.indexOf(theme) + 1) % order.length])
  return { theme, next, setTheme }
}
