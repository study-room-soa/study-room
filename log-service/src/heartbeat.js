const SERVICE_NAME = 'log-service'
const INTERVAL_MS = 30 * 1000
const TIMEOUT_MS = 90 * 1000

const urls = Object.entries(process.env)
  .filter(([name, value]) => name.startsWith('HEARTBEAT_URL_') && value)
  .map(([, value]) => `${value.replace(/\/+$/, '')}/heartbeats`)

async function sendHeartbeat(url) {
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ imeStoritve: SERVICE_NAME, status: 'UP' }),
      signal: AbortSignal.timeout(TIMEOUT_MS)
    })
    await response.arrayBuffer()
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
  } catch (err) {
    console.warn(`Heartbeat request to ${url} failed: ${err.message}`)
  }
}

// Vsak monitor ima svojo zanko, da počasen monitor ne zadržuje ostalih.
async function runHeartbeat(url) {
  await sendHeartbeat(url)
  setTimeout(() => runHeartbeat(url), INTERVAL_MS)
}

function startHeartbeats() {
  urls.forEach(runHeartbeat)
}

module.exports = { startHeartbeats }
