import { getProfile } from '../../lib/profileStore'
import { StudioClient } from '../studio-client'
import { STUDIO_TABS, type StudioTab } from '../../types/studioTabs'

export const dynamic = 'force-dynamic'

const STUDIO_TAB_IDS = new Set<StudioTab>(STUDIO_TABS.map((tab) => tab.id))

export default async function StudioPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>
}) {
  const profile = await getProfile()
  const { tab } = await searchParams
  const initialTab = STUDIO_TAB_IDS.has(tab as StudioTab)
    ? (tab as StudioTab)
    : 'basics'
  return <StudioClient initialProfile={profile} initialTab={initialTab} />
}
