import { PDFDict, PDFDocument, PDFHexString, PDFName } from 'pdf-lib'
import { normalizeProfile } from './profileNormalize'
import { userProfileSchema } from './profileSchema'
import type { UserProfile } from '../types/profile'

const PROFILE_KEY = 'CvvdProfile'
const PROFILE_PREFIX = 'cvvd-profile-v1:'

export async function embedProfileInPdf(
  pdfBytes: Uint8Array,
  profile: UserProfile,
): Promise<Uint8Array> {
  const doc = await PDFDocument.load(pdfBytes)
  const payload =
    PROFILE_PREFIX +
    Buffer.from(JSON.stringify(profile), 'utf8').toString('base64url')
  const infoRef = doc.context.trailerInfo.Info
  const infoDict =
    infoRef instanceof PDFDict ? infoRef : doc.context.lookup(infoRef, PDFDict)

  if (infoDict instanceof PDFDict) {
    infoDict.set(PDFName.of(PROFILE_KEY), PDFHexString.fromText(payload))
  }

  doc.setProducer('Cvvd')
  doc.setCreator('Cvvd')
  return doc.save()
}

export async function extractProfileFromPdf(
  pdfBytes: Uint8Array,
): Promise<UserProfile | null> {
  const doc = await PDFDocument.load(pdfBytes, { ignoreEncryption: true })
  const infoRef = doc.context.trailerInfo.Info
  const infoDict =
    infoRef instanceof PDFDict ? infoRef : doc.context.lookup(infoRef, PDFDict)

  if (!(infoDict instanceof PDFDict)) return null
  const value = infoDict.lookup(PDFName.of(PROFILE_KEY))
  if (!(value instanceof PDFHexString)) return null

  const decoded = value.decodeText()
  if (!decoded.startsWith(PROFILE_PREFIX)) return null

  const json = Buffer.from(
    decoded.slice(PROFILE_PREFIX.length),
    'base64url',
  ).toString('utf8')
  const parsed = JSON.parse(json) as unknown
  const normalized = normalizeProfile(parsed)
  const result = userProfileSchema.safeParse(normalized)
  if (!result.success) return null
  return result.data
}
