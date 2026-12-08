import { z } from 'zod'
import { publicProcedure, router } from './init'
import { userProfileSchema } from '../lib/profileSchema'
import { getProfile, isProfileEmpty, saveProfile } from '../lib/profileStore'
import { extractProfileFromPdf } from '../lib/pdfProfile'
import {
  ensureMitLicense,
  getRepoStatus,
  setRepoStarred,
} from '../lib/githubRepo'

export const appRouter = router({
  profile: router({
    get: publicProcedure.query(async () => {
      const profile = await getProfile()
      return { profile }
    }),

    update: publicProcedure
      .input(userProfileSchema)
      .mutation(async ({ input }) => {
        await saveProfile(input)
        return { success: true }
      }),

    uploadAvatar: publicProcedure
      .input(
        z.object({
          mimeType: z.string().default('image/png'),
          base64Data: z.string().min(10),
        }),
      )
      .mutation(async ({ input }) => {
        const dataUri = input.base64Data.startsWith('data:')
          ? input.base64Data
          : `data:${input.mimeType};base64,${input.base64Data}`

        const profile = await getProfile()
        await saveProfile({
          ...profile,
          basics: {
            ...profile.basics,
            avatarUrl: dataUri,
          },
        })

        return { avatarUrl: dataUri }
      }),

    importAvailability: publicProcedure.query(async () => {
      return { canImportPdf: await isProfileEmpty() }
    }),

    importFromPdf: publicProcedure
      .input(
        z.object({
          base64Data: z.string().min(10),
        }),
      )
      .mutation(async ({ input }) => {
        const canImport = await isProfileEmpty()
        if (!canImport) {
          throw new Error(
            'PDF import is only available when profile.yaml is missing or empty.',
          )
        }

        const pdfBytes = Uint8Array.from(
          Buffer.from(input.base64Data, 'base64'),
        )
        const profile = await extractProfileFromPdf(pdfBytes)
        if (!profile) {
          throw new Error(
            'This PDF does not contain Cvvd profile data. Export a PDF from Cvvd first.',
          )
        }

        await saveProfile(profile)
        return { profile }
      }),
  }),

  repo: router({
    status: publicProcedure.query(async () => {
      return getRepoStatus()
    }),
    ensureLicense: publicProcedure.mutation(async () => {
      await ensureMitLicense()
      return { ok: true }
    }),
    setStarred: publicProcedure
      .input(z.object({ starred: z.boolean() }))
      .mutation(async ({ input }) => {
        return setRepoStarred(input.starred)
      }),
  }),
})

export type AppRouter = typeof appRouter
