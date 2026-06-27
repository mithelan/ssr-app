import Link from 'next/link'

const routes = [
  {
    href: '/ssr-inspector',
    label: '/ssr-inspector',
    badge: 'Inspector',
    badgeColor: 'yellow',
    desc: 'DevTools-style panel. Shows all server-side fetch() calls logged to ssr-requests.json — with URL, status, duration, headers, and initiator. Auto-refreshes every 2s.',
  },
  {
    href: '/users',
    label: '/users',
    badge: 'SSR only',
    badgeColor: 'emerald',
    desc: 'Server Component. fetch() runs via ssrFetch() — logged to disk. No XHR in browser Network tab.',
  },
  {
    href: '/posts',
    label: '/posts',
    badge: 'SSR + Client',
    badgeColor: 'sky',
    desc: 'SSR initial load (logged). A "Refresh" button triggers a client-side fetch visible in the browser Network tab.',
  },
  {
    href: '/api/users',
    label: '/api/users',
    badge: 'API Route',
    badgeColor: 'violet',
    desc: 'Raw JSON endpoint. Always runs on the server.',
  },
  {
    href: '/api/ssr-log',
    label: '/api/ssr-log',
    badge: 'Log API',
    badgeColor: 'orange',
    desc: 'Returns the raw ssr-requests.json log. GET to read, DELETE to clear.',
  },
]

const badgeClass: Record<string, string> = {
  yellow:  'bg-yellow-950  text-yellow-400  border-yellow-800',
  emerald: 'bg-emerald-950 text-emerald-400 border-emerald-800',
  sky:     'bg-sky-950     text-sky-400     border-sky-800',
  violet:  'bg-violet-950  text-violet-400  border-violet-800',
  orange:  'bg-orange-950  text-orange-400  border-orange-800',
}

export default function HomePage() {
  return (
    <div className="max-w-3xl mx-auto px-6 py-16">
      <div className="mb-12">
        <p className="text-xs text-emerald-400 mb-2 tracking-widest uppercase">Next.js 14 · App Router</p>
        <h1 className="text-3xl font-bold text-white mb-3">SSR Demo</h1>
        <p className="text-sm text-gray-400 leading-relaxed max-w-xl">
          Server-side fetch calls are invisible in the browser Network tab.
          This project logs them to <code className="bg-gray-800 px-1 rounded text-gray-200">ssr-requests.json</code>{' '}
          and surfaces them in a DevTools-style inspector.
        </p>
      </div>

      <div className="space-y-3">
        {routes.map(route => (
          <Link
            key={route.href}
            href={route.href}
            className="block border border-gray-800 hover:border-gray-600 rounded-lg p-5
                       transition-colors group bg-gray-900/20 hover:bg-gray-900/60"
          >
            <div className="flex items-center gap-3 mb-2">
              <code className="text-sm text-white group-hover:text-gray-100">{route.label}</code>
              <span className={`text-xs px-2 py-0.5 rounded border ${badgeClass[route.badgeColor]}`}>
                {route.badge}
              </span>
            </div>
            <p className="text-xs text-gray-500 leading-relaxed">{route.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}
