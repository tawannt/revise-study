import { useState } from 'react'
import { ArrowRight, Shuffle } from 'lucide-react'
import topics from '@/data/question-bank/catalog.json'
import { sampleBank, shuffle, toggle, type Attempt, type BankItem, type Language, type Mode, type Progress } from './exam-state'

export async function readBank(): Promise<BankItem[]> {
  const groups = await Promise.all(topics.map(async topic => {
    const response = await fetch('/question-bank/' + topic.id + '.json')
    if (!response.ok) throw Error()
    return response.json() as Promise<BankItem[]>
  }))
  return groups.flat()
}

type Props = {
  locale: Language
  items: BankItem[]
  runs: Attempt[]
  progress: Progress
  flags: string[]
  start: (mode: Mode, ids: string[], minutes: number, mix: boolean) => void
  resume: (run: Attempt) => void
}

export default function Bank({ locale, items, runs, progress, flags, start, resume }: Props) {
  const t = (en: string, vi: string) => locale === 'vi' ? vi : en
  const [selected, setSelected] = useState<string[]>([])
  const [levels, setLevels] = useState<string[]>([])
  const [sub, setSub] = useState('')
  const [tag, setTag] = useState('')
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [timed, setTimed] = useState(false)
  const [priority, setPriority] = useState(false)
  const [mix, setMix] = useState(true)
  const [random, setRandom] = useState(true)
  const [count, setCount] = useState('30')
  const [minutes, setMinutes] = useState('45')
  const labels = { practice:t('Practice','Luyện tập'), timed:t('Custom exam','Tạo đề thi'), retry:t('Retry','Ôn lại') }
  const difficulties = { easy:t('Easy','Dễ'), medium:t('Medium','Vừa'), hard:t('Hard','Khó') }
  const scoped = items.filter(q => !selected.length || selected.includes(topics[q.section].id))
  const normalize = (v: string) => v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d')
  const search = normalize(query.trim())
  const pool = scoped.filter(q => (!levels.length || levels.includes(q.difficulty)) && (!sub || sub === q.subcategory) && (!tag || q.tags.includes(tag))
    && (!search || normalize([q.id,q.subcategory,...q.tags,q.prompt.vi,q.prompt.en].join(' ')).includes(search)))
  const filters: [string,string,(q: BankItem) => boolean][] = [
    ['',t('All','Tất cả'),() => true],
    ['new',t('Unseen','Chưa làm'),q => !progress[q.id]],
    ['right',t('Correct','Đúng'),q => progress[q.id]?.result === 'right'],
    ['wrong',t('Missed','Sai hoặc bỏ trống'),q => ['wrong','blank'].includes(progress[q.id]?.result)],
    ['flagged',t('Flagged','Đã đánh dấu'),q => flags.includes(q.id)],
  ]
  const matches = pool.filter(filters.find(f => f[0] === status)![2])
  const valid = matches.length > 0 && (!timed || (Number.isInteger(+count) && +count > 0 && +count <= matches.length &&
    Number.isInteger(+minutes) && +minutes > 0 && +minutes <= 1440))
  function launch() {
    if (!valid) return
    const preferred = priority ? matches.filter(filters[3][2]).map(q => q.id) : []
    const ids = timed ? sampleBank(matches,+count,random,preferred) : (random ? shuffle(matches) : matches).map(q => q.id)
    start(timed ? 'timed' : 'practice', ids, +minutes, mix)
  }
  function numberField(title: string, value: string, set: (v:string) => void, choices: number[], max:number) {
    return <div className="exam-row"><label>{title} <input type="number" min={1} max={max} value={value} onChange={e => set(e.target.value)}/></label>
      {choices.map(n => <button className="exam-outline" key={n} aria-pressed={String(n)===value} disabled={n>max} onClick={() => set(String(n))}>{n}</button>)}</div>
  }
  function attemptLink(run: Attempt) {
    return <button className="exam-link" key={run.start} onClick={() => resume(run)}>
      {run.end ? t('Results','Kết quả') : t('Resume','Tiếp tục')} · {run.mode === 'timed' ? t('Exam','Thi thử') : labels[run.mode]} · {new Date(run.start).toLocaleString(locale)} · {run.end ? run.score+'/'+run.total : (run.mode === 'timed' ? run.ids.filter(id => run.answers[id]?.length).length : run.checked.length)+'/'+run.ids.length}
    </button>
  }
  const finished = runs.filter(r => r.end)
  return <>
    <div className="eyebrow">AI &amp; ML</div><h1>{t('Question Bank','Ngân hàng câu hỏi')}</h1>
    {runs.filter(r => !r.end).map(attemptLink)}
    <div className="exam-row spread"><h2>{t('Topics','Chủ đề')} · {Object.keys(progress).length}/{items.length}</h2>
      <button className="button-quiet" onClick={() => {setSelected([]);setLevels([]);setSub('');setTag('');setQuery('');setStatus('')}}>{t('Clear filters','Xóa bộ lọc')}</button></div>
    <div className="bank-topics">{topics.map((topic,i) => {
      const done = items.filter(q => q.section === i && progress[q.id]).length
      return <button className="exam-outline" key={topic.id} aria-pressed={selected.includes(topic.id)}
        onClick={() => {setSelected(toggle(selected,topic.id));setSub('');setTag('')}}>
        <span>{topic.title[locale]}</span><small>{done}/{topic.count}</small>
        <progress value={done} max={topic.count}/></button>
    })}</div>
    <section className="exam-box bank-controls">
      <div className="exam-row"><input aria-label={t('Search','Tìm kiếm')} type="search" placeholder={t('Question, ID or tag…','Câu hỏi, mã câu hoặc thẻ…')} value={query} onChange={e => setQuery(e.target.value)}/>
        <select aria-label={t('Subtopic','Chủ đề con')} value={sub} onChange={e => setSub(e.target.value)}>
          <option value="">{t('All subtopics','Mọi chủ đề con')}</option>
          {[...new Set(scoped.map(q => q.subcategory))].sort().map(s => <option key={s}>{s}</option>)}
        </select>
        <select aria-label={t('Tag','Thẻ')} value={tag} onChange={e => setTag(e.target.value)}>
          <option value="">{t('All tags','Mọi thẻ')}</option>
          {[...new Set(scoped.flatMap(q => q.tags))].sort().map(s => <option key={s}>{s}</option>)}
        </select></div>
      <div className="exam-row">{t('Difficulty','Độ khó')}{Object.entries(difficulties).map(([key,title]) => <button className="exam-outline" key={key} aria-pressed={levels.includes(key)} onClick={() => setLevels(toggle(levels,key))}>{title}</button>)}</div>
      <div className="exam-row filters">{filters.map(([id,title,test]) => <button key={id} aria-pressed={status===id} onClick={() => setStatus(id)}>{title} · {pool.filter(test).length}</button>)}</div>
      <div className="exam-row bank-modes">{[false,true].map(v => <button className="exam-outline" key={String(v)} aria-pressed={v===timed} onClick={() => setTimed(v)}>{v ? labels.timed : labels.practice}</button>)}
        <strong aria-live="polite">{matches.length} {t('matching questions','câu phù hợp')}</strong></div>
      {timed && <>
        {numberField(t('Questions','Số câu'),count,setCount,[10,20,30,40,50],matches.length)}
        {numberField(t('Minutes','Số phút'),minutes,setMinutes,[15,30,45,60],1440)}
        <small>{t('Questions are balanced across matching topics.','Đề chia đều số câu giữa các chủ đề phù hợp.')}</small>
      </>}
      <div className="exam-row"><Shuffle size={16}/>
        <label><input type="checkbox" checked={random} onChange={() => setRandom(!random)}/> {t('Shuffle questions','Trộn câu')}</label>
        <label><input type="checkbox" checked={mix} onChange={() => setMix(!mix)}/> {t('Shuffle answers','Trộn đáp án')}</label>
        {timed && <label><input type="checkbox" checked={priority} onChange={() => setPriority(!priority)}/> {t('Prioritize missed questions','Ưu tiên câu sai')}</label>}
      </div>
      {!valid && <small role="status">{!matches.length ? t('No matches. Adjust your filters.','Không có câu phù hợp. Hãy đổi bộ lọc.') : t('Choose a valid question count and 1–1440 minutes.','Chọn số câu trong phạm vi hiện có và thời gian từ 1 đến 1440 phút.')}</small>}
      <button className="button-primary" disabled={!valid} onClick={launch}>{timed ? t('Start exam','Bắt đầu thi') : t('Start practice','Bắt đầu luyện tập')}<ArrowRight size={16}/></button>
    </section>
    {!timed && !!matches.length && <details className="bank-preview">
      <summary>{t('Browse matching questions','Xem danh sách câu phù hợp')} ({matches.length})</summary>
      <div>{matches.map(q => <button key={q.id} className="exam-link" onClick={() => start('practice',[q.id],0,mix)}>
        <small>{q.id} · {q.subcategory} · {difficulties[q.difficulty]} · {progress[q.id]?.attempts ?? 0} {t('attempts','lượt làm')}</small>
        <span>{q.prompt[locale]}</span>
      </button>)}</div>
    </details>}
    {!!finished.length && <details><summary>{t('History','Lịch sử')} ({finished.length})</summary>{finished.map(attemptLink)}</details>}
  </>
}
