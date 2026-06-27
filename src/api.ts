import type { LeadSubmission, QualificationResult, TenantSummary } from './types'

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? ''

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...init?.headers,
    },
    ...init,
  })

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}))
    throw new Error(errorBody.error ?? `Request failed with ${response.status}`)
  }

  return response.json() as Promise<T>
}

export function getTenant(): Promise<TenantSummary> {
  return request<TenantSummary>('/api/demo/tenant')
}

export function getLeads(): Promise<QualificationResult[]> {
  return request<QualificationResult[]>('/api/leads')
}

export function submitLead(lead: LeadSubmission): Promise<QualificationResult> {
  return request<QualificationResult>('/api/public/leads/demo-b2b-services', {
    method: 'POST',
    body: JSON.stringify(lead),
  })
}

export function resetDemo(): Promise<{ ok: true }> {
  return request<{ ok: true }>('/api/demo/reset', { method: 'POST' })
}
