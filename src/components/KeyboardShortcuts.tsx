'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { useProfile } from '../context/ProfileContext'

export function KeyboardShortcuts() {
  const { setIsPreviewingPrint } = useProfile()
  const pathname = usePathname()

  useEffect(() => {
    if (pathname === '/print') return

    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'p') {
        event.preventDefault()
        setIsPreviewingPrint(true)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [pathname, setIsPreviewingPrint])

  return null
}
