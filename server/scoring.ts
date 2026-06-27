import type { FitLevel, LeadSubmission, Tenant } from './domain'

const urgentWords = /\b(immediately|urgent|asap|this month|next campaign|launch|deadline)\b/i
const revenueWords = /\b(enterprise|pipeline|demand|qualified|hubspot|booking|calendar|crm|routing)\b/i

function levelFromScore(score: number): FitLevel {
  if (score >= 62) return 'high'
  if (score >= 42) return 'medium'
  return 'low'
}

function companySizePoints(companySize: string): number {
  if (companySize.includes('1000')) return 22
  if (companySize.includes('201')) return 22
  if (companySize.includes('51')) return 18
  if (companySize.includes('11')) return 12
  return 4
}

function budgetPoints(budgetRange: string): number {
  if (budgetRange.includes('15k+')) return 18
  if (budgetRange.includes('8k')) return 15
  if (budgetRange.includes('3k')) return 8
  return 2
}

function timelinePoints(timeline: string): number {
  if (/immediately/i.test(timeline)) return 18
  if (/this month/i.test(timeline)) return 16
  if (/quarter/i.test(timeline)) return 9
  return 3
}

export type ScoreResult = {
  icpFit: FitLevel
  urgency: FitLevel
  leadScore: number
  evidence: string[]
}

export function scoreLead(lead: LeadSubmission, tenant: Tenant): ScoreResult {
  const offeringMatch = tenant.offerings.some(
    (offering) => offering.toLowerCase() === lead.serviceInterest.toLowerCase(),
  )
  const supportedRegion = tenant.supportedRegions.includes(lead.region)
  const messageHasRevenueSignal = revenueWords.test(lead.message)
  const urgentLanguage = urgentWords.test(`${lead.timeline} ${lead.message}`)

  const fitScore =
    (supportedRegion ? 18 : 0) +
    (offeringMatch ? 24 : 8) +
    companySizePoints(lead.companySize) +
    (messageHasRevenueSignal ? 16 : 5)

  const urgencyScore =
    timelinePoints(lead.timeline) +
    budgetPoints(lead.budgetRange) +
    (lead.requestedMeeting ? 15 : 0) +
    (urgentLanguage ? 14 : 0)

  const leadScore = Math.min(100, Math.round(fitScore * 0.58 + urgencyScore * 0.42))
  const evidence = [
    `${lead.region} lead ${supportedRegion ? 'matches' : 'does not match'} supported regions.`,
    offeringMatch
      ? `Service interest matches v1 offering: ${lead.serviceInterest}.`
      : `Service interest needs review: ${lead.serviceInterest}.`,
    `${lead.companySize} company size contributes to ICP fit.`,
    `${lead.timeline} timeline and ${lead.budgetRange} budget drive urgency.`,
  ]

  if (messageHasRevenueSignal) {
    evidence.push('Message mentions revenue workflow signals such as CRM, routing, or booking.')
  }

  if (lead.requestedMeeting) {
    evidence.push('Lead explicitly requested a meeting, so calendar action is eligible.')
  }

  return {
    icpFit: levelFromScore(fitScore),
    urgency: levelFromScore(urgencyScore),
    leadScore,
    evidence,
  }
}
