import { initialProfile } from '../data/initialProfile'
import type { UserProfile } from '../types/profile'

export function normalizeProfile(value: unknown): UserProfile {
  const data =
    value && typeof value === 'object' ? (value as Partial<UserProfile>) : {}

  return {
    ...initialProfile,
    ...data,
    basics: {
      ...initialProfile.basics,
      ...(data.basics ?? {}),
      status: {
        ...initialProfile.basics.status,
        ...(data.basics?.status ?? {}),
      },
      links: Array.isArray(data.basics?.links)
        ? data.basics!.links
        : initialProfile.basics.links,
    },
    experience: Array.isArray(data.experience)
      ? data.experience
      : initialProfile.experience,
    projects: Array.isArray(data.projects)
      ? data.projects
      : initialProfile.projects,
    writing: Array.isArray(data.writing)
      ? data.writing
      : initialProfile.writing,
    education: Array.isArray(data.education)
      ? data.education
      : initialProfile.education,
    skillCategories: Array.isArray(data.skillCategories)
      ? data.skillCategories
      : initialProfile.skillCategories,
    sectionVisibility: {
      ...initialProfile.sectionVisibility,
      ...(data.sectionVisibility ?? {}),
    },
    printSettings: {
      ...initialProfile.printSettings,
      ...(data.printSettings ?? {}),
    },
  }
}
