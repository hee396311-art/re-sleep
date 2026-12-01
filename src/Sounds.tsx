import { useCallback, useEffect, useRef, useState } from 'react'
import { AudioLines, CloudRain, Headphones, Info, Pause, Play, Timer, Volume2, VolumeX, Waves, X } from 'lucide-react'
import { createSoundSession, type SoundKind, type SoundSession } from './sound-engine'
import './sounds.css'

const soundOptions = [
  { kind: 'rain', name: '빗소리', caption: '창가에 내리는 잔잔한 비', description: '밤의 창문에 작은 빗방울이 천천히 내려앉습니다.', icon: CloudRain },
  { kind: 'waves', name: '파도 소리', caption: '느린 간격으로 밀려오는 물결', description: '어두운 해변에서 파도가 들어왔다가 멀어집니다.', icon: Waves },
  { kind: 'white', name: '백색소음', caption: '일정하게 흐르는 부드러운 소음', description: '고른 결을 가진 소리가 일정한 흐름으로 이어집니다.', icon: AudioLines },
] as const

const timerOptions = [5, 10, 15] as const
type TimerMinutes = (typeof timerOptions)[number]
type Playback = 'ready' | 'loading' | 'playing' | 'paused'

interface SoundTimer {
  minutes: TimerMinutes
  remainingMs: number
  deadline: number | null
}

const rainStreaks = Array.from({ length: 39 }, (_, index) => ({
  x: 46 + (index * 123) % 530,
  y: (index * 103) % 364 - 24,
  length: 12 + (index * 11) % 51,
  delay: -(index * 0.43) % 3,
}))

const whiteGrains = Array.from({ length: 85 }, (_, index) => ({
  x: 48 + (index * 149) % 519,
  y: 24 + (index * 89) % 322,
  radius: index % 9 === 0 ? 2 : 1,
  delay: -(index * 0.67) % 5,
}))

const wavePaths = Array.from({ length: 17 }, (_, index) => {
  const y = 93 + index * 14
  const swell = Math.sin(index * 0.2) * 54
  return `M -10 ${y + 38} C 109 ${y + 89}, 157 ${y - swell}, 252 ${y - 24} S 388 ${y + 45}, 491 ${y - swell} S 590 ${y - 23}, 632 ${y + 21}`
})

function SoundArtwork({ kind }: { kind: SoundKind }) {
  return (
    <svg className="sounds-artwork" viewBox="0 0 620 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id="sound-orbit-glow">
          <stop offset="0" stopColor="currentColor" stopOpacity=".2" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="sound-wave-ink">
          <stop offset="0" stopColor="currentColor" stopOpacity="0" />
          <stop offset=".55" stopColor="currentColor" stopOpacity=".64" />
          <stop offset="1" stopColor="currentColor" stopOpacity=".10" />
        </linearGradient>
      </defs>
      {kind === 'rain' && <>
        <circle cx="349" cy="169" r="156" fill="url(#sound-orbit-glow)" />
        <g className="sounds-orbits">
          <circle cx="349" cy="169" r="99" />
          <circle cx="349" cy="169" r="120" />
          <circle cx="349" cy="169" r="140" strokeDasharray="2 8" />
        </g>
        <g className="sounds-streaks">
          {rainStreaks.map(({ x, y, length, delay }) => (
            <line key={x} x1={x} y1={y} x2={x - length * 0.41} y2={y + length} style={{ animationDelay: `${delay}s` }} />
          ))}
        </g>
      </>}
      {kind === 'waves' && (
        <g className="sounds-waterlines" fill="none" stroke="url(#sound-wave-ink)">
          {wavePaths.map((path, index) => (
            <path key={path} d={path} style={{ animationDelay: `${index * -0.13}s` }} />
          ))}
        </g>
      )}
      {kind === 'white' && <>
        <circle cx="349" cy="169" r="170" fill="url(#sound-orbit-glow)" />
        <g className="sounds-orbits">
          <circle cx="349" cy="169" r="44" />
          <circle cx="349" cy="169" r="78" />
          <circle cx="349" cy="169" r="112" />
          <circle cx="349" cy="169" r="146" />
        </g>
        <g className="sounds-grains">
          {whiteGrains.map(({ x, y, radius, delay }) => (
            <circle key={x} cx={x} cy={y} r={radius} style={{ animationDelay: `${delay}s` }} />
          ))}
        </g>
      </>}
    </svg>
  )
}

function formatTimer(milliseconds: number) {
  const seconds = Math.ceil(Math.max(0, milliseconds) / 1000)
  const minutes = String(Math.floor(seconds / 60)).padStart(2, '0')
  return `${minutes}:${String(seconds % 60).padStart(2, '0')}`
}

export default function Sounds() {
  const [selected, setSelected] = useState<SoundKind>('rain')
  const [playback, setPlayback] = useState<Playback>('ready')
  const [volume, setVolume] = useState(52)
  const [timer, setTimer] = useState<SoundTimer | null>(null)
  const [clock, setClock] = useState(Date.now)
  const [notice, setNotice] = useState('')
  const audio = useRef<SoundSession | null>(null)
  const previousVolume = useRef(52)

  const sound = soundOptions.find((option) => option.kind === selected) ?? soundOptions[0]
  const isPlaying = playback === 'playing'
  const isLoading = playback === 'loading'
  const deadline = timer?.deadline ?? null
  const remaining = deadline === null ? timer?.remainingMs ?? 0 : deadline - clock
  const status = { ready: '재생 대기', loading: '소리 준비 중', playing: '재생 중', paused: '일시정지' }[playback]

  const releaseAudio = useCallback(() => {
    audio.current?.close()
    audio.current = null
  }, [])

  useEffect(() => releaseAudio, [releaseAudio])

  useEffect(() => {
    if (deadline === null) {
      audio.current?.setTimer(null)
      return
    }

    const remainingMs = Math.max(0, deadline - Date.now())
    audio.current?.setTimer(remainingMs)

    const tick = window.setInterval(() => setClock(Date.now()), 250)
    const stop = window.setTimeout(() => {
      releaseAudio()
      setPlayback('paused')
      setTimer(null)
      setNotice('설정한 시간이 지나 재생을 멈췄어요.')
    }, remainingMs)

    return () => {
      window.clearInterval(tick)
      window.clearTimeout(stop)
    }
  }, [deadline, releaseAudio])

  function pausePlayback() {
    releaseAudio()
    setPlayback('paused')
    setTimer((current) => {
      if (!current?.deadline) return current
      const remainingMs = current.deadline - Date.now()
      return remainingMs > 0 ? { ...current, remainingMs, deadline: null } : null
    })
  }

  async function togglePlayback() {
    if (isPlaying) {
      pausePlayback()
      return
    }

    if (audio.current) return
    setPlayback('loading')
    setNotice('')

    let session: SoundSession | undefined

    try {
      session = createSoundSession(selected, volume / 100)
      audio.current = session
      await session.start()
      if (audio.current !== session) return

      const now = Date.now()
      setClock(now)
      setTimer((current) => current && { ...current, deadline: now + current.remainingMs })
      setPlayback('playing')
    } catch {
      if (session && audio.current !== session) return
      releaseAudio()
      setPlayback('paused')
      setNotice('소리를 재생할 수 없어요. 브라우저의 오디오 설정을 확인한 뒤 다시 눌러보세요.')
    }
  }

  function selectSound(next: SoundKind) {
    if (next === selected) return
    pausePlayback()
    setSelected(next)
    setPlayback('ready')
    setNotice('')
  }

  function changeVolume(nextVolume: number) {
    if (nextVolume > 0) previousVolume.current = nextVolume
    setVolume(nextVolume)
    audio.current?.setVolume(nextVolume / 100)
  }

  function chooseTimer(minutes: TimerMinutes) {
    const now = Date.now()
    const remainingMs = minutes * 60_000
    setClock(now)
    setNotice('')
    setTimer({ minutes, remainingMs, deadline: isPlaying ? now + remainingMs : null })
  }

  function cancelTimer() {
    setTimer(null)
    setNotice('')
  }

  return (
    <div className="page-container sounds-page">
      <header className="page-heading sounds-heading">
        <span className="eyebrow"><Headphones size={15} aria-hidden="true" /> 수면 사운드 체험관</span>
        <h1>밤의 소리를 들어보세요</h1>
        <p>빗소리부터 고른 백색소음까지, 지금의 기분에 맞는 소리를 골라보세요.</p>
      </header>

      <section className="sounds-experience" aria-label="수면 사운드 플레이어">
        <div className={`sounds-stage sounds-stage--${selected}${isPlaying ? ' is-playing' : ''}`}>
          <SoundArtwork kind={selected} />
          <div className="sounds-stage-content">
            <span className="sounds-playback" role="status"><span aria-hidden="true" />{status}</span>
            <div className="sounds-track">
              <h2>{sound.name}</h2>
              <p>{sound.description}</p>
            </div>
            <button type="button" className="sounds-play" onClick={() => void togglePlayback()} disabled={isLoading}>
              {isPlaying ? <Pause size={20} fill="currentColor" aria-hidden="true" /> : <Play size={20} fill="currentColor" aria-hidden="true" />}
              {isLoading ? '준비 중' : isPlaying ? '일시정지' : '재생하기'}
            </button>
          </div>
        </div>

        <div className="panel sounds-controls">
          <div className="sounds-volume">
            <div className="sounds-control-title">
              <label htmlFor="sound-volume">음량</label>
              <output htmlFor="sound-volume">{volume}%</output>
            </div>
            <div className="sounds-volume-adjust">
              <button type="button" className="sounds-mute" aria-label={volume === 0 ? '음소거 해제' : '음소거'} onClick={() => changeVolume(volume === 0 ? previousVolume.current : 0)}>
                {volume === 0 ? <VolumeX size={19} aria-hidden="true" /> : <Volume2 size={19} aria-hidden="true" />}
              </button>
              <input id="sound-volume" type="range" min="0" max="100" value={volume} onChange={(event) => changeVolume(event.currentTarget.valueAsNumber)} aria-valuetext={`${volume}%`} />
            </div>
          </div>

          <div className="sounds-timer">
            <div className="sounds-control-title"><h2><Timer size={17} aria-hidden="true" /> 종료 타이머</h2></div>
            <div className="sounds-countdown-row">
              <div className="sounds-countdown" role="timer" aria-label="타이머 남은 시간">{timer ? formatTimer(remaining) : '—:—'}</div>
              {timer && <button type="button" className="sounds-cancel" onClick={cancelTimer}><X size={15} aria-hidden="true" />취소</button>}
            </div>
            <div className="sounds-timer-options" role="group" aria-label="종료 타이머 시간">
              {timerOptions.map((minutes) => (
                <button key={minutes} type="button" onClick={() => chooseTimer(minutes)} aria-pressed={timer?.minutes === minutes}>{minutes}분</button>
              ))}
            </div>
            <p>타이머는 소리가 재생되는 동안 흐릅니다.</p>
          </div>
        </div>

        <div className="sounds-notice" role="status">{notice}</div>
      </section>

      <section className="sounds-library" aria-labelledby="sounds-library-title">
        <h2 id="sounds-library-title">소리 선택</h2>
        <div className="sounds-choices" role="group" aria-label="사운드 종류">
          {soundOptions.map(({ kind, name, caption, icon: Icon }) => (
            <button className={`sounds-choice sounds-choice--${kind}`} key={kind} type="button" aria-pressed={selected === kind} onClick={() => selectSound(kind)}>
              <span className="sounds-choice-icon"><Icon size={21} strokeWidth={1.75} aria-hidden="true" /></span>
              <span className="sounds-choice-text"><strong>{name}</strong><small>{caption}</small></span>
              <span className="sounds-choice-indicator" aria-hidden="true" />
            </button>
          ))}
        </div>
        <p className="sounds-synthesis-note"><Info size={16} aria-hidden="true" /><span>모든 소리는 브라우저가 노이즈를 합성해 만든 체험용 사운드입니다.</span></p>
      </section>
    </div>
  )
}
