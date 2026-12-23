import { defineConfig } from '@medusajs/framework/utils'
import { s3Uploads } from './src/lib/uploads'

const uploads = s3Uploads()

// With the public default anyone could sign session cookies, so the live server refuses to start
// without real secrets; the Docker build stage has no NODE_ENV and still loads this file.
function secret(name: 'SHOP_JWT_SECRET' | 'SHOP_COOKIE_SECRET') {
  const value = process.env[name]
  if (value) return value
  if (process.env.NODE_ENV === 'production') throw new Error(`${name} must be set in production.`)
  return 'supersecret'
}

// Env comes from the repo-root .env (dotenv in the root scripts), so every name is SHOP_-prefixed
// to stay clear of the portal's DATABASE_URL and friends.
module.exports = defineConfig({
  projectConfig: {
    databaseUrl: process.env.SHOP_DATABASE_URL,
    http: {
      // || not ??: an empty value would allow no origin and silently block every browser upload.
      storeCors: process.env.SHOP_STORE_CORS || 'http://localhost:8000',
      // The portal calls the admin API server-to-server, so no browser origin needs admin CORS.
      adminCors: '',
      authCors: process.env.SHOP_STORE_CORS || 'http://localhost:8000',
      jwtSecret: secret('SHOP_JWT_SECRET'),
      cookieSecret: secret('SHOP_COOKIE_SECRET'),
    },
  },
  // The portal is the admin UI, signed in through Better Auth, so Medusa's own dashboard and login stay off.
  admin: { disable: true },
  modules: [
    { resolve: './src/modules/resolutions' },
    { resolve: './src/modules/reviews' },
    { resolve: './src/modules/suppliers' },
    {
      resolve: '@medusajs/medusa/fulfillment',
      options: {
        providers: [
          { resolve: '@medusajs/medusa/fulfillment-manual', id: 'manual' },
          // Calculates US shipping from the rates the portal's shop settings save.
          { resolve: './src/modules/ihp-shipping', id: 'ihp' },
        ],
      },
    },
    {
      resolve: '@medusajs/medusa/file',
      options: {
        providers: [
          uploads
            ? {
                resolve: '@medusajs/medusa/file-s3',
                id: 's3',
                options: {
                  bucket: uploads.bucket,
                  region: uploads.region,
                  ...(uploads.keys
                    ? {
                        access_key_id: uploads.keys.accessKeyId,
                        secret_access_key: uploads.keys.secretAccessKey,
                      }
                    : { authentication_method: 's3-iam-role' }),
                  endpoint: uploads.endpoint,
                  file_url: uploads.fileUrl,
                  // New buckets refuse ACLs; a bucket policy grants public read instead.
                  acl: false,
                  // MinIO only answers path-style requests.
                  additional_client_config: { forcePathStyle: Boolean(uploads.endpoint) },
                },
              }
            : {
                resolve: '@medusajs/medusa/file-local',
                id: 'local',
                // Image links are built from this; Medusa's default assumes port 9000, the S3 container here.
                options: {
                  backend_url: `${process.env.SHOP_PUBLIC_URL ?? 'http://localhost:9100'}/static`,
                },
              },
        ],
      },
    },
    ...(process.env.SHOP_STRIPE_SECRET_KEY
      ? [
          {
            resolve: '@medusajs/medusa/payment',
            options: {
              providers: [
                {
                  resolve: '@medusajs/medusa/payment-stripe',
                  id: 'stripe',
                  options: {
                    apiKey: process.env.SHOP_STRIPE_SECRET_KEY,
                    webhookSecret: process.env.SHOP_STRIPE_WEBHOOK_SECRET,
                    // Same pin as the portal's lib/stripe.ts, so both read one response shape.
                    apiVersion: '2026-08-26.dahlia',
                    capture: true,
                    automaticPaymentMethods: true,
                  },
                },
              ],
            },
          },
        ]
      : []),
  ],
})
