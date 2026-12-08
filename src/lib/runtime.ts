export const isHosted = process.env.NEXT_PUBLIC_HOSTED === '1'

export const isHostedRuntime =
  process.env.VERCEL === '1' && process.env.NODE_ENV === 'production'
