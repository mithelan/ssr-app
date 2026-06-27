import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

const posts = [
  { id: 1, title: 'Understanding SSR in Next.js',         author: 'Ada Lovelace',    views: 4821, category: 'Engineering' },
  { id: 2, title: 'Server Components vs Client Components', author: 'Grace Hopper', views: 3102, category: 'Architecture' },
  { id: 3, title: 'Why fetch() on the Server Is Different', author: 'Alan Turing',  views: 2789, category: 'Deep Dive' },
  { id: 4, title: 'API Routes Are Always Server-Side',      author: 'Linus Torvalds', views: 1934, category: 'Engineering' },
  { id: 5, title: 'Network Tab: What You See vs Reality',   author: 'Margaret Hamilton', views: 5513, category: 'Devtools' },
]

export async function GET() {
  await new Promise(r => setTimeout(r, 80))

  return NextResponse.json(
    {
      source: 'SERVER',
      timestamp: new Date().toISOString(),
      count: posts.length,
      data: posts,
    },
    {
      headers: {
        'X-Rendered-On': 'server',
        'X-Route-Type': 'api-route-handler',
        'Cache-Control': 'no-store',
      },
    }
  )
}
