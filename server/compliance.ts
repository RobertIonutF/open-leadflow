import type { LeadSubmission, Tenant } from './domain'

export function evaluateCompliance(lead: LeadSubmission, tenant: Tenant): string[] {
  const flags: string[] = []
  const normalizedEmail = lead.email.toLowerCase()

  if (!tenant.supportedRegions.includes(lead.region)) {
    flags.push('unsupported_region')
  }

  if (lead.region === 'EU' && !lead.consentToContact) {
    flags.push('missing_eu_contact_consent')
  }

  if (!lead.consentToContact && lead.requestedMeeting) {
    flags.push('meeting_requested_without_contact_consent')
  }

  if (tenant.suppressionList.includes(normalizedEmail)) {
    flags.push('email_on_suppression_list')
  }

  return flags
}

export function maySendAutomatically(flags: string[]): boolean {
  const hardStopFlags = new Set([
    'missing_eu_contact_consent',
    'email_on_suppression_list',
    'unsupported_region',
  ])

  return flags.every((flag) => !hardStopFlags.has(flag))
}
