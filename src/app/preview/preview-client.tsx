'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'
import { Pencil } from 'lucide-react'
import { CvvdLogo } from '../../components/CvvdIcons'
import { CVProfile } from '../../components/CVProfile'
import { PrintPreviewModal } from '../../components/PrintPreviewModal'
import { Sidebar } from '../../components/Sidebar'
import { RepoStarControl } from '../../components/RepoStarControl'
import { useProfile } from '../../context/ProfileContext'
import { trpc } from '../../trpc/client'
import { isHosted } from '../../lib/runtime'
import type { UserProfile } from '../../types/profile'

export function PreviewClient({
  initialProfile,
}: {
  initialProfile: UserProfile
}) {
  const { loadProfile } = useProfile()
  const seededRef = useRef(false)

  const { data } = useQuery({
    ...trpc.profile.get.queryOptions(),
    initialData: { profile: initialProfile },
    enabled: !isHosted,
  })

  useEffect(() => {
    if (seededRef.current) return
    seededRef.current = true
    if (isHosted) return
    loadProfile(initialProfile)
  }, [initialProfile, loadProfile])

  useEffect(() => {
    if (isHosted) return
    if (data?.profile) {
      loadProfile(data.profile)
    }
  }, [data, loadProfile])

  return (
    <div className="min-h-screen bg-[var(--backgroundColor)] text-[var(--grey1)] selection:bg-[var(--grey2)] selection:text-[var(--backgroundColor)]">
      <Sidebar />

      <div className="lg:pl-[240px]">
        <header className="sticky top-0 z-40 border-b border-[var(--secondaryBorderColor)] bg-[var(--backgroundColor)]/95 backdrop-blur-md">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="text-[var(--grey1)]">
                <CvvdLogo className="w-6 h-6" />
              </div>
              <div className="h-4 w-px bg-[var(--secondaryBorderColor)] hidden sm:block" />
              <span className="text-xs font-mono text-[var(--grey3)] hidden sm:inline">
                Preview
              </span>
            </div>

            <div className="flex items-center gap-2">
              <RepoStarControl />
              <Link
                href="/studio"
                title="Back to editor"
                aria-label="Back to editor"
                className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl border text-[var(--grey2)] hover:text-[var(--grey1)] hover:bg-[var(--grey5)] border-[var(--secondaryBorderColor)] transition-all active:scale-95 cursor-pointer text-xs font-mono"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Edit</span>
              </Link>
            </div>
          </div>
        </header>

        <div className="w-full animate-fadeIn py-6 sm:py-10">
          <CVProfile />
        </div>
      </div>

      <PrintPreviewModal />
    </div>
  )
}
