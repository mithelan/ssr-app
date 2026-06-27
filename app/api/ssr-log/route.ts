import { NextResponse } from 'next/server'
import { getLog, clearLog } from '@/lib/ssrLogger'

export const dynamic = 'force-dynamic'

// GET /api/ssr-log — returns all logged SSR requests
export async function GET() {
  const log = getLog()
  return NextResponse.json(
    { count: log.length, entries: log },
    { headers: { 'Cache-Control': 'no-store' } }
  )
}

// DELETE /api/ssr-log — clears the log file
export async function DELETE() {
  clearLog()
  return NextResponse.json({ cleared: true })
}
