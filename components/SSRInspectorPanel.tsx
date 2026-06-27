'use client'

import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'

interface SSRRequest {
  id: string
  url: string
  method: string
  status: number
  statusText: string
  duration: number
  timestamp: string
  requestHeaders: Record<string, string>
  responseHeaders: Record<string, string>
  responseSize: number
  responseBody: string
  initiator: string
  cached: boolean
}

function statusColor(status: number) {
  if (status >= 500) return 'text-red-400'
  if (status >= 400) return 'text-orange-400'
  if (status >= 300) return 'text-yellow-400'
  if (status >= 200) return 'text-emerald-400'
  return 'text-gray-400'
}

function durationColor(ms: number) {
  if (ms > 500) return 'text-red-400'
  if (ms > 200) return 'text-yellow-400'
  return 'text-emerald-400'
}

function shortUrl(url: string) {
  try { return new URL(url).pathname + new URL(url).search } catch { return url }
}

function formatBytes(b: number) {
  if (b < 1024) return `${b} B`
  return `${(b / 1024).toFixed(1)} kB`
}

export default function SSRInspectorPanel() {
  const [entries, setEntries] = useState<SSRRequest[]>([])
  const [selected, setSelected] = useState<SSRRequest | null>(null)
  const [tab, setTab] = useState<'headers' | 'response' | 'timing' | 'initiator'>('headers')
  const [autoRefresh, setAutoRefresh] = useState(true)
  const [clearing, setClearing] = useState(false)

  const fetchLog = useCallback(async () => {
    const res = await fetch('/api/ssr-log', { cache: 'no-store' })
    const json = await res.json()
    setEntries((json.entries as SSRRequest[]).slice().reverse()) // newest first
  }, [])

  useEffect(() => {
    fetchLog()
  }, [fetchLog])

  useEffect(() => {
    if (!autoRefresh) return
    const id = setInterval(fetchLog, 2000)
    return () => clearInterval(id)
  }, [autoRefresh, fetchLog])

  async function clearLog() {
    setClearing(true)
    await fetch('/api/ssr-log', { method: 'DELETE' })
    setEntries([])
    setSelected(null)
    setClearing(false)
  }

  return (
    <div className="flex flex-col h-screen bg-gray-950 text-gray-300 text-xs font-mono">

      {/* Toolbar */}
      <div className="flex items-center gap-3 px-4 py-2 border-b border-gray-800 bg-gray-900 shrink-0">
        <Link href="/" className="text-gray-500 hover:text-gray-300 mr-2">←</Link>
        <span className="text-white font-semibold text-sm">SSR Request Inspector</span>
        <span className="px-2 py-0.5 rounded border border-emerald-800 bg-emerald-950 text-emerald-400 text-xs">
          {entries.length} requests
        </span>

        <div className="ml-auto flex items-center gap-3">
          {/* Auto-refresh toggle */}
          <label className="flex items-center gap-1.5 cursor-pointer select-none text-gray-400">
            <div
              onClick={() => setAutoRefresh(v => !v)}
              className={`w-8 h-4 rounded-full transition-colors relative cursor-pointer ${
                autoRefresh ? 'bg-emerald-600' : 'bg-gray-700'
              }`}
            >
              <div className={`absolute top-0.5 w-3 h-3 rounded-full bg-white transition-transform ${
                autoRefresh ? 'translate-x-4' : 'translate-x-0.5'
              }`} />
            </div>
            <span>Auto-refresh</span>
          </label>

          <button
            onClick={fetchLog}
            className="px-3 py-1 rounded border border-gray-700 bg-gray-800 hover:bg-gray-700 text-gray-300"
          >
            ↻ Refresh
          </button>

          <button
            onClick={clearLog}
            disabled={clearing}
            className="px-3 py-1 rounded border border-red-900 bg-red-950/40 hover:bg-red-900/40 text-red-400 disabled:opacity-40"
          >
            🗑 Clear
          </button>
        </div>
      </div>

      {/* Column headers */}
      <div className="grid grid-cols-[40px_60px_80px_1fr_160px_70px_60px] gap-2 px-4 py-1.5
                      border-b border-gray-800 bg-gray-900/60 text-gray-500 shrink-0">
        <span>#</span>
        <span>Method</span>
        <span>Status</span>
        <span>URL</span>
        <span>Initiator</span>
        <span className="text-right">Time</span>
        <span className="text-right">Size</span>
      </div>

      {/* Main split */}
      <div className="flex flex-1 overflow-hidden">

        {/* Request list */}
        <div className={`overflow-y-auto border-r border-gray-800 ${selected ? 'w-1/2' : 'w-full'}`}>
          {entries.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-600 gap-3">
              <span className="text-3xl">📭</span>
              <p>No SSR requests logged yet.</p>
              <p className="text-gray-700">
                Visit{' '}
                <Link href="/users" className="text-emerald-600 hover:text-emerald-400">/users</Link>
                {' '}or{' '}
                <Link href="/posts" className="text-emerald-600 hover:text-emerald-400">/posts</Link>
                {' '}to trigger some.
              </p>
            </div>
          ) : (
            entries.map((entry, i) => (
              <div
                key={entry.id}
                onClick={() => setSelected(selected?.id === entry.id ? null : entry)}
                className={`grid grid-cols-[40px_60px_80px_1fr_160px_70px_60px] gap-2 px-4 py-1.5
                            cursor-pointer border-b border-gray-800/50 hover:bg-gray-800/40 transition-colors
                            ${selected?.id === entry.id ? 'bg-gray-800/70 border-l-2 border-l-emerald-500' : ''}`}
              >
                <span className="text-gray-600">{entries.length - i}</span>
                <span className="text-violet-400">{entry.method}</span>
                <span className={statusColor(entry.status)}>{entry.status || 'ERR'}</span>
                <span className="text-gray-200 truncate" title={entry.url}>{shortUrl(entry.url)}</span>
                <span className="text-gray-500 truncate" title={entry.initiator}>{entry.initiator}</span>
                <span className={`text-right ${durationColor(entry.duration)}`}>{entry.duration}ms</span>
                <span className="text-right text-gray-500">{formatBytes(entry.responseSize)}</span>
              </div>
            ))
          )}
        </div>

        {/* Detail panel */}
        {selected && (
          <div className="w-1/2 flex flex-col overflow-hidden border-l border-gray-800">

            {/* Detail header */}
            <div className="flex items-center justify-between px-4 py-2 border-b border-gray-800 bg-gray-900 shrink-0">
              <span className="text-gray-200 truncate max-w-xs" title={selected.url}>
                {shortUrl(selected.url)}
              </span>
              <button onClick={() => setSelected(null)} className="text-gray-500 hover:text-gray-300 ml-2">✕</button>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-gray-800 shrink-0">
              {(['headers', 'response', 'timing', 'initiator'] as const).map(t => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`px-4 py-2 capitalize transition-colors ${
                    tab === t
                      ? 'border-b-2 border-emerald-500 text-white'
                      : 'text-gray-500 hover:text-gray-300'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            {/* Tab content */}
            <div className="overflow-y-auto flex-1 p-4 space-y-4">

              {tab === 'response' && (
                <ResponseTab body={selected.responseBody} contentType={selected.responseHeaders['content-type'] ?? ''} />
              )}

              {tab === 'headers' && (
                <>
                  <section>
                    <p className="text-gray-500 mb-2 uppercase tracking-wider text-[10px]">General</p>
                    <div className="space-y-1">
                      <Row label="Request URL" value={selected.url} />
                      <Row label="Request Method" value={selected.method} />
                      <Row label="Status Code"
                        value={`${selected.status} ${selected.statusText}`}
                        valueClass={statusColor(selected.status)}
                      />
                      <Row label="Timestamp" value={new Date(selected.timestamp).toLocaleString()} />
                    </div>
                  </section>

                  {Object.keys(selected.responseHeaders).length > 0 && (
                    <section>
                      <p className="text-gray-500 mb-2 uppercase tracking-wider text-[10px]">Response Headers</p>
                      <div className="space-y-1">
                        {Object.entries(selected.responseHeaders).map(([k, v]) => (
                          <Row key={k} label={k} value={v} />
                        ))}
                      </div>
                    </section>
                  )}

                  {Object.keys(selected.requestHeaders).length > 0 && (
                    <section>
                      <p className="text-gray-500 mb-2 uppercase tracking-wider text-[10px]">Request Headers</p>
                      <div className="space-y-1">
                        {Object.entries(selected.requestHeaders).map(([k, v]) => (
                          <Row key={k} label={k} value={v} />
                        ))}
                      </div>
                    </section>
                  )}
                </>
              )}

              {tab === 'timing' && (
                <section className="space-y-3">
                  <p className="text-gray-500 uppercase tracking-wider text-[10px]">Timing</p>
                  <Row label="Total Duration" value={`${selected.duration} ms`} valueClass={durationColor(selected.duration)} />
                  <Row label="Response Size" value={formatBytes(selected.responseSize)} />
                  <Row label="Started at" value={new Date(selected.timestamp).toLocaleTimeString()} />

                  {/* Simple bar */}
                  <div className="mt-4">
                    <div className="flex justify-between text-gray-600 mb-1">
                      <span>0ms</span>
                      <span>{selected.duration}ms</span>
                    </div>
                    <div className="h-5 bg-gray-800 rounded overflow-hidden">
                      <div
                        className={`h-full rounded ${selected.duration > 500 ? 'bg-red-500' : selected.duration > 200 ? 'bg-yellow-500' : 'bg-emerald-500'}`}
                        style={{ width: `${Math.min(100, (selected.duration / 600) * 100)}%` }}
                      />
                    </div>
                  </div>
                </section>
              )}

              {tab === 'initiator' && (
                <section className="space-y-3">
                  <p className="text-gray-500 uppercase tracking-wider text-[10px]">Initiator</p>
                  <div className="bg-gray-900 border border-gray-800 rounded p-3">
                    <p className="text-white">{selected.initiator}</p>
                  </div>
                  <p className="text-gray-600">
                    This is the Server Component or function that called{' '}
                    <code className="bg-gray-800 px-1 rounded">ssrFetch()</code>.
                    It ran on the Node.js server — never in the browser.
                  </p>
                  <Row label="Full URL" value={selected.url} />
                </section>
              )}

            </div>
          </div>
        )}
      </div>

      {/* Status bar */}
      <div className="flex items-center gap-4 px-4 py-1 border-t border-gray-800 bg-gray-900 text-gray-600 shrink-0 text-[10px]">
        <span>{entries.length} requests</span>
        <span>•</span>
        <span>
          Total time:{' '}
          {entries.reduce((s, e) => s + e.duration, 0)}ms
        </span>
        <span>•</span>
        <span>
          Total transferred:{' '}
          {formatBytes(entries.reduce((s, e) => s + e.responseSize, 0))}
        </span>
        <span className="ml-auto">
          {autoRefresh ? '● polling every 2s' : '○ auto-refresh off'}
        </span>
      </div>
    </div>
  )
}

function ResponseTab({ body, contentType }: { body: string; contentType: string }) {
  const [raw, setRaw] = useState(false)
  const [copied, setCopied] = useState(false)

  const isJson = contentType.includes('json') || (() => {
    try { JSON.parse(body); return true } catch { return false }
  })()

  let pretty = body
  if (isJson && !raw) {
    try { pretty = JSON.stringify(JSON.parse(body), null, 2) } catch { /* leave as-is */ }
  }

  async function copy() {
    await navigator.clipboard.writeText(body)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  if (!body) {
    return (
      <div className="flex items-center justify-center h-32 text-gray-600">
        No response body captured
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-2 h-full">
      {/* Toolbar */}
      <div className="flex items-center gap-2 shrink-0">
        {isJson && (
          <button
            onClick={() => setRaw(r => !r)}
            className={`px-2 py-0.5 rounded border text-[10px] transition-colors ${
              raw
                ? 'border-gray-700 bg-gray-800 text-gray-400'
                : 'border-emerald-800 bg-emerald-950 text-emerald-400'
            }`}
          >
            {raw ? 'Raw' : '{ } Pretty'}
          </button>
        )}
        <button
          onClick={copy}
          className="px-2 py-0.5 rounded border border-gray-700 bg-gray-800 text-gray-400
                     hover:text-gray-200 text-[10px] transition-colors ml-auto"
        >
          {copied ? '✓ Copied' : 'Copy'}
        </button>
      </div>

      {/* Body */}
      <pre className="flex-1 overflow-auto bg-gray-900 border border-gray-800 rounded p-3
                      text-[11px] leading-relaxed whitespace-pre-wrap break-all text-gray-200">
        {isJson && !raw ? (
          <JsonHighlight json={pretty} />
        ) : (
          pretty
        )}
      </pre>
    </div>
  )
}

function JsonHighlight({ json }: { json: string }) {
  // Minimal token-level syntax highlight — avoids a full library dependency
  const highlighted = json.replace(
    /("(?:[^"\\]|\\.)*")\s*:|("(?:[^"\\]|\\.)*")|(\b\d+\.?\d*\b)|(true|false|null)/g,
    (match, key, str, num, kw) => {
      if (key)  return `<span class="text-sky-400">${key}</span>:`
      if (str)  return `<span class="text-emerald-400">${str}</span>`
      if (num)  return `<span class="text-orange-400">${num}</span>`
      if (kw)   return `<span class="text-violet-400">${kw}</span>`
      return match
    }
  )
  return <span dangerouslySetInnerHTML={{ __html: highlighted }} />
}

function Row({
  label,
  value,
  valueClass = 'text-gray-300',
}: {
  label: string
  value: string
  valueClass?: string
}) {
  return (
    <div className="flex gap-2">
      <span className="text-gray-500 shrink-0 w-40 truncate" title={label}>{label}:</span>
      <span className={`${valueClass} break-all`}>{value}</span>
    </div>
  )
}
