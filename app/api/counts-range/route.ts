import { NextRequest, NextResponse } from 'next/server'
import { getCountsInRange } from '@/lib/db'

export async function GET(request: NextRequest): Promise<NextResponse> {
  const { searchParams } = new URL(request.url)
  const from = searchParams.get('from')
  const to   = searchParams.get('to')

  if (!from || !to) {
    return NextResponse.json({ error: 'from and to dates required' }, { status: 400 })
  }

  try {
    const rows = await getCountsInRange(from, to)
    return NextResponse.json(rows)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}