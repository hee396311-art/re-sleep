import { AudioLines, CalendarClock, Clock3, MoonStar, Scale, Sparkles, Sun, Waypoints } from 'lucide-react'

const experiences = [
  {
    href: '#/simulator', icon: CalendarClock, title: '24시간 시뮬레이터', color: 'violet',
    description: '공부, 수면, 취미까지. 하루 24시간을 내 기준으로 배분해 보세요.', action: '하루 설계하기',
  },
  {
    href: '#/scenario', icon: Waypoints, title: '생활 선택 시나리오', color: 'blue',
    description: '여덟 가지 일상 속 갈림길에서 내가 중요하게 여기는 가치를 찾아보세요.', action: '시나리오 시작하기',
  },
  {
    href: '#/sounds', icon: AudioLines, title: '수면 사운드 체험관', color: 'peach',
    description: '빗소리, 파도, 백색소음. 밤에 듣는 소리를 직접 골라 들어보세요.', action: '사운드 들어보기',
  },
] as const

const cultures = [
  {
    title: '활동 우선 가치관', icon: Sun, style: 'peach',
    items: ['미라클 모닝', '자기계발 시간 확보', '활동량 중심의 생활', '성과 및 목표 달성 중시'],
  },
  {
    title: '수면 우선 가치관', icon: MoonStar, style: 'violet',
    items: ['충분한 수면시간 확보', '휴식과 생활의 균형', '지속 가능한 자기관리', '수면 환경에 대한 관심'],
  },
] as const

export default function Home() {
  return (
    <div className="home">
      <section className="hero" aria-labelledby="home-title">
        <div className="hero-atmosphere" aria-hidden="true" />
        <img className="hero-moon" src={`${import.meta.env.BASE_URL}night-orbit.svg`} alt="" width="714" height="570" fetchPriority="high" />
        <div className="site-width hero-inner">
          <div className="hero-copy">
            <p className="hero-label"><Sparkles size={15} aria-hidden="true" /> 갓생의 새로운 기준</p>
            <h1 id="home-title">당신은 어떤<br className="hero-break" /> <span>갓생</span>을 살고 있나요?</h1>
            <p className="hero-subtitle">잠을 줄이는 삶에서, 잠을 지키는 삶으로.</p>
            <p className="hero-description">당신에게 주어진 하루는 똑같이 24시간입니다.<br />그 시간을 어떻게 쓰고 싶은지 직접 탐색해 보세요.</p>
            <div className="hero-actions">
              <a className="button button-primary" href="#/simulator"><Clock3 size={18} aria-hidden="true" /> 체험 시작하기</a>
              <a className="button button-secondary" href="#about" onClick={(event) => {
                event.preventDefault()
                const about = document.getElementById('about')
                about?.focus({ preventScroll: true })
                about?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
              }}>프로젝트 소개</a>
            </div>
          </div>
        </div>
      </section>

      <section className="site-width home-section experience-section" aria-labelledby="experience-title">
        <div className="home-section-intro">
          <h2 id="experience-title">하루를 다시 설계해 보세요</h2>
          <p>시간을 배분하고, 선택을 돌아보고, 잠들기 전의 소리를 들어보세요.</p>
        </div>
        <div className="experience-grid">
          {experiences.map(({ href, icon: Icon, title, color, description, action }) => (
            <a className={`experience-card experience-${color}`} href={href} key={href}>
              <div className="home-icon"><Icon size={24} strokeWidth={1.7} aria-hidden="true" /></div>
              <h3>{title}</h3>
              <p>{description}</p>
              <span>{action}</span>
            </a>
          ))}
        </div>
      </section>

      <section className="home-about" aria-labelledby="about-title" id="about" tabIndex={-1}>
        <div className="site-width home-section">
          <div className="about-intro">
            <div className="home-section-intro">
              <h2 id="about-title">잠을 줄여야만<br />열심히 사는 것일까?</h2>
            </div>
            <p>이른 아침을 활용하는 미라클 모닝부터 충분한 수면을 자기관리로 여기는 흐름까지, 하루를 잘 보낸다는 말에는 서로 다른 의미가 담겨 있습니다. RE:SLEEP은 두 가치관을 직접 체험하며 나에게 맞는 생활을 생각해 보는 프로젝트입니다.</p>
          </div>
          <div className="culture-grid">
            {cultures.map(({ title, icon: Icon, style, items }) => (
              <article className={`panel culture-card experience-${style}`} key={title}>
                <div className="home-icon"><Icon size={22} strokeWidth={1.7} aria-hidden="true" /></div>
                <div>
                  <h3>{title}</h3>
                  <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>
                </div>
              </article>
            ))}
          </div>
          <div className="culture-caption">
            <p>두 가치관은 생활 문화의 흐름을 살펴보기 위한 예시입니다.</p>
            <a className="button button-secondary" href="#/report"><Scale size={17} aria-hidden="true" /> 시간 배분 비교하기</a>
          </div>
        </div>
      </section>
    </div>
  )
}
