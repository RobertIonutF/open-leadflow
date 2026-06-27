export type LeadRegion = 'US' | 'EU' | 'Other'

export type LeadSubmission = {
  fullName: string
  email: string
  company: string
  website?: string
  region: LeadRegion
  consentToContact: boolean
  companySize: string
  serviceInterest: string
  budgetRange: string
  timeline: string
  requestedMeeting: boolean
  message: string
}

export type AuditEvent = {
  id: string
  at: string
  actor: 'system' | 'agent' | 'human' | 'adapter'
  action: string
  details: string
}

export type QualificationResult = {
  id: string
  lead: LeadSubmission
  createdAt: string
  icpFit: 'high' | 'medium' | 'low'
  urgency: 'high' | 'medium' | 'low'
  leadScore: number
  disposition: 'book_now' | 'booked' | 'human_review' | 'nurture' | 'disqualify'
  recommendedOwner: string
  recommendedNextStep: string
  replyDraft: string
  calendarAction: 'booked' | 'propose_slots' | 'none'
  confidence: number
  evidence: string[]
  complianceFlags: string[]
  humanReviewRequired: boolean
  proposedSlots: string[]
  booking?: {
    slot: string
    calendarEventId: string
  }
  auditTrail: AuditEvent[]
}

export type TenantSummary = {
  slug: string
  name: string
  autoBookQualifiedInbound: boolean
  offerings: string[]
  owners: Array<{ id: string; name: string; segment: string }>
  integrations: Array<{
    name: string
    mode: 'mock' | 'live'
    status: 'connected' | 'not_configured'
  }>
}
