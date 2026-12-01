export const perspectives = ['performance', 'balance', 'recovery'] as const
export type Perspective = (typeof perspectives)[number]
export type QuizType = Perspective | 'exploration'

export type QuizResult = {
  answers: Perspective[]
  scores: Record<Perspective, number>
  type: QuizType
}

type Question = {
  topic: string
  prompt: string
  options: Record<Perspective, string>
}

export const questions = [
  {
    topic: '시험 전날 밤',
    prompt: '내일 오전 8시에 시험이 있어요. 자정이 됐는데 공부할 내용이 남았다면 어떻게 할까요?',
    options: {
      performance: '계획했던 공부를 모두 끝낸 후 잠들어요.',
      balance: '중요한 내용만 30분 동안 정리하고 잠들어요.',
      recovery: '하던 공부를 마무리하고 지금 잠들어요.',
    },
  },
  {
    topic: '잠들기 전 스마트폰',
    prompt: '침대에 누웠는데 보고 싶었던 영상이 올라왔어요. 내일 아침 일찍 일어나야 한다면요?',
    options: {
      performance: '보고 싶었던 영상과 관련 콘텐츠까지 오늘 챙겨 봐요.',
      balance: '영상 하나만 보고 화면을 닫아요.',
      recovery: '영상은 저장하고 스마트폰을 내려놓아요.',
    },
  },
  {
    topic: '친구와 한 판 더',
    prompt: '친구들과 게임이 한창인데 평소 자는 시간이 됐어요. 친구가 한 판만 더 하자고 해요.',
    options: {
      performance: '오늘 목표로 한 순위에 도달할 때까지 함께해요.',
      balance: '한 판만 더 하고 오늘 게임을 마칠게요.',
      recovery: '다음에 같이 하자고 인사하고 잠자리에 들어요.',
    },
  },
  {
    topic: '새벽 운동 계획',
    prompt: '새로 정한 운동 목표를 지키려면 내일 1시간 일찍 일어나야 해요. 계획을 어떻게 세울까요?',
    options: {
      performance: '내일도 목표한 운동량을 채우도록 일찍 일어나요.',
      balance: '기상 시간을 조금만 앞당기고 짧게 운동해요.',
      recovery: '평소처럼 자고 운동할 수 있는 다른 시간대를 찾아요.',
    },
  },
  {
    topic: '늦은 팀 프로젝트 연락',
    prompt: '잠들기 직전에 팀원이 발표 자료 수정을 부탁했어요. 제출까지 하루가 남았어요.',
    options: {
      performance: '파일을 열고 오늘 수정 요청을 모두 반영해요.',
      balance: '수정 범위와 일정을 짧게 답하고 아침에 작업해요.',
      recovery: '내일 깨어난 뒤 메시지에 답하고 작업을 시작해요.',
    },
  },
  {
    topic: '일정 없는 주말',
    prompt: '바쁜 한 주를 보내고 모처럼 주말에 일정이 없어요. 무엇을 먼저 하기로 할까요?',
    options: {
      performance: '미뤄 둔 강의를 듣고 새 목표를 준비해요.',
      balance: '오전에 강의를 하나 듣고 오후는 쉬어요.',
      recovery: '알람 없이 자고 그날의 컨디션에 맞춰 쉬어요.',
    },
  },
  {
    topic: '밀린 할 일 목록',
    prompt: '잠들기 한 시간 전, 오늘 처리하려던 할 일이 세 개나 남았어요. 목록을 어떻게 정리할까요?',
    options: {
      performance: '오늘 적어 둔 세 가지 일을 모두 끝내요.',
      balance: '가장 급한 일 하나를 하고 두 가지는 내일로 옮겨요.',
      recovery: '할 일을 내일 일정에 적어 두고 잠들 준비를 해요.',
    },
  },
  {
    topic: '갑자기 생긴 여유',
    prompt: '잡혀 있던 일정이 취소되어 저녁에 두 시간이 비었어요. 그 시간을 어디에 쓰고 싶나요?',
    options: {
      performance: '해 보고 싶었던 새 활동에 시간을 써요.',
      balance: '새 활동을 조금 해 보고 남은 시간은 편하게 보내요.',
      recovery: '오늘 저녁을 여유롭게 보내며 재충전해요.',
    },
  },
] as const satisfies readonly Question[]

export const perspectiveLabels: Record<Perspective, { name: string; color: string }> = {
  performance: { name: '성과', color: '#fbbf9a' },
  balance: { name: '균형', color: '#a78bfa' },
  recovery: { name: '회복', color: '#88bcf9' },
}

type TypeProfile = {
  name: string
  description: string
  reflection: string
  color: string
  paths: readonly string[]
}

export const quizTypes: Record<QuizType, TypeProfile> = {
  performance: {
    name: '성과 몰입형',
    description: '정한 목표를 향해 움직일 때 만족을 느껴요. 시간이 한정된 상황에서는 계획을 마치거나 성취를 더하는 쪽에 우선순위를 두는 편이에요.',
    reflection: '지금 이루고 싶은 목표를 오래 이어 가려면, 일주일 중 언제 쉬는 시간을 먼저 확보하고 싶나요?',
    color: '#fbbf9a',
    paths: ['M17 35 25 23 32 27 43 13', 'M34 13H43V22', 'M16 43H47', 'M22 39V43M31 35V43M40 27V43'],
  },
  balance: {
    name: '균형 설계형',
    description: '해야 할 일과 쉬는 시간을 함께 고려해요. 두 가지를 지키기 위해 계획의 길이나 강도를 조정하는 선택을 자주 했어요.',
    reflection: '해야 할 일과 쉬고 싶은 시간이 겹칠 때, 어느 쪽에 시간을 더 줄지 결정하는 기준이 있나요?',
    color: '#b7a4ff',
    paths: ['M32 16V48M21 48H43M16 23H48', 'M20 23 14 35H26L20 23ZM44 23 38 35H50L44 23Z', 'M29 16A3 3 0 1 1 35 16A3 3 0 1 1 29 16'],
  },
  recovery: {
    name: '회복 우선형',
    description: '목표를 이루는 과정에서도 수면과 휴식을 중요하게 여겨요. 여유가 필요한 순간에는 쉬거나 다음 시간으로 일을 옮기는 쪽을 자주 선택했어요.',
    reflection: '요즘 하루를 돌아봤을 때, 어떤 순간이 충분히 쉬었다는 느낌을 주나요?',
    color: '#9cc7fc',
    paths: ['M32 16A17 17 0 1 0 48 38A15 15 0 0 1 32 16Z', 'M44 14V26M38 20H50', 'M51 27V33M48 30H54'],
  },
  exploration: {
    name: '자유 탐색형',
    description: '한 가지 기준으로 하루를 정하기보다 상황에 따라 우선순위를 바꿔요. 목표, 균형, 회복 중 여러 관점이 비슷한 비중을 차지했어요.',
    reflection: '최근 두 가지 상황에서 서로 다른 선택을 했다면, 각 상황에서 가장 중요했던 것은 무엇인가요?',
    color: '#c5adf7',
    paths: ['M32 15A17 17 0 1 0 32 49A17 17 0 1 0 32 15', 'M23 41 28 28 41 23 36 36 23 41Z', 'M32 11V17M32 47V53M11 32H17M47 32H53'],
  },
}

export function scoreAnswers(answers: Perspective[]): QuizResult {
  const scores: QuizResult['scores'] = { performance: 0, balance: 0, recovery: 0 }
  for (const answer of answers) {
    scores[answer] += 1
  }
  const highestScore = Math.max(...Object.values(scores))
  const [leader, tied] = perspectives.filter((perspective) => scores[perspective] === highestScore)
  return { answers: [...answers], scores, type: leader && !tied ? leader : 'exploration' }
}

export function validateQuizResult(value: unknown): QuizResult | undefined {
  if (typeof value !== 'object' || value === null || !('answers' in value)) return undefined
  const { answers } = value
  if (!Array.isArray(answers) || answers.length !== questions.length) return undefined
  const choices: unknown[] = Array.from(answers)
  if (!choices.every((answer): answer is Perspective => perspectives.some((perspective) => perspective === answer))) {
    return undefined
  }
  return scoreAnswers(choices)
}
