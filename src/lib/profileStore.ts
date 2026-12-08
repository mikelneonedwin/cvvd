import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { parse, stringify } from 'yaml'
import { z } from 'zod'
import { initialProfile } from '../data/initialProfile'
import { userProfileSchema } from './profileSchema'
import { normalizeProfile } from './profileNormalize'
import type { UserProfile } from '../types/profile'
import { isHostedRuntime } from './runtime'

const DATA_DIR = path.join(process.cwd(), 'data')
const PROFILE_PATH = path.join(DATA_DIR, 'profile.yaml')
const SCHEMA_PATH = path.join(DATA_DIR, 'profile.schema.json')

export async function isProfileEmpty(): Promise<boolean> {
  if (isHostedRuntime) return false
  try {
    const raw = await readFile(PROFILE_PATH, 'utf8')
    if (!raw.trim()) return true
    const parsed = parse(raw)
    const normalized = normalizeProfile(parsed)
    return JSON.stringify(normalized) === JSON.stringify(initialProfile)
  } catch (error) {
    const code =
      error && typeof error === 'object' && 'code' in error
        ? String((error as { code?: unknown }).code)
        : ''
    if (code === 'ENOENT') return true
    return false
  }
}

async function ensureProfileSchema() {
  try {
    await readFile(SCHEMA_PATH, 'utf8')
  } catch {
    const schema = z.toJSONSchema(userProfileSchema, {
      target: 'draft-2020-12',
    })
    await writeFile(SCHEMA_PATH, JSON.stringify(schema, null, 2) + '\n', 'utf8')
  }
}

export async function getProfile(): Promise<UserProfile> {
  if (isHostedRuntime) {
    return initialProfile
  }

  try {
    const raw = await readFile(PROFILE_PATH, 'utf8')
    const parsed = parse(raw)
    return normalizeProfile(parsed)
  } catch (error) {
    const code =
      error && typeof error === 'object' && 'code' in error
        ? String((error as { code?: unknown }).code)
        : ''
    if (code === 'ENOENT') {
      await saveProfile(initialProfile)
      return initialProfile
    }
    throw error
  }
}

export async function saveProfile(profile: UserProfile): Promise<void> {
  if (isHostedRuntime) {
    return
  }

  await mkdir(DATA_DIR, { recursive: true })
  await ensureProfileSchema()
  const yaml = stringify(profile, { lineWidth: 0 })
  const content = `# yaml-language-server: $schema=./profile.schema.json\n${yaml}`
  await writeFile(PROFILE_PATH, content, 'utf8')
}
