export type Language = 'en' | 'vi'
type Text = Record<Language, string>
export type Item = {
  id: string
  page: number
  section: number
  adapted: boolean
  type: 'single' | 'multiple'
  prompt: Text
  options: { id: string; text: Text; explanation?: Text }[]
  correctAnswers: string[]
  images: { src: string; caption: Text }[]
  table?: Record<Language, { columns: string[]; rows: string[][] }>
  code?: { text: string; position: 'before' | 'after'; note?: Text }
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
  checkedAt?: Record<string, number>
  order?: Record<string, string[]>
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

export type BankItem = Item & {
  difficulty: 'easy' | 'medium' | 'hard'
  tags: string[]
  subcategory: string
}
export type Progress = Record<string, { attempts: number; last: number; result: ReturnType<typeof outcome> }>

export function progressFor(items: Item[], runs: Attempt[]) {
  const progress: Progress = {}
  const byId = new Map(items.map(q => [q.id, q]))
  for (const run of runs) {
    if (run.mode === 'timed' && !run.end) continue
    for (const id of run.mode === 'timed' ? run.ids : run.checked) {
      const item = byId.get(id)
      if (!item) continue
      const last = run.checkedAt?.[id] ?? run.end ?? run.start
      const old = progress[id]
      progress[id] = {
        attempts: (old?.attempts ?? 0) + 1,
        last: Math.max(old?.last ?? 0, last),
        result: old && old.last > last ? old.result : outcome(item, run),
      }
    }
  }
  return progress
}

export function shuffle<T>(input: T[]) {
  const values = [...input]
  for (let i = values.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[values[i], values[j]] = [values[j], values[i]]
  }
  return values
}

export function optionOrder(items: Item[]) {
  const order: Record<string, string[]> = {}
  for (const q of items) {
    const text = [q.prompt, ...q.options.flatMap(o => o.explanation ? [o.text, o.explanation] : [o.text]), ...(q.solution ? [q.solution] : []), ...(q.reviewNote ? [q.reviewNote] : [])].flatMap(t => [t.en,t.vi]).join(' ')
    if (q.images.length || /(?:^|[^\p{L}\p{N}_])[A-D](?![\p{L}\p{N}_])/u.test(text) || /all (of )?(the )?above|none of|tất cả (các )?(đáp án|phương án|ý|câu)|cả (ba|hai|[23])|trên đều/i.test(text)) continue
    order[q.id] = shuffle(q.options.map(o => o.id))
  }
  return order
}

// Draw one per topic each round, redistributing unused places when a topic runs out.
export function sampleBank(items: BankItem[], count: number, random: boolean, priority: string[] = []) {
  const preferred = new Set(priority)
  const groups = new Map<number, string[]>()
  for (const item of random ? shuffle(items) : items) {
    if (!groups.has(item.section)) groups.set(item.section, [])
    groups.get(item.section)!.push(item.id)
  }
  const queues = [...groups.values()]
  for (const queue of queues) queue.sort((a,b) => Number(preferred.has(b)) - Number(preferred.has(a)))
  const ids: string[] = []
  while (ids.length < Math.min(count, items.length)) {
    for (const queue of queues) {
      if (queue.length) ids.push(queue.shift()!)
      if (ids.length === count) break
    }
  }
  return random ? shuffle(ids) : items.filter(q => ids.includes(q.id)).map(q => q.id)
}
