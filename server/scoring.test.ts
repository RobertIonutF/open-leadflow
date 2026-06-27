import { describe, expect, it } from 'vitest'
import { qualifyLead } from './agent'
import { scoreLead } from './scoring'
import { highIntentLead, testTenant } from './testFixtures'

describe('lead scoring', () => {
  it('scores high-intent inbound leads as eligible for booking', () => {
    const scored = scoreLead(highIntentLead, testTenant)
    const result = qualifyLead(highIntentLead, testTenant)

    expect(scored.icpFit).toBe('high')
    expect(scored.urgency).toBe('high')
    expect(result.leadScore).toBeGreaterThanOrEqual(testTenant.minimumAutoBookScore)
    expect(result.disposition).toBe('book_now')
    expect(result.humanReviewRequired).toBe(false)
    expect(result.evidence).toEqual(expect.arrayContaining([expect.stringContaining('Service interest matches')]))
  })

  it('routes weak or exploratory leads to nurture instead of sales', () => {
    const result = qualifyLead(
      {
        ...highIntentLead,
        requestedMeeting: false,
        companySize: '1-10',
        budgetRange: 'Under EUR 3k',
        timeline: 'Exploring',
        message: 'I am browsing options and may need help later.',
      },
      testTenant,
    )

    expect(result.disposition).toBe('nurture')
    expect(result.leadScore).toBeLessThan(58)
  })
})
