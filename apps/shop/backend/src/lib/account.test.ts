import { describe, expect, it, vi } from 'vitest'
import type { MedusaContainer } from '@medusajs/framework/types'
import {
  changeCustomerPassword,
  passwordChangedEmail,
  passwordResetEmail,
  resetPasswordUrl,
  welcomeEmail,
} from './account'

// The account's real password; authenticate succeeds only for it, like Medusa's emailpass.
function container({ password = 'old-pass', updateOk = true } = {}) {
  const auth = {
    authenticate: vi.fn(async (_provider: string, input: { body: { password: string } }) => ({
      success: input.body.password === password,
    })),
    updateProvider: vi.fn(async () => ({ success: updateOk })),
  }
  const customers = { retrieveCustomer: vi.fn(async () => ({ email: 'ana@example.com' })) }
  const resolve = (key: string) => (key === 'auth' ? auth : customers)
  return { auth, scope: { resolve } as unknown as MedusaContainer }
}

describe('changeCustomerPassword', () => {
  it('sets the new password once the current one checks out', async () => {
    const { auth, scope } = container()
    expect(await changeCustomerPassword(scope, 'cus_1', 'old-pass', 'new-password')).toEqual({
      error: null,
      email: 'ana@example.com',
      changed: true,
    })
    expect(auth.updateProvider).toHaveBeenCalledWith('emailpass', {
      entity_id: 'ana@example.com',
      password: 'new-password',
    })
  })

  it('refuses a wrong current password without touching the account', async () => {
    const { auth, scope } = container()
    expect(await changeCustomerPassword(scope, 'cus_1', 'guess', 'new-password')).toEqual({
      error: 'Your current password is not right.',
    })
    expect(auth.updateProvider).not.toHaveBeenCalled()
  })

  it('treats a repeated save as done once the new password already works', async () => {
    const { auth, scope } = container({ password: 'new-password' })
    expect(await changeCustomerPassword(scope, 'cus_1', 'old-pass', 'new-password')).toEqual({
      error: null,
      email: 'ana@example.com',
      changed: false,
    })
    expect(auth.updateProvider).not.toHaveBeenCalled()
  })

  it('refuses a short new password before checking anything', async () => {
    const { auth, scope } = container()
    const result = await changeCustomerPassword(scope, 'cus_1', 'old-pass', 'short')
    expect(result.error).toMatch(/at least 8/)
    expect(auth.authenticate).not.toHaveBeenCalled()
  })

  it('says so when the update itself fails', async () => {
    const { scope } = container({ updateOk: false })
    const result = await changeCustomerPassword(scope, 'cus_1', 'old-pass', 'new-password')
    expect(result.error).toMatch(/couldn't change/)
  })
})

describe('password reset email', () => {
  it('links to the storefront reset page with the token and email', () => {
    vi.stubEnv('SHOP_STOREFRONT_URL', 'https://shop.example.com/')
    const url = resetPasswordUrl('ana+print@example.com', 'tok.en', 'ph')
    expect(url).toBe(
      'https://shop.example.com/ph/reset-password?token=tok.en&email=ana%2Bprint%40example.com',
    )
    expect(resetPasswordUrl('a@b.co', 't', '../evil')).toContain('/us/reset-password?')
    vi.unstubAllEnvs()
  })

  it('escapes the address in the html and keeps it plain in the text', () => {
    const email = passwordResetEmail('<a>@example.com', 'https://shop.example.com/x?a=1&b=2')
    expect(email.to).toBe('<a>@example.com')
    expect(email.html).toContain('&lt;a&gt;@example.com')
    expect(email.html).toContain('href="https://shop.example.com/x?a=1&amp;b=2"')
    expect(email.text).toContain('<a>@example.com')
    expect(email.text).toContain('https://shop.example.com/x?a=1&b=2')
  })
})

describe('password changed email', () => {
  it('says when, in UTC, and points to the reset page', () => {
    vi.stubEnv('SHOP_STOREFRONT_URL', 'https://shop.example.com')
    const email = passwordChangedEmail('ana@example.com', new Date('2026-12-16T02:15:00Z'))
    expect(email.to).toBe('ana@example.com')
    expect(email.text).toContain('changed on Dec 16, 2026, 2:15 AM UTC')
    expect(email.text).toContain("If you didn't, reset your password now")
    expect(email.html).toContain('href="https://shop.example.com/us/reset-password"')
    vi.unstubAllEnvs()
  })
})

describe('welcome email', () => {
  it('greets by first name, escaped in the html', () => {
    const email = welcomeEmail('ana@example.com', ' <Ana> ')
    expect(email.text).toContain('Hi <Ana>, your IHP+ Print Shop account is ready.')
    expect(email.html).toContain('Hi &lt;Ana&gt;, your')
    expect(email.text).toContain('nothing prints until you approve it')
    expect(email.text).toMatch(/Ask for a quote: .*\/us\/quote/)
  })

  it('reads naturally without a name', () => {
    expect(welcomeEmail('ana@example.com', null).text).toMatch(/^Your IHP\+ Print Shop account/)
  })
})
