import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

const users = [
  { id: 1, name: 'Ada Lovelace',       role: 'Engineer',   joined: '2023-01-15' },
  { id: 2, name: 'Grace Hopper',       role: 'Architect',  joined: '2023-03-22' },
  { id: 3, name: 'Alan Turing',        role: 'Researcher', joined: '2023-06-10' },
  { id: 4, name: 'Linus Torvalds',     role: 'Engineer',   joined: '2024-01-03' },
  { id: 5, name: 'Margaret Hamilton',  role: 'Lead',       joined: '2024-02-28' },
]

export async function GET() {
  await new Promise(r => setTimeout(r, 120))
  return NextResponse.json(
    { source: 'SERVER', timestamp: new Date().toISOString(), count: users.length, data: users },
    { headers: { 'X-Rendered-On': 'server', 'Cache-Control': 'no-store' } }
  )
}
