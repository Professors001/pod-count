'use client'

import { useState, useEffect, useRef, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Nav from '@/components/Nav'

function toLocalDate(d: Date = new Date()): string {
  return d.toISOString().slice(0, 10)
}

interface CountResponse {
  count: number
  date:  string
}

// ─── Main content (needs Suspense wrapper because of useSearchParams) ─────────

function EditContent() {
  const searchParams = useSearchParams()
  const router       = useRouter()

  const paramDate = searchParams.get('date')
  const [date,    setDate]    = useState<string>(paramDate ?? toLocalDate())
  const [count,   setCount]   = useState<number>(0)
  const [input,   setInput]   = useState<string>('0')
  const [loading, setLoading] = useState<boolean>(true)
  const [saving,  setSaving]  = useState<boolean>(false)
  const [saved,   setSaved]   = useState<boolean>(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setLoading(true)
    setSaved(false)
    fetch(`/api/count?date=${date}`)
      .then((r) => r.json() as Promise<CountResponse>)
      .then((d) => {
        const v = d.count ?? 0
        setCount(v)
        setInput(String(v))
        setLoading(false)
      })
  }, [date])

  async function save(newCount: number): Promise<void> {
    const clamped = Math.max(0, Math.min(20000, newCount))
    setCount(clamped)
    setInput(String(clamped))
    setSaving(true)
    setSaved(false)
    await fetch('/api/count', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ date, count: clamped }),
    })
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    setInput(e.target.value.replace(/[^0-9]/g, ''))
  }

  function handleInputBlur() {
    const parsed = parseInt(input, 10)
    if (!isNaN(parsed)) void save(parsed)
    else setInput(String(count))
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') inputRef.current?.blur()
  }

  const pct   = Math.min(1, count / 20000)
  const today = toLocalDate()

  const adjustDeltas = [-1000, -100, -10, -1, +1, +10, +100, +1000] as const

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', flexDirection: 'column' }}>
      <Nav />

      <main style={{
        flex: 1, display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        padding: '40px 24px', gap: '32px',
        maxWidth: '480px', margin: '0 auto', width: '100%',
      }}>

        {/* Date picker */}
        <div className="fade-in" style={{ width: '100%' }}>
          <label style={{
            fontFamily: 'var(--font-mono)', fontSize: '11px',
            color: 'var(--muted)', letterSpacing: '0.15em',
            display: 'block', marginBottom: '8px',
          }}>
            DATE
          </label>
          <input
            type="date"
            value={date}
            max={today}
            onChange={(e) => {
              setDate(e.target.value)
              router.replace(`/edit?date=${e.target.value}`)
            }}
            style={{
              width: '100%',
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              color: 'var(--text)',
              borderRadius: '10px',
              padding: '14px 16px',
              fontFamily: 'var(--font-mono)',
              fontSize: '16px',
              outline: 'none',
            }}
          />
        </div>

        {/* Count display / direct input */}
        <div className="fade-in" style={{ animationDelay: '0.1s', textAlign: 'center', width: '100%' }}>
          <div style={{
            fontFamily: 'var(--font-mono)', fontSize: '11px',
            color: 'var(--muted)', letterSpacing: '0.15em', marginBottom: '16px',
          }}>
            COUNT
          </div>
          <input
            ref={inputRef}
            type="text"
            inputMode="numeric"
            value={loading ? '—' : input}
            onChange={handleInputChange}
            onBlur={handleInputBlur}
            onKeyDown={handleKeyDown}
            disabled={loading}
            style={{
              width: '100%',
              textAlign: 'center',
              background: 'transparent',
              border: 'none',
              borderBottom: '2px solid var(--border)',
              color: 'var(--text)',
              fontFamily: 'var(--font-mono)',
              fontSize: 'clamp(48px, 14vw, 96px)',
              fontWeight: 300,
              letterSpacing: '-0.03em',
              outline: 'none',
              paddingBottom: '8px',
              transition: 'border-color 0.15s',
            }}
            onFocus={(e)       => { e.currentTarget.style.borderBottomColor = 'var(--accent)' }}
            onBlurCapture={(e) => { e.currentTarget.style.borderBottomColor = 'var(--border)' }}
          />
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--muted)', marginTop: '8px' }}>
            / 20,000
          </div>
        </div>

        {/* Progress bar */}
        <div style={{ width: '100%', height: '3px', background: 'var(--border)', borderRadius: '99px', overflow: 'hidden' }}>
          <div style={{
            height: '100%',
            width: `${pct * 100}%`,
            background: pct > 0.8 ? 'var(--accent2)' : 'var(--accent)',
            borderRadius: '99px',
            transition: 'width 0.3s ease',
          }} />
        </div>

        {/* Adjust buttons */}
        <div className="fade-in" style={{
          animationDelay: '0.2s',
          display: 'flex', gap: '10px',
          flexWrap: 'wrap', justifyContent: 'center',
        }}>
          {adjustDeltas.map((delta) => {
            const isPlus = delta > 0
            const isUnit = Math.abs(delta) === 1
            return (
              <button
                key={delta}
                onClick={() => void save(count + delta)}
                disabled={loading}
                style={{
                  padding: '10px 16px',
                  borderRadius: '8px',
                  border: `1px solid ${isUnit && isPlus ? 'var(--accent)' : 'var(--border)'}`,
                  background: isUnit && isPlus ? 'var(--accent)' : 'transparent',
                  color: isUnit && isPlus ? '#ffffff' : isUnit ? 'var(--text)' : 'var(--muted)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '13px',
                  cursor: 'pointer',
                  transition: 'all 0.1s',
                  letterSpacing: '-0.02em',
                }}
                onMouseEnter={(e) => {
                  const el = e.currentTarget
                  if (!(isUnit && isPlus)) el.style.borderColor = 'var(--accent)'
                  el.style.color = isUnit && isPlus ? '#0a0a0a' : 'var(--text)'
                }}
                onMouseLeave={(e) => {
                  const el = e.currentTarget
                  el.style.borderColor = isUnit && isPlus ? 'var(--accent)' : 'var(--border)'
                  el.style.color = isUnit && isPlus ? '#0a0a0a' : isUnit ? 'var(--text)' : 'var(--muted)'
                }}
              >
                {delta > 0 ? `+${delta}` : delta}
              </button>
            )
          })}
        </div>

        {/* Save status */}
        <div style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '12px',
          letterSpacing: '0.1em',
          color: saving ? 'var(--muted)' : saved ? 'var(--accent)' : 'transparent',
          transition: 'color 0.2s',
          height: '20px',
        }}>
          {saving ? 'SAVING...' : saved ? '✓ SAVED' : '·'}
        </div>
      </main>
    </div>
  )
}

// ─── Page wrapper with Suspense (required for useSearchParams in Next.js 16) ──

export default function EditPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: '100vh', background: 'var(--bg)' }} />}>
      <EditContent />
    </Suspense>
  )
}