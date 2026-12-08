import { describe, expect, test } from 'bun:test'
import { PDFDocument } from 'pdf-lib'
import { initialProfile } from '../data/initialProfile'
import { embedProfileInPdf, extractProfileFromPdf } from './pdfProfile'
import type { UserProfile } from '../types/profile'

async function makeBlankPdf(): Promise<Uint8Array> {
  const doc = await PDFDocument.create()
  doc.addPage([595, 842])
  return doc.save()
}

describe('Cvvd PDF profile reversibility', () => {
  test('round-trips a profile through PDF metadata', async () => {
    const profile: UserProfile = {
      ...initialProfile,
      basics: {
        ...initialProfile.basics,
        name: 'Jane Doe',
        headline: 'Software Engineer',
        summary: 'Builds useful things.',
      },
    }

    const pdf = await makeBlankPdf()
    const stamped = await embedProfileInPdf(pdf, profile)
    const extracted = await extractProfileFromPdf(stamped)

    expect(extracted).not.toBeNull()
    expect(extracted).toEqual(profile)
  })

  test('returns null when a PDF has no Cvvd profile metadata', async () => {
    const pdf = await makeBlankPdf()
    const extracted = await extractProfileFromPdf(pdf)

    expect(extracted).toBeNull()
  })
})
