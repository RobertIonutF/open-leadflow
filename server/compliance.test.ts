import { describe, expect, it } from 'vitest'
import { evaluateCompliance, maySendAutomatically } from './compliance'
import { highIntentLead, testTenant } from './testFixtures'

describe('compliance guardrails', () => {
  it('blocks EU leads without contact consent from automatic sends', () => {
    const flags = evaluateCompliance({ ...highIntentLead, consentToContact: false }, testTenant)

    expect(flags).toContain('missing_eu_contact_consent')
    expect(maySendAutomatically(flags)).toBe(false)
  })

  it('honors suppression lists before any automation', () => {
    const flags = evaluateCompliance({ ...highIntentLead, email: 'blocked@example.com' }, testTenant)

    expect(flags).toContain('email_on_suppression_list')
    expect(maySendAutomatically(flags)).toBe(false)
  })
})
