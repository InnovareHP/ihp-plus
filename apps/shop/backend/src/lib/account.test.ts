import { describe, expect, it, vi } from 'vitest'
import type { MedusaContainer } from '@medusajs/framework/types'
const removeAccount = vi.hoisted(() => vi.fn(async () => ({ result: 'cus_1' })))
vi.mock('@medusajs/medusa/core-flows', () => ({
  removeCustomerAccountWorkflow: () => ({ run: removeAccount }),
}))

const {
  accountClosedEmail,
  accountClosedStaffEmail,
  changeCustomerPassword,
  passwordChangedEmail,
  passwordResetEmail,
  resetPasswordUrl,
  closeCustomerAccount,
  welcomeEmail,
} = await import('./account')

// The account's real password; authenticate succeeds only for it, like Medusa's emailpass.
function container({
  password = 'old-pass',
  updateOk = true,
  openOrders = [] as { display_id: number }[],
} = {}) {
  const auth = {
    authenticate: vi.fn(async (_provider: string, input: { body: { password: string } }) => ({
      success: input.body.password === password,
    })),
    updateProvider: vi.fn(async () => ({ success: updateOk })),
  }
  const customers = { retrieveCustomer: vi.fn(async () => ({ email: 'ana@example.com' })) }
  const query = { graph: vi.fn(async () => ({ data: openOrders })) }
  const resolve = (key: string) => (key === 'auth' ? auth : key === 'query' ? query : customers)
  return { auth, query, scope: { resolve } as unknown as MedusaContainer }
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

describe('closeCustomerAccount', () => {
  it('closes the account once the password checks out', async () => {
    removeAccount.mockClear()
    const { query, scope } = container()
    expect(await closeCustomerAccount(scope, 'cus_1', 'old-pass')).toEqual({
      error: null,
      email: 'ana@example.com',
    })
    expect(query.graph).toHaveBeenCalledWith(
      expect.objectContaining({
        entity: 'order',
        filters: { customer_id: 'cus_1', status: ['pending', 'requires_action'] },
      }),
    )
    expect(removeAccount).toHaveBeenCalledWith({ input: { customerId: 'cus_1' } })
  })

  it('refuses a wrong password without closing anything', async () => {
    removeAccount.mockClear()
    const { scope } = container()
    expect(await closeCustomerAccount(scope, 'cus_1', 'guess')).toEqual({
      error: 'Your password is not right.',
    })
    expect(removeAccount).not.toHaveBeenCalled()
  })

  it('keeps the account while an order is still being made or shipped', async () => {
    removeAccount.mockClear()
    const one = container({ openOrders: [{ display_id: 10 }] })
    expect((await closeCustomerAccount(one.scope, 'cus_1', 'old-pass')).error).toBe(
      "Order #10 is still in progress. You can close your account once it is delivered, or email us and we'll help.",
    )
    const two = container({ openOrders: [{ display_id: 10 }, { display_id: 12 }] })
    expect((await closeCustomerAccount(two.scope, 'cus_1', 'old-pass')).error).toMatch(
      /^Orders #10, #12 are still in progress\. .* once they are delivered/,
    )
    expect(removeAccount).not.toHaveBeenCalled()
  })
})

describe('account closed emails', () => {
  it('tells the customer what went and what stays', () => {
    const email = accountClosedEmail('ana@example.com')
    expect(email.to).toBe('ana@example.com')
    expect(email.subject).toBe('Your IHP+ Print Shop account is closed')
    expect(email.text).toMatch(/keep your past orders and invoices/)
  })

  it("points staff at the customer's orders", () => {
    const email = accountClosedStaffEmail(
      'shop@example.com',
      'ana+test@example.com',
      new Date('2026-12-16T09:30:00Z'),
    )
    expect(email.to).toBe('shop@example.com')
    expect(email.subject).toBe('Shop account closed: ana+test@example.com')
    expect(email.text).toMatch(/on Dec 16, 2026, 9:30 AM UTC/)
    expect(email.text).toMatch(/shop\/orders\?search=ana%2Btest%40example\.com/)
  })
})
