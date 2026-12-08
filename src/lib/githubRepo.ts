import { execFile } from 'node:child_process'
import { promisify } from 'node:util'

const execFileAsync = promisify(execFile)

import { REPO_SLUG } from './githubRepo.shared'

export { REPO_SLUG, REPO_URL } from './githubRepo.shared'

type RepoStatus = {
  stars: number
  starred: boolean
}

export async function getRepoStatus(): Promise<RepoStatus> {
  const [repoResult, starredResult] = await Promise.all([
    execFileAsync('gh', [
      'api',
      `repos/${REPO_SLUG}`,
      '--jq',
      '.stargazers_count',
    ]),
    execFileAsync('gh', ['api', `user/starred/${REPO_SLUG}`], {
      encoding: 'utf8',
    }).then(
      () => ({ starred: true }),
      (error: unknown) => {
        const code =
          error && typeof error === 'object' && 'code' in error
            ? Number((error as { code?: unknown }).code)
            : undefined
        const stderr =
          error && typeof error === 'object' && 'stderr' in error
            ? String((error as { stderr?: unknown }).stderr ?? '')
            : ''
        if (code === 1 || stderr.includes('404')) {
          return { starred: false }
        }
        throw error
      },
    ),
  ])

  const stars = Number(String(repoResult.stdout).trim())
  return {
    stars: Number.isFinite(stars) ? stars : 0,
    starred: starredResult.starred,
  }
}

export async function setRepoStarred(starred: boolean): Promise<RepoStatus> {
  if (starred) {
    await execFileAsync('gh', ['api', '-X', 'PUT', `user/starred/${REPO_SLUG}`])
  } else {
    await execFileAsync('gh', [
      'api',
      '-X',
      'DELETE',
      `user/starred/${REPO_SLUG}`,
    ])
  }
  return getRepoStatus()
}
