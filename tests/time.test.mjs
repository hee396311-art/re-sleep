import assert from 'node:assert/strict'
import test from 'node:test'
import {
  ACTIVITIES, ACTIVITY_PRESET, DAY_MINUTES, INITIAL_ALLOCATION, SLEEP_PRESET, TIME_STEP,
  formatDayShare, formatDuration, getAllocationActivities, isActivityNameTaken, isAllocation, normalizeActivityName, totalMinutes,
} from '../src/time.ts'

test('the presets match the specified examples and fill exactly one day', () => {
  assert.deepEqual(ACTIVITIES.map(({ id }) => ACTIVITY_PRESET[id]), [420, 60, 120, 300, 240, 60, 120, 120])
  assert.deepEqual(ACTIVITIES.map(({ id }) => SLEEP_PRESET[id]), [420, 60, 120, 480, 120, 60, 90, 90])
  assert.equal(totalMinutes(ACTIVITY_PRESET), DAY_MINUTES)
  assert.equal(totalMinutes(SLEEP_PRESET), DAY_MINUTES)
  assert.equal(formatDayShare(ACTIVITY_PRESET.sleep), '20.8%')
  assert.equal(formatDayShare(SLEEP_PRESET.sleep), '33.3%')
  assert.equal(SLEEP_PRESET.sleep - ACTIVITY_PRESET.sleep, 180)
})

test('initial, half-hour, and overflowing allocations use integer minutes', () => {
  assert.equal(DAY_MINUTES - totalMinutes(INITIAL_ALLOCATION), 120)
  assert.equal(DAY_MINUTES - totalMinutes({ ...INITIAL_ALLOCATION, sleep: INITIAL_ALLOCATION.sleep + TIME_STEP }), 90)
  assert.equal(totalMinutes({ ...ACTIVITY_PRESET, growth: ACTIVITY_PRESET.growth + 120 }) - DAY_MINUTES, 120)
  assert.equal(formatDuration(0), '0분')
  assert.equal(formatDuration(30), '30분')
  assert.equal(formatDuration(90), '1시간 30분')
})

test('custom minutes expand the total and activity list while legacy allocations remain valid', () => {
  assert.equal(isAllocation(ACTIVITY_PRESET), true)
  const custom = [{ id: 'custom-reading', label: '독서 모임', minutes: 120 }]
  const allocation = { ...INITIAL_ALLOCATION, custom }
  assert.equal(isAllocation(allocation), true)
  assert.equal(totalMinutes(allocation), DAY_MINUTES)
  assert.equal(totalMinutes({ ...ACTIVITY_PRESET, custom }), DAY_MINUTES + 120)
  const item = getAllocationActivities(allocation).at(-1)
  assert.deepEqual({ id: item.id, label: item.label, minutes: item.minutes }, custom[0])
  assert.match(item.color, /^#[\da-f]{6}$/)
})

test('activity names and saved time values are validated consistently', () => {
  const activity = { id: 'custom-reading', label: 'Book Club', minutes: 30 }
  const allocation = { ...SLEEP_PRESET, custom: [activity] }
  assert.equal(normalizeActivityName('  Book  Club\t'), 'Book Club')
  assert.equal(isActivityNameTaken(allocation, ' book   club '), true)
  assert.equal(isActivityNameTaken(allocation, ' 취미 '), true)
  assert.equal(isActivityNameTaken(allocation, '미배분'), true)
  assert.equal(isActivityNameTaken(allocation, '기타'), false)
  assert.equal(isAllocation({ ...allocation, custom: [{ ...activity, minutes: 25 }] }), false)
  assert.equal(isAllocation({ ...allocation, custom: [activity, { ...activity, label: '독서' }] }), false)
  assert.equal(isAllocation({ ...allocation, custom: [activity, { ...activity, id: 'custom-duplicate', label: 'book club' }] }), false)
  assert.equal(isAllocation({ ...allocation, custom: [{ ...activity, label: '미배분' }] }), false)
})
