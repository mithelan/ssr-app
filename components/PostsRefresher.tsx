'use client'

// This is a Client Component.
// It receives server-fetched data as props (SSR), but can also
// re-fetch from the browser — that second fetch IS visible in DevTools.

import { useState } from 'react'

interface Post {
  id: number
  title: string
  author: string
  views: number
  category: string
}

interface ApiResponse {
  source: string
  timestamp: string
  count: number
  data: Post[]
}

interface Props {
  initialData: ApiResponse
}

export default function PostsRefresher({ initialData }: Props) {
  const [data, setData] = useState<ApiResponse>(initialData)
  const [loading, setLoading] = useState(false)
  const [fetchCount, setFetchCount] = useState(0)
  const [renderMode, setRenderMode] = useState<'ssr' | 'client'>('ssr')

  async function clientRefetch() {
    setLoading(true)
    setRenderMode('client')

    // This fetch runs in the BROWSER — visible in DevTools → Network
    const res = await fetch('/api/posts', { cache: 'no-store' })
    const json: ApiResponse = await res.json()

    setData(json)
    setFetchCount(c => c + 1)
    setLoading(false)
  }

  return (
    <div>
      {/* Status badge */}
      <div
        className={`border rounded-lg p-4 mb-6 text-xs space-y-1 transition-colors ${
          renderMode === 'ssr'
            ? 'border-emerald-800 bg-emerald-950/40'
            : 'border-sky-800 bg-sky-950/40'
        }`}
      >
        <div className="flex items-center gap-2">
          <span
            className={`w-2 h-2 rounded-full ${
              renderMode === 'ssr' ? 'bg-emerald-400 animate-pulse' : 'bg-sky-400'
            }`}
          />
          <span className={renderMode === 'ssr' ? 'text-emerald-400 font-semibold' : 'text-sky-400 font-semibold'}>
            {renderMode === 'ssr' ? 'Server-Side Rendered (initial)' : 'Client-Side Fetched'}
          </span>
        </div>
        <div className="text-gray-400">
          <span className="text-gray-500">source:</span>{' '}
          <span className="text-white">{data.source}</span>
        </div>
        <div className="text-gray-400">
          <span className="text-gray-500">fetched at:</span>{' '}
          <span className="text-white">{new Date(data.timestamp).toLocaleTimeString()}</span>
        </div>
        <div className="text-gray-400">
          <span className="text-gray-500">visible in browser network tab:</span>{' '}
          {renderMode === 'ssr' ? (
            <span className="text-red-400">NO — baked into HTML on server</span>
          ) : (
            <span className="text-sky-400">YES — check DevTools → Network → /api/posts</span>
          )}
        </div>
        {fetchCount > 0 && (
          <div className="text-gray-400">
            <span className="text-gray-500">client refreshes:</span>{' '}
            <span className="text-white">{fetchCount}</span>
          </div>
        )}
      </div>

      {/* Refresh button */}
      <button
        onClick={clientRefetch}
        disabled={loading}
        className="mb-6 px-4 py-2 text-xs rounded-md border border-sky-700 bg-sky-950 text-sky-300
                   hover:bg-sky-900 hover:border-sky-500 transition-colors disabled:opacity-40"
      >
        {loading ? 'fetching from browser...' : '↻ Refresh Data (client-side)'}
      </button>

      {/* Table */}
      <div className="border border-gray-800 rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-800 bg-gray-900">
              <th className="text-left px-4 py-3 text-gray-400 font-normal">Title</th>
              <th className="text-left px-4 py-3 text-gray-400 font-normal">Author</th>
              <th className="text-left px-4 py-3 text-gray-400 font-normal">Category</th>
              <th className="text-right px-4 py-3 text-gray-400 font-normal">Views</th>
            </tr>
          </thead>
          <tbody>
            {data.data.map((post, i) => (
              <tr
                key={post.id}
                className={`border-b border-gray-800/50 ${i % 2 === 0 ? 'bg-gray-900/30' : ''}`}
              >
                <td className="px-4 py-3 text-white">{post.title}</td>
                <td className="px-4 py-3 text-gray-400">{post.author}</td>
                <td className="px-4 py-3">
                  <span className="px-2 py-0.5 rounded text-xs bg-gray-800 text-gray-300">
                    {post.category}
                  </span>
                </td>
                <td className="px-4 py-3 text-right text-gray-400">
                  {post.views.toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="mt-4 text-xs text-gray-600">
        {renderMode === 'ssr'
          ? 'Open DevTools → Network → XHR/Fetch, then click Refresh Data above to see the live request.'
          : 'Open DevTools → Network. You should see a POST/GET to /api/posts with the response JSON.'}
      </p>
    </div>
  )
}
