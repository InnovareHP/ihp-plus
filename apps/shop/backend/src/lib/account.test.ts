import { describe, expect, it, vi } from 'vitest'
import type { MedusaContainer } from '@medusajs/framework/types'
import { changeCustomerPassword, passwordResetEmail, resetPasswordUrl } from './account'

function container({ passwordOk = true, updateOk = true } = {}) {
  const auth = {
    authenticate: vi.fn(async () => ({ success: passwordOk })),
    updateProvider: vi.fn(async () => ({ success: updateOk })),
  }
  const customers = { retrieveCustomer: vi.fn(async () => ({ email: 'ana@example.com' })) }
  const resolve = (key: string) => (key === 'auth' ? auth : customers)
  return { auth, scope: { resolve } as unknown as MedusaContainer }
}

describe('changeCustomerPassword', () => {
  it('sets the new password once the current one checks out', async () => {
    const { auth, scope } = container()
    expect(await changeCustomerPassword(scope, 'cus_1', 'old-pass', 'new-password')).toBe(null)
    expect(auth.authenticate).toHaveBeenCalledWith('emailpass', {
      body: { email: 'ana@example.com', password: 'old-pass' },
    })
    expect(auth.updateProvider).toHaveBeenCalledWith('emailpass', {
      entity_id: 'ana@example.com',
      password: 'new-password',
    })
  })

  it('refuses a wrong current password without touching the account', async () => {
    const { auth, scope } = container({ passwordOk: false })
    expect(await changeCustomerPassword(scope, 'cus_1', 'guess', 'new-password')).toBe(
      'Your current password is not right.',
    )
    expect(auth.updateProvider).not.toHaveBeenCalled()
  })

  it('refuses a short new password before checking anything', async () => {
    const { auth, scope } = container()
    expect(await changeCustomerPassword(scope, 'cus_1', 'old-pass', 'short')).toMatch(/at least 8/)
    expect(auth.authenticate).not.toHaveBeenCalled()
  })

  it('says so when the update itself fails', async () => {
    const { scope } = container({ updateOk: false })
    expect(await changeCustomerPassword(scope, 'cus_1', 'old-pass', 'new-password')).toMatch(
      /couldn't change/,
    )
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
