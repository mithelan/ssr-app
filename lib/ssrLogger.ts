import fs from 'fs'
import path from 'path'

const LOG_FILE = path.join(process.cwd(), 'ssr-requests.json')

export interface SSRRequest {
  id: string
  url: string
  method: string
  status: number
  statusText: string
  duration: number   // ms
  timestamp: string
  requestHeaders: Record<string, string>
  responseHeaders: Record<string, string>
  responseSize: number // bytes (approx)
  responseBody: string // raw response body (truncated at 50kB)
  initiator: string  // which page/component triggered it
  cached: boolean
}

function readLog(): SSRRequest[] {
  try {
    if (!fs.existsSync(LOG_FILE)) return []
    const raw = fs.readFileSync(LOG_FILE, 'utf-8')
    return JSON.parse(raw)
  } catch {
    return []
  }
}

function writeLog(entries: SSRRequest[]) {
  // Keep last 100 entries
  const trimmed = entries.slice(-100)
  fs.writeFileSync(LOG_FILE, JSON.stringify(trimmed, null, 2), 'utf-8')
}

export function clearLog() {
  fs.writeFileSync(LOG_FILE, '[]', 'utf-8')
}

export function getLog(): SSRRequest[] {
  return readLog()
}

/**
 * Drop-in replacement for fetch() that logs the call to disk.
 * Use this in Server Components / Route Handlers instead of bare fetch().
 *
 * Usage:
 *   import { ssrFetch } from '@/lib/ssrLogger'
 *   const res = await ssrFetch('https://api.example.com/data', {}, 'UsersPage')
 */
export async function ssrFetch(
  url: string,
  options: RequestInit = {},
  initiator = 'unknown'
): Promise<Response> {
  const start = Date.now()
  const method = (options.method ?? 'GET').toUpperCase()

  // Collect request headers
  const reqHeaders: Record<string, string> = {}
  if (options.headers) {
    const h = new Headers(options.headers as HeadersInit)
    h.forEach((v, k) => { reqHeaders[k] = v })
  }

  let response: Response
  let status = 0
  let statusText = ''
  let responseHeaders: Record<string, string> = {}
  let responseSize = 0
  let responseBody = ''

  try {
    response = await fetch(url, options)
    status = response.status
    statusText = response.statusText

    response.headers.forEach((v, k) => { responseHeaders[k] = v })

    // Clone to read body without consuming the original response
    const cloned = response.clone()
    const bodyText = await cloned.text()
    responseSize = new TextEncoder().encode(bodyText).length
    // Truncate at 50kB to keep the log file sane
    responseBody = bodyText.length > 51200
      ? bodyText.slice(0, 51200) + '\n\n… (truncated)'
      : bodyText

  } catch (err) {
    // Still log the failed attempt
    const entry: SSRRequest = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      url,
      method,
      status: 0,
      statusText: 'Network Error',
      duration: Date.now() - start,
      timestamp: new Date().toISOString(),
      requestHeaders: reqHeaders,
      responseHeaders: {},
      responseSize: 0,
      responseBody: '',
      initiator,
      cached: false,
    }
    const log = readLog()
    writeLog([...log, entry])
    throw err
  }

  const duration = Date.now() - start

  const entry: SSRRequest = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    url,
    method,
    status,
    statusText,
    duration,
    timestamp: new Date().toISOString(),
    requestHeaders: reqHeaders,
    responseHeaders,
    responseSize,
    responseBody,
    initiator,
    cached: false,
  }

  const log = readLog()
  writeLog([...log, entry])

  return response
}
