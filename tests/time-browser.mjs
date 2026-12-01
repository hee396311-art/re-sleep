import assert from 'node:assert/strict'
import { expect } from 'playwright/test'

export async function checkTime(page, baseURL) {
  await page.goto(new URL('#/simulator', baseURL).href)
  await page.getByRole('heading', { name: '24시간 생활 시뮬레이터' }).waitFor()

  const totals = page.locator('.allocation-kpis')
  const total = totals.locator('strong').first()
  const balance = totals.locator('strong').last()
  const save = page.getByRole('button', { name: '결과 저장' })
  const load = page.getByRole('button', { name: '이전 배분 불러오기' })
  const reset = page.getByRole('button', { name: '초기화', exact: true })
  const workSlider = page.getByRole('slider', { name: '학교 또는 업무' })
  const sleepSlider = page.getByRole('slider', { name: '수면', exact: true })
  const growthPlus = page.getByRole('button', { name: '자기계발 30분 늘리기' })
  const activityPreset = page.getByRole('button', { name: /활동 우선형/ })
  const sleepPreset = page.getByRole('button', { name: /수면 우선형/ })
  const sleepLegend = page.locator('.allocation-legend').getByRole('listitem').filter({ hasText: '수면' })
  const firstArc = page.locator('.allocation-donut .recharts-pie-sector path').first()

  assert.equal(await total.textContent(), '22시간')
  assert.equal(await balance.textContent(), '2시간')
  assert.equal(await save.isDisabled(), true)
  await firstArc.waitFor()
  const initialArc = await firstArc.getAttribute('d')
  const initialWidth = await page.locator('.allocation-bar > span').first().evaluate((segment) => segment.getBoundingClientRect().width)
  await workSlider.press('ArrowLeft')
  assert.equal(await workSlider.getAttribute('aria-valuetext'), '6시간 30분')
  assert.equal(await total.textContent(), '21시간 30분')
  await page.waitForFunction((previousPath) => {
    const arc = document.querySelector('.allocation-donut .recharts-pie-sector path')
    return arc && arc.getAttribute('d') !== previousPath
  }, initialArc)
  await page.waitForFunction((previousWidth) => {
    const segment = document.querySelector('.allocation-bar > span')
    return segment && segment.getBoundingClientRect().width < previousWidth
  }, initialWidth)
  await reset.click()
  assert.equal(await workSlider.inputValue(), '420')
  assert.equal(await total.textContent(), '22시간')

  await activityPreset.click()
  assert.equal(await total.textContent(), '24시간')
  assert.equal(await balance.textContent(), '0시간')
  assert.equal(await sleepSlider.inputValue(), '300')
  assert.match(await sleepLegend.textContent(), /5시간20\.8%/)
  assert.equal(await save.isEnabled(), true)
  await save.click()
  await page.getByText('시간 배분을 나의 기록에 저장했어요.', { exact: true }).waitFor()

  for (let step = 0; step < 4; step++) await growthPlus.click()
  assert.equal(await total.textContent(), '26시간')
  assert.equal(await balance.textContent(), '2시간')
  assert.equal(await save.isDisabled(), true)
  await page.getByText('하루 24시간을 초과했습니다. 다른 활동의 시간을 2시간 줄여주세요.', { exact: true }).waitFor()

  await sleepPreset.click()
  assert.equal(await total.textContent(), '24시간')
  assert.equal(await sleepSlider.inputValue(), '480')
  assert.match(await sleepLegend.textContent(), /8시간33\.3%/)
  await save.click()
  await page.getByText('시간 배분을 나의 기록에 저장했어요.', { exact: true }).waitFor()

  await page.reload()
  await total.waitFor()
  assert.equal(await total.textContent(), '22시간')
  assert.equal(await load.isEnabled(), true)
  await load.click()
  assert.equal(await total.textContent(), '24시간')
  assert.equal(await sleepSlider.inputValue(), '480')
  await page.getByText('가장 최근에 저장한 시간 배분을 불러왔어요.', { exact: true }).waitFor()

  await activityPreset.click()
  const menu = page.getByRole('button', { name: '메뉴 열기' })
  if (await menu.isVisible()) await menu.click()
  await page.getByRole('navigation', { name: '주 메뉴' }).getByRole('link', { name: '비교 리포트' }).click()
  await page.getByRole('heading', { name: '생활 방식 비교 리포트' }).waitFor()
  await page.locator('.report-chart-canvas .recharts-bar-rectangle').first().waitFor()
  await page.getByText('갓생의 기준은 모두에게 같을 필요가 없습니다.', { exact: true }).waitFor()

  const userCard = page.getByRole('article').filter({ has: page.getByRole('heading', { name: '나의 하루', exact: true }) })
  const sleepRow = page.getByRole('row').filter({ has: page.getByRole('rowheader', { name: '수면', exact: true }) })
  assert.match(await userCard.textContent(), /5시간20\.8%/)
  assert.match(await sleepRow.textContent(), /같음−3시간/)
  await page.getByRole('button', { name: '최근 저장' }).click()
  assert.match(await userCard.textContent(), /8시간33\.3%/)
  assert.match(await sleepRow.textContent(), /\+3시간같음/)
  await page.getByRole('button', { name: '현재 배분' }).click()
  assert.match(await userCard.textContent(), /5시간20\.8%/)

  await checkCustomActivities(page, baseURL)
}

async function checkCustomActivities(page, baseURL) {
  const simulatorURL = new URL('#/simulator', baseURL).href
  const reportURL = new URL('#/report', baseURL).href
  const recordsURL = new URL('#/records', baseURL).href

  await page.goto(simulatorURL)
  await page.evaluate(() => {
    localStorage.setItem('re-sleep.records.v1', JSON.stringify({
      allocations: [{
        id: 'legacy-allocation',
        createdAt: '2025-01-01T00:00:00.000Z',
        allocation: { work: 420, commute: 60, meals: 120, sleep: 300, growth: 240, exercise: 60, hobbies: 120, rest: 120 },
      }],
      quizzes: [],
    }))
  })
  await page.reload()

  const button = (name) => page.getByRole('button', { name, exact: true })
  const slider = (name) => page.getByRole('slider', { name, exact: true })
  const total = page.locator('.allocation-kpis strong').first()
  const balance = page.locator('.allocation-kpis strong').last()
  const save = button('결과 저장')
  const name = page.getByRole('textbox', { name: '활동 이름', exact: true })
  const add = button('활동 추가')
  const custom = slider('영어 공부')
  const other = slider('기타')

  await button('이전 배분 불러오기').click()
  await expect(slider('수면')).toHaveValue('300')
  await expect(total).toHaveText('24시간')
  await expect(save).toBeEnabled()

  await button('초기화').click()
  await name.fill('  영어   공부  ')
  await add.click()
  await expect(custom).toHaveValue('0')
  await name.fill('영어  공부')
  if (await add.isEnabled()) await add.click()
  await expect(custom).toHaveCount(1)

  await custom.press('ArrowRight')
  await button('영어 공부 30분 늘리기').click()
  await button('영어 공부 30분 늘리기').click()
  await expect(custom).toHaveValue('90')
  await expect(balance).toHaveText('30분')
  await expect(save).toBeDisabled()
  await expect(page.locator('.allocation-legend').getByRole('listitem').filter({ hasText: '영어 공부' })).toContainText('1시간 30분')
  await expect(page.getByTitle('영어 공부 1시간 30분', { exact: true })).toBeVisible()

  await button('기타 추가').click()
  await expect(other).toHaveValue('0')
  await button('기타 30분 늘리기').click()
  await expect(total).toHaveText('24시간')
  await expect(save).toBeEnabled()
  await button('기타 30분 늘리기').click()
  await expect(total).toHaveText('24시간 30분')
  await expect(save).toBeDisabled()
  await button('기타 30분 줄이기').click()
  await save.click()
  await expect(page.getByText('시간 배분을 나의 기록에 저장했어요.', { exact: true })).toBeVisible()

  await page.reload()
  await button('이전 배분 불러오기').click()
  await expect(custom).toHaveValue('90')
  await expect(other).toHaveValue('30')
  await expect(total).toHaveText('24시간')

  await page.goto(reportURL)
  const customRow = page.getByRole('row').filter({ has: page.getByRole('rowheader', { name: '영어 공부', exact: true }) })
  await expect(customRow.getByRole('cell').nth(0)).toContainText('0분')
  await expect(customRow.getByRole('cell').nth(1)).toContainText('0분')
  await expect(customRow.getByRole('cell').nth(2)).toContainText('1시간 30분')
  await expect(page.getByRole('list', { name: '막대 차트의 활동별 비교 수치' }).getByRole('listitem').filter({ hasText: '추가한 활동' })).toContainText('나의 하루 2시간')

  await page.goto(simulatorURL)
  await page.getByRole('button', { name: /활동 우선형/ }).click()
  await expect(custom).toHaveValue('0')
  await expect(other).toHaveValue('0')
  await expect(total).toHaveText('24시간')
  await button('영어 공부 30분 늘리기').click()
  await button('초기화').click()
  await expect(custom).toHaveValue('0')
  await expect(other).toHaveValue('0')

  await button('영어 공부 30분 늘리기').click()
  await expect(total).toHaveText('22시간 30분')
  await button('영어 공부 삭제').click()
  await expect(custom).toHaveCount(0)
  await expect(total).toHaveText('22시간')
  await button('기타 삭제').click()

  await page.goto(reportURL)
  await expect(page.getByRole('heading', { name: '생활 방식 비교 리포트' })).toBeVisible()
  await expect(customRow).toHaveCount(0)
  await button('최근 저장').click()
  await expect(customRow.getByRole('cell').nth(2)).toContainText('1시간 30분')

  await page.goto(recordsURL)
  await expect(page.getByText('수면 5시간', { exact: true })).toBeVisible()
  const savedRow = page.getByRole('listitem').filter({ has: page.getByText('수면 7시간', { exact: true }) })
  await savedRow.getByRole('button', { name: /열기$/ }).click()
  await expect(custom).toHaveValue('90')
  await expect(other).toHaveValue('30')

  await page.setViewportSize({ width: 390, height: 850 })
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  assert.ok(overflow <= 1, `Custom activities exceed the 390px viewport by ${overflow}px`)
}
