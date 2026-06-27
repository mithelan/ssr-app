/** @type {import('next').NextConfig} */
const nextConfig = {
  // Forces dynamic rendering (SSR) — no static caching
  // Individual routes control their own caching via fetch options
}

module.exports = nextConfig
