import path from 'node:path'
import { fileURLToPath } from 'node:url'
import cors from 'cors'
import express, { type ErrorRequestHandler } from 'express'
import { ZodError } from 'zod'
import { MockCalendarAdapter } from './adapters/calendar'
import { MockCrmAdapter } from './adapters/crm'
import { audit } from './audit'
import type { AppConfig } from './config'
import { leadSubmissionSchema } from './domain'
import { qualifyLead } from './agent'
import { createStore, getTenantOrThrow, resetStore, type WorkflowStore } from './store'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(__dirname, '..')

export type AppDependencies = {
  store?: WorkflowStore
  crm?: MockCrmAdapter
  calendar?: MockCalendarAdapter
}

export function createApp(config: AppConfig, dependencies: AppDependencies = {}) {
  const app = express()
  const store = dependencies.store ?? createStore()
  const crm = dependencies.crm ?? new MockCrmAdapter()
  const calendar = dependencies.calendar ?? new MockCalendarAdapter()

  app.use(cors({ origin: config.corsOrigin, credentials: false }))
  app.use(express.json({ limit: '1mb' }))

  app.get('/api/health', (_request, response) => {
    response.json({
      ok: true,
      mode: 'local-demo',
      publicBaseUrl: config.publicBaseUrl,
    })
  })

  app.get('/api/demo/tenant', (_request, response) => {
    const tenant = getTenantOrThrow(store, 'demo-b2b-services')
    response.json({
      slug: tenant.slug,
      name: tenant.name,
      autoBookQualifiedInbound: tenant.autoBookQualifiedInbound,
      offerings: tenant.offerings,
      owners: tenant.owners.map(({ id, name, segment }) => ({ id, name, segment })),
      integrations: [
        { name: 'HubSpot CRM', mode: tenant.integrationModes.hubspot, status: 'connected' },
        { name: 'Google Calendar', mode: tenant.integrationModes.google, status: 'connected' },
        { name: 'n8n workflow', mode: tenant.integrationModes.n8n, status: 'connected' },
        { name: 'Model agent', mode: tenant.integrationModes.model, status: 'connected' },
      ],
    })
  })

  app.get('/api/leads', (_request, response) => {
    response.json(store.leads)
  })

  app.post('/api/demo/reset', (_request, response) => {
    resetStore(store)
    response.json({ ok: true })
  })

  app.post('/api/public/leads/:tenantSlug', async (request, response, next) => {
    try {
      const tenant = getTenantOrThrow(store, request.params.tenantSlug)
      const lead = leadSubmissionSchema.parse(request.body)
      const result = qualifyLead(lead, tenant)

      result.crm = await crm.writeQualification(tenant, result)

      if (result.disposition === 'book_now') {
        result.proposedSlots = calendar.proposeSlots()
        result.auditTrail.push(
          audit('system', 'slots_proposed', `Proposed ${result.proposedSlots.length} calendar slots.`),
        )

        if (tenant.autoBookQualifiedInbound && !result.humanReviewRequired) {
          result.booking = await calendar.bookFirstSlot(tenant, result)
          result.disposition = 'booked'
          result.calendarAction = 'booked'
        }
      }

      store.leads.unshift(result)
      response.status(201).json(result)
    } catch (error) {
      next(error)
    }
  })

  app.post('/api/approvals/:leadId/resolve', async (request, response, next) => {
    try {
      const result = store.leads.find((lead) => lead.id === request.params.leadId)
      if (!result) {
        response.status(404).json({ error: 'Lead not found' })
        return
      }

      const approved = Boolean(request.body?.approved)
      result.auditTrail.push(
        audit('human', approved ? 'approval_granted' : 'approval_denied', 'Approval resolved locally.'),
      )

      if (approved && result.proposedSlots.length > 0 && !result.booking) {
        const tenant = getTenantOrThrow(store, result.tenantSlug)
        result.booking = await calendar.bookFirstSlot(tenant, result)
        result.disposition = 'booked'
        result.calendarAction = 'booked'
        result.humanReviewRequired = false
      }

      response.json(result)
    } catch (error) {
      next(error)
    }
  })

  const distPath = path.join(projectRoot, 'dist')
  app.use(express.static(distPath))
  app.get(/^\/(?!api).*/, (_request, response) => {
    response.sendFile(path.join(distPath, 'index.html'), (error) => {
      if (error) response.status(404).send('Build the web app with pnpm build before using pnpm start.')
    })
  })

  const errorHandler: ErrorRequestHandler = (error, _request, response, _next) => {
    if (error instanceof ZodError) {
      response.status(400).json({
        error: 'Invalid lead submission',
        issues: error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`),
      })
      return
    }

    if (error instanceof Error && error.message.startsWith('Unknown tenant')) {
      response.status(404).json({ error: error.message })
      return
    }

    response.status(500).json({ error: error instanceof Error ? error.message : 'Unexpected error' })
  }

  app.use(errorHandler)

  return { app, store }
}
