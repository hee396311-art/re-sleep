import { DAY_MINUTES, isAllocation, totalMinutes, type Allocation } from './time'
import { validateQuizResult, type QuizResult } from './quiz-data'

export interface AllocationRecord {
  id: string
  createdAt: string
  allocation: Allocation
}

export interface QuizRecord {
  id: string
  createdAt: string
  result: QuizResult
}

export interface RecordsState {
  allocations: AllocationRecord[]
  quizzes: QuizRecord[]
}

export const RECORDS_STORAGE_KEY = 're-sleep.records.v1'
export const EMPTY_RECORDS: RecordsState = { allocations: [], quizzes: [] }

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function hasRecordIdentity(value: unknown): value is Record<string, unknown> & { id: string; createdAt: string } {
  return isObject(value) && typeof value.id === 'string' && value.id.length > 0
    && typeof value.createdAt === 'string' && Number.isFinite(Date.parse(value.createdAt))
}

export function readRecords(): RecordsState {
  try {
    const stored = localStorage.getItem(RECORDS_STORAGE_KEY)
    if (!stored) return EMPTY_RECORDS

    const saved: unknown = JSON.parse(stored)
    if (!isObject(saved)) return EMPTY_RECORDS

    const allocations: AllocationRecord[] = Array.isArray(saved.allocations)
      ? saved.allocations.flatMap((entry: unknown) => {
        if (!hasRecordIdentity(entry) || !isAllocation(entry.allocation) || totalMinutes(entry.allocation) !== DAY_MINUTES) return []
        return [{ id: entry.id, createdAt: entry.createdAt, allocation: entry.allocation }]
      }) : []
    const quizzes: QuizRecord[] = Array.isArray(saved.quizzes)
      ? saved.quizzes.flatMap((entry: unknown) => {
        if (!hasRecordIdentity(entry)) return []
        const result = validateQuizResult(entry.result)
        return result ? [{ id: entry.id, createdAt: entry.createdAt, result }] : []
      }) : []

    return { allocations, quizzes }
  } catch {
    return EMPTY_RECORDS
  }
}

export function writeRecords(records: RecordsState): boolean {
  try {
    localStorage.setItem(RECORDS_STORAGE_KEY, JSON.stringify(records))
    return true
  } catch {
    return false
  }
}

export function recordIdentity() {
  return {
    id: globalThis.crypto.randomUUID?.() ?? Array.from(globalThis.crypto.getRandomValues(new Uint32Array(4)), (value) => value.toString(16).padStart(8, '0')).join(''),
    createdAt: new Date().toISOString(),
  }
}
