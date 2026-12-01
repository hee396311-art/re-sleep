import { MotionConfig } from 'framer-motion'
import { Menu, MoonStar, X } from 'lucide-react'
import { lazy, Suspense, useEffect, useRef, useState, type MouseEvent } from 'react'
import Home from './Home'
import type { QuizResult } from './quiz-data'
import { EMPTY_RECORDS, RECORDS_STORAGE_KEY, readRecords, recordIdentity, writeRecords, type RecordsState } from './storage'
import { DAY_MINUTES, INITIAL_ALLOCATION, isAllocation, totalMinutes, type Allocation } from './time'

const Simulator = lazy(() => import('./Simulator'))
const Quiz = lazy(() => import('./Quiz'))
const Report = lazy(() => import('./Report'))
const Sounds = lazy(() => import('./Sounds'))
const Records = lazy(() => import('./Records'))

const nav = [
  { path: '/', label: '홈' },
  { path: '/simulator', label: '24시간 시뮬레이터' },
  { path: '/scenario', label: '생활 선택' },
  { path: '/report', label: '비교 리포트' },
  { path: '/sounds', label: '사운드 체험' },
  { path: '/records', label: '나의 기록' },
] as const

type Page = typeof nav[number]['path']

function activePage(): Page {
  return nav.find(({ path }) => `#${path}` === window.location.hash)?.path ?? '/'
}

function Brand({ onClick }: { onClick?: (event: MouseEvent<HTMLAnchorElement>) => void }) {
  return (
    <a href="#/" className="brand" aria-label="RE:SLEEP 홈" onClick={onClick}>
      <span className="brand-mark"><MoonStar size={20} strokeWidth={1.85} aria-hidden="true" /></span>
      <span>RE<span className="brand-colon">:</span>SLEEP</span>
    </a>
  )
}

export default function App() {
  const [page, setPage] = useState(activePage)
  const [menuOpen, setMenuOpen] = useState(false)
  const [allocation, setAllocation] = useState<Allocation>({ ...INITIAL_ALLOCATION })
  const [records, setRecords] = useState(readRecords)
  const [viewedQuiz, setViewedQuiz] = useState<QuizResult>()
  const mainRef = useRef<HTMLElement>(null)
  const menuButton = useRef<HTMLButtonElement>(null)
  const currentPage = useRef(page)

  useEffect(() => {
    function navigateFromHash() {
      const next = activePage()
      if (next === currentPage.current) return
      currentPage.current = next
      setPage(next)
      setMenuOpen(false)
      if (next !== '/scenario') setViewedQuiz(undefined)
      window.scrollTo(0, 0)
      mainRef.current?.focus({ preventScroll: true })
    }

    function syncRecords(event: StorageEvent) {
      if (event.key === RECORDS_STORAGE_KEY || event.key === null) setRecords(readRecords())
    }

    window.addEventListener('hashchange', navigateFromHash)
    window.addEventListener('storage', syncRecords)
    return () => {
      window.removeEventListener('hashchange', navigateFromHash)
      window.removeEventListener('storage', syncRecords)
    }
  }, [])

  useEffect(() => {
    const label = nav.find(({ path }) => path === page)?.label
    document.title = page === '/' ? 'RE:SLEEP — 갓생의 새로운 기준' : `${label} | RE:SLEEP`
  }, [page])

  function updateRecords(update: (current: RecordsState) => RecordsState) {
    const next = update(readRecords())
    if (!writeRecords(next)) return false
    setRecords(next)
    return true
  }

  function saveAllocation(next: Allocation) {
    if (!isAllocation(next) || totalMinutes(next) !== DAY_MINUTES) return false
    return updateRecords((current) => ({
      ...current,
      allocations: [{ ...recordIdentity(), allocation: { ...next } }, ...current.allocations],
    }))
  }

  function saveQuiz(result: QuizResult) {
    return updateRecords((current) => ({ ...current, quizzes: [{ ...recordIdentity(), result }, ...current.quizzes] }))
  }

  function deleteRecord(id: string) {
    return updateRecords((current) => ({
      allocations: current.allocations.filter((entry) => entry.id !== id),
      quizzes: current.quizzes.filter((entry) => entry.id !== id),
    }))
  }

  function goFromRecord(next: Page) {
    window.location.hash = next
  }

  const latestAllocation = records.allocations[0]?.allocation

  return (
    <MotionConfig reducedMotion="user">
      <a className="skip-link" href="#main-content" onClick={(event) => {
        event.preventDefault()
        mainRef.current?.focus()
      }}>본문 바로가기</a>
      <header className="site-header" onKeyDown={(event) => {
        if (event.key === 'Escape' && menuOpen) {
          setMenuOpen(false)
          menuButton.current?.focus()
        }
      }}>
        <div className="header-inner site-width">
          <Brand onClick={() => setMenuOpen(false)} />
          <button className="menu-toggle" type="button" ref={menuButton} aria-label={menuOpen ? '메뉴 닫기' : '메뉴 열기'} aria-expanded={menuOpen} aria-controls="site-navigation" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
          </button>
          <nav className={`site-nav${menuOpen ? ' is-open' : ''}`} aria-label="주 메뉴" id="site-navigation">
            {nav.map(({ path, label }) => (
              <a key={path} href={`#${path}`} className={page === path ? 'active' : undefined} aria-current={page === path ? 'page' : undefined} onClick={() => {
                setMenuOpen(false)
                if (page === path) mainRef.current?.focus({ preventScroll: true })
              }}>{label}</a>
            ))}
          </nav>
          <a className="button header-action" href="#/simulator">체험 시작</a>
        </div>
      </header>

      <main id="main-content" ref={mainRef} tabIndex={-1} className={page === '/' ? undefined : 'interior-main'}>
        <Suspense fallback={<div className="page-container page-loading" role="status">화면을 불러오는 중입니다.</div>}>
          {page === '/' && <Home />}
          {page === '/simulator' && <Simulator allocation={allocation} onChange={setAllocation} onSave={saveAllocation} onLoad={() => latestAllocation} hasSaved={Boolean(latestAllocation)} />}
          {page === '/scenario' && <Quiz onComplete={saveQuiz} viewedResult={viewedQuiz} onClearViewedResult={() => setViewedQuiz(undefined)} />}
          {page === '/report' && <Report allocation={allocation} savedAllocation={latestAllocation} />}
          {page === '/sounds' && <Sounds />}
          {page === '/records' && <Records allocations={records.allocations} quizzes={records.quizzes} onViewAllocation={(saved) => {
            setAllocation({ ...saved })
            goFromRecord('/simulator')
          }} onViewQuiz={(result) => {
            setViewedQuiz(result)
            goFromRecord('/scenario')
          }} onDelete={deleteRecord} onReset={() => updateRecords(() => EMPTY_RECORDS)} />}
        </Suspense>
      </main>

      <footer className="site-footer">
        <div className="site-width footer-inner">
          <Brand />
          <p>하루 24시간을 다시 바라보는 생활 문화 체험</p>
          <a href="#/records">나의 기록</a>
        </div>
      </footer>
    </MotionConfig>
  )
}
