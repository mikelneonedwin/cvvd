import { getProfile } from '../lib/profileStore'
import { StudioClient } from './studio-client'
import { HomePage } from './home-page'
import { STUDIO_TABS, type StudioTab } from '../types/studioTabs'
import { isHostedRuntime } from '../lib/runtime'

export const dynamic = 'force-dynamic'

const STUDIO_TAB_IDS = new Set<StudioTab>(STUDIO_TABS.map((tab) => tab.id))

export default async function RootPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>
}) {
  if (isHostedRuntime) {
    return <HomePage />
  }

  const profile = await getProfile()
  const { tab } = await searchParams
  const initialTab = STUDIO_TAB_IDS.has(tab as StudioTab)
    ? (tab as StudioTab)
    : 'basics'
  return <StudioClient initialProfile={profile} initialTab={initialTab} />
}
