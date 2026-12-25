export type Language = 'en' | 'vi'
type Text = Record<Language, string>
export type Item = {
  id: string
  page: number
  section: number
  adapted: boolean
  type: 'single' | 'multiple'
  prompt: Text
  options: { id: string; text: Text; explanation: Text }[]
  correctAnswers: string[]
  images: { src: string; caption: Text }[]
  reviewNote?: Text
  solution?: Text
}
export type Mode = 'practice' | 'timed' | 'retry'
export type Attempt = {
  exam: string
  mode: Mode
  start: number
  deadline?: number
  end?: number
  ids: string[]
  index: number
  answers: Record<string, string[]>
  checked: string[]
  flags: string[]
  score?: number
  total?: number
}
export type Journal = Record<string, Attempt[]>

export function toggle(values: string[], id: string) {
  return values.includes(id) ? values.filter(v => v !== id) : [...values, id]
}
export function choose(item: Item, values: string[], id: string) {
  if (values.includes(id)) return toggle(values, id)
  if (item.type === 'single' || id === 'none') return [id]
  return [...values.filter(v => v !== 'none'), id]
}
export function outcome(item: Item, attempt: Attempt) {
  const picks = attempt.answers[item.id] ?? []
  if (item.reviewNote) return 'excluded'
  if (!picks.length) return 'blank'
  const key = item.correctAnswers.length ? item.correctAnswers : ['none']
  return picks.length === key.length && key.every(v => picks.includes(v)) ? 'right' : 'wrong'
}
export function finish(attempt: Attempt, items: Item[], now: number): Attempt {
  const results = items.filter(q => attempt.ids.includes(q.id)).map(q => outcome(q, attempt))
  return { ...attempt, end: Math.min(now, attempt.deadline ?? now),
    score: results.filter(r => r === 'right').length,
    total: results.filter(r => r !== 'excluded').length }
}
export function percentage(a: Attempt) {
  return a.total ? Math.round(100 * (a.score ?? 0) / a.total) : 0
}
