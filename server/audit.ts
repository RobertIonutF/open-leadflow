import { randomUUID } from 'node:crypto'
import type { AuditEvent } from './domain'

export function audit(
  actor: AuditEvent['actor'],
  action: string,
  details: string,
  at = new Date(),
): AuditEvent {
  return {
    id: randomUUID(),
    at: at.toISOString(),
    actor,
    action,
    details,
  }
}
