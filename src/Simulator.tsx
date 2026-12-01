import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import {
  Activity, Armchair, BookOpen, BriefcaseBusiness, Bus, CircleAlert, CircleCheck,
  Clock3, Dumbbell, FolderOpen, Gamepad2, LayoutGrid, Minus, MoonStar, Plus, RotateCcw, Save, Trash2, Utensils,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts'
import { recordIdentity } from './storage'
import {
  ACTIVITIES, ACTIVITY_PRESET, CUSTOM_ACTIVITY_NAME_MAX, DAY_MINUTES, INITIAL_ALLOCATION, SLEEP_PRESET, TIME_STEP,
  formatDayShare, formatDuration, getAllocationActivities, getCustomActivityColor, isActivityNameTaken,
  normalizeActivityName, totalMinutes,
} from './time'
import type { Allocation } from './time'
import './simulator.css'

const activityIcons = {
  work: BriefcaseBusiness,
  commute: Bus,
  meals: Utensils,
  sleep: MoonStar,
  growth: BookOpen,
  exercise: Dumbbell,
  hobbies: Gamepad2,
  rest: Armchair,
}

const presets = [
  {
    label: '활동 우선형', detail: '수면 5시간 · 자기계발 4시간', allocation: ACTIVITY_PRESET, icon: Activity,
    summary: '자기계발과 활동에 비교적 많은 시간을 배분했어요. 수면에 시간을 더 쓰고 싶다면 어떤 활동을 조정할 수 있을까요?',
  },
  {
    label: '수면 우선형', detail: '수면 8시간 · 자기계발 2시간', allocation: SLEEP_PRESET, icon: MoonStar,
    summary: '수면시간을 먼저 확보했어요. 활동 우선형보다 수면에 3시간을 더 쓰고, 나머지 활동 전체에는 3시간을 덜 써요.',
  },
]

const remainingColor = '#28334d'

function allocationSegments(allocation: Allocation) {
  const segments = getAllocationActivities(allocation)
  const remaining = DAY_MINUTES - totalMinutes(allocation)
  if (remaining > 0) segments.push({ id: 'unallocated', label: '미배분', color: remainingColor, minutes: remaining })
  return segments.filter(({ minutes }) => minutes > 0)
}

export function AllocationDonut({ allocation, center }: { allocation: Allocation; center: ReactNode }) {
  const segments = allocationSegments(allocation)

  return (
    <div className="allocation-donut" aria-hidden="true">
      <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
        <PieChart accessibilityLayer={false}>
          <Pie
            data={segments}
            dataKey="minutes"
            nameKey="label"
            startAngle={90}
            endAngle={-270}
            innerRadius="76%"
            outerRadius="92%"
            paddingAngle={segments.length > 1 ? 2.5 : 0}
            cornerRadius={3}
            stroke="none"
            isAnimationActive={false}
          >
            {segments.map(({ id, color }) => <Cell key={id} fill={color} />)}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      <div className="donut-center">{center}</div>
    </div>
  )
}

function AllocationBar({ allocation }: { allocation: Allocation }) {
  const reducedMotion = useReducedMotion()
  const total = totalMinutes(allocation)

  return (
    <section className="allocation-bar-section" aria-label="24시간 배분 막대">
      <div className="allocation-bar-heading">
        <h3>24시간 배분 막대</h3>
        <span>{formatDayShare(total)} 배분</span>
      </div>
      <div className="allocation-bar" aria-hidden="true">
        {allocationSegments(allocation).map(({ id, label, color, minutes }) => (
          <motion.span
            key={id}
            initial={false}
            animate={{ width: (minutes / DAY_MINUTES) * 100 + '%' }}
            transition={{ duration: reducedMotion ? 0 : 0.18 }}
            style={{ backgroundColor: color }}
            title={label + ' ' + formatDuration(minutes)}
          />
        ))}
      </div>
      <div className="allocation-axis" aria-hidden="true"><span>0시간</span><span>12시간</span><span>24시간</span></div>
      <p>활동별 배분량을 보여줍니다. 실제 활동 순서 및 취침 시각과는 무관합니다.</p>
      {total > DAY_MINUTES && <p>막대는 24시간까지 채워집니다. 전체 배분량은 위의 활동별 수치에서 확인할 수 있어요.</p>}
    </section>
  )
}

type AllocationFieldProps = {
  activity: { id: string; label: string; color: string; minutes: number }
  icon: LucideIcon
  onChange: (minutes: number) => void
  onRemove?: () => void
}

function AllocationField({ activity: { id, label, color, minutes }, icon: Icon, onChange, onRemove }: AllocationFieldProps) {
  const inputId = 'allocation-' + id
  const sliderStyle = { '--activity-color': color, '--allocation-progress': (minutes / DAY_MINUTES) * 100 + '%' } as CSSProperties

  return (
    <div className="allocation-field" style={sliderStyle}>
      <label htmlFor={inputId} className="allocation-label">
        <span className="allocation-icon"><Icon size={17} aria-hidden="true" /></span>
        <span>{label}</span>
      </label>
      <div className="allocation-field-actions">
        <output htmlFor={inputId} className="allocation-value">{formatDuration(minutes)}</output>
        {onRemove && (
          <button type="button" className="allocation-remove" aria-label={label + ' 삭제'} onClick={onRemove}>
            <Trash2 size={15} aria-hidden="true" />
          </button>
        )}
      </div>
      <div className="allocation-inputs">
        <button
          type="button"
          className="allocation-step"
          aria-label={label + ' 30분 줄이기'}
          disabled={minutes === 0}
          onClick={() => onChange(minutes - TIME_STEP)}
        ><Minus size={16} aria-hidden="true" /></button>
        <input
          id={inputId}
          type="range"
          min={0}
          max={DAY_MINUTES}
          step={TIME_STEP}
          value={minutes}
          aria-valuetext={formatDuration(minutes)}
          onChange={(event) => onChange(event.currentTarget.valueAsNumber)}
        />
        <button
          type="button"
          className="allocation-step"
          aria-label={label + ' 30분 늘리기'}
          disabled={minutes === DAY_MINUTES}
          onClick={() => onChange(minutes + TIME_STEP)}
        ><Plus size={16} aria-hidden="true" /></button>
      </div>
    </div>
  )
}

type Props = {
  allocation: Allocation
  onChange: (allocation: Allocation) => void
  onSave: (allocation: Allocation) => boolean
  onLoad: () => Allocation | undefined
  hasSaved: boolean
}

type Notice = { text: string; error?: boolean }

export default function Simulator({ allocation, onChange, onSave, onLoad, hasSaved }: Props) {
  const [notice, setNotice] = useState<Notice>()
  const [activityName, setActivityName] = useState('')
  const [activityError, setActivityError] = useState('')
  const activityNameInput = useRef<HTMLInputElement>(null)
  const addedActivityId = useRef<string | null>(null)
  const customActivities = allocation.custom ?? []
  const selectedPreset = customActivities.every(({ minutes }) => minutes === 0)
    ? presets.find(({ allocation: preset }) => ACTIVITIES.every(({ id }) => allocation[id] === preset[id]))
    : undefined
  const total = totalMinutes(allocation)
  const remaining = DAY_MINUTES - total
  const isComplete = remaining === 0
  const isOver = remaining < 0
  const status = isComplete
    ? '하루 24시간을 모두 배분했습니다. 결과를 저장할 수 있어요.'
    : isOver
      ? '하루 24시간을 초과했습니다. 다른 활동의 시간을 ' + formatDuration(-remaining) + ' 줄여주세요.'
      : formatDuration(remaining) + '이 남았어요. 24시간을 모두 배분하면 저장할 수 있어요.'

  useEffect(() => {
    const id = addedActivityId.current
    if (!id) return
    addedActivityId.current = null
    document.getElementById('allocation-' + id)?.focus()
  }, [allocation.custom])

  function changeAllocation(next: Allocation) {
    setNotice(undefined)
    onChange(next)
  }

  function applyPreset(next: Allocation) {
    setActivityError('')
    changeAllocation({ ...next, custom: customActivities.map((activity) => ({ ...activity, minutes: 0 })) })
  }

  function addActivity(name: string) {
    const label = normalizeActivityName(name)
    if (!label) {
      setActivityError('활동 이름을 입력해 주세요.')
      activityNameInput.current?.focus()
      return false
    }
    if (label.length > CUSTOM_ACTIVITY_NAME_MAX) {
      setActivityError(`활동 이름은 ${CUSTOM_ACTIVITY_NAME_MAX}자까지 입력할 수 있어요.`)
      activityNameInput.current?.focus()
      return false
    }
    if (isActivityNameTaken(allocation, label)) {
      setActivityError('이미 사용 중인 활동 이름이에요.')
      return false
    }

    const id = 'custom-' + recordIdentity().id
    addedActivityId.current = id
    changeAllocation({ ...allocation, custom: [...customActivities, { id, label, minutes: 0 }] })
    setActivityError('')
    return true
  }

  function saveAllocation() {
    if (isComplete && onSave(allocation)) {
      setNotice({ text: '시간 배분을 나의 기록에 저장했어요.' })
    } else {
      setNotice({ text: '이 브라우저에 기록을 저장할 수 없어요. 저장 공간 설정을 확인해 주세요.', error: true })
    }
  }

  function loadAllocation() {
    const saved = onLoad()
    if (saved) {
      onChange(saved)
      setActivityError('')
      setNotice({ text: '가장 최근에 저장한 시간 배분을 불러왔어요.' })
    } else {
      setNotice({ text: '불러올 시간 배분을 찾지 못했어요.', error: true })
    }
  }

  return (
    <div className="page-container time-page">
      <header className="page-heading">
        <h1>24시간 생활 시뮬레이터</h1>
        <p>누구에게나 주어진 하루 24시간. 당신이라면 어디에 얼마나 쓰고 싶나요?</p>
      </header>

      <div className="simulator-layout">
        <section className="panel allocation-editor" aria-labelledby="allocation-editor-title">
          <div className="time-section-heading">
            <div>
              <h2 id="allocation-editor-title">나의 하루 설계</h2>
              <p>활동별 시간을 30분 단위로 조정해 보세요.</p>
            </div>
            <button type="button" className="button button-secondary allocation-reset" aria-describedby={customActivities.length ? 'allocation-custom-reset-note' : undefined} onClick={() => {
              applyPreset(INITIAL_ALLOCATION)
              setNotice({ text: '처음 시간 배분으로 돌아왔어요.' })
            }}><RotateCcw size={16} aria-hidden="true" /> 초기화</button>
          </div>

          <div className="allocation-presets" role="group" aria-label="예시 시간 배분 프리셋">
            {presets.map(({ label, detail, allocation: preset, icon: Icon }) => (
              <button
                key={label}
                type="button"
                className="allocation-preset"
                onClick={() => applyPreset(preset)}
                aria-pressed={selectedPreset?.allocation === preset}
                aria-describedby={customActivities.length ? 'allocation-custom-reset-note' : undefined}
              >
                <Icon size={19} aria-hidden="true" />
                <span><strong>{label}</strong><small>{detail}</small></span>
              </button>
            ))}
          </div>

          <div className="allocation-custom">
            <form aria-label="활동 추가" onSubmit={(event) => {
              event.preventDefault()
              if (addActivity(activityName)) setActivityName('')
            }}>
              <label htmlFor="allocation-custom-name" className="allocation-custom-label">활동 이름</label>
              <div className="allocation-custom-controls">
                <input
                  id="allocation-custom-name"
                  ref={activityNameInput}
                  type="text"
                  value={activityName}
                  maxLength={CUSTOM_ACTIVITY_NAME_MAX}
                  placeholder="아르바이트, 돌봄 등"
                  autoComplete="off"
                  aria-invalid={activityError ? true : undefined}
                  aria-describedby={activityError ? 'allocation-custom-error' : undefined}
                  onChange={(event) => {
                    setActivityName(event.currentTarget.value)
                    setActivityError('')
                  }}
                />
                <div className="allocation-custom-actions">
                  <button type="submit" className="button button-primary"><Plus size={15} aria-hidden="true" /> 활동 추가</button>
                  <button type="button" className="button button-secondary" onClick={() => addActivity('기타')}>기타 추가</button>
                </div>
              </div>
              <div className="allocation-custom-error" id="allocation-custom-error" aria-live="polite">{activityError}</div>
            </form>
            {customActivities.length > 0 && (
              <>
                <p className="allocation-custom-note" id="allocation-custom-reset-note">프리셋을 적용하거나 초기화하면 추가한 활동의 시간은 0분으로 돌아가요.</p>
                <div className="allocation-custom-fields">
                  {customActivities.map((activity) => (
                    <AllocationField
                      key={activity.id}
                      activity={{ ...activity, color: getCustomActivityColor(activity.id) }}
                      icon={LayoutGrid}
                      onChange={(minutes) => changeAllocation({
                        ...allocation,
                        custom: customActivities.map((item) => item.id === activity.id ? { ...item, minutes } : item),
                      })}
                      onRemove={() => {
                        changeAllocation({ ...allocation, custom: customActivities.filter(({ id }) => id !== activity.id) })
                        setActivityError('')
                        activityNameInput.current?.focus()
                      }}
                    />
                  ))}
                </div>
              </>
            )}
          </div>

          <div className="allocation-fields">
            {ACTIVITIES.map((activity) => (
              <AllocationField
                key={activity.id}
                activity={{ ...activity, minutes: allocation[activity.id] }}
                icon={activityIcons[activity.id]}
                onChange={(minutes) => changeAllocation({ ...allocation, [activity.id]: minutes })}
              />
            ))}
          </div>
        </section>

        <aside className="panel allocation-overview" aria-labelledby="allocation-overview-title">
          <div className="time-section-heading">
            <div>
              <h2 id="allocation-overview-title">하루의 균형</h2>
              <p>하루 24시간을 기준으로 비교해 보세요.</p>
            </div>
            <Clock3 className="allocation-clock" size={22} aria-hidden="true" />
          </div>

          <AllocationDonut allocation={allocation} center={<><span>전체 배분</span><strong>{formatDuration(total)}</strong><small>하루 24시간 중</small></>} />

          <div className="allocation-kpis">
            <div><span>전체 배분</span><strong>{formatDuration(total)}</strong></div>
            <div data-over={isOver}><span>{isOver ? '초과 시간' : '남은 시간'}</span><strong>{remaining === 0 ? '0시간' : formatDuration(Math.abs(remaining))}</strong></div>
          </div>

          <p className="allocation-status" data-status={isOver ? 'over' : isComplete ? 'ready' : 'remaining'} role="status">
            {isOver ? <CircleAlert size={17} aria-hidden="true" /> : isComplete ? <CircleCheck size={17} aria-hidden="true" /> : <Clock3 size={17} aria-hidden="true" />}
            <span>{status}</span>
          </p>
          {selectedPreset && <p className="allocation-preset-summary">{selectedPreset.summary}</p>}

          <ul className="allocation-legend" aria-label="활동별 배분과 24시간 대비 비율">
            {getAllocationActivities(allocation).map(({ id, label, color, minutes }) => (
              <li key={id}><span className="allocation-dot" style={{ backgroundColor: color }} /><span className="allocation-legend-name">{label}</span><strong>{formatDuration(minutes)}</strong><span className="allocation-percent">{formatDayShare(minutes)}</span></li>
            ))}
            {remaining > 0 && <li><span className="allocation-dot" style={{ backgroundColor: remainingColor }} /><span>미배분</span><strong>{formatDuration(remaining)}</strong><span className="allocation-percent">{formatDayShare(remaining)}</span></li>}
          </ul>

          <AllocationBar allocation={allocation} />

          <div className="allocation-actions">
            <button type="button" className="button button-primary" disabled={!isComplete} onClick={saveAllocation}><Save size={17} aria-hidden="true" /> 결과 저장</button>
            <button type="button" className="button button-secondary" disabled={!hasSaved} onClick={loadAllocation}><FolderOpen size={17} aria-hidden="true" /> 이전 배분 불러오기</button>
          </div>
          <p className="allocation-notice" role="status" data-error={notice?.error}>{notice?.text}</p>
        </aside>
      </div>
    </div>
  )
}
