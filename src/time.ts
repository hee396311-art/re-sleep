export const DAY_MINUTES = 24 * 60
export const TIME_STEP = 30
export const CUSTOM_ACTIVITY_NAME_MAX = 32

export const ACTIVITIES = [
  { id: 'work', label: '학교 또는 업무', color: '#7187d6' },
  { id: 'commute', label: '이동', color: '#6eb0bd' },
  { id: 'meals', label: '식사', color: '#a2b9de' },
  { id: 'sleep', label: '수면', color: '#a78bfa' },
  { id: 'growth', label: '자기계발', color: '#e4a1cd' },
  { id: 'exercise', label: '운동', color: '#fabd9c' },
  { id: 'hobbies', label: '취미', color: '#8bcdb0' },
  { id: 'rest', label: '휴식', color: '#d6c0ff' },
] as const

export type Activity = (typeof ACTIVITIES)[number]['id']
export type CustomActivity = { id: string; label: string; minutes: number }
export type Allocation = Record<Activity, number> & { custom?: CustomActivity[] }

const customColors = ['#e49da0', '#84c5d8', '#c4aeea', '#f3d998', '#96c6a3', '#9daaf0', '#ebad87'] as const

export function normalizeActivityName(name: string): string {
  return name.trim().replace(/\s+/g, ' ').normalize('NFC')
}

function activityNameKey(name: string): string {
  return normalizeActivityName(name).toLowerCase()
}

const reservedActivityNames = new Set(['미배분', ...ACTIVITIES.map(({ label }) => activityNameKey(label))])

export function isActivityNameTaken(allocation: Allocation, name: string): boolean {
  const key = activityNameKey(name)
  return reservedActivityNames.has(key) || (allocation.custom ?? []).some(({ label }) => activityNameKey(label) === key)
}

export const INITIAL_ALLOCATION: Allocation = {
  work: 420, commute: 60, meals: 120, sleep: 420,
  growth: 120, exercise: 60, hobbies: 60, rest: 60,
}

export const ACTIVITY_PRESET: Allocation = {
  work: 420, commute: 60, meals: 120, sleep: 300,
  growth: 240, exercise: 60, hobbies: 120, rest: 120,
}

export const SLEEP_PRESET: Allocation = {
  work: 420, commute: 60, meals: 120, sleep: 480,
  growth: 120, exercise: 60, hobbies: 90, rest: 90,
}

export function totalMinutes(allocation: Allocation): number {
  const customMinutes = (allocation.custom ?? []).reduce((total, { minutes }) => total + minutes, 0)
  return ACTIVITIES.reduce((total, { id }) => total + allocation[id], customMinutes)
}

export function getCustomActivityColor(id: string): string {
  const hash = Array.from(id).reduce((value, character) => (value * 31 + character.charCodeAt(0)) >>> 0, 0)
  return customColors[hash % customColors.length] ?? customColors[0]
}

export function getAllocationActivities(allocation: Allocation) {
  return [
    ...ACTIVITIES.map((activity) => ({ ...activity, minutes: allocation[activity.id] })),
    ...(allocation.custom ?? []).map((activity) => ({ ...activity, color: getCustomActivityColor(activity.id) })),
  ]
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isActivityMinutes(value: unknown): value is number {
  return typeof value === 'number' && value >= 0 && value <= DAY_MINUTES && value % TIME_STEP === 0
}

export function isAllocation(value: unknown): value is Allocation {
  if (!isObject(value) || !ACTIVITIES.every(({ id }) => isActivityMinutes(value[id]))) return false
  if (value.custom === undefined) return true
  if (!Array.isArray(value.custom)) return false

  const ids = new Set<string>()
  const names = new Set(reservedActivityNames)
  return value.custom.every((activity: unknown) => {
    if (!isObject(activity) || typeof activity.id !== 'string' || !/^custom-[a-z\d-]+$/i.test(activity.id)
      || typeof activity.label !== 'string' || !isActivityMinutes(activity.minutes)) return false
    const name = activityNameKey(activity.label)
    if (!name || activity.label !== normalizeActivityName(activity.label) || activity.label.length > CUSTOM_ACTIVITY_NAME_MAX
      || ids.has(activity.id) || names.has(name)) return false

    ids.add(activity.id)
    names.add(name)
    return true
  })
}

export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60)
  const remainder = minutes % 60
  if (hours === 0) return `${remainder}분`
  return remainder === 0 ? `${hours}시간` : `${hours}시간 ${remainder}분`
}

export function formatDayShare(minutes: number): string {
  return `${((minutes / DAY_MINUTES) * 100).toFixed(1)}%`
}
