import { supabase } from './supabase'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface DailyCount {
  id: string
  date: string        // 'YYYY-MM-DD'
  count: number       // 0–20000
  created_at: string
  updated_at: string
}

// ─── Table name ───────────────────────────────────────────────────────────────

const TABLE = 'daily_counts' as const

// ─── Queries ──────────────────────────────────────────────────────────────────

/** Get the count record for a specific date (YYYY-MM-DD). Returns null if not found. */
export async function getCountByDate(date: string): Promise<DailyCount | null> {
  const { data, error } = await supabase
    .from(TABLE)
    .select('*')
    .eq('date', date)
    .maybeSingle()

  if (error) throw new Error(error.message)
  return data as DailyCount | null
}

/** Get all count records ordered by date descending. */
export async function getAllCounts(): Promise<DailyCount[]> {
  const { data, error } = await supabase
    .from(TABLE)
    .select('*')
    .order('date', { ascending: false })

  if (error) throw new Error(error.message)
  return (data ?? []) as DailyCount[]
}

/** Get counts within a date range (inclusive). Dates as YYYY-MM-DD strings. */
export async function getCountsInRange(from: string, to: string): Promise<DailyCount[]> {
  const { data, error } = await supabase
    .from(TABLE)
    .select('*')
    .gte('date', from)
    .lte('date', to)
    .order('date', { ascending: true })

  if (error) throw new Error(error.message)
  return (data ?? []) as DailyCount[]
}

/**
 * Upsert (create or update) the count for a date.
 * newCount is clamped to 0–20000.
 */
export async function setCount(date: string, newCount: number): Promise<DailyCount> {
  const clamped = Math.max(0, Math.min(20000, Math.round(newCount)))

  const { data, error } = await supabase
    .from(TABLE)
    .upsert(
      { date, count: clamped, updated_at: new Date().toISOString() },
      { onConflict: 'date' }
    )
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data as DailyCount
}

/** Increment count by delta (+/−). Fetches current value, then upserts. */
export async function incrementCount(date: string, delta: number): Promise<DailyCount> {
  const existing = await getCountByDate(date)
  const current  = existing?.count ?? 0
  return setCount(date, current + delta)
}

/** Delete a count record by date. */
export async function deleteCountByDate(date: string): Promise<void> {
  const { error } = await supabase.from(TABLE).delete().eq('date', date)
  if (error) throw new Error(error.message)
}