import { rateLimiter } from './rate-limit'

// About a dozen addresses per visitor every ten minutes, typing included.
export const lookupsPerVisitor = rateLimiter({ windowMs: 10 * 60 * 1000, max: 100 })

// A ceiling on the whole shop's daily lookups, so a bot spread over many addresses cannot run up the bill.
export const lookupsPerDay = rateLimiter({ windowMs: 24 * 60 * 60 * 1000, max: 5000 })

/** Counts one lookup against both limits; false means the shop answers with no suggestions. */
export const withinLookupLimits = (ip: string) => lookupsPerVisitor(ip) && lookupsPerDay('shop')
