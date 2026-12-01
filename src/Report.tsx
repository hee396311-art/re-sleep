import { useState } from 'react'
import { Activity, ChartNoAxesCombined, Clock3, MoonStar, Sparkles } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { AllocationDonut } from './Simulator'
import { ACTIVITIES, ACTIVITY_PRESET, DAY_MINUTES, SLEEP_PRESET, formatDayShare, formatDuration, getCustomActivityColor, totalMinutes } from './time'
import type { Allocation } from './time'

const metrics: { label: string; minutes: (allocation: Allocation) => number }[] = [
  { label: '수면', minutes: (allocation) => allocation.sleep },
  { label: '자기계발', minutes: (allocation) => allocation.growth },
  { label: '운동', minutes: (allocation) => allocation.exercise },
  { label: '취미·휴식', minutes: (allocation) => allocation.hobbies + allocation.rest },
]

const activityMode = { label: '활동 우선형', allocation: ACTIVITY_PRESET, icon: Activity, color: '#8996ee' }
const sleepMode = { label: '수면 우선형', allocation: SLEEP_PRESET, icon: MoonStar, color: '#c6a8f9' }
const userColor = '#fbbf9a'
const comparisonColumns = ['activity', 'sleep', 'user'] as const

function signedDuration(minutes: number): string {
  if (minutes === 0) return '같음'
  return (minutes > 0 ? '+' : '−') + formatDuration(Math.abs(minutes))
}

function compareSleep(label: string, difference: number): string {
  if (difference === 0) return `${label}과 같아요`
  return `${label}보다 ${formatDuration(Math.abs(difference))} ${difference > 0 ? '더 많아요' : '더 적어요'}`
}

type Props = {
  allocation: Allocation
  savedAllocation?: Allocation
}

export default function Report({ allocation, savedAllocation }: Props) {
  const [source, setSource] = useState<'draft' | 'saved'>('draft')
  const selectedSavedAllocation = source === 'saved' ? savedAllocation : undefined
  const userAllocation = selectedSavedAllocation ?? allocation
  const usingSaved = Boolean(selectedSavedAllocation)
  const total = totalMinutes(userAllocation)
  const remaining = DAY_MINUTES - total
  const customActivities = userAllocation.custom ?? []
  const hasCustomActivities = customActivities.length > 0
  const modes = [activityMode, sleepMode, { label: '나의 하루', allocation: userAllocation, icon: Sparkles, color: userColor }]
  const chartData = metrics.map(({ label, minutes }) => ({
    label,
    activity: minutes(ACTIVITY_PRESET),
    sleep: minutes(SLEEP_PRESET),
    user: minutes(userAllocation),
  }))
  if (hasCustomActivities) {
    chartData.push({
      label: '추가한 활동',
      activity: 0,
      sleep: 0,
      user: customActivities.reduce((sum, { minutes }) => sum + minutes, 0),
    })
  }
  const activityRows = [
    ...ACTIVITIES.map(({ id, label, color }) => ({
      id, label, color, activity: ACTIVITY_PRESET[id], sleep: SLEEP_PRESET[id], user: userAllocation[id],
    })),
    ...customActivities.map(({ id, label, minutes }) => ({
      id, label, color: getCustomActivityColor(id), activity: 0, sleep: 0, user: minutes,
    })),
  ]
  const highestValue = Math.max(...chartData.flatMap(({ activity, sleep, user }) => [activity, sleep, user]))
  const axisStep = Math.ceil(highestValue / (60 * 4)) * 60
  const axisTicks = [0, axisStep, axisStep * 2, axisStep * 3, axisStep * 4]

  return (
    <div className="page-container time-page report-page">
      <header className="page-heading">
        <h1>생활 방식 비교 리포트</h1>
        <p>같은 24시간도 무엇을 우선하느냐에 따라 다른 모습이 됩니다.</p>
      </header>

      <section className="report-overview" aria-labelledby="report-overview-title">
        <div className="time-section-heading report-section-heading">
          <div>
            <h2 id="report-overview-title">세 가지 하루</h2>
            <p>두 프리셋은 생활 방식의 차이를 살펴보기 위한 예시입니다.</p>
          </div>
          {savedAllocation && (
            <div className="report-source" role="group" aria-label="비교할 나의 하루">
              <button type="button" aria-pressed={!usingSaved} onClick={() => setSource('draft')}>현재 배분</button>
              <button type="button" aria-pressed={usingSaved} onClick={() => setSource('saved')}>최근 저장</button>
            </div>
          )}
        </div>
        <div className="report-mode-grid">
          {modes.map(({ label, allocation: modeAllocation, icon: Icon, color }, index) => (
            <article className="panel report-mode" key={label}>
              <div className="report-mode-title"><span style={{ color }}><Icon size={18} aria-hidden="true" /></span><h3>{label}</h3></div>
              <AllocationDonut allocation={modeAllocation} center={<><span>수면</span><strong>{formatDuration(modeAllocation.sleep)}</strong></>} />
              <p className="report-mode-ratio"><strong>{formatDayShare(modeAllocation.sleep)}</strong> <span>하루 24시간 중 수면</span></p>
              {index === 2 && <p className="report-mode-caption">{usingSaved ? '최근 저장한 배분' : '현재 시뮬레이터 배분'}{remaining !== 0 && ' · ' + formatDuration(Math.abs(remaining)) + (remaining > 0 ? ' 미배분' : ' 초과')}</p>}
            </article>
          ))}
        </div>
      </section>

      <section className="panel report-chart" aria-labelledby="report-chart-title">
        <div className="time-section-heading">
          <div>
            <h2 id="report-chart-title">활동에 얼마나 시간을 쓸까요?</h2>
            <p>수면, 자기계발, 운동, 취미와 휴식 시간을 나란히 비교해 보세요.{hasCustomActivities && ' 추가한 활동은 배분 시간의 합계로 표시합니다.'}</p>
          </div>
          <ChartNoAxesCombined className="allocation-clock" size={22} aria-hidden="true" />
        </div>
        <ul className="report-chart-legend" aria-label="비교 유형">
          {modes.map(({ label, color }) => <li key={label}><span className="allocation-dot" style={{ backgroundColor: color }} />{label}</li>)}
        </ul>
        <div className="report-chart-canvas" data-has-custom={hasCustomActivities} aria-hidden="true">
          <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
            <BarChart data={chartData} layout="vertical" barGap={4} margin={{ top: 4, right: 16, left: 0, bottom: 2 }} accessibilityLayer={false}>
              <CartesianGrid stroke="rgba(155, 164, 196, .14)" horizontal={false} />
              <XAxis type="number" domain={[0, axisStep * 4]} ticks={axisTicks} axisLine={false} tickLine={false} tick={{ fill: '#a0acc3', fontSize: 12 }} tickFormatter={(value: number) => value / 60 + '시간'} />
              <YAxis type="category" dataKey="label" width={hasCustomActivities ? 82 : 66} axisLine={false} tickLine={false} tick={{ fill: '#d0d7e8', fontSize: 13 }} />
              <Tooltip
                cursor={{ fill: 'rgba(155, 164, 196, .06)' }}
                formatter={(value) => formatDuration(Number(value))}
                contentStyle={{ backgroundColor: '#151b30', border: '1px solid #303854', borderRadius: '12px', color: '#f8fafc' }}
                labelStyle={{ color: '#f8fafc', marginBottom: '4px' }}
              />
              <Bar dataKey="activity" name={activityMode.label} fill={activityMode.color} radius={[0, 6, 6, 0]} barSize={13} isAnimationActive={false} />
              <Bar dataKey="sleep" name={sleepMode.label} fill={sleepMode.color} radius={[0, 6, 6, 0]} barSize={13} isAnimationActive={false} />
              <Bar dataKey="user" name="나의 하루" fill={userColor} radius={[0, 6, 6, 0]} barSize={13} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <ul className="report-chart-values" aria-label="막대 차트의 활동별 비교 수치">
          {chartData.map(({ label, activity, sleep, user }) => (
            <li key={label}><strong>{label}</strong><span>활동 우선형 {formatDuration(activity)} · 수면 우선형 {formatDuration(sleep)} · 나의 하루 {formatDuration(user)}</span></li>
          ))}
        </ul>
      </section>

      <section className="report-takeaways" aria-label="시간 배분의 차이">
        <article className="panel report-takeaway">
          <Clock3 size={20} aria-hidden="true" />
          <h3>같은 24시간, 달라진 3시간</h3>
          <p>수면 우선형은 활동 우선형보다 수면에 3시간을 더 쓰고, 나머지 활동 전체에는 3시간을 덜 씁니다.</p>
        </article>
        <article className="panel report-takeaway">
          <Sparkles size={20} aria-hidden="true" />
          <h3>나의 하루와 프리셋</h3>
          <p>나의 수면시간은 {compareSleep(activityMode.label, userAllocation.sleep - ACTIVITY_PRESET.sleep)}. {compareSleep(sleepMode.label, userAllocation.sleep - SLEEP_PRESET.sleep)}.</p>
          {remaining !== 0 && <p className="report-remaining">{remaining > 0 ? '미배분 시간 ' : '초과 시간 '}{formatDuration(Math.abs(remaining))}을 함께 고려해 보세요.</p>}
        </article>
      </section>

      <section className="panel report-details" aria-labelledby="report-details-title">
        <div className="time-section-heading">
          <div>
            <h2 id="report-details-title">활동별 배분과 차이</h2>
            <p>각 비율은 하루 24시간 기준입니다. +와 −는 프리셋 대비 나의 배분 시간을 나타냅니다.{hasCustomActivities && ' 추가한 활동은 두 프리셋에서 각각 0분으로 계산합니다.'}</p>
          </div>
        </div>
        <p className="report-scroll-hint">표를 가로로 밀어 나의 하루와 프리셋의 차이를 확인할 수 있어요.</p>
        <div className="report-table-scroll" tabIndex={0} role="region" aria-label="활동별 시간 배분 비교표">
          <table>
            <thead><tr><th scope="col">생활 활동</th><th scope="col">활동 우선형</th><th scope="col">수면 우선형</th><th scope="col">나의 하루</th><th scope="col">활동형 대비</th><th scope="col">수면형 대비</th></tr></thead>
            <tbody>
              {activityRows.map((row) => (
                <tr key={row.id}>
                  <th scope="row" className="report-activity-name"><span className="allocation-dot" style={{ backgroundColor: row.color }} />{row.label}</th>
                  {comparisonColumns.map((column) => (
                    <td key={column}><strong>{formatDuration(row[column])}</strong><small>{formatDayShare(row[column])}</small></td>
                  ))}
                  <td>{signedDuration(row.user - row.activity)}</td>
                  <td>{signedDuration(row.user - row.sleep)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="report-reflection" aria-labelledby="report-reflection-title">
        <MoonStar size={26} aria-hidden="true" />
        <h2 id="report-reflection-title">갓생의 기준은 모두에게 같을 필요가 없습니다.</h2>
        <p>내일의 일과를 다시 배분할 수 있다면, 어떤 시간부터 지키고 싶나요?</p>
      </section>
    </div>
  )
}
