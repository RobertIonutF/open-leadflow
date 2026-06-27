import type { QualificationResult, Tenant } from './domain'

const demoTenant: Tenant = {
  slug: 'demo-b2b-services',
  name: 'Demo B2B Services Co.',
  autoBookQualifiedInbound: true,
  minimumAutoBookScore: 70,
  supportedRegions: ['US', 'EU'],
  offerings: [
    'Lead qualification sprint',
    'HubSpot routing audit',
    'Inbound booking concierge',
    'Revenue workflow automation',
  ],
  owners: [
    {
      id: 'owner-growth',
      name: 'Alex Revenue',
      email: 'alex@example.com',
      segment: 'growth',
    },
    {
      id: 'owner-enterprise',
      name: 'Dana Enterprise',
      email: 'dana@example.com',
      segment: 'enterprise',
    },
  ],
  suppressionList: ['unsubscribed@example.com'],
  integrationModes: {
    hubspot: 'mock',
    google: 'mock',
    n8n: 'mock',
    model: 'mock',
  },
}

export type WorkflowStore = {
  tenants: Map<string, Tenant>
  leads: QualificationResult[]
}

export function createStore(): WorkflowStore {
  return {
    tenants: new Map([[demoTenant.slug, demoTenant]]),
    leads: [],
  }
}

export function resetStore(store: WorkflowStore) {
  store.tenants = new Map([[demoTenant.slug, demoTenant]])
  store.leads = []
}

export function getTenantOrThrow(store: WorkflowStore, tenantSlug: string): Tenant {
  const tenant = store.tenants.get(tenantSlug)
  if (!tenant) {
    throw new Error(`Unknown tenant: ${tenantSlug}`)
  }
  return tenant
}
