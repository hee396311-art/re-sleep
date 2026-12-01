import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import {
  BookOpenText, CalendarDays, Check, Download, Dumbbell, Gamepad2,
  ListTodo, RotateCcw, Smartphone, Sparkles, UsersRound,
} from 'lucide-react'
import { downloadResultImage } from './resultImage'
import {
  perspectiveLabels, perspectives, questions, quizTypes, scoreAnswers,
  type Perspective, type QuizResult,
} from './quiz-data'
import './quiz.css'

type QuizProps = {
  onComplete: (result: QuizResult) => boolean
  viewedResult?: QuizResult
  onClearViewedResult: () => void
}

const questionIcons = [BookOpenText, Smartphone, Gamepad2, Dumbbell, UsersRound, CalendarDays, ListTodo, Sparkles]
const letters = ['A', 'B', 'C']

function emptyAnswers(): (Perspective | undefined)[] {
  return Array.from({ length: questions.length })
}

export default function Quiz({ onComplete, viewedResult, onClearViewedResult }: QuizProps) {
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState(emptyAnswers)
  const [completed, setCompleted] = useState<QuizResult>()
  const [saved, setSaved] = useState(false)
  const [requestedFocus, setRequestedFocus] = useState(0)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const reduceMotion = useReducedMotion()

  const result = viewedResult ?? completed
  const question = questions[index] ?? questions[0]
  const QuestionIcon = questionIcons[index] ?? Sparkles
  const isLast = index === questions.length - 1

  useEffect(() => {
    if (requestedFocus > 0) headingRef.current?.focus()
  }, [requestedFocus])

  function navigate(next: number) {
    setIndex(next)
    setRequestedFocus((request) => request + 1)
  }

  function selectAnswer(perspective: Perspective) {
    setAnswers((current) => current.map((answer, answerIndex) => index === answerIndex ? perspective : answer))
  }

  function next() {
    if (!answers[index]) return
    if (!isLast) {
      navigate(index + 1)
      return
    }
    if (!answers.every((answer) => answer !== undefined)) return
    const scored = scoreAnswers(answers)
    setCompleted(scored)
    setSaved(onComplete(scored))
    setRequestedFocus((request) => request + 1)
    window.scrollTo({ top: 0 })
  }

  function reset() {
    if (viewedResult) onClearViewedResult()
    setAnswers(emptyAnswers())
    setCompleted(undefined)
    setSaved(false)
    navigate(0)
    window.scrollTo({ top: 0 })
  }

  if (result) {
    return (
      <ResultPage
        result={result}
        saved={Boolean(viewedResult) || saved}
        onRetrySave={() => setSaved(onComplete(result))}
        onReset={reset}
        headingRef={headingRef}
      />
    )
  }

  return (
    <div className="page-container quiz-page">
      <header className="page-heading quiz-page-heading">
        <p className="eyebrow"><Sparkles size={14} aria-hidden="true" /> 생활 선택 시나리오</p>
        <h1>하루의 갈림길</h1>
        <p>일상에서 마주칠 여덟 가지 순간. 지금의 나라면 어떤 선택을 할지 떠올려 보세요.</p>
      </header>

      <div className="quiz-progress">
        <div className="quiz-progress-meta">
          <span>질문 <strong>{String(index + 1).padStart(2, '0')}</strong><span aria-hidden="true"> / </span>{String(questions.length).padStart(2, '0')}</span>
          <span>응답 {answers.filter(Boolean).length}개</span>
        </div>
        <div
          className="quiz-progress-segments"
          role="progressbar"
          aria-label="시나리오 진행률"
          aria-valuemin={0}
          aria-valuemax={questions.length}
          aria-valuenow={index + 1}
        >
          {questions.map(({ topic }, step) => (
            <span key={topic} className={step === index ? 'current' : step < index ? 'complete' : undefined} />
          ))}
        </div>
      </div>

      <div className="panel quiz-question-panel">
        <div className="quiz-question-art" aria-hidden="true">
          <div className="quiz-question-orbit">
            <span /><span /><span />
            <QuestionIcon size={49} strokeWidth={1.15} />
          </div>
          <div className="quiz-question-star quiz-star-top" />
          <div className="quiz-question-star quiz-star-right" />
          <div className="quiz-question-star quiz-star-bottom" />
        </div>

        <motion.div
          className="quiz-question-body"
          key={question.topic}
          initial={reduceMotion ? false : { opacity: 0.55, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.22 }}
        >
          <p className="quiz-topic"><QuestionIcon size={16} aria-hidden="true" /> {question.topic}</p>
          <h2 ref={headingRef} tabIndex={-1} id="quiz-prompt">{question.prompt}</h2>

          <fieldset className="quiz-options" aria-labelledby="quiz-prompt">
            {perspectives.map((perspective, optionIndex) => (
              <label className="quiz-option" key={perspective}>
                <input
                  type="radio"
                  name={`question-${index}`}
                  value={perspective}
                  checked={answers[index] === perspective}
                  onChange={() => selectAnswer(perspective)}
                />
                <span className="quiz-option-content">
                  <span className="quiz-option-letter" aria-hidden="true">{letters[optionIndex]}</span>
                  <span>{question.options[perspective]}</span>
                  <span className="quiz-option-indicator" aria-hidden="true"><Check size={15} strokeWidth={2.4} /></span>
                </span>
              </label>
            ))}
          </fieldset>

          <div className="quiz-question-actions">
            <button className="button button-secondary" type="button" disabled={index === 0} onClick={() => navigate(index - 1)}>
              이전 질문
            </button>
            <button className="button button-primary" type="button" disabled={!answers[index]} onClick={next}>
              {isLast ? '결과 보기' : '다음 질문'}
            </button>
          </div>
        </motion.div>
      </div>

      <p className="quiz-note">각 상황에서 지금의 나에게 가장 가까운 선택을 골라 보세요. 모든 선택에는 이유가 있어요.</p>
    </div>
  )
}

type ResultProps = {
  result: QuizResult
  saved: boolean
  onRetrySave: () => void
  onReset: () => void
  headingRef: RefObject<HTMLHeadingElement | null>
}

function ResultPage({ result, saved, onRetrySave, onReset, headingRef }: ResultProps) {
  const profile = quizTypes[result.type]
  const [imageStatus, setImageStatus] = useState<'idle' | 'saving' | 'done' | 'error'>('idle')

  async function exportImage() {
    setImageStatus('saving')
    try {
      await downloadResultImage(result)
      setImageStatus('done')
    } catch {
      setImageStatus('error')
    }
  }

  return (
    <div className="page-container quiz-page quiz-result" style={{ '--type-color': profile.color } as CSSProperties}>
      <header className="page-heading quiz-page-heading">
        <p className="eyebrow"><Sparkles size={14} aria-hidden="true" /> 생활 선택 결과</p>
        <h1>나의 갓생 유형</h1>
        <p>여덟 가지 선택에 담긴 나의 생활 가치관을 살펴보세요.</p>
      </header>

      <div className="quiz-result-grid">
        <section className="panel quiz-result-profile">
          <div className="quiz-emblem-orbit" aria-hidden="true">
            <span /><span /><span />
            <svg viewBox="0 0 64 64" width="90" height="90" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              {profile.paths.map((path) => <path d={path} key={path} />)}
            </svg>
          </div>
          <h2 ref={headingRef} tabIndex={-1}>{profile.name}</h2>
          <p>{profile.description}</p>
        </section>

        <div className="quiz-result-side">
          <section className="panel quiz-result-scores" aria-labelledby="quiz-scores-heading">
            <h2 id="quiz-scores-heading">가치관 점수</h2>
            <ul>
              {perspectives.map((perspective) => {
                const score = result.scores[perspective]
                const label = perspectiveLabels[perspective]
                return (
                  <li key={perspective} style={{ '--score-color': label.color } as CSSProperties}>
                    <div><span>{label.name}</span><span><strong>{score}점</strong> / {questions.length}점</span></div>
                    <div className="quiz-score-track" aria-hidden="true"><span style={{ width: `${score / questions.length * 100}%` }} /></div>
                  </li>
                )
              })}
            </ul>
          </section>

          <section className="panel quiz-reflection" aria-labelledby="quiz-reflection-heading">
            <h2 id="quiz-reflection-heading">하루를 돌아보는 질문</h2>
            <p>{profile.reflection}</p>
          </section>
        </div>
      </div>

      <section className="panel quiz-summary" aria-labelledby="quiz-summary-heading">
        <h2 id="quiz-summary-heading">나의 선택 요약</h2>
        <ol>
          {questions.map((question, index) => {
            const answer = result.answers[index]
            return (
              <li key={question.topic}>
                <span className="quiz-summary-topic">{question.topic}</span>
                <span>{answer ? question.options[answer] : '응답 없음'}</span>
              </li>
            )
          })}
        </ol>
      </section>

      <p className="quiz-note">이 결과는 생활 가치관을 탐색하기 위한 체험형 콘텐츠입니다. 과학적으로 검증된 심리검사나 수면 진단으로 사용할 수 없습니다.</p>

      <div className="quiz-result-actions">
        <button type="button" className="button button-secondary" onClick={onReset}>
          <RotateCcw size={17} aria-hidden="true" /> 다시 테스트하기
        </button>
        <button type="button" className="button button-primary" onClick={exportImage} disabled={imageStatus === 'saving'}>
          <Download size={17} aria-hidden="true" /> {imageStatus === 'saving' ? '이미지 생성 중' : '결과 이미지 저장'}
        </button>
      </div>

      <div className="quiz-save-status" role="status">
        {saved ? '나의 기록에 저장했어요.' : '이 브라우저에 결과를 저장하지 못했어요.'}
        {imageStatus === 'done' && ' PNG 다운로드를 시작했어요.'}
        {imageStatus === 'error' && ' 이미지 저장에 실패했어요. 다시 시도해 주세요.'}
      </div>
      {!saved && <button className="button button-secondary quiz-save-retry" type="button" onClick={onRetrySave}>기록 다시 저장</button>}
    </div>
  )
}
