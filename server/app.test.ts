import request from 'supertest'
import { describe, expect, it } from 'vitest'
import { createApp } from './app'
import type { AppConfig } from './config'
import { highIntentLead } from './testFixtures'

const config: AppConfig = {
  port: 0,
  corsOrigin: 'http://127.0.0.1:5173',
  publicBaseUrl: 'http://127.0.0.1:5173',
}

describe('Open LeadFlow API', () => {
  it('accepts a valid inbound lead, writes CRM data, and books a qualified meeting', async () => {
    const { app } = createApp(config)
    const response = await request(app)
      .post('/api/public/leads/demo-b2b-services')
      .send(highIntentLead)
      .expect(201)

    expect(response.body.disposition).toBe('booked')
    expect(response.body.booking.calendarEventId).toContain('mock-event-')
    expect(response.body.crm.contactId).toContain('mock-contact-')
    expect(response.body.auditTrail.map((event: { action: string }) => event.action)).toEqual(
      expect.arrayContaining(['lead_received', 'lead_qualified', 'crm_writeback', 'calendar_booked']),
    )
  })

  it('returns structured validation errors for bad submissions', async () => {
    const { app } = createApp(config)
    const response = await request(app)
      .post('/api/public/leads/demo-b2b-services')
      .send({ ...highIntentLead, email: 'not-an-email' })
      .expect(400)

    expect(response.body.error).toBe('Invalid lead submission')
    expect(response.body.issues[0]).toContain('email')
  })

  it('stores leads in newest-first order', async () => {
    const { app } = createApp(config)
    await request(app).post('/api/public/leads/demo-b2b-services').send(highIntentLead).expect(201)
    await request(app)
      .post('/api/public/leads/demo-b2b-services')
      .send({ ...highIntentLead, company: 'Second Co.', email: 'second@example.com' })
      .expect(201)

    const response = await request(app).get('/api/leads').expect(200)

    expect(response.body).toHaveLength(2)
    expect(response.body[0].lead.company).toBe('Second Co.')
  })
})
