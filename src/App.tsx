import { useEffect, useMemo, useState } from 'react'
import { getLeads, getTenant, resetDemo, submitLead } from './api'
import type { LeadSubmission, QualificationResult, TenantSummary } from './types'

const emptyLead: LeadSubmission = {
  fullName: 'Mara Ionescu',
  email: 'mara@northstar-ops.example',
  company: 'Northstar Operations',
  website: 'https://northstar-ops.example',
  region: 'EU',
  consentToContact: true,
  companySize: '51-200',
  serviceInterest: 'Lead qualification sprint',
  budgetRange: 'EUR 8k-15k',
  timeline: 'This month',
  requestedMeeting: true,
  message:
    'We are getting more inbound demand from enterprise prospects and need qualification, HubSpot routing, and calendar booking before the next campaign launch.',
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value))
}

function formatSlot(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value))
}

function App() {
  const [tenant, setTenant] = useState<TenantSummary | null>(null)
  const [leads, setLeads] = useState<QualificationResult[]>([])
  const [form, setForm] = useState<LeadSubmission>(emptyLead)
  const [latest, setLatest] = useState<QualificationResult | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function refresh() {
    const [tenantResult, leadsResult] = await Promise.all([getTenant(), getLeads()])
    setTenant(tenantResult)
    setLeads(leadsResult)
    setLatest((current) => current ?? leadsResult[0] ?? null)
  }

  useEffect(() => {
    refresh().catch((err: unknown) => {
      setError(err instanceof Error ? err.message : 'Unable to load local API')
    })
  }, [])

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsSubmitting(true)
    setError('')
    setSuccess('')

    try {
      const result = await submitLead(form)
      setLatest(result)
      setLeads((current) => [result, ...current.filter((lead) => lead.id !== result.id)])
      setSuccess(`Qualified ${result.lead.company} with a ${result.leadScore}/100 score.`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Lead submission failed')
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleReset() {
    await resetDemo()
    setLatest(null)
    setSuccess('Demo state reset.')
    await refresh()
  }

  const metrics = useMemo(() => {
    const reviewCount = leads.filter((lead) => lead.humanReviewRequired).length
    const bookedCount = leads.filter((lead) => lead.disposition === 'booked').length
    const avgScore =
      leads.length === 0
        ? 0
        : Math.round(leads.reduce((total, lead) => total + lead.leadScore, 0) / leads.length)

    return [
      { label: 'Qualified leads', value: leads.length.toString() },
      { label: 'Avg score', value: avgScore.toString() },
      { label: 'Needs review', value: reviewCount.toString() },
      { label: 'Booked', value: bookedCount.toString() },
    ]
  }, [leads])

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">OL</div>
          <div>
            <h1>Open LeadFlow</h1>
            <p>Agentic inbound qualification and booking, local-first.</p>
          </div>
        </div>
        <div className="topbar-actions">
          <span className="status-pill online">Local API ready</span>
          <button className="quiet-button" type="button" onClick={handleReset}>
            Reset demo
          </button>
        </div>
      </header>

      <main className="page">
        <section className="hero-grid" aria-label="Product overview">
          <div className="hero-copy">
            <div>
              <h2>Cloneable lead-gen automation with approval gates.</h2>
              <p>
                A working open-source starter for B2B service teams: capture inbound leads,
                qualify them with an evidence-backed agent, write CRM notes, and book or
                propose meetings with compliance checks in the loop.
              </p>
              <div className="hero-actions">
                <a className="primary-button" href="#lead-form">
                  Run the demo workflow
                </a>
                <a className="secondary-button" href="#lead-form">
                  Inspect API result
                </a>
              </div>
            </div>
            <div className="metric-row">
              {metrics.slice(0, 3).map((metric) => (
                <div className="metric" key={metric.label}>
                  <strong>{metric.value}</strong>
                  <span>{metric.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="workflow-preview panel">
            <div className="panel-header">
              <div>
                <h3>Default v1 workflow</h3>
                <p>
                  Mock adapters are active until live HubSpot, Google, n8n, or model keys are
                  configured.
                </p>
              </div>
              <span className="metric-pill">{tenant?.name ?? 'Demo tenant'}</span>
            </div>
            <div className="flow-steps">
              {[
                ['Capture', 'Website form or chat lead is submitted.', 'Public API'],
                ['Qualify', 'Agent scores fit, urgency, compliance, and next step.', 'Agent'],
                ['Write back', 'CRM notes and audit trail are stored with evidence.', 'HubSpot mock'],
                ['Book', 'Calendar slots are booked or held for approval.', 'Google mock'],
              ].map(([title, copy, tag], index) => (
                <div className="flow-step" key={title}>
                  <span className="flow-index">{index + 1}</span>
                  <div>
                    <strong>{title}</strong>
                    <span>{copy}</span>
                  </div>
                  <span className="tag">{tag}</span>
                </div>
              ))}
            </div>
            <div className="result-summary">
              {metrics.map((metric) => (
                <div className="result-box" key={metric.label}>
                  <span>{metric.label}</span>
                  <strong>{metric.value}</strong>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="main-grid">
          <form id="lead-form" className="lead-form" onSubmit={handleSubmit}>
            <h3>Submit an inbound lead</h3>
            <p>
              This form calls the local API and runs the same path documented for embedded forms,
              chat widgets, and n8n webhook triggers.
            </p>
            <div className="form-grid">
              <label className="field">
                <span>Full name</span>
                <input
                  value={form.fullName}
                  onChange={(event) => setForm({ ...form, fullName: event.target.value })}
                  required
                />
              </label>
              <label className="field">
                <span>Email</span>
                <input
                  type="email"
                  value={form.email}
                  onChange={(event) => setForm({ ...form, email: event.target.value })}
                  required
                />
              </label>
              <label className="field">
                <span>Company</span>
                <input
                  value={form.company}
                  onChange={(event) => setForm({ ...form, company: event.target.value })}
                  required
                />
              </label>
              <label className="field">
                <span>Website</span>
                <input
                  value={form.website ?? ''}
                  onChange={(event) => setForm({ ...form, website: event.target.value })}
                  placeholder="https://example.com"
                />
              </label>
              <label className="field">
                <span>Region</span>
                <select
                  value={form.region}
                  onChange={(event) =>
                    setForm({ ...form, region: event.target.value as LeadSubmission['region'] })
                  }
                >
                  <option value="US">US</option>
                  <option value="EU">EU</option>
                  <option value="Other">Other</option>
                </select>
              </label>
              <label className="field">
                <span>Company size</span>
                <select
                  value={form.companySize}
                  onChange={(event) => setForm({ ...form, companySize: event.target.value })}
                >
                  <option>1-10</option>
                  <option>11-50</option>
                  <option>51-200</option>
                  <option>201-1000</option>
                  <option>1000+</option>
                </select>
              </label>
              <label className="field">
                <span>Service interest</span>
                <select
                  value={form.serviceInterest}
                  onChange={(event) => setForm({ ...form, serviceInterest: event.target.value })}
                >
                  {tenant?.offerings.concat(['General consultation']).map((offering) => (
                    <option key={offering}>{offering}</option>
                  )) ?? <option>Lead qualification sprint</option>}
                </select>
              </label>
              <label className="field">
                <span>Budget</span>
                <select
                  value={form.budgetRange}
                  onChange={(event) => setForm({ ...form, budgetRange: event.target.value })}
                >
                  <option>Under EUR 3k</option>
                  <option>EUR 3k-8k</option>
                  <option>EUR 8k-15k</option>
                  <option>EUR 15k+</option>
                </select>
              </label>
              <label className="field">
                <span>Timeline</span>
                <select
                  value={form.timeline}
                  onChange={(event) => setForm({ ...form, timeline: event.target.value })}
                >
                  <option>Immediately</option>
                  <option>This month</option>
                  <option>This quarter</option>
                  <option>Exploring</option>
                </select>
              </label>
              <label className="field">
                <span>Meeting intent</span>
                <select
                  value={form.requestedMeeting ? 'yes' : 'no'}
                  onChange={(event) =>
                    setForm({ ...form, requestedMeeting: event.target.value === 'yes' })
                  }
                >
                  <option value="yes">Requested a meeting</option>
                  <option value="no">No meeting requested</option>
                </select>
              </label>
              <label className="field full">
                <span>Lead message</span>
                <textarea
                  rows={5}
                  value={form.message}
                  onChange={(event) => setForm({ ...form, message: event.target.value })}
                  required
                />
              </label>
              <label className="checkbox-row full">
                <input
                  type="checkbox"
                  checked={form.consentToContact}
                  onChange={(event) => setForm({ ...form, consentToContact: event.target.checked })}
                />
                <span>
                  The lead gave permission to be contacted about this request. EU submissions
                  without this consent will always require human review.
                </span>
              </label>
            </div>
            <div className="submit-row">
              <button className="primary-button" type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Qualifying...' : 'Qualify lead'}
              </button>
              <span className="helper-text">No external API keys are needed in demo mode.</span>
            </div>
            {error ? <div className="error-banner">{error}</div> : null}
            {success ? <div className="success-banner">{success}</div> : null}
          </form>

          <div className="dashboard-stack">
            <section className="panel result-panel">
              <div className="panel-header">
                <div>
                  <h3>Latest qualification</h3>
                  <p>Structured output that can be written to HubSpot or reviewed by a human.</p>
                </div>
                {latest ? (
                  <span className={`disposition ${latest.disposition}`}>{latest.disposition}</span>
                ) : null}
              </div>

              {latest ? (
                <>
                  <div className="result-summary">
                    <div className="result-box">
                      <span>ICP fit</span>
                      <strong>{latest.icpFit}</strong>
                    </div>
                    <div className="result-box">
                      <span>Urgency</span>
                      <strong>{latest.urgency}</strong>
                    </div>
                    <div className="result-box">
                      <span>Score</span>
                      <strong>{latest.leadScore}/100</strong>
                    </div>
                    <div className="result-box">
                      <span>Confidence</span>
                      <strong>{latest.confidence}/5</strong>
                    </div>
                  </div>
                  <div>
                    <h4>Recommended next step</h4>
                    <p>{latest.recommendedNextStep}</p>
                  </div>
                  <div>
                    <h4>Evidence</h4>
                    <ul className="evidence-list">
                      {latest.evidence.map((item) => (
                        <li className="evidence" key={item}>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                  {latest.complianceFlags.length > 0 ? (
                    <div>
                      <h4>Compliance flags</h4>
                      <ul className="flag-list">
                        {latest.complianceFlags.map((flag) => (
                          <li className="flag" key={flag}>
                            {flag}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                  {latest.proposedSlots.length > 0 ? (
                    <div>
                      <h4>Calendar options</h4>
                      <ul className="slot-list">
                        {latest.proposedSlots.map((slot) => (
                          <li className="slot" key={slot}>
                            {formatSlot(slot)}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </>
              ) : (
                <div className="empty-state">Submit the sample lead to see the agent output.</div>
              )}
            </section>

            <section className="panel">
              <div className="table-header">
                <div>
                  <h3>Lead queue</h3>
                  <p>Every submission is stored in the local in-memory workflow state.</p>
                </div>
                <span className="metric-pill">{leads.length} records</span>
              </div>
              {leads.length > 0 ? (
                <table className="lead-table">
                  <thead>
                    <tr>
                      <th>Lead</th>
                      <th>Score</th>
                      <th>Disposition</th>
                      <th>Created</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leads.map((lead) => (
                      <tr key={lead.id} onClick={() => setLatest(lead)}>
                        <td>
                          <strong>{lead.lead.company}</strong>
                          <span>{lead.lead.fullName}</span>
                        </td>
                        <td>{lead.leadScore}/100</td>
                        <td>
                          <span className={`disposition ${lead.disposition}`}>{lead.disposition}</span>
                        </td>
                        <td>{formatDate(lead.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="empty-state">No leads yet.</div>
              )}
            </section>

            <section className="activity-panel">
              <h3>Audit trail</h3>
              <p>Source-backed events for CRM writeback, booking, and approval checks.</p>
              <ul className="audit-list">
                {(latest?.auditTrail ?? []).map((event) => (
                  <li className="audit-event" key={event.id}>
                    <strong>{event.action}</strong> by {event.actor} at {formatDate(event.at)}
                    <br />
                    {event.details}
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </section>
      </main>
    </div>
  )
}

export default App
