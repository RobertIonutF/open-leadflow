import { randomUUID } from 'node:crypto'
import { audit } from '../audit'
import type { CalendarBooking, QualificationResult, Tenant } from '../domain'

function nextBusinessDay(start: Date, offset: number): Date {
  const date = new Date(start)
  let remaining = offset
  while (remaining > 0) {
    date.setDate(date.getDate() + 1)
    const day = date.getDay()
    if (day !== 0 && day !== 6) {
      remaining -= 1
    }
  }
  return date
}

export class MockCalendarAdapter {
  proposeSlots(now = new Date()): string[] {
    return [1, 2, 3].map((dayOffset, index) => {
      const slot = nextBusinessDay(now, dayOffset)
      slot.setHours([10, 13, 15][index], 0, 0, 0)
      return slot.toISOString()
    })
  }

  async bookFirstSlot(tenant: Tenant, result: QualificationResult): Promise<CalendarBooking> {
    const slots = result.proposedSlots.length > 0 ? result.proposedSlots : this.proposeSlots()
    const booking = {
      slot: slots[0],
      calendarEventId: `mock-event-${randomUUID()}`,
    }

    result.auditTrail.push(
      audit(
        'adapter',
        'calendar_booked',
        `Mock Google Calendar booked ${booking.calendarEventId} for ${tenant.name}.`,
      ),
    )

    return booking
  }
}
