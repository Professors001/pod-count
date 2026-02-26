'use client'

import { useState, useEffect, useRef } from 'react'
import Nav from '@/components/Nav'

function toLocalDate(d: Date = new Date()): string {
  return d.toISOString().slice(0, 10)
}

interface CountResponse {
  count: number
  date: string
}

export default function TodayPage() {
  const [date,    setDate]    = useState<string>(toLocalDate())
  const [count,   setCount]   = useState<number | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [animKey, setAnimKey] = useState<number>(0)
  const [btnAnim, setBtnAnim] = useState<'plus' | 'minus' | null>(null)

  useEffect(() => {
    setLoading(true)
    fetch(`/api/count?date=${date}`)
      .then((r) => r.json() as Promise<CountResponse>)
      .then((d) => { setCount(d.count ?? 0); setLoading(false) })
      .catch(() => { setCount(0); setLoading(false) })
  }, [date])

  async function adjust(delta: number): Promise<void> {
    const next = Math.max(0, Math.min(20000, (count ?? 0) + delta))
    setAnimKey((k) => k + 1)
    setBtnAnim(delta > 0 ? 'plus' : 'minus')
    setTimeout(() => setBtnAnim(null), 400)
    setCount(next)
    await fetch('/api/count', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date, count: next }),
    })
  }

  const displayNum = count ?? 0
  const pct = Math.min(1, displayNum / 20000)

  const btnStyle = (delta: number): React.CSSProperties => {
    const isPlus = delta > 0
    const isMain = Math.abs(delta) === 1
    return {
      width:      isMain ? '72px' : '56px',
      height:     isMain ? '72px' : '56px',
      borderRadius: isMain ? '50%' : '12px',
      border:     isMain ? 'none' : '1px solid var(--border)',
      background: isMain ? (isPlus ? 'var(--accent)' : 'var(--surface)') : 'transparent',
      color:      isMain ? (isPlus ? '#ffffff' : 'var(--text)') : 'var(--muted)',
      fontSize:   isMain ? '22px' : '13px',
      fontFamily: 'var(--font-mono)',
      fontWeight: isMain ? 500 : 400,
      cursor:     'pointer',
      transition: 'transform 0.1s, opacity 0.2s',
      letterSpacing: '-0.02em',
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', flexDirection: 'column' }}>
      <Nav />

      <main style={{
        flex: 1, display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        padding: '40px 24px', gap: '40px',
      }}>

        {/* Date picker */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }} className="fade-in">
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            style={{
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              color: 'var(--text)',
              borderRadius: '8px',
              padding: '10px 16px',
              fontFamily: 'var(--font-mono)',
              fontSize: '14px',
              cursor: 'pointer',
              outline: 'none',
            }}
          />
          <button
            onClick={() => setDate(toLocalDate())}
            style={{
              background: 'transparent',
              border: '1px solid var(--border)',
              color: 'var(--muted)',
              borderRadius: '8px',
              padding: '10px 14px',
              fontFamily: 'var(--font-mono)',
              fontSize: '11px',
              letterSpacing: '0.1em',
              cursor: 'pointer',
            }}
          >
            TODAY
          </button>
        </div>

        {/* Big counter */}
        <div className="fade-in" style={{ animationDelay: '0.1s', textAlign: 'center' }}>
          <div style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 'clamp(72px, 18vw, 160px)',
            fontWeight: 300,
            letterSpacing: '-0.04em',
            lineHeight: 1,
            color: loading ? 'var(--border)' : 'var(--text)',
            transition: 'color 0.3s',
            minWidth: '5ch',
          }}>
            <span key={animKey} className={animKey > 0 ? 'count-animate' : ''}>
              {loading ? '—' : displayNum.toLocaleString()}
            </span>
          </div>
          <div style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '11px',
            letterSpacing: '0.2em',
            color: 'var(--muted)',
            marginTop: '12px',
          }}>
            / 20,000
          </div>
        </div>

        {/* Progress bar */}
        <div className="fade-in" style={{
          animationDelay: '0.15s',
          width: '100%', maxWidth: '400px',
          height: '3px', background: 'var(--border)',
          borderRadius: '99px', overflow: 'hidden',
        }}>
          <div style={{
            height: '100%',
            width: `${pct * 100}%`,
            background: pct > 0.8 ? 'var(--accent2)' : 'var(--accent)',
            borderRadius: '99px',
            transition: 'width 0.3s ease, background 0.3s',
          }} />
        </div>

        {/* +/- buttons */}
        <div className="fade-in" style={{ animationDelay: '0.2s', display: 'flex', gap: '16px', alignItems: 'center' }}>
          {([-1, +1] as const).map((delta) => {
            const isPlus = delta > 0
            const isMain = Math.abs(delta) === 1
            const isActive = btnAnim === (isPlus ? 'plus' : 'minus') && isMain
            return (
              <button
                key={delta}
                onClick={() => adjust(delta)}
                disabled={loading}
                className={isActive ? 'btn-pulse' : ''}
                style={btnStyle(delta)}
                onMouseDown={(e) => { (e.currentTarget as HTMLButtonElement).style.transform = 'scale(0.94)' }}
                onMouseUp={(e)   => { (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1)' }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1)' }}
              >
                {delta > 0 ? `+${delta}` : delta}
              </button>
            )
          })}
        </div>

        <p className="fade-in" style={{
          animationDelay: '0.25s',
          fontFamily: 'var(--font-mono)',
          fontSize: '11px',
          color: 'var(--muted)',
          letterSpacing: '0.1em',
        }}>
          RANGE: 0 – 20,000
        </p>
      </main>
    </div>
  )
}