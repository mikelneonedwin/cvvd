'use client'

import { useMutation, useQuery } from '@tanstack/react-query'
import { Star } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useProfile } from '../context/ProfileContext'
import { REPO_URL } from '../lib/githubRepo.shared'
import { isHosted } from '../lib/runtime'
import { trpc, trpcClient } from '../trpc/client'
import { GitHubIcon } from './CvvdIcons'

type RepoStatus = {
  stars: number
  starred: boolean
}

async function fetchHostedRepoStatus(): Promise<RepoStatus> {
  const res = await fetch('https://api.github.com/repos/mikelneonedwin/cvvd', {
    headers: { Accept: 'application/vnd.github+json' },
  })
  if (!res.ok) {
    throw new Error('Failed to load repository stars')
  }
  const data = (await res.json()) as { stargazers_count?: number }
  return {
    stars:
      typeof data.stargazers_count === 'number' ? data.stargazers_count : 0,
    starred: true,
  }
}

export function RepoStarControl() {
  const { showToast } = useProfile()
  const [hostedStatus, setHostedStatus] = useState<RepoStatus | null>(null)

  const localQuery = useQuery({
    ...trpc.repo.status.queryOptions(),
    enabled: !isHosted,
    staleTime: 60_000,
  })

  useEffect(() => {
    if (!isHosted) return
    let cancelled = false
    void fetchHostedRepoStatus()
      .then((status) => {
        if (!cancelled) setHostedStatus(status)
      })
      .catch(() => {
        // Ignore public API failures; keep the control usable as a link.
      })
    return () => {
      cancelled = true
    }
  }, [])

  const setStarredMutation = useMutation({
    mutationFn: async (starred: boolean) =>
      trpcClient.repo.setStarred.mutate({ starred }),
    onSuccess: (status) => {
      localQuery.refetch()
      showToast(status.starred ? 'Starred on GitHub' : 'Star removed on GitHub')
    },
    onError: (error) => {
      showToast(
        error instanceof Error ? error.message : 'Could not update star',
      )
    },
  })

  const status = isHosted ? hostedStatus : localQuery.data
  const ghAvailable = !isHosted && localQuery.data?.ghAvailable === true
  const starsLabel = isHosted
    ? status
      ? String(status.stars)
      : '-'
    : ghAvailable && status
      ? String(status.stars)
      : '-'
  const starred = isHosted ? true : Boolean(status?.starred)

  const handleStarClick = () => {
    if (isHosted) {
      window.open(REPO_URL, '_blank', 'noopener,noreferrer')
      return
    }

    if (localQuery.data?.ghAvailable === false) {
      void trpcClient.repo.ensureLicense.mutate().catch(() => undefined)
      window.open(REPO_URL, '_blank', 'noopener,noreferrer')
      return
    }

    const nextStarred = !starred
    const confirmed = window.confirm(
      nextStarred
        ? 'Star mikelneonedwin/cvvd on GitHub using your GitHub CLI?'
        : 'Remove your star from mikelneonedwin/cvvd using your GitHub CLI?',
    )
    if (!confirmed) return
    setStarredMutation.mutate(nextStarred)
  }

  return (
    <div className="inline-flex items-center rounded-xl border border-[var(--secondaryBorderColor)] bg-[var(--backgroundColor)] overflow-hidden">
      <a
        href={REPO_URL}
        target="_blank"
        rel="noopener noreferrer"
        title="Open GitHub repository"
        aria-label="Open GitHub repository"
        className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] px-3 text-[var(--grey2)] hover:text-[var(--grey1)] hover:bg-[var(--grey5)] transition-colors"
      >
        <GitHubIcon className="w-4 h-4" />
      </a>
      <div className="w-px self-stretch bg-[var(--secondaryBorderColor)]" />
      <button
        type="button"
        onClick={handleStarClick}
        disabled={setStarredMutation.isPending}
        title={starred ? 'Starred on GitHub' : 'Star on GitHub'}
        aria-label={starred ? 'Unstar repository' : 'Star repository'}
        className="inline-flex items-center gap-2 min-h-[40px] px-3 text-[var(--grey2)] hover:text-[var(--grey1)] hover:bg-[var(--grey5)] transition-colors cursor-pointer disabled:opacity-60"
      >
        <Star
          className={`h-4 w-4 shrink-0 ${starred ? 'fill-current text-[var(--grey1)]' : ''}`}
        />
        <span className="text-sm font-semibold leading-4 tabular-nums">
          {starsLabel}
        </span>
      </button>
    </div>
  )
}
