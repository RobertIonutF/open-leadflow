import type { LeadSubmission, Tenant } from './domain'

export const testTenant: Tenant = {
  slug: 'test-tenant',
  name: 'Test Tenant',
  autoBookQualifiedInbound: true,
  minimumAutoBookScore: 70,
  supportedRegions: ['US', 'EU'],
  offerings: ['Lead qualification sprint', 'Revenue workflow automation'],
  owners: [
    { id: 'owner-1', name: 'Alex Revenue', email: 'alex@example.com', segment: 'growth' },
    { id: 'owner-2', name: 'Dana Enterprise', email: 'dana@example.com', segment: 'enterprise' },
  ],
  suppressionList: ['blocked@example.com'],
  integrationModes: {
    hubspot: 'mock',
    google: 'mock',
    n8n: 'mock',
    model: 'mock',
  },
}

export const highIntentLead: LeadSubmission = {
  fullName: 'Mara Ionescu',
  email: 'mara@example.com',
  company: 'Northstar Operations',
  website: 'https://northstar.example.com',
  region: 'EU',
  consentToContact: true,
  companySize: '51-200',
  serviceInterest: 'Lead qualification sprint',
  budgetRange: 'EUR 15k+',
  timeline: 'Immediately',
  requestedMeeting: true,
  message:
    'We need HubSpot routing, CRM qualification, and calendar booking for an enterprise demand launch this month.',
}
