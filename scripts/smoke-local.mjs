import { spawn } from 'node:child_process'

const baseUrl = process.env.SMOKE_BASE_URL ?? 'http://127.0.0.1:8787'
const npmExecPath = process.env.npm_execpath
const command = npmExecPath ? process.execPath : process.platform === 'win32' ? 'pnpm.cmd' : 'pnpm'
const args = npmExecPath ? [npmExecPath, 'start'] : ['start']

const child = spawn(command, args, {
  cwd: process.cwd(),
  env: {
    ...process.env,
    PORT: '8787',
  },
  stdio: ['ignore', 'pipe', 'pipe'],
})

let stdout = ''
let stderr = ''
child.stdout.on('data', (chunk) => {
  stdout += chunk.toString()
})
child.stderr.on('data', (chunk) => {
  stderr += chunk.toString()
})

async function waitForHealth() {
  for (let attempt = 0; attempt < 25; attempt += 1) {
    await new Promise((resolve) => setTimeout(resolve, 500))
    try {
      const response = await fetch(`${baseUrl}/api/health`)
      if (response.ok) return response.json()
    } catch {
      // Keep polling until the local API is ready.
    }
  }

  throw new Error(`API did not become healthy.\nstdout:\n${stdout}\nstderr:\n${stderr}`)
}

async function smoke() {
  const health = await waitForHealth()
  const html = await fetch(baseUrl).then((response) => response.text())
  const leadResponse = await fetch(`${baseUrl}/api/public/leads/demo-b2b-services`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: 'Smoke Test',
      email: 'smoke@example.com',
      company: 'Smoke Co',
      website: 'https://smoke.example.com',
      region: 'US',
      consentToContact: true,
      companySize: '51-200',
      serviceInterest: 'Lead qualification sprint',
      budgetRange: 'EUR 15k+',
      timeline: 'Immediately',
      requestedMeeting: true,
      message:
        'We need HubSpot routing, CRM qualification, and calendar booking for an enterprise demand launch this month.',
    }),
  })

  if (!leadResponse.ok) {
    throw new Error(`Lead API failed with ${leadResponse.status}: ${await leadResponse.text()}`)
  }

  const result = await leadResponse.json()
  const summary = {
    healthOk: health.ok,
    htmlHasRoot: html.includes('id="root"'),
    disposition: result.disposition,
    booked: Boolean(result.booking),
    score: result.leadScore,
    auditCount: result.auditTrail?.length ?? 0,
  }

  if (!summary.healthOk || !summary.htmlHasRoot || summary.disposition !== 'booked' || !summary.booked) {
    throw new Error(`Smoke assertion failed: ${JSON.stringify(summary)}`)
  }

  console.log(JSON.stringify(summary, null, 2))
}

try {
  await smoke()
} finally {
  child.kill('SIGTERM')
}
