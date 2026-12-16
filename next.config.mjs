import { initOpenNextCloudflareForDev } from '@opennextjs/cloudflare'

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true,
  },
}

export default nextConfig

// Permite usar recursos do Cloudflare durante o `npm run dev`
initOpenNextCloudflareForDev()
