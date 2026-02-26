import { NextRequest, NextResponse } from 'next/server'
import { getCountByDate, setCount } from '@/lib/db'

export async function GET(request: NextRequest): Promise<NextResponse> {
  const { searchParams } = new URL(request.url)
  const date = searchParams.get('date')

  if (!date) {
    return NextResponse.json({ error: 'date required' }, { status: 400 })
  }

  try {
    const row = await getCountByDate(date)
    return NextResponse.json({ count: row?.count ?? 0, date })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

interface SetCountBody {
  date:  string
  count: number
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  const body = (await request.json()) as Partial<SetCountBody>
  const { date, count } = body

  if (!date || count == null) {
    return NextResponse.json({ error: 'date and count required' }, { status: 400 })
  }

  try {
    const row = await setCount(date, count)
    return NextResponse.json(row)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}