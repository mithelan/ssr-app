import Link from 'next/link'
import PostsRefresher from '@/components/PostsRefresher'
import { ssrFetch } from '@/lib/ssrLogger'

interface Post { id: number; title: string; author: string; views: number; category: string }
interface ApiResponse { source: string; timestamp: string; count: number; data: Post[] }

async function getPosts(): Promise<ApiResponse> {
  const res = await ssrFetch(
    'http://localhost:3000/api/posts',
    { cache: 'no-store' },
    'PostsPage → getPosts()'
  )
  return res.json()
}

export default async function PostsPage() {
  const initialData = await getPosts()

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <div className="mb-8">
        <Link href="/" className="text-xs text-gray-500 hover:text-gray-300 mb-4 inline-block">← back</Link>
        <h1 className="text-2xl font-bold text-white mb-1">Posts</h1>
        <p className="text-xs text-gray-500">
          Initial SSR fetch is logged. Client refreshes appear in your browser Network tab.
          See all server calls in the <Link href="/ssr-inspector" className="text-emerald-400 underline">SSR Inspector</Link>.
        </p>
      </div>
      <PostsRefresher initialData={initialData} />
    </div>
  )
}
