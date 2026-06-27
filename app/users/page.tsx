import Link from 'next/link'
import { ssrFetch } from '@/lib/ssrLogger'

interface User { id: number; name: string; role: string; joined: string }
interface ApiResponse { source: string; timestamp: string; count: number; data: User[] }

async function getUsers(): Promise<ApiResponse> {
  const res = await ssrFetch(
    'http://localhost:3000/api/users',
    { cache: 'no-store' },
    'UsersPage → getUsers()'
  )
  return res.json()
}

export default async function UsersPage() {
  const { data: users, timestamp, source } = await getUsers()

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <div className="mb-8">
        <Link href="/" className="text-xs text-gray-500 hover:text-gray-300 mb-4 inline-block">← back</Link>
        <h1 className="text-2xl font-bold text-white mb-1">Users</h1>
        <p className="text-xs text-gray-500">
          Server Component — fetch ran on the server.
          Check the <Link href="/ssr-inspector" className="text-emerald-400 underline">SSR Inspector</Link> to see this call.
        </p>
      </div>

      <div className="border border-emerald-800 bg-emerald-950/40 rounded-lg p-4 mb-8 text-xs space-y-1">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-emerald-400 font-semibold">Server-Side Rendered</span>
        </div>
        <div className="text-gray-400"><span className="text-gray-500">source:</span> <span className="text-white">{source}</span></div>
        <div className="text-gray-400"><span className="text-gray-500">fetched at:</span> <span className="text-white">{new Date(timestamp).toLocaleTimeString()}</span></div>
        <div className="text-gray-400"><span className="text-gray-500">logged to:</span> <span className="text-sky-400">ssr-requests.json (see SSR Inspector)</span></div>
      </div>

      <div className="border border-gray-800 rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-800 bg-gray-900">
              <th className="text-left px-4 py-3 text-gray-400 font-normal">ID</th>
              <th className="text-left px-4 py-3 text-gray-400 font-normal">Name</th>
              <th className="text-left px-4 py-3 text-gray-400 font-normal">Role</th>
              <th className="text-left px-4 py-3 text-gray-400 font-normal">Joined</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user, i) => (
              <tr key={user.id} className={`border-b border-gray-800/50 ${i % 2 === 0 ? 'bg-gray-900/30' : ''}`}>
                <td className="px-4 py-3 text-gray-500">#{user.id}</td>
                <td className="px-4 py-3 text-white">{user.name}</td>
                <td className="px-4 py-3 text-gray-300">{user.role}</td>
                <td className="px-4 py-3 text-gray-500">{user.joined}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
