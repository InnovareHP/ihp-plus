import { describe, expect, it } from 'vitest'
import { render } from '@/test/render'
import { EmailText } from './email-text'

describe('EmailText', () => {
  it('offers a line break before the @ and keeps the address whole', () => {
    const { container } = render(<EmailText email="ada@example.com" />)

    expect(container).toHaveTextContent('ada@example.com')
    expect(container.querySelector('wbr')?.nextSibling?.textContent).toBe('@example.com')
  })

  it('leaves text without an @ alone', () => {
    const { container } = render(<EmailText email="nobody" />)

    expect(container.querySelector('wbr')).toBeNull()
  })
})
