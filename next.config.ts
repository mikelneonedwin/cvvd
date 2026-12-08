import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  serverExternalPackages: ['playwright'],
  distDir: process.env.NEXT_DIST_DIR || '.next',
  env: {
    NEXT_PUBLIC_HOSTED:
      process.env.VERCEL === '1' && process.env.NODE_ENV === 'production'
        ? '1'
        : '0',
  },
}

export default nextConfig
