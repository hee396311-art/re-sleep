import { useRef, useState } from 'react'
import { Archive, CalendarDays, Clock3, Sparkles, Trash2 } from 'lucide-react'
import { quizTypes, type QuizResult } from './quiz-data'
import type { AllocationRecord, QuizRecord } from './storage'
import { formatDuration, type Allocation } from './time'
import './quiz.css'

type RecordsProps = {
  allocations: AllocationRecord[]
  quizzes: QuizRecord[]
  onViewAllocation: (allocation: Allocation) => void
  onViewQuiz: (result: QuizResult) => void
  onDelete: (id: string) => boolean
  onReset: () => boolean
}

type RecordEntry =
  | (AllocationRecord & { kind: 'allocation' })
  | (QuizRecord & { kind: 'quiz' })

const dateFormatter = new Intl.DateTimeFormat('ko-KR', { dateStyle: 'long', timeStyle: 'short' })

function displayDate(timestamp: string) {
  const date = new Date(timestamp)
  return Number.isNaN(date.getTime()) ? '날짜 미상' : dateFormatter.format(date)
}

export default function Records({ allocations, quizzes, onViewAllocation, onViewQuiz, onDelete, onReset }: RecordsProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [status, setStatus] = useState('')
  const entries: RecordEntry[] = [
    ...allocations.map((record) => ({ ...record, kind: 'allocation' as const })),
    ...quizzes.map((record) => ({ ...record, kind: 'quiz' as const })),
  ]
  entries.sort((left, right) => Date.parse(right.createdAt) - Date.parse(left.createdAt))

  function deleteRecord(id: string) {
    setStatus(onDelete(id) ? '기록을 삭제했어요.' : '기록을 삭제하지 못했어요. 다시 시도해 주세요.')
  }

  function resetRecords() {
    const removed = onReset()
    dialog.current?.close()
    setStatus(removed ? '모든 기록을 삭제했어요.' : '기록을 삭제하지 못했어요. 다시 시도해 주세요.')
  }

  return (
    <div className="page-container record-page">
      <header className="page-heading quiz-page-heading">
        <p className="eyebrow"><Archive size={14} aria-hidden="true" /> 나의 기록</p>
        <h1>하루의 기록</h1>
        <p>내가 설계한 24시간과 생활 선택 결과를 다시 살펴보세요. 기록은 이 브라우저에 저장됩니다.</p>
      </header>

      {entries.length > 0 ? (
        <section className="record-list" aria-labelledby="record-list-heading">
          <div className="record-list-heading">
            <h2 id="record-list-heading">저장한 기록 <span>{entries.length}개</span></h2>
            <button type="button" className="button button-secondary record-danger" onClick={() => dialog.current?.showModal()}>
              <Trash2 size={16} aria-hidden="true" /> 전체 기록 초기화
            </button>
          </div>
          <ul>
            {entries.map((entry) => {
              const isAllocation = entry.kind === 'allocation'
              const title = isAllocation ? '24시간 생활 배분' : quizTypes[entry.result.type].name
              const date = displayDate(entry.createdAt)
              return (
                <li className="panel record-entry" key={entry.id}>
                  <div className={`record-icon ${isAllocation ? 'record-icon-clock' : 'record-icon-quiz'}`} aria-hidden="true">
                    {isAllocation ? <Clock3 size={25} strokeWidth={1.65} /> : <Sparkles size={25} strokeWidth={1.65} />}
                  </div>
                  <div className="record-entry-details">
                    <h3>{title}</h3>
                    <p>{isAllocation ? `수면 ${formatDuration(entry.allocation.sleep)}` : '생활 선택 시나리오'}</p>
                    <time dateTime={entry.createdAt}><CalendarDays size={14} aria-hidden="true" /> {date}</time>
                  </div>
                  <div className="record-entry-actions">
                    <button
                      type="button"
                      className="button button-secondary"
                      aria-label={`${date} ${title} 열기`}
                      onClick={() => isAllocation ? onViewAllocation(entry.allocation) : onViewQuiz(entry.result)}
                    >
                      열기
                    </button>
                    <button
                      type="button"
                      className="button record-delete"
                      aria-label={`${date} ${title} 삭제`}
                      onClick={() => deleteRecord(entry.id)}
                    >
                      <Trash2 size={16} aria-hidden="true" /> 삭제
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        </section>
      ) : (
        <section className="panel record-empty" aria-labelledby="record-empty-heading">
          <div className="record-empty-art" aria-hidden="true"><Archive size={40} strokeWidth={1.4} /></div>
          <h2 id="record-empty-heading">아직 저장한 기록이 없어요</h2>
          <p>시뮬레이터에서 하루를 저장하거나 시나리오를 마치면 여기에 기록이 쌓여요.</p>
          <div className="quiz-result-actions">
            <a className="button button-primary" href="#/simulator">24시간 설계하기</a>
            <a className="button button-secondary" href="#/scenario">시나리오 시작하기</a>
          </div>
        </section>
      )}

      <p className="quiz-save-status" role="status">{status}</p>

      <dialog className="record-dialog" ref={dialog} aria-labelledby="reset-records-heading" aria-describedby="reset-records-description">
        <h2 id="reset-records-heading">모든 기록을 삭제할까요?</h2>
        <p id="reset-records-description">저장한 시간 배분과 시나리오 결과를 이 브라우저에서 삭제합니다. 삭제한 기록은 복구할 수 없어요.</p>
        <div className="record-dialog-actions">
          <button type="button" className="button button-secondary" onClick={() => dialog.current?.close()}>취소</button>
          <button type="button" className="button record-confirm" onClick={resetRecords}>모든 기록 삭제</button>
        </div>
      </dialog>
    </div>
  )
}
