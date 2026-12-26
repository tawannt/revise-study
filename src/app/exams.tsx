'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, Clock3, Flag, Maximize2, Star, X } from 'lucide-react'
import Bank, { readBank } from './bank'
import topics from '@/data/question-bank/catalog.json'
import exams from '@/data/exams/catalog.json'
import Markdown from './markdown'
import { optionOrder, progressFor, type BankItem, choose, finish, outcome, percentage, toggle, type Attempt, type Item, type Journal, type Language, type Mode } from './exam-state'
import './exams.css'

const bankMeta = { id:'bank', title:{en:'Question Bank',vi:'Ngân hàng câu hỏi'}, school:'', source:'question_bank',
  minutes:45, count:topics.reduce((n,t) => n+t.count,0), sections:topics.map(t => t.title) }
const bankStorage = 'revise-bank-v1'
const groups = ['Viettel', 'AI Vietnam', 'HUB', 'Olympic']
function group(school: string) {
  if (school === 'NewGen' || school === 'MoMo') return 'bonus'
  return !groups.includes(school) ? 'international' : ['HUB','Olympic'].includes(school) ? 'academic' : school
}
const durations = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000))
  return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map(n => String(n).padStart(2, '0')).join(':')
}
async function readPaper(id: string): Promise<Item[]> {
  if (id === 'bank') return readBank()
  const res = await fetch('/exams/' + id + '.json')
  if (!res.ok) throw Error()
  return res.json()
}

export default function Exams({ locale: l, bank }: { locale: Language; bank: boolean }) {
  const storage = bank ? 'revise-custom-exams-v1' : 'revise-exams-v1'
  const focus = storage + '-open'
  const catalog = bank ? [bankMeta] : exams
  const [flags, setFlags] = useState<string[]>([])
  const [mix, setMix] = useState(false)
  const [collection, setCollection] = useState('')
  const t = (en: string, vi: string) => l === 'vi' ? vi : en
  const [log, setLog] = useState<Journal>({})
  const [current, setCurrent] = useState<Attempt>()
  const [paper, setPaper] = useState<Item[]>([])
  const [review, setReview] = useState(false)
  const [school, setSchool] = useState('')
  const [busy, setBusy] = useState(true)
  const [error, setError] = useState(false)
  const [unsaved, setUnsaved] = useState(false)
  const [now, setNow] = useState(0)
  const [zoom, setZoom] = useState('')
  const dialog = useRef<HTMLDialogElement>(null)
  const library = bank ? bankMeta.title[l] : t('Exams', 'Đề thi')
  const practice = t('Practice', 'Luyện tập')
  const timed = t('Timed exam', 'Thi thử')
  const retry = t('Retry missed questions', 'Ôn câu sai và bỏ trống')
  const labels = { practice, timed, retry }
  const right = t('Correct', 'Đúng')
  const blank = t('Unanswered', 'Bỏ trống')
  const wrong = t('Incorrect', 'Sai')
  const excluded = t('Unscored', 'Không tính điểm')
  const scoring = t('Revise scoring · 1 point for an exact match, 0 for a wrong or blank answer.', 'Thang điểm Revise · Đúng đủ được 1 điểm, sai hoặc bỏ trống được 0.')
  const warning = unsaved && <p role="alert">{t('Cannot save progress in this browser.', 'Không thể lưu tiến độ trong trình duyệt này.')}</p>

  function persist(next: Journal, open?: Attempt) {
    setLog(next)
    setCurrent(open)
    try {
      localStorage.setItem(storage, JSON.stringify(next))
      if (open) sessionStorage.setItem(focus, JSON.stringify([open.exam, open.start]))
      else sessionStorage.removeItem(focus)
    } catch { setUnsaved(true) }
  }

  useEffect(() => {
    let cancelled = false
    async function restore() {
      let saved: Journal = {}
      let selection: [string, number] | undefined
      try {
        if (bank) {
          const marked = JSON.parse(localStorage.getItem(bankStorage) || '{}')?.flags
          if (Array.isArray(marked)) setFlags(marked)
        }
        const parsed = JSON.parse(localStorage.getItem(storage) || '{}')
        saved = Object.fromEntries(catalog.map(({ id }) => [id, parsed?.[id] ?? []]))
        selection = JSON.parse(sessionStorage.getItem(focus) || 'null')
      } catch { setUnsaved(true) }
      for (const { id } of catalog) {
        const runs = (Array.isArray(saved[id]) ? saved[id] : []).filter(r =>
          r?.exam === id && Array.isArray(r.ids) && r.ids.length && r.index >= 0 && r.index < r.ids.length &&
          Array.isArray(r.flags) && Array.isArray(r.checked) && r.answers && typeof r.start === 'number')
        saved[id] = runs
        const chosen = runs.find(r => selection?.[0] === id && r.start === selection[1])
        if (!bank && !chosen && !runs.some(r => !r.end && r.deadline && r.deadline <= Date.now())) continue
        try {
          const data = await readPaper(id)
          if (cancelled) return
          saved[id] = runs.map(r => !r.end && r.deadline && r.deadline <= Date.now() ? finish(r, data, Date.now()) : r)
          if (chosen && !chosen.ids.every(key => data.some(q => q.id === key))) selection = undefined
          if (bank || chosen) setPaper(data)
        } catch { if (!cancelled) setError(true); if (chosen) selection = undefined }
      }
      if (cancelled) return
      setNow(Date.now())
      persist(saved, selection ? saved[selection[0]]?.find(r => r.start === selection?.[1]) : undefined)
      setBusy(false)
    }
    restore()
    return () => { cancelled = true }
  }, [])

  const progress = useMemo(() => bank ? progressFor(paper, log.bank ?? []) : {}, [bank, paper, log.bank])
  useEffect(() => {
    if (!bank || busy || !paper.length) return
    try { localStorage.setItem(bankStorage, JSON.stringify({flags, progress})) }
    catch { setUnsaved(true) }
  }, [bank, busy, paper, progress, flags])

  function save(run: Attempt) {
    const runs = log[run.exam] ?? []
    const next = runs.some(x => x.start === run.start)
      ? runs.map(x => x.start === run.start ? run : x) : [run, ...runs]
    persist({ ...log, [run.exam]: next }, run)
  }
  useEffect(() => {
    if (!current || current.end || !current.deadline) return
    function tick() { setNow(Date.now()) }
    tick()
    const timer = window.setInterval(tick, 500)
    window.addEventListener('focus', tick)
    return () => { clearInterval(timer); window.removeEventListener('focus', tick) }
  }, [current?.start, current?.end, current?.deadline])
  useEffect(() => {
    if (current?.deadline && !current.end && now >= current.deadline) save(finish(current, paper, now))
  }, [now, current, paper])
  useEffect(() => { window.scrollTo(0, 0) }, [current?.index, current?.start, current?.end, review])
  // Settle an exam even if the student has returned to the catalog or is studying another paper.
  useEffect(() => {
    if (busy || error) return
    const waiting = Object.values(log).flat()
      .filter(a => !a.end && a.deadline && a.start !== current?.start)
      .sort((a,b) => a.deadline! - b.deadline!)[0]
    if (!waiting) return
    let cancelled = false
    const timer = window.setTimeout(async () => {
      try {
        const data = await readPaper(waiting.exam)
        if (cancelled) return
        const updated = log[waiting.exam].map(a => a.start === waiting.start ? finish(a,data,Date.now()) : a)
        persist({...log, [waiting.exam]:updated},current)
      } catch { if (!cancelled) setError(true) }
    }, Math.max(0, waiting.deadline! - Date.now()))
    return () => { cancelled = true; clearTimeout(timer) }
  }, [log, busy, current, error])

  async function open(id: string, mode: Mode, previous?: Attempt, subset?: string[], limit?: number, mixOptions = mix) {
    setBusy(true)
    setError(false)
    try {
      const data = bank && paper.length ? paper : await readPaper(id)
      if (previous && previous.ids.some(key => !data.some(q => q.id === key))) throw Error('Paper version mismatch')
      const start = Date.now()
      const entry = catalog.find(e => e.id === id)!
      const minutes = limit ?? entry.minutes
      const run: Attempt = previous ?? {
        exam: id, mode, start, deadline: mode === 'timed' ? start + minutes * 60000 : undefined,
        order: mixOptions && group(entry.school) !== 'bonus' ? optionOrder(data.filter(q => !subset || subset.includes(q.id))) : undefined,
        ids: subset ?? data.map(item => item.id), index: 0, answers: {}, checked: [], flags: [],
      }
      setPaper(data)
      setNow(start)
      setReview(false)
      save(run.deadline && !run.end && run.deadline <= start ? finish(run, data, start) : run)
    } catch { setError(true) }
    finally { setBusy(false) }
  }

  if (busy) return <div className="page-content" role="status">{t('Loading exams…', 'Đang tải đề thi…')}</div>
  const failure = error && <p role="alert">{t('Could not load the paper. Please try again.', 'Không tải được đề. Vui lòng thử lại.')}</p>
  const meta = catalog.find(e => e.id === current?.exam)
  if (!current || !meta) {
    if (bank) return <div className="page-content exams">
      {warning}{failure}
      {paper.length ? <Bank locale={l} items={paper as BankItem[]} runs={log.bank ?? []} flags={flags} progress={progress}
        start={(mode,ids,minutes,shuffle) => open('bank',mode,undefined,ids,minutes,shuffle)}
        resume={run => open('bank',run.mode,run)}/> :
        <button className="exam-outline" onClick={() => window.location.reload()}>{t('Reload','Tải lại')}</button>}
    </div>
    const schools = [['',t('All','Tất cả')],['bonus','Bonus'],['Viettel','Viettel'],['AI Vietnam','AI Vietnam'],['academic',t('University & Olympic','Đại học & Olympic')],['international',t('International','Quốc tế')]]
    const collections = [['vt-ai-', 'AI Engineer 2025'], ['vt-ds-', 'Data Scientist 2026']]
    const latest = catalog.map(e => log[e.id]?.find(r => r.end && r.mode === 'timed')).filter((r): r is Attempt => !!r)
    const total = latest.reduce((n, r) => n + (r.total ?? 0), 0)
    const points = latest.reduce((n, r) => n + (r.score ?? 0), 0)
    return <div className="page-content exams">
      {warning}{failure}
      <div className="eyebrow">AI &amp; ML</div>
      <h1>{library}</h1>
      <div className="exam-metrics">{[
        [catalog.length, library], [catalog.reduce((n, e) => n + e.count, 0), t('Questions', 'Câu hỏi')],
        [latest.length, t('Exams submitted', 'Đề đã thi')], [total ? Math.round(100 * points / total) + '%' : '—', t('Accuracy across latest attempts', 'Độ chính xác các lần thi gần nhất')],
      ].map(([n, title]) => <div key={title}><strong>{n}</strong>{title}</div>)}</div>
      <div className="exam-row filters">{schools.map(([s,name]) => <button key={s} aria-pressed={school === s} onClick={() => { setSchool(s); setCollection('') }}>{name}</button>)}</div>
      {school !== 'bonus' && <label className="exam-row mix-options"><input type="checkbox" checked={mix} onChange={() => setMix(!mix)}/>{t('Shuffle independent options on new attempts','Trộn đáp án độc lập cho lượt làm mới')}</label>}
      {collection && <button className="button-quiet" onClick={() => setCollection('')}><ArrowLeft size={15}/>{t('All collections','Tất cả bộ đề')}</button>}
      <div className="exam-grid">
        {!collection && (!school || school === 'Viettel') && collections.map(([prefix,name]) => {
          const papers = catalog.filter(e => e.id.startsWith(prefix))
          const submitted = papers.filter(e => log[e.id]?.some(r => r.end && r.mode === 'timed')).length
          return <article className="exam-box" key={prefix}>
            <b className="eyebrow">VIETTEL DIGITAL TALENT</b><h2>{name}</h2>
            <p>{papers.length} {t('papers','đề')} × {papers[0]?.count} {t('questions','câu')} · 45 {t('min each','phút mỗi đề')}</p>
            <small>{submitted}/{papers.length} {t('submitted','đề đã thi')}</small>
            <progress max={papers.length} value={submitted}/>
            <button className="exam-outline" onClick={() => setCollection(prefix)}>{t('View papers','Xem bộ đề')}<ArrowRight size={15}/></button>
          </article>
        })}
        {catalog.filter(e => collection ? e.id.startsWith(collection) : e.school !== 'Viettel' && (!school || school === group(e.school))).map(e => {
        const runs = log[e.id] ?? []
        const study = runs.find(r => r.mode === 'practice')
        const test = runs.find(r => r.mode === 'timed' && !r.end)
        const best = runs.filter(r => r.mode === 'timed' && r.end).map(percentage)
        const done = study?.checked.length ?? 0
        const history = runs.filter(r => r.end || r.mode === 'retry')
        const special = e.id === 'special-bonus'
        const bonus = group(e.school) === 'bonus'
        return <article className={special ? 'exam-box exam-special' : 'exam-box'} key={e.id}>
          <div className="exam-row spread"><b className="eyebrow">{special ? e.source : e.school === 'UW' ? 'University of Washington' : e.school === 'TUM' ? 'TU Munich' : e.school === 'Stanford' ? 'Stanford University' : e.school}</b><span><Clock3 size={14}/> {e.minutes} {bonus ? t('min practice time', 'phút thi thử') : t('min','phút')}</span></div>
          <h2>{special && <Star size={18} fill="currentColor" aria-hidden="true"/>}{e.title[l]}</h2>
          <p>{bonus && !special ? t('AI and machine learning', 'AI và học máy') : e.sections.map(s => s[l]).join(' · ')}</p>
          <div className="exam-row spread"><span>{done}/{e.count} {t('reviewed','câu đã ôn')}</span><span>{t('Best','Cao nhất')} {best.length ? Math.max(...best)+'%' : '—'}</span></div>
          <progress max={e.count} value={done} />
          <div className="exam-row exam-buttons">
            <button className="exam-outline" onClick={() => open(e.id,'practice', study?.end ? undefined : study)}><BookOpen size={16}/>{study && !study.end ? t('Resume practice','Ôn tiếp') : practice}</button>
            <button className="button-primary" onClick={() => open(e.id,'timed',test)}>{test ? t('Resume exam','Thi tiếp') : timed}<ArrowRight size={15}/></button>
          </div>
          {!!history.length && <details><summary>{t('Attempts','Lịch sử')} ({history.length})</summary>{history.map(r => <button key={r.start} className="exam-link" onClick={() => open(e.id,r.mode,r)}>{labels[r.mode]} · {new Date(r.start).toLocaleString(l)} · {r.end ? r.score+'/'+r.total : t('Resume','Tiếp tục')}</button>)}</details>}
        </article>
      })}</div><p>{scoring}</p>
    </div>
  }

  const run = current
  const items = run.ids.map(id => paper.find(q => q.id === id)!).filter(Boolean)
  const graded = !!run.end
  const testing = run.mode === 'timed'
  const checked = (id: string) => run.checked.includes(id)
  const answered = (id: string) => !!run.answers[id]?.length
  const pending = items.filter(q => !(testing ? answered(q.id) : checked(q.id))).length
  const missed = items.filter(q => ['wrong','blank'].includes(outcome(q, run))).map(q => q.id)
  const back = <button className="button-quiet" onClick={() => { persist(log); setReview(false) }}><ArrowLeft size={15}/>{library}</button>
  const heading = <div className="exam-row spread">{back}<span>{labels[run.mode]} · {meta.title[l]}</span></div>
  function change(patch: Partial<Attempt>) {
    if (run.deadline && !run.end && Date.now() >= run.deadline) save(finish(run,paper,Date.now()))
    else save({ ...run, ...patch })
  }
  function submit() {
    const message = testing ? t('Submit exam? Unanswered', 'Nộp bài? Câu bỏ trống')
      : t('Finish practice? Unchecked answers count as blank', 'Kết thúc ôn tập? Câu chưa kiểm tra sẽ tính là bỏ trống')
    if (!confirm(message + ' · ' + pending)) return
    const answers = testing ? run.answers : Object.fromEntries(Object.entries(run.answers).filter(([id]) => checked(id)))
    save(finish({ ...run, answers }, paper, Date.now()))
  }
  if (graded && !review) return <div className="page-content exams">
    {warning}{failure}{heading}
    <h1>{t('Results','Kết quả')} · {percentage(run)}%</h1>
    <p>{run.score}/{run.total} {t('points','điểm')} · {durations(run.end! - run.start)} {run.deadline === run.end && t(' · Time expired',' · Hết giờ')}</p>
    <div className="exam-box breakdown">
      {meta.sections.map((s,i) => {
        const results = items.filter(q => q.section === i).map(q => outcome(q,run))
        return results.length > 0 && <div className="exam-row spread" key={i}><strong>{s[l]}</strong><span>{[right,wrong,blank,excluded].map((v,j) => v+' '+results.filter(r => r === ['right','wrong','blank','excluded'][j]).length).join(' · ')}</span></div>
      })}
    </div>
    <p>{scoring}</p>
    <div className="exam-row"><button className="button-primary" onClick={() => { change({index:0}); setReview(true) }}>{t('Review answers','Xem lại bài')}</button>
    {!!missed.length && <button className="exam-outline" onClick={() => open(run.exam,'retry',undefined,missed)}>{retry} ({missed.length})</button>}
    {!bank && <button className="exam-outline" onClick={() => {
      const mode = testing ? 'timed' : 'practice'
      open(run.exam, mode, log[run.exam].find(r => r.mode === mode && !r.end))
    }}>{t('Full paper','Làm cả đề')}</button>}</div>
  </div>

  const item = items[run.index]
  const picked = run.answers[item.id] ?? []
  const reveal = graded || (!testing && checked(item.id))
  const bonus = group(meta.school) === 'bonus'
  const localSource = bank || groups.includes(meta.school)
  const table = item.table?.[l]
  const code = item.code && <figure>
    <pre className="exam-code" tabIndex={0} aria-label={t('Python code','Mã Python')}>
      <span aria-hidden="true" className="exam-code-lines">{item.code.text.split('\n').map((_, index) => index + 1).join('\n')}</span>
      <code>{item.code.text}</code>
    </pre>
    {item.code.note && <figcaption>{item.code.note[l]}</figcaption>}
  </figure>
  const multi = item.type === 'multiple'
  const allowNone = multi && ['tum20','uw26a','uw26b'].includes(meta.id)
  const noneLabel = t('None of these','Không phương án nào đúng')
  const key = item.correctAnswers.length ? item.correctAnswers : ['none']
  const markedIds = bank ? flags : run.flags
  const marked = markedIds.includes(item.id)
  const order = run.order?.[item.id]
  const letter = (id: string) => order ? String.fromCharCode(65 + order.indexOf(id)) : id
  const status = { right, wrong, blank, excluded }
  const attribution = bank ? t('Revise explanation based on the supplied key','Revise giải thích dựa theo khóa đáp án')
    : bonus || ['HUB','Olympic'].includes(meta.school) ? t('Suggested solution by Revise','Lời giải tham khảo của Revise')
    : t('Revise notes based on the supplied solutions','Revise biên soạn theo lời giải nguồn')
  const options = [...item.options.map(o => ({ id:o.id, text:o.text[l], reason:o.explanation?.[l] }))]
  if (order) options.sort((a,b) => order.indexOf(a.id) - order.indexOf(b.id))
  if (allowNone) options.push({id:'none', text:noneLabel, reason:item.correctAnswers.length ? t('At least one statement holds.','Có ít nhất một nhận định đúng.') : t('All statements fail.','Mọi nhận định đều sai.')})
  return <div className="page-content exams">
    {warning}{failure}{heading}
    <div className="exam-row spread exam-tools">
      <b>{meta.sections[item.section][l]} · {bonus ? t('Q. ', 'Câu ') + item.page : item.id}</b>
      {testing && !graded && <strong role="timer">{durations(run.deadline! - now)}</strong>}
      <button className="exam-outline" aria-pressed={marked} onClick={() => bank ? setFlags(toggle(flags,item.id)) : change({flags: toggle(run.flags,item.id)})}><Flag size={14}/>{marked ? t('Flagged','Đã đánh dấu') : t('Flag','Đánh dấu')}</button>
    </div>
    <div className="quiz-layout">
      <article className="question-card">
        <div className="exam-row spread"><b>{run.index+1} / {items.length}</b><span>{multi ? t('Select all that apply','Chọn mọi đáp án đúng') : t('Single answer','Chọn một đáp án')}</span></div>
        {item.reviewNote && <small>{excluded} </small>}
        {meta.id === 'aio25-m04' && <small>{t('Adapted from the module exam','Biên soạn lại từ đề cuối học phần')}</small>}
        {item.adapted && <small>{t('Adapted from free response','Chuyển từ tự luận')}</small>}
        {item.code?.position === 'before' && code}
        <Markdown className="question-prompt">{item.prompt[l]}</Markdown>
        {item.code?.position === 'after' && code}
        {table && <div className="exam-table" role="region" tabIndex={0} aria-label={t('Question data','Dữ liệu của câu hỏi')}>
          <table>
            <thead><tr>{table.columns.map((value, index) => <th key={index} scope="col">{value}</th>)}</tr></thead>
            <tbody>{table.rows.map((row, index) => <tr key={index}>{row.map((value, column) =>
              <td key={column}>{value}</td>
            )}</tr>)}</tbody>
          </table>
        </div>}
        {localSource && l === 'en' && <details className="exam-original" key={item.id}>
          <summary>View Vietnamese original · English is machine-translated</summary>
          <Markdown>{item.prompt.vi}</Markdown>
          {options.map(o => <div key={o.id}><b>{letter(o.id)}.</b> {item.options.find(v => v.id === o.id)?.text.vi}</div>)}
          {reveal && <Markdown>{item.solution?.vi ?? ''}</Markdown>}
        </details>}
        {item.images.map(({src,caption}) => <figure key={src}>
          <button className="exam-image" onClick={() => { setZoom(src); dialog.current?.showModal() }} aria-label={t('Enlarge','Phóng to')+' · '+caption[l]}>
            <img alt={caption[l]} src={src}/><Maximize2 size={16}/>
          </button>
          <figcaption>{caption[l]}</figcaption>
        </figure>)}
        <dialog ref={dialog} className="exam-dialog"><button className="exam-outline" aria-label={t('Close','Đóng')} onClick={() => dialog.current?.close()}><X/></button>{zoom && <img src={zoom} alt={t('Zoomed figure','Hình phóng to')}/>}</dialog>
        <div className="options-list">{options.map(o => {
          const active = picked.includes(o.id)
          const good = key.includes(o.id)
          return <button key={o.id} disabled={reveal} aria-pressed={active} className={`answer-option ${active ? 'option-selected' : ''} ${reveal ? 'option-locked '+(good?'option-correct':active?'option-incorrect':'') : ''}`} onClick={() => change({answers:{...run.answers,[item.id]:choose(item,picked,o.id)}})}>
            <span className={'option-marker '+(active?'marker-active':'')}>{o.id === 'none' ? '∅' : letter(o.id)}</span>
            <span className="option-content"><Markdown>{o.text}</Markdown>{reveal && <span className="exam-reason"><b>{item.reviewNote ? (good ? t('Suggested','Tham khảo') : '') : good ? right : wrong}{order && ' · '+t('Original ','Gốc ')+o.id}{active && t(' · Your choice',' · Bạn chọn')}</b>{o.reason && <Markdown>{o.reason}</Markdown>}</span>}</span>
          </button>
        })}</div>
        {reveal && <div className="exam-feedback" role="status"><strong>{status[outcome(item,run)]} · {item.reviewNote && bonus ? t('Suggested answer','Đáp án tham khảo') : t('Answer','Đáp án')} {key[0] === 'none' ? noneLabel : key.map(letter).join(', ')}</strong>
          {bank && <small>{t('Attempts','Số lần làm')} · {progress[item.id]?.attempts ?? 0}</small>}
          {item.reviewNote && <Markdown>{item.reviewNote[l]}</Markdown>}
          {item.solution && !item.options.some(o => o.explanation?.[l] === item.solution?.[l]) && <Markdown>{item.solution[l]}</Markdown>}
          <small>{attribution} · {bank ? topics[item.section].id+'_improved.json' : meta.source+' · '+(bonus ? t('Q.', 'Câu') : t('p.','trang'))+' '+item.page}</small></div>}
        <div className="exam-row spread question-actions">
          <button className="button-quiet" disabled={!run.index} onClick={() => change({index:run.index-1})}><ArrowLeft size={16}/>{t('Previous','Câu trước')}</button>
          {!reveal && !testing && <button className="button-primary" disabled={!picked.length} onClick={() => change({checked:[...run.checked,item.id],checkedAt:{...run.checkedAt,[item.id]:Date.now()}})}>{t('Check answer','Kiểm tra')}</button>}
          {run.index+1 < items.length ? <button className="exam-outline" onClick={() => change({index:run.index+1})}>{t('Next','Câu sau')}<ArrowRight size={16}/></button> : (testing || reveal) && <button className="exam-outline" onClick={graded ? () => setReview(false) : submit}>{graded ? t('Results','Kết quả') : t('Finish','Kết thúc')}</button>}
        </div>
      </article>
      <aside className="exam-box exam-map">
        <strong>{graded ? t('Review','Xem lại') : t('Progress','Tiến độ')}</strong>
        <div className="exam-numbers">{items.map((q,i) => <button key={q.id} aria-current={i === run.index ? 'step' : undefined} className={(graded || (!testing && checked(q.id)) ? outcome(q,run) : answered(q.id) ? 'filled' : '') + (markedIds.includes(q.id)?' flagged':'')} onClick={() => change({index:i})}>{i+1}</button>)}</div>
        <small>{graded ? wrong+' · '+missed.length+' '+t('including blanks','kể cả câu bỏ trống') : t('Remaining','Còn lại')+' · '+pending} · {t('Flagged','Đánh dấu')} {items.filter(q => markedIds.includes(q.id)).length}</small>
        <button className="button-primary" onClick={graded ? () => setReview(false) : submit}>{graded ? t('Results','Kết quả') : testing ? t('Submit exam','Nộp bài') : t('Finish practice','Kết thúc ôn')}</button>
        <small>{scoring}</small>
      </aside>
    </div>
  </div>
}
