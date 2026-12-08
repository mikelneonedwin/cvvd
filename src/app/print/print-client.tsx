'use client'

import { useEffect, useState } from 'react'
import { PrintProfileProvider } from '../../context/ProfileContext'
import { CVProfile } from '../../components/CVProfile'
import { isHosted } from '../../lib/runtime'
import { normalizeProfile } from '../../lib/profileNormalize'
import type { UserProfile } from '../../types/profile'

function readHostedProfile(fallback: UserProfile): UserProfile {
  if (!isHosted || typeof window === 'undefined') return fallback
  try {
    const raw = localStorage.getItem('cvvd_profile_v2')
    if (!raw) return fallback
    return normalizeProfile(JSON.parse(raw) as unknown)
  } catch {
    return fallback
  }
}

export function PrintClient({
  initialProfile: serverProfile,
}: {
  initialProfile: UserProfile
}) {
  const [activeProfile] = useState<UserProfile>(() =>
    readHostedProfile(serverProfile),
  )

  useEffect(() => {
    const isDark = activeProfile.printSettings.printTheme === 'dark'
    document.body.classList.add('print-export-page')
    document.body.classList.toggle('print-theme-dark', isDark)
    document.documentElement.classList.toggle('print-theme-dark', isDark)

    return () => {
      document.body.classList.remove('print-export-page')
      document.body.classList.remove('print-theme-dark')
      document.documentElement.classList.remove('print-theme-dark')
    }
  }, [activeProfile])

  return (
    <PrintProfileProvider profile={activeProfile}>
      <div
        data-print-ready="true"
        className="min-h-screen bg-[var(--backgroundColor)]"
      >
        <CVProfile />
      </div>
    </PrintProfileProvider>
  )
}
