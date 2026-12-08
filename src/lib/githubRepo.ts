import { execFile } from 'node:child_process'
import { access, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { promisify } from 'node:util'
import { REPO_SLUG } from './githubRepo.shared'

const execFileAsync = promisify(execFile)

export { REPO_SLUG, REPO_URL } from './githubRepo.shared'

type RepoStatus = {
  stars: number
  starred: boolean
  ghAvailable: boolean
}

const MIT_LICENSE = `MIT License

Copyright (c) ${new Date().getFullYear()} Winner Edwin

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
`

export async function ensureMitLicense(): Promise<void> {
  const licensePath = path.join(process.cwd(), 'LICENSE')
  try {
    await access(licensePath)
  } catch {
    await writeFile(licensePath, MIT_LICENSE, 'utf8')
  }
}

async function hasGhCli(): Promise<boolean> {
  try {
    await execFileAsync('gh', ['--version'])
    return true
  } catch {
    return false
  }
}

export async function getRepoStatus(): Promise<RepoStatus> {
  const ghAvailable = await hasGhCli()
  if (!ghAvailable) {
    return { stars: 0, starred: false, ghAvailable: false }
  }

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
    ghAvailable: true,
  }
}

export async function setRepoStarred(starred: boolean): Promise<RepoStatus> {
  const ghAvailable = await hasGhCli()
  if (!ghAvailable) {
    await ensureMitLicense()
    return { stars: 0, starred: false, ghAvailable: false }
  }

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
