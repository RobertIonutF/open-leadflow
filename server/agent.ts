import { randomUUID } from 'node:crypto'
import { audit } from './audit'
import { evaluateCompliance, maySendAutomatically } from './compliance'
import type { Disposition, LeadSubmission, QualificationResult, Tenant } from './domain'
import { scoreLead } from './scoring'

function ownerForLead(tenant: Tenant, lead: LeadSubmission): string {
  if (/201|1000|enterprise/i.test(`${lead.companySize} ${lead.message}`)) {
    return tenant.owners.find((owner) => owner.segment === 'enterprise')?.name ?? tenant.owners[0].name
  }

  return tenant.owners[0].name
}

function dispositionFor({
  lead,
  leadScore,
  complianceFlags,
  tenant,
}: {
  lead: LeadSubmission
  leadScore: number
  complianceFlags: string[]
  tenant: Tenant
}): Disposition {
  if (!maySendAutomatically(complianceFlags)) return 'human_review'
  if (leadScore < 25) return 'disqualify'
  if (leadScore < 58) return 'nurture'
  if (lead.requestedMeeting && leadScore >= tenant.minimumAutoBookScore) return 'book_now'
  return 'human_review'
}

function draftReply(lead: LeadSubmission, recommendedOwner: string): string {
  return [
    `Hi ${lead.fullName.split(' ')[0]},`,
    '',
    `Thanks for reaching out about ${lead.serviceInterest.toLowerCase()} at ${lead.company}.`,
    `Based on your ${lead.timeline.toLowerCase()} timeline, ${recommendedOwner} can help map the qualification and booking workflow with you.`,
    'Would one of the proposed times work for a short discovery call?',
  ].join('\n')
}

export function qualifyLead(lead: LeadSubmission, tenant: Tenant): QualificationResult {
  const scored = scoreLead(lead, tenant)
  const complianceFlags = evaluateCompliance(lead, tenant)
  const disposition = dispositionFor({
    lead,
    leadScore: scored.leadScore,
    complianceFlags,
    tenant,
  })
  const recommendedOwner = ownerForLead(tenant, lead)
  const humanReviewRequired = disposition === 'human_review' || complianceFlags.length > 0
  const calendarAction = disposition === 'book_now' ? 'propose_slots' : 'none'
  const recommendedNextStep =
    disposition === 'book_now'
      ? 'Propose the earliest qualified discovery slots and create a HubSpot note with the evidence.'
      : disposition === 'nurture'
        ? 'Add to a low-pressure nurture sequence and ask one clarifying qualification question.'
        : disposition === 'disqualify'
          ? 'Do not route to sales yet; store the record for analytics and source tracking.'
          : 'Send to human review before any outbound message or booking action.'

  return {
    id: randomUUID(),
    lead,
    tenantSlug: tenant.slug,
    createdAt: new Date().toISOString(),
    icpFit: scored.icpFit,
    urgency: scored.urgency,
    leadScore: scored.leadScore,
    disposition,
    recommendedOwner,
    recommendedNextStep,
    replyDraft: draftReply(lead, recommendedOwner),
    calendarAction,
    confidence: complianceFlags.length > 0 ? 3 : disposition === 'book_now' ? 5 : 4,
    evidence: scored.evidence,
    complianceFlags,
    humanReviewRequired,
    proposedSlots: [],
    auditTrail: [
      audit('system', 'lead_received', `Inbound lead submitted by ${lead.fullName} from ${lead.company}.`),
      audit(
        'agent',
        'lead_qualified',
        `Scored ${scored.leadScore}/100 with ${scored.icpFit} ICP fit and ${scored.urgency} urgency.`,
      ),
    ],
  }
}
