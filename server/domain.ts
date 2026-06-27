import { z } from 'zod'

export const leadRegionSchema = z.enum(['US', 'EU', 'Other'])

export const leadSubmissionSchema = z.object({
  fullName: z.string().min(2).max(120),
  email: z.email(),
  company: z.string().min(2).max(160),
  website: z.url().optional().or(z.literal('')),
  region: leadRegionSchema,
  consentToContact: z.boolean(),
  companySize: z.string().min(1),
  serviceInterest: z.string().min(2),
  budgetRange: z.string().min(1),
  timeline: z.string().min(1),
  requestedMeeting: z.boolean(),
  message: z.string().min(10).max(4000),
})

export type LeadSubmission = z.infer<typeof leadSubmissionSchema>
export type LeadRegion = z.infer<typeof leadRegionSchema>

export type FitLevel = 'high' | 'medium' | 'low'
export type Disposition = 'book_now' | 'booked' | 'human_review' | 'nurture' | 'disqualify'
export type CalendarAction = 'booked' | 'propose_slots' | 'none'

export type Tenant = {
  slug: string
  name: string
  autoBookQualifiedInbound: boolean
  minimumAutoBookScore: number
  supportedRegions: LeadRegion[]
  offerings: string[]
  owners: Array<{ id: string; name: string; email: string; segment: string }>
  suppressionList: string[]
  integrationModes: {
    hubspot: 'mock' | 'live'
    google: 'mock' | 'live'
    n8n: 'mock' | 'live'
    model: 'mock' | 'live'
  }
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
  tenantSlug: string
  createdAt: string
  icpFit: FitLevel
  urgency: FitLevel
  leadScore: number
  disposition: Disposition
  recommendedOwner: string
  recommendedNextStep: string
  replyDraft: string
  calendarAction: CalendarAction
  confidence: number
  evidence: string[]
  complianceFlags: string[]
  humanReviewRequired: boolean
  proposedSlots: string[]
  booking?: {
    slot: string
    calendarEventId: string
  }
  crm?: {
    contactId: string
    noteId: string
  }
  auditTrail: AuditEvent[]
}

export type CrmWrite = {
  contactId: string
  noteId: string
}

export type CalendarBooking = {
  slot: string
  calendarEventId: string
}
