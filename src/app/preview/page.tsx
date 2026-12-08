import { getProfile } from '../../lib/profileStore'
import { PreviewClient } from './preview-client'

export const dynamic = 'force-dynamic'

export default async function PreviewPage() {
  const profile = await getProfile()
  return <PreviewClient initialProfile={profile} />
}
