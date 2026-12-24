import type { NextConfig } from 'next'
import path from 'node:path'

const config: NextConfig = {
  // Other projects sit beside this one with their own lockfiles; pin the root here.
  turbopack: { root: path.resolve(__dirname) },
  // The addresses of the old site keep working.
  async redirects() {
    return [
      { source: '/skills', destination: '/process', permanent: false },
      { source: '/blog', destination: '/work', permanent: false },
    ]
  },
}

export default config
