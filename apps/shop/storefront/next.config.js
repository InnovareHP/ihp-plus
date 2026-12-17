const checkEnvVariables = require("./check-env-variables")

checkEnvVariables()

/**
 * Medusa Cloud-related environment variables
 */
const BACKEND_HOSTNAME = process.env.MEDUSA_BACKEND_URL
  ? new URL(process.env.MEDUSA_BACKEND_URL).hostname
  : null
const S3_HOSTNAME = process.env.MEDUSA_CLOUD_S3_HOSTNAME
const S3_PATHNAME = process.env.MEDUSA_CLOUD_S3_PATHNAME

/**
 * @type {import('next').NextConfig}
 */
const nextConfig = {
  reactStrictMode: true,
  experimental: { serverActions: { bodySizeLimit: "8mb" } },
  // Artwork uploads go from the browser straight to the shop API, so the client needs its address.
  env: {
    NEXT_PUBLIC_MEDUSA_BACKEND_URL:
      process.env.MEDUSA_BACKEND_URL ?? "http://localhost:9100",
  },
  logging: {
    fetches: {
      fullUrl: true,
    },
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  images: {
    remotePatterns: [
      {
        protocol: "http",
        hostname: "localhost",
      },
      // Seeded catalog photos are linked from Pexels.
      {
        protocol: "https",
        hostname: "images.pexels.com",
      },
      // Uploads live in an S3 bucket in production, since Railway wipes the backend's disk.
      {
        protocol: "https",
        hostname: "*.s3.*.amazonaws.com",
      },
      // Images uploaded through the portal are served by the shop backend.
      ...(BACKEND_HOSTNAME ? [{ protocol: "https", hostname: BACKEND_HOSTNAME }] : []),
      {
        protocol: "https",
        hostname: "medusa-public-images.s3.eu-west-1.amazonaws.com",
      },
      {
        protocol: "https",
        hostname: "medusa-server-testing.s3.amazonaws.com",
      },
      {
        protocol: "https",
        hostname: "medusa-server-testing.s3.us-east-1.amazonaws.com",
      },
      ...(S3_HOSTNAME && S3_PATHNAME
        ? [
            {
              protocol: "https",
              hostname: S3_HOSTNAME,
              pathname: S3_PATHNAME,
            },
          ]
        : []),
    ],
  },
}

module.exports = nextConfig
