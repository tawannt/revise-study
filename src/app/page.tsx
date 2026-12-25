'use client'

import { useEffect, useMemo, useState } from 'react'
import Markdown from './markdown'
import topics from '@/data/question-bank/catalog.json'
import Exams from './exams'
import catalog from '@/data/exams/catalog.json'
import {
  Files,
  ArrowLeft,
  ArrowRight,
  BarChart3,
  BookOpen,
  Brain,
  Calculator,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  CircleHelp,
  Compass,
  GraduationCap,
  Layers,
  Menu,
  Moon,
  Network,
  RotateCcw,
  Shapes,
  Shuffle,
  Sigma,
  Sun,
  Sparkles,
  Target,
  TriangleAlert,
  X,
} from 'lucide-react'
import questionData from '@/data/questions.json'

type Question = {
  id: number
  category: string
  difficulty: string
  type: 'single' | 'multiple'
  prompt: string
  options: { id: string; text: string }[]
  correctAnswers: string[]
  explanations: Record<string, string>
  answerExplanation?: string
  reviewNote?: string
}
type AnswerRecord = { selected: string[]; correct: boolean | null }
type SavedState = {
  answers: Record<number, AnswerRecord>
  lastQuestionIds: number[]
  lastIndex: number
  lastCategory: string | null
  locale?: 'en' | 'vi'
  theme?: 'light' | 'dark'
}
type View = 'bank' | 'exams' | 'home' | 'quiz' | 'summary'

const questions = questionData as Question[]
const subjects = [...new Set(questions.map((question) => question.category))]
const STORAGE_KEY = 'revise-study-progress-v1'

const subjectIcons: Record<string, typeof BookOpen> = {
  Geometry: Shapes,
  Analysis: Sigma,
  'Linear Algebra': Calculator,
  'Probability and Statistics': BarChart3,
  'Machine Learning': Brain,
  'Computer Vision': Layers,
  'Natural Language Processing': Network,
}

const subjectNotes: Record<string, string> = {
  Geometry: 'Build intuition in space',
  Analysis: 'Explore change and limits',
  'Linear Algebra': 'Understand structure',
  'Probability and Statistics': 'Reason with uncertainty',
  'Machine Learning': 'Learn the core ideas',
  'Computer Vision': 'From pixels to perception',
  'Natural Language Processing': 'Models, language, meaning',
}

const subjectNamesVi: Record<string, string> = {
  Geometry: 'Hình học',
  Analysis: 'Giải tích',
  'Linear Algebra': 'Đại số tuyến tính',
  'Probability and Statistics': 'Xác suất và thống kê',
  'Machine Learning': 'Học máy',
  'Computer Vision': 'Thị giác máy tính',
  'Natural Language Processing': 'Xử lý ngôn ngữ tự nhiên',
}

const subjectNotesVi: Record<string, string> = {
  Geometry: 'Rèn trực giác hình học',
  Analysis: 'Khám phá giới hạn và biến thiên',
  'Linear Algebra': 'Hiểu các cấu trúc đại số',
  'Probability and Statistics': 'Lập luận với sự bất định',
  'Machine Learning': 'Nắm các ý tưởng cốt lõi',
  'Computer Vision': 'Từ điểm ảnh đến nhận thức',
  'Natural Language Processing': 'Mô hình, ngôn ngữ và ý nghĩa',
}

const copy = {
  en: {
    studySpace: 'Study space', overview: 'Overview', results: 'Session results', saved: 'Saved on this device', openMenu: 'Open menu', studyStats: 'Study statistics',
    studySpaceCaps: 'STUDY SPACE', subjectsCaps: 'YOUR SUBJECTS', closeMenu: 'Close menu',
    smallSteps: 'Small steps add up.', smallStepsCopy: 'A few focused questions today make tomorrow easier.',
    reviewedOf: 'reviewed', personal: 'YOUR PERSONAL STUDY SPACE', makeEvery: 'Make every study', count: 'count.',
    welcome: 'A calm place to practice, understand, and keep moving forward.', total: 'TOTAL QUESTIONS', questions: 'questions',
    across: 'Across', reviewed: 'QUESTIONS REVIEWED', left: 'left to explore', accuracy: 'CURRENT ACCURACY', scored: 'Based on scored questions',
    pickUp: 'PICK UP WHERE YOU LEFT OFF', keepGoing: 'Keep your momentum going.', nextIdea: 'Your next good idea starts here.', continueCopy: 'Continue through your question set at your own pace.',
    continue: 'Continue studying', start: 'Start studying', learningPath: 'YOUR LEARNING PATH', explore: 'Explore your subjects', chooseTopic: 'Choose a topic to focus your next session.',
    shuffle: 'Shuffle order', viewAll: 'View all questions', done: 'done', thoughtful: 'Made for thoughtful learning.', progressLocal: 'Your progress stays in this browser', reset: 'Reset progress',
    confirmReset: 'Clear subject practice progress? Exam attempts will be kept.', backOverview: 'Back to overview', selectAll: 'Select all that apply', question: 'Question',
    questionLabel: 'QUESTION', multipleAnswers: 'Multiple answers', singleAnswer: 'Single answer', chooseSome: 'Choose one or more options', chooseBest: 'Choose the best answer',
    correct: 'Correct', yourAnswer: 'Your answer', needsClarification: 'Needs clarification · not scored', right: 'That’s right. Nice work.', notQuite: 'Not quite — review the reasoning.',
    explanationHint: 'Each option includes a short explanation to help you understand the answer.', previous: 'Previous', reviewQuestion: 'Review question', checkAnswer: 'Check answer',
    seeResults: 'See results', nextQuestion: 'Next question', takeMoment: 'Take a moment to understand why.', exit: 'Exit session', sessionProgress: 'SESSION PROGRESS',
    questionsReviewed: 'questions reviewed', needsReview: 'Needs review', remaining: 'Remaining', gentleReminder: 'A GENTLE REMINDER', perfection: 'Progress over perfection.',
    encouragement: 'Getting something wrong is part of learning it well. Read the explanation, then keep going.', restart: 'Restart this set', complete: 'SESSION COMPLETE',
    goodWork: 'Good work showing up.', summaryIntro: 'You have made progress. Take a look at what you learned in this session.', correctAnswers: 'Correct answers',
    needsClarificationShort: 'Needs clarification', backSubjects: 'Back to subjects', reviewSet: 'Review this set',
    keepPracticing: (percent: number) => `You got ${percent}% of scored questions correct. Keep practicing to make the ideas stick.`,
    savedReady: 'Your answers are saved on this device. Review the question explanations and continue whenever you are ready.',
    switchTheme: (theme: string) => `Switch to ${theme} theme`, switchLanguage: 'Switch to Vietnamese', opening: 'Opening your study space…',
  },
  vi: {
    studySpace: 'Góc học tập', overview: 'Tổng quan', results: 'Kết quả lượt học', saved: 'Đã lưu trên thiết bị', openMenu: 'Mở menu', studyStats: 'Thống kê học tập',
    studySpaceCaps: 'GÓC HỌC TẬP', subjectsCaps: 'CÁC CHỦ ĐỀ', closeMenu: 'Đóng menu',
    smallSteps: 'Mỗi bước nhỏ đều có ích.', smallStepsCopy: 'Ôn vài câu hôm nay sẽ giúp bạn tiến bộ hơn ngày mai.',
    reviewedOf: 'đã ôn', personal: 'GÓC HỌC TẬP CỦA BẠN', makeEvery: 'Học tập hiệu quả', count: 'mỗi ngày.',
    welcome: 'Không gian nhẹ nhàng để luyện tập, thấu hiểu và tiến về phía trước.', total: 'TỔNG SỐ CÂU HỎI', questions: 'câu hỏi',
    across: 'Trong', reviewed: 'CÂU ĐÃ ÔN', left: 'câu đang chờ bạn', accuracy: 'ĐỘ CHÍNH XÁC', scored: 'Tính trên câu có chấm điểm',
    pickUp: 'TIẾP TỤC TỪ CHỖ BẠN ĐÃ DỪNG', keepGoing: 'Tiếp tục giữ nhịp học nhé.', nextIdea: 'Bắt đầu lượt ôn tập tiếp theo.', continueCopy: 'Ôn bộ câu hỏi theo nhịp độ của riêng bạn.',
    continue: 'Tiếp tục ôn tập', start: 'Bắt đầu ôn tập', learningPath: 'LỘ TRÌNH HỌC TẬP', explore: 'Khám phá các chủ đề', chooseTopic: 'Chọn chủ đề cho lượt ôn tiếp theo.',
    shuffle: 'Xáo trộn câu hỏi', viewAll: 'Xem tất cả câu hỏi', done: 'đã xong', thoughtful: 'Dành cho việc học tập tập trung.', progressLocal: 'Tiến độ được lưu trong trình duyệt này', reset: 'Xóa tiến độ',
    confirmReset: 'Xóa tiến độ ôn theo chủ đề? Các lượt làm đề thi vẫn được giữ.', backOverview: 'Về trang tổng quan', selectAll: 'Chọn tất cả đáp án đúng', question: 'Câu hỏi',
    questionLabel: 'CÂU HỎI', multipleAnswers: 'Có thể chọn nhiều đáp án', singleAnswer: 'Chọn một đáp án', chooseSome: 'Chọn một hoặc nhiều phương án', chooseBest: 'Chọn phương án phù hợp nhất',
    correct: 'Chính xác', yourAnswer: 'Bạn đã chọn', needsClarification: 'Cần xem lại · không tính điểm', right: 'Chính xác rồi, làm tốt lắm!', notQuite: 'Chưa chính xác — hãy xem phần giải thích.',
    explanationHint: 'Mỗi phương án có lời giải thích ngắn để giúp bạn hiểu đáp án.', previous: 'Câu trước', reviewQuestion: 'Xem câu hỏi', checkAnswer: 'Kiểm tra đáp án',
    seeResults: 'Xem kết quả', nextQuestion: 'Câu tiếp theo', takeMoment: 'Hãy dành chút thời gian hiểu lời giải.', exit: 'Thoát lượt ôn', sessionProgress: 'TIẾN ĐỘ LƯỢT ÔN',
    questionsReviewed: 'câu đã ôn', needsReview: 'Cần xem lại', remaining: 'Còn lại', gentleReminder: 'LỜI NHẮC NHẸ NHÀNG', perfection: 'Tiến bộ quan trọng hơn hoàn hảo.',
    encouragement: 'Trả lời sai cũng là một phần của việc học. Đọc lời giải rồi tiếp tục nhé.', restart: 'Làm lại bộ câu hỏi', complete: 'HOÀN THÀNH LƯỢT ÔN',
    goodWork: 'Bạn đã rất cố gắng.', summaryIntro: 'Bạn đã tiến bộ. Cùng xem lại những gì bạn vừa ôn nhé.', correctAnswers: 'Câu trả lời đúng',
    needsClarificationShort: 'Cần xem lại', backSubjects: 'Về các chủ đề', reviewSet: 'Ôn lại bộ này',
    keepPracticing: (percent: number) => `Bạn trả lời đúng ${percent}% số câu được chấm điểm. Tiếp tục luyện tập để ghi nhớ lâu hơn nhé.`,
    savedReady: 'Câu trả lời đã được lưu trên thiết bị. Bạn có thể xem lại lời giải và tiếp tục bất cứ lúc nào.',
    switchTheme: (theme: string) => `Chuyển sang giao diện ${theme === 'dark' ? 'tối' : 'sáng'}`, switchLanguage: 'Chuyển sang tiếng Anh', opening: 'Đang mở góc học tập…',
  },
}

function displaySubject(subject: string, locale: 'en' | 'vi') {
  return locale === 'vi' ? subjectNamesVi[subject] ?? subject : subject
}

function sameAnswers(selected: string[], correct: string[]) {
  return selected.length === correct.length && selected.every((answer) => correct.includes(answer))
}

export default function HomePage() {
  const [view, setView] = useState<View>('home')
  const [answers, setAnswers] = useState<Record<number, AnswerRecord>>({})
  const [hydrated, setHydrated] = useState(false)
  const [sessionIds, setSessionIds] = useState<number[]>(questions.map((question) => question.id))
  const [sessionIndex, setSessionIndex] = useState(0)
  const [activeCategory, setActiveCategory] = useState<string | null>(null)
  const [selected, setSelected] = useState<string[]>([])
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [shuffleOrder, setShuffleOrder] = useState(false)
  const [locale, setLocale] = useState<'en' | 'vi'>('en')
  const [theme, setTheme] = useState<'light' | 'dark'>('light')

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored) as Partial<SavedState>
        if (parsed.answers && typeof parsed.answers === 'object') setAnswers(parsed.answers)
        if (parsed.lastQuestionIds?.length) {
          const matchingQuestions = questions.filter((question) => !parsed.lastCategory || question.category === parsed.lastCategory)
          const allowedIds = new Set((matchingQuestions.length ? matchingQuestions : questions).map((question) => question.id))
          const savedIds = parsed.lastQuestionIds.filter((id) => allowedIds.has(id))
          const savedIdSet = new Set(savedIds)
          const newIds = [...allowedIds].filter((id) => !savedIdSet.has(id))
          setSessionIds([...savedIds, ...newIds])
        }
        if (typeof parsed.lastIndex === 'number') setSessionIndex(parsed.lastIndex)
        if (typeof parsed.lastCategory === 'string' || parsed.lastCategory === null) {
          setActiveCategory(parsed.lastCategory)
        }
        if (parsed.locale === 'en' || parsed.locale === 'vi') setLocale(parsed.locale)
        if (parsed.theme === 'light' || parsed.theme === 'dark') setTheme(parsed.theme)
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY)
    }
    if (window.location.hash === '#bank') setView('bank')
    if (window.location.hash === '#exams') setView('exams')
    setHydrated(true)
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.documentElement.lang = locale
  }, [theme, locale])

  useEffect(() => {
    if (!hydrated) return
    const value: SavedState = {
      answers,
      lastQuestionIds: sessionIds,
      lastIndex: sessionIndex,
      lastCategory: activeCategory,
      locale,
      theme,
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
  }, [answers, sessionIds, sessionIndex, activeCategory, locale, theme, hydrated])

  useEffect(() => {
    if (!hydrated) return
    if (view === 'exams' || view === 'bank') history.replaceState(null, '', '#' + view)
    else if (['#exams','#bank'].includes(location.hash)) history.replaceState(null, '', location.pathname + location.search)
    window.scrollTo(0, 0)
  }, [view, hydrated])

  const activeQuestion = useMemo(() => {
    const id = sessionIds[sessionIndex]
    return questions.find((question) => question.id === id) ?? questions[0]
  }, [sessionIds, sessionIndex])
  const savedAnswer = activeQuestion ? answers[activeQuestion.id] : undefined
  const isChecked = Boolean(savedAnswer)
  const isReviewRequired = Boolean(activeQuestion?.reviewNote)

  useEffect(() => {
    if (!activeQuestion) return
    setSelected(answers[activeQuestion.id]?.selected ?? [])
  }, [activeQuestion?.id, answers])

  const scoredAnswers = Object.values(answers).filter((answer) => answer.correct !== null)
  const correctCount = scoredAnswers.filter((answer) => answer.correct).length
  const answeredCount = Object.keys(answers).length
  const accuracy = scoredAnswers.length ? Math.round((correctCount / scoredAnswers.length) * 100) : 0

  function startStudy(category: string | null, resume = false) {
    const ids = resume
      ? sessionIds
      : questions.filter((question) => !category || question.category === category).map((question) => question.id)
    if (!resume && shuffleOrder) {
      for (let index = ids.length - 1; index > 0; index -= 1) {
        const swapIndex = Math.floor(Math.random() * (index + 1))
        ;[ids[index], ids[swapIndex]] = [ids[swapIndex], ids[index]]
      }
    }
    const nextIndex = resume ? resumeIndex : 0
    setSessionIds(ids)
    setSessionIndex(nextIndex)
    setActiveCategory(category)
    setSelected(answers[ids[nextIndex]]?.selected ?? [])
    setView('quiz')
    setSidebarOpen(false)
  }

  function saveAnswer() {
    if (!activeQuestion || selected.length === 0) return
    const result = activeQuestion.reviewNote ? null : sameAnswers(selected, activeQuestion.correctAnswers)
    setAnswers((current) => ({
      ...current,
      [activeQuestion.id]: { selected, correct: result },
    }))
  }

  function moveTo(index: number) {
    if (index < 0) return
    if (index >= sessionIds.length) {
      setView('summary')
      return
    }
    setSessionIndex(index)
    const nextQuestion = questions.find((question) => question.id === sessionIds[index])
    setSelected(nextQuestion ? answers[nextQuestion.id]?.selected ?? [] : [])
  }

  function toggleOption(optionId: string) {
    if (!activeQuestion || isChecked) return
    if (activeQuestion.type === 'multiple') {
      setSelected((current) => current.includes(optionId)
        ? current.filter((id) => id !== optionId)
        : [...current, optionId].sort())
    } else {
      setSelected([optionId])
    }
  }

  function resetProgress() {
    setAnswers({})
    setSessionIds(questions.map((question) => question.id))
    setSessionIndex(0)
    setActiveCategory(null)
    setSelected([])
    setView('home')
    localStorage.removeItem(STORAGE_KEY)
  }

  if (!hydrated) {
    return <main className="loading-screen"><span className="loading-mark"><GraduationCap size={22} /></span><span>{copy[locale].opening}</span></main>
  }

  const sessionQuestions = sessionIds.map((id) => questions.find((question) => question.id === id)).filter(Boolean) as Question[]
  const sessionScored = sessionQuestions.map((question) => answers[question.id]).filter((answer) => answer && answer.correct !== null)
  const sessionCorrect = sessionScored.filter((answer) => answer.correct).length
  const sessionReviewed = sessionQuestions.filter((question) => answers[question.id]).length
  const sessionReviewQuestions = sessionQuestions.filter((question) => question.reviewNote).length
  const totalSessionItems = sessionQuestions.length
  const firstUnansweredIndex = sessionIds.findIndex((id) => !answers[id])
  const bankLabel = locale === 'vi' ? 'Ngân hàng câu hỏi' : 'Question Bank'
  const bankCount = topics.reduce((sum, topic) => sum + topic.count, 0)
  const resumeIndex = firstUnansweredIndex === -1 ? Math.max(sessionIds.length - 1, 0) : firstUnansweredIndex
  const t = copy[locale]

  return (
    <div className="app-shell">
      <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <a className="brand" href="#home" onClick={(event) => { event.preventDefault(); setView('home'); setSidebarOpen(false) }}>
          <span className="brand-mark"><GraduationCap size={21} strokeWidth={2.3} /></span>
          <span>revise<span className="brand-period">.</span></span>
        </a>
        <div className="sidebar-caption">{t.studySpaceCaps}</div>
        <button className={`nav-item ${view === 'home' ? 'nav-item-active' : ''}`} onClick={() => { setView('home'); setSidebarOpen(false) }}>
          <BookOpen size={18} /><span>{t.overview}</span>
        </button>
        <button className={`nav-item ${view === 'bank' ? 'nav-item-active' : ''}`} onClick={() => { setView('bank'); setSidebarOpen(false) }}>
          <Layers size={18} /><span>{bankLabel}</span><span className="nav-count">{bankCount}</span>
        </button>
        <button className={`nav-item ${view === 'exams' ? 'nav-item-active' : ''}`} onClick={() => { setView('exams'); setSidebarOpen(false) }}>
          <Files size={18} /><span>{locale === 'vi' ? 'Đề thi' : 'Exams'}</span><span className="nav-count">{catalog.length}</span>
        </button>
        <div className="sidebar-caption subject-label">{t.subjectsCaps}</div>
        <nav className="subject-nav" aria-label={t.subjectsCaps}>
          {subjects.map((subject) => {
            const Icon = subjectIcons[subject] ?? CircleHelp
            return (
              <button key={subject} className="nav-item" onClick={() => startStudy(subject)}>
                <Icon size={17} /><span>{displaySubject(subject, locale)}</span><span className="nav-count">{questions.filter((question) => question.category === subject).length}</span>
              </button>
            )
          })}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-tip-icon"><Sparkles size={16} /></div>
          <p className="sidebar-tip-title">{t.smallSteps}</p>
          <p className="sidebar-tip-copy">{t.smallStepsCopy}</p>
          <div className="sidebar-progress"><span style={{ width: `${Math.min((answeredCount / questions.length) * 100, 100)}%` }} /></div>
          <span className="sidebar-progress-label">{answeredCount} / {questions.length} {t.reviewedOf}</span>
        </div>
        <button className="sidebar-close" onClick={() => setSidebarOpen(false)} aria-label={t.closeMenu}><X size={19} /></button>
      </aside>

      {sidebarOpen && <button className="mobile-scrim" onClick={() => setSidebarOpen(false)} aria-label={t.closeMenu} />}

      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu icon-button" onClick={() => setSidebarOpen(true)} aria-label={t.openMenu}><Menu size={20} /></button>
          <div className="breadcrumb"><span>{t.studySpace}</span><ChevronRight size={14} /><strong>{view === 'quiz' ? displaySubject(activeQuestion?.category ?? '', locale) : view === 'summary' ? t.results : view === 'bank' ? bankLabel : view === 'exams' ? (locale === 'vi' ? 'Đề thi' : 'Exams') : t.overview}</strong></div>
          <div className="topbar-right">
            <span className="local-badge"><span className="local-dot" />{t.saved}</span>
            <button className="theme-toggle" onClick={() => setTheme((current) => current === 'light' ? 'dark' : 'light')} aria-label={t.switchTheme(theme === 'light' ? 'dark' : 'light')} title={t.switchTheme(theme === 'light' ? 'dark' : 'light')}>
              {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
            </button>
            <button className="language-toggle" onClick={() => setLocale((current) => current === 'en' ? 'vi' : 'en')} aria-label={t.switchLanguage} title={t.switchLanguage}>{locale === 'en' ? 'VI' : 'EN'}</button>
          </div>
        </header>

        {(view === 'exams' || view === 'bank') && <Exams key={view} bank={view === 'bank'} locale={locale} />}

        {view === 'home' && (
          <div className="page-content home-content">
            <section className="welcome-row">
              <div>
                <div className="eyebrow"><span className="eyebrow-line" />{t.personal}</div>
                <h1>{t.makeEvery}<br className="desktop-break" /> <span>{t.count}</span></h1>
                <p className="welcome-copy">{t.welcome}</p>
              </div>
              <div className="welcome-art" aria-hidden="true">
                <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
                <div className="art-spark art-spark-one">✳</div><div className="art-spark art-spark-two">✦</div>
                <div className="art-card"><span className="art-card-top"><span /><span /><span /></span><span className="art-card-line line-long" /><span className="art-card-line" /><span className="art-card-answer"><Check size={13} /></span><span className="art-card-line line-short" /></div>
              </div>
            </section>

            <div className="exam-row shortcuts">
              <button className="exam-outline" onClick={() => setView('bank')}><Layers size={16}/>{bankLabel} · {bankCount}<ArrowRight size={15}/></button>
              <button className="exam-outline" onClick={() => setView('exams')}><Files size={16}/>{locale === 'vi' ? 'Đề thi' : 'Exams'} · {catalog.length}<ArrowRight size={15}/></button>
            </div>
            <section className="stats-grid"  aria-label={t.studyStats}>
              <div className="stat-card">
                <div className="stat-icon stat-icon-blue"><BookOpen size={18} /></div>
                <div className="stat-label">{t.total}</div>
                <div className="stat-value">{questions.length}<span> {t.questions}</span></div>
                <div className="stat-foot">{t.across} {subjects.length} {locale === 'vi' ? 'chủ đề' : 'subjects'}</div>
              </div>
              <div className="stat-card">
                <div className="stat-icon stat-icon-green"><CircleCheck size={18} /></div>
                <div className="stat-label">{t.reviewed}</div>
                <div className="stat-value">{answeredCount}<span> / {questions.length}</span></div>
                <div className="stat-foot">{questions.length - answeredCount} {t.left}</div>
              </div>
              <div className="stat-card">
                <div className="stat-icon stat-icon-amber"><Target size={18} /></div>
                <div className="stat-label">{t.accuracy}</div>
                <div className="stat-value">{accuracy}<span>%</span></div>
                <div className="stat-foot">{t.scored}</div>
              </div>
            </section>

            <section className="continue-card">
              <div className="continue-icon"><Compass size={21} /></div>
              <div className="continue-text"><span className="continue-kicker">{t.pickUp}</span><h2>{answeredCount ? t.keepGoing : t.nextIdea}</h2><p>{t.continueCopy}</p></div>
              <button className="button-primary continue-button" onClick={() => startStudy(activeCategory, true)}>
                {answeredCount ? t.continue : t.start}<ArrowRight size={17} />
              </button>
              <span className="continue-decoration decoration-one" /><span className="continue-decoration decoration-two" />
            </section>

            <section className="subjects-section">
              <div className="section-heading">
                <div><div className="section-kicker">{t.learningPath}</div><h2>{t.explore}</h2><p>{t.chooseTopic}</p></div>
                <div className="section-actions">
                  <button className={`shuffle-toggle ${shuffleOrder ? 'shuffle-toggle-on' : ''}`} role="switch" aria-checked={shuffleOrder} onClick={() => setShuffleOrder((current) => !current)}>
                    <Shuffle size={15} /><span>{t.shuffle}</span><span className="shuffle-switch"><span /></span>
                  </button>
                  <button className="text-button" onClick={() => startStudy(null)}>{t.viewAll}<ArrowRight size={15} /></button>
                </div>
              </div>
              <div className="subject-grid">
                {subjects.map((subject, index) => {
                  const Icon = subjectIcons[subject] ?? CircleHelp
                  const total = questions.filter((question) => question.category === subject).length
                  const completed = questions.filter((question) => question.category === subject && answers[question.id]).length
                  return (
                    <button className={`subject-card subject-tone-${index % 6}`} key={subject} onClick={() => startStudy(subject)}>
                      <span className="subject-card-icon"><Icon size={20} /></span>
                      <span className="subject-card-arrow"><ArrowUpRightIcon /></span>
                      <span className="subject-card-title">{displaySubject(subject, locale)}</span>
                      <span className="subject-card-note">{locale === 'vi' ? subjectNotesVi[subject] : subjectNotes[subject]}</span>
                      <span className="subject-card-bottom"><span>{total} {t.questions}</span><span>{completed}/{total} {t.done}</span></span>
                      <span className="subject-card-track"><span style={{ width: `${total ? (completed / total) * 100 : 0}%` }} /></span>
                    </button>
                  )
                })}
              </div>
            </section>

            <footer className="page-footer"><span>{t.thoughtful}</span><span className="footer-actions"><span><span className="footer-dot" />{t.progressLocal}</span>{answeredCount > 0 && <button onClick={() => { if (window.confirm(t.confirmReset)) resetProgress() }}>{t.reset}</button>}</span></footer>
          </div>
        )}

        {view === 'quiz' && activeQuestion && (
          <div className="page-content quiz-content">
            <button className="back-link" onClick={() => setView('home')}><ArrowLeft size={16} />{t.backOverview}</button>
            <div className="quiz-layout">
              <section className="question-column">
                <div className="quiz-heading-row">
                  <div>
                    <div className="quiz-tags"><span className="tag tag-subject">{displaySubject(activeQuestion.category, locale)}</span><span className={`tag tag-level tag-${activeQuestion.difficulty}`}>{locale === 'vi' ? (activeQuestion.difficulty === 'difficult' ? 'Khó' : 'Cơ bản') : activeQuestion.difficulty}</span>{activeQuestion.type === 'multiple' && <span className="tag tag-multiple">{t.selectAll}</span>}</div>
                    <h1 className="quiz-title">{t.question} <span>{String(activeQuestion.id).padStart(2, '0')}</span></h1>
                  </div>
                  <div className="question-count">{sessionIndex + 1}<span> / {sessionIds.length}</span></div>
                </div>
                <div className="quiz-progress"><span style={{ width: `${((sessionIndex + 1) / sessionIds.length) * 100}%` }} /></div>

                <article className="question-card">
                  <div className="question-card-top"><span className="question-label">{t.questionLabel}</span><span className="question-type">{activeQuestion.type === 'multiple' ? t.multipleAnswers : t.singleAnswer}</span></div>
                  <Markdown className="question-prompt">{activeQuestion.prompt}</Markdown>
                  <div className="answer-instruction">{activeQuestion.type === 'multiple' ? t.chooseSome : t.chooseBest}</div>
                  <div className="options-list">
                    {activeQuestion.options.map((option) => {
                      const picked = selected.includes(option.id)
                      const optionIsCorrect = activeQuestion.correctAnswers.includes(option.id)
                      const feedbackClass = isChecked && !isReviewRequired
                        ? optionIsCorrect ? 'option-correct' : picked ? 'option-incorrect' : ''
                        : ''
                      return (
                        <button
                          key={option.id}
                          type="button"
                          className={`answer-option ${picked ? 'option-selected' : ''} ${feedbackClass} ${isChecked ? 'option-locked' : ''}`}
                          onClick={() => toggleOption(option.id)}
                          aria-pressed={picked}
                          disabled={isChecked}
                        >
                          <span className={`option-marker ${activeQuestion.type === 'multiple' ? 'marker-check' : ''} ${picked ? 'marker-active' : ''}`}>
                            {picked && activeQuestion.type === 'multiple' ? <Check size={14} /> : option.id}
                          </span>
                          <span className="option-content"><Markdown>{option.text}</Markdown>{isChecked && activeQuestion.explanations[option.id] && <span className="option-explanation">{activeQuestion.explanations[option.id]}</span>}</span>
                          {isChecked && !isReviewRequired && optionIsCorrect && <span className="option-status status-right"><Check size={14} />{t.correct}</span>}
                          {isChecked && !isReviewRequired && picked && !optionIsCorrect && <span className="option-status status-wrong"><X size={14} />{t.yourAnswer}</span>}
                        </button>
                      )
                    })}
                  </div>

                  {isChecked && (
                    <div className={`feedback-panel ${isReviewRequired ? 'feedback-review' : savedAnswer?.correct ? 'feedback-correct' : 'feedback-incorrect'}`}>
                      <span className="feedback-icon">{isReviewRequired ? <TriangleAlert size={18} /> : savedAnswer?.correct ? <CircleCheck size={18} /> : <CircleHelp size={18} />}</span>
                      <div><strong>{isReviewRequired ? t.needsClarification : savedAnswer?.correct ? t.right : t.notQuite}</strong><Markdown className="feedback-copy">{activeQuestion.reviewNote ?? activeQuestion.answerExplanation ?? t.explanationHint}</Markdown></div>
                    </div>
                  )}

                  <div className="question-actions">
                    <button className="button-quiet" onClick={() => moveTo(sessionIndex - 1)} disabled={sessionIndex === 0}><ChevronLeft size={17} />{t.previous}</button>
                    {!isChecked ? (
                      <button className="button-primary" onClick={saveAnswer} disabled={selected.length === 0}>{isReviewRequired ? t.reviewQuestion : t.checkAnswer}<Check size={16} /></button>
                    ) : (
                      <button className="button-primary" onClick={() => moveTo(sessionIndex + 1)}>{sessionIndex === sessionIds.length - 1 ? t.seeResults : t.nextQuestion}<ChevronRight size={17} /></button>
                    )}
                  </div>
                  <div className="question-footnote"><span><Sparkles size={14} />{t.takeMoment}</span><button onClick={() => setView('home')}>{t.exit}</button></div>
                </article>
              </section>

              <aside className="quiz-aside">
                <div className="aside-card session-card">
                  <div className="aside-card-title"><span className="aside-title-icon"><Target size={16} /></span>{t.sessionProgress}</div>
                  <div className="session-number">{sessionReviewed}<span>/{sessionIds.length}</span></div>
                  <p className="session-copy">{t.questionsReviewed}</p>
                  <div className="session-progress"><span style={{ width: `${(sessionReviewed / sessionIds.length) * 100}%` }} /></div>
                  <div className="session-stat-row"><span><i className="legend-dot legend-correct" />{t.correct}</span><strong>{sessionCorrect}</strong></div>
                  <div className="session-stat-row"><span><i className="legend-dot legend-review" />{t.needsReview}</span><strong>{sessionReviewQuestions}</strong></div>
                  <div className="session-stat-row"><span><i className="legend-dot legend-unanswered" />{t.remaining}</span><strong>{sessionIds.length - sessionReviewed}</strong></div>
                </div>
                <div className="aside-card tip-card"><span className="tip-card-icon"><LightbulbIcon /></span><div className="tip-label">{t.gentleReminder}</div><h3>{t.perfection}</h3><p>{t.encouragement}</p></div>
                <button className="reset-session" onClick={() => { setSelected([]); setAnswers((current) => { const next = { ...current }; sessionIds.forEach((id) => delete next[id]); return next }); setSessionIndex(0); setView('quiz') }}><RotateCcw size={15} />{t.restart}</button>
              </aside>
            </div>
          </div>
        )}

        {view === 'summary' && (
          <div className="page-content summary-content">
            <button className="back-link" onClick={() => setView('home')}><ArrowLeft size={16} />{t.backOverview}</button>
            <section className="summary-card">
              <div className="summary-icon"><GraduationCap size={28} /></div>
              <div className="section-kicker">{t.complete}</div>
              <h1>{t.goodWork}</h1>
              <p className="summary-intro">{t.summaryIntro}</p>
              <div className="summary-stats">
                <div><strong>{sessionCorrect}<span>/{sessionScored.length}</span></strong><small>{t.correctAnswers}</small></div>
                <div><strong>{sessionReviewed}<span>/{totalSessionItems}</span></strong><small>{t.reviewed}</small></div>
                <div><strong>{sessionReviewQuestions}</strong><small>{t.needsClarificationShort}</small></div>
              </div>
              <div className="summary-note"><span><Sparkles size={16} /></span><p>{sessionScored.length ? t.keepPracticing(Math.round((sessionCorrect / sessionScored.length) * 100)) : t.savedReady}</p></div>
              <div className="summary-actions"><button className="button-quiet" onClick={() => setView('home')}>{t.backSubjects}</button><button className="button-primary" onClick={() => { setSessionIndex(0); setView('quiz'); const first = questions.find((question) => question.id === sessionIds[0]); setSelected(first ? answers[first.id]?.selected ?? [] : []) }}>{t.reviewSet}<ArrowRight size={16} /></button></div>
            </section>
          </div>
        )}
      </main>
    </div>
  )
}

function ArrowUpRightIcon() {
  return <ArrowRight className="arrow-up-right" size={16} />
}

function LightbulbIcon() {
  return <CircleHelp size={18} />
}
