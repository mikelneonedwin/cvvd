'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'
import { Eye, FileUp, Loader2, Save } from 'lucide-react'
import { CvvdLogo } from '../components/CvvdIcons'
import { trpc, trpcClient, queryClient } from '../trpc/client'
import { isHosted } from '../lib/runtime'
import { useProfile } from '../context/ProfileContext'
import { Sidebar } from '../components/Sidebar'
import { PrintPreviewModal } from '../components/PrintPreviewModal'
import { StudioBasics } from '../components/studio/StudioBasics'
import { StudioEducation } from '../components/studio/StudioEducation'
import { StudioLayout } from '../components/studio/StudioLayout'
import { StudioProjects } from '../components/studio/StudioProjects'
import { StudioSkills } from '../components/studio/StudioSkills'
import { StudioWork } from '../components/studio/StudioWork'
import { StudioWriting } from '../components/studio/StudioWriting'
import { RepoStarControl } from '../components/RepoStarControl'
import { STUDIO_TABS, type StudioTab } from '../types/studioTabs'
import type { UserProfile } from '../types/profile'

export function StudioClient({
  initialProfile,
  initialTab = 'basics',
}: {
  initialProfile: UserProfile
  initialTab?: StudioTab
}) {
  const { profile, showToast, loadProfile } = useProfile()
  const [activeTab, setActiveTab] = useState<StudioTab>(initialTab)
  const [isSaving, setIsSaving] = useState(false)
  const [uploadingAvatar, setUploadingAvatar] = useState(false)
  const [isImportingPdf, setIsImportingPdf] = useState(false)
  const [importDismissed, setImportDismissed] = useState(false)
  const [form, setForm] = useState<UserProfile>(initialProfile)
  const pdfInputRef = useRef<HTMLInputElement | null>(null)
  const formRef = useRef<UserProfile>(initialProfile)
  const seededRef = useRef(false)

  useEffect(() => {
    formRef.current = form
  }, [form])

  const { data } = useQuery({
    ...trpc.profile.get.queryOptions(),
    initialData: { profile: initialProfile },
    enabled: !isHosted,
  })

  const { data: importAvailability } = useQuery({
    ...trpc.profile.importAvailability.queryOptions(),
    enabled: !isHosted,
  })

  const canImportPdf =
    !isHosted && !importDismissed && Boolean(importAvailability?.canImportPdf)

  useEffect(() => {
    if (seededRef.current) return
    seededRef.current = true
    if (isHosted) return
    loadProfile(initialProfile)
  }, [initialProfile, loadProfile])

  useEffect(() => {
    if (isHosted) return
    if (data?.profile) {
      // oxlint-disable-next-line react/set-state-in-effect -- syncing fetched profile into local editable state
      setForm(data.profile)
      loadProfile(data.profile)
    }
  }, [data, loadProfile])

  useEffect(() => {
    if (!isHosted) return
    // oxlint-disable-next-line react/set-state-in-effect -- on hosted mode localStorage is the source of truth
    setForm(profile)
  }, [profile])

  const handleAvatarSave = async (dataUrl: string) => {
    setUploadingAvatar(true)
    try {
      const current = formRef.current
      const nextAvatarUrl = isHosted
        ? dataUrl
        : (
            await trpcClient.profile.uploadAvatar.mutate({
              mimeType: 'image/jpeg',
              base64Data: dataUrl,
            })
          ).avatarUrl

      if (current) {
        const updated = {
          ...current,
          basics: {
            ...current.basics,
            avatarUrl: nextAvatarUrl,
          },
        }
        setForm(updated)
        loadProfile(updated)
      }
      showToast('Avatar updated')
    } catch {
      showToast('Failed to save avatar')
      throw new Error('Failed to save avatar')
    } finally {
      setUploadingAvatar(false)
    }
  }

  const handleImportPdf = async (file: File) => {
    setIsImportingPdf(true)
    try {
      const bytes = new Uint8Array(await file.arrayBuffer())
      let binary = ''
      for (let i = 0; i < bytes.length; i += 1)
        binary += String.fromCharCode(bytes[i]!)
      const base64Data = btoa(binary)
      const result = await trpcClient.profile.importFromPdf.mutate({
        base64Data,
      })
      setForm(result.profile)
      loadProfile(result.profile)
      queryClient.setQueryData(trpc.profile.get.queryKey(), {
        profile: result.profile,
      })
      setImportDismissed(true)
      showToast('Profile imported from PDF')
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to import PDF')
    } finally {
      setIsImportingPdf(false)
      if (pdfInputRef.current) pdfInputRef.current.value = ''
    }
  }

  const handleSave = async () => {
    if (!form) return
    setIsSaving(true)

    const previous = queryClient.getQueryData(trpc.profile.get.queryKey())
    queryClient.setQueryData(trpc.profile.get.queryKey(), { profile: form })
    loadProfile(form)

    try {
      if (!isHosted) {
        await trpcClient.profile.update.mutate(form)
      }
      showToast(isHosted ? 'Saved to this browser' : 'Changes saved')
    } catch (err) {
      queryClient.setQueryData(trpc.profile.get.queryKey(), previous)
      if (previous && typeof previous === 'object' && 'profile' in previous) {
        const previousProfile = (previous as { profile: UserProfile }).profile
        setForm(previousProfile)
        loadProfile(previousProfile)
      }
      showToast(err instanceof Error ? err.message : 'Error saving changes')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="min-h-screen bg-[var(--backgroundColor)] text-[var(--grey1)] selection:bg-[var(--grey2)] selection:text-[var(--backgroundColor)]">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab)
        }}
      />

      <div className="lg:pl-[240px]">
        <header className="sticky top-0 z-40 border-b border-[var(--secondaryBorderColor)] bg-[var(--backgroundColor)]/95 backdrop-blur-md">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="text-[var(--grey1)]">
                <CvvdLogo className="w-6 h-6" />
              </div>
              <div className="h-4 w-px bg-[var(--secondaryBorderColor)] hidden sm:block" />
              <span className="text-xs font-mono text-[var(--grey3)] hidden sm:inline">
                Local CV Studio
              </span>
            </div>

            <div className="flex items-center gap-2">
              <RepoStarControl />
              {!isHosted && canImportPdf && (
                <>
                  <input
                    ref={pdfInputRef}
                    type="file"
                    accept="application/pdf,.pdf"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (file) void handleImportPdf(file)
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => pdfInputRef.current?.click()}
                    disabled={isImportingPdf}
                    title="Import profile from Cvvd PDF"
                    aria-label="Import profile from Cvvd PDF"
                    className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-xl border text-[var(--grey2)] hover:text-[var(--grey1)] hover:bg-[var(--grey5)] border-[var(--secondaryBorderColor)] transition-all active:scale-95 cursor-pointer disabled:opacity-50"
                  >
                    {isImportingPdf ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <FileUp className="w-4 h-4" />
                    )}
                  </button>
                </>
              )}
              <Link
                href="/preview"
                title="Preview profile"
                aria-label="Preview profile"
                className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-xl border text-[var(--grey2)] hover:text-[var(--grey1)] hover:bg-[var(--grey5)] border-[var(--secondaryBorderColor)] transition-all active:scale-95 cursor-pointer"
              >
                <Eye className="w-4 h-4" />
              </Link>

              <button
                type="button"
                onClick={handleSave}
                disabled={isSaving}
                title="Save changes"
                aria-label="Save changes"
                className="btn-primary inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-xl hover:opacity-90 disabled:opacity-50 transition-all cursor-pointer shadow-2xs active:scale-95"
              >
                {isSaving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Profile Studio Sections"
            className="max-w-5xl mx-auto px-4 sm:px-6 flex overflow-x-auto no-scrollbar"
          >
            {STUDIO_TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                role="tab"
                aria-selected={activeTab === id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`flex items-center gap-2 px-4 py-3 min-h-[44px] text-xs font-medium whitespace-nowrap border-b-2 transition-colors shrink-0 ${
                  activeTab === id
                    ? 'border-[var(--grey1)] text-[var(--grey1)]'
                    : 'border-transparent text-[var(--grey3)] hover:text-[var(--grey2)]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </header>

        <main
          role="tabpanel"
          aria-label={STUDIO_TABS.find((t) => t.id === activeTab)?.label}
          className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12"
        >
          {activeTab === 'basics' && (
            <StudioBasics
              form={form}
              setForm={(newForm) => {
                setForm(newForm)
                loadProfile(newForm)
              }}
              uploadingAvatar={uploadingAvatar}
              onAvatarSave={handleAvatarSave}
            />
          )}
          {activeTab === 'experience' && (
            <StudioWork
              form={form}
              setForm={(newForm) => {
                setForm(newForm)
                loadProfile(newForm)
              }}
            />
          )}
          {activeTab === 'projects' && (
            <StudioProjects
              form={form}
              setForm={(newForm) => {
                setForm(newForm)
                loadProfile(newForm)
              }}
            />
          )}
          {activeTab === 'writing' && (
            <StudioWriting
              form={form}
              setForm={(newForm) => {
                setForm(newForm)
                loadProfile(newForm)
              }}
            />
          )}
          {activeTab === 'education' && (
            <StudioEducation
              form={form}
              setForm={(newForm) => {
                setForm(newForm)
                loadProfile(newForm)
              }}
            />
          )}
          {activeTab === 'skills' && (
            <StudioSkills
              form={form}
              setForm={(newForm) => {
                setForm(newForm)
                loadProfile(newForm)
              }}
            />
          )}
          {activeTab === 'layout' && (
            <StudioLayout
              form={form}
              setForm={(newForm) => {
                setForm(newForm)
                loadProfile(newForm)
              }}
            />
          )}
        </main>
      </div>

      <PrintPreviewModal />
    </div>
  )
}
