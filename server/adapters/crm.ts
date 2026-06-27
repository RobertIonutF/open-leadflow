import { randomUUID } from 'node:crypto'
import { audit } from '../audit'
import type { CrmWrite, QualificationResult, Tenant } from '../domain'

export class MockCrmAdapter {
  async writeQualification(tenant: Tenant, result: QualificationResult): Promise<CrmWrite> {
    const contactId = `mock-contact-${randomUUID()}`
    const noteId = `mock-note-${randomUUID()}`

    result.auditTrail.push(
      audit(
        'adapter',
        'crm_writeback',
        `Mock HubSpot wrote contact ${contactId} and note ${noteId} for ${tenant.name}.`,
      ),
    )

    return { contactId, noteId }
  }
}
