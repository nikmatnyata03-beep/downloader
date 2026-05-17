/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Paksa semua API route jadi dynamic (tidak di-cache)
  experimental: {
    serverComponentsExternalPackages: [],
  },
}
module.exports = nextConfig
