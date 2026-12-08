import { defineConfig } from '@medusajs/framework/utils'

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
      jwtSecret: process.env.SHOP_JWT_SECRET ?? 'supersecret',
      cookieSecret: process.env.SHOP_COOKIE_SECRET ?? 'supersecret',
    },
  },
  // The portal is the admin UI, signed in through Better Auth, so Medusa's own dashboard and login stay off.
  admin: { disable: true },
  modules: [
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
          {
            resolve: '@medusajs/medusa/file-local',
            id: 'local',
            // Image links are built from this; Medusa's default assumes port 9000, the S3 container here.
            // shortcut: files live on this server's disk, which Railway wipes on deploy; switch to file-s3 there.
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
