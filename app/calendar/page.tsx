'use client'

import { useState, useEffect, CSSProperties } from 'react'
import { useRouter } from 'next/navigation'
import Nav from '@/components/Nav'
import type { DailyCount } from '@/lib/db'

const DAYS   = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'] as const
const MONTHS = [
  'January', 'February', 'March',     'April',   'May',      'June',
  'July',    'August',   'September', 'October', 'November', 'December',
] as const

function toLocalDate(d: Date = new Date()): string {
  return d.toISOString().slice(0, 10)
}

function cellColor(count: number | undefined): string {
  if (!count) return 'transparent'
  const pct = Math.min(1, count / 20000)
  if (pct < 0.25) return 'rgba(232,255,71,0.15)'
  if (pct < 0.5)  return 'rgba(232,255,71,0.3)'
  if (pct < 0.75) return 'rgba(232,255,71,0.5)'
  return 'rgba(232,255,71,0.75)'
}

const navBtnStyle: CSSProperties = {
  width: '40px', height: '40px',
  borderRadius: '50%',
  border: '1px solid var(--border)',
  background: 'transparent',
  color: 'var(--text)',
  fontSize: '18px',
  cursor: 'pointer',
}

export default function CalendarPage() {
  const router = useRouter()
  const today  = toLocalDate()
  const now    = new Date()

  const [year,   setYear]   = useState<number>(now.getFullYear())
  const [month,  setMonth]  = useState<number>(now.getMonth())
  const [counts, setCounts] = useState<Record<string, number>>({})

  useEffect(() => {
    const m    = String(month + 1).padStart(2, '0')
    const from = `${year}-${m}-01`
    const last = new Date(year, month + 1, 0).getDate()
    const to   = `${year}-${m}-${last}`

    fetch(`/api/counts-range?from=${from}&to=${to}`)
      .then((r) => r.json() as Promise<DailyCount[]>)
      .then((arr) => {
        const map: Record<string, number> = {}
        arr.forEach((row) => { map[row.date] = row.count })
        setCounts(map)
      })
  }, [year, month])

  function prevMonth() {
    if (month === 0) { setYear((y) => y - 1); setMonth(11) }
    else setMonth((m) => m - 1)
  }
  function nextMonth() {
    if (month === 11) { setYear((y) => y + 1); setMonth(0) }
    else setMonth((m) => m + 1)
  }

  const firstDay    = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const cells: (number | null)[] = []
  for (let i = 0; i < firstDay; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) cells.push(d)

  const maxCount = Math.max(...Object.values(counts), 0)

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', flexDirection: 'column' }}>
      <Nav />

      <main style={{ flex: 1, maxWidth: '700px', width: '100%', margin: '0 auto', padding: '40px 24px' }}>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '32px' }}>
          <button onClick={prevMonth} style={navBtnStyle}>←</button>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '28px', fontWeight: 700, letterSpacing: '-0.02em' }}>
              {MONTHS[month]}
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--muted)', letterSpacing: '0.1em' }}>
              {year}
            </div>
          </div>
          <button onClick={nextMonth} style={navBtnStyle}>→</button>
        </div>

        {/* Day labels */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '4px', marginBottom: '4px' }}>
          {DAYS.map((d) => (
            <div key={d} style={{
              textAlign: 'center',
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              color: 'var(--muted)',
              letterSpacing: '0.1em',
              padding: '6px 0',
            }}>
              {d}
            </div>
          ))}
        </div>

        {/* Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '4px' }}>
          {cells.map((day, i) => {
            if (day === null) return <div key={`empty-${i}`} />

            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
            const count   = counts[dateStr]
            const isToday = dateStr === today

            return (
              <button
                key={dateStr}
                onClick={() => router.push(`/edit?date=${dateStr}`)}
                style={{
                  aspectRatio: '1',
                  borderRadius: '8px',
                  border: isToday ? '1px solid var(--accent)' : '1px solid var(--border)',
                  background: cellColor(count),
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '2px',
                  transition: 'transform 0.1s, border-color 0.15s',
                  padding: '4px',
                }}
                onMouseEnter={(e) => { (e.currentTarget).style.transform = 'scale(1.06)' }}
                onMouseLeave={(e) => { (e.currentTarget).style.transform = 'scale(1)' }}
              >
                <span style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '13px',
                  color: isToday ? 'var(--accent)' : 'var(--text)',
                  fontWeight: isToday ? 500 : 300,
                }}>
                  {day}
                </span>
                {count != null && count > 0 && (
                  <span style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '9px',
                    color: 'var(--accent)',
                    letterSpacing: '-0.03em',
                  }}>
                    {count >= 1000 ? `${(count / 1000).toFixed(1)}k` : count}
                  </span>
                )}
              </button>
            )
          })}
        </div>

        {/* Legend */}
        {maxCount > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '24px', justifyContent: 'flex-end' }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--muted)' }}>0</span>
            {[0.15, 0.3, 0.5, 0.75].map((op) => (
              <div key={op} style={{ width: '16px', height: '10px', borderRadius: '2px', background: `rgba(232,255,71,${op})` }} />
            ))}
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--muted)' }}>20k</span>
          </div>
        )}
      </main>
    </div>
  )
}