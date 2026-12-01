import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

export async function checkQuiz(page, baseURL) {
  const scenarioURL = new URL('#/scenario', baseURL).href
  const recordsURL = new URL('#/records', baseURL).href
  await page.goto(scenarioURL)

  const quiz = page.getByRole('main')
  const next = quiz.getByRole('button', { name: '다음 질문' })
  const previous = quiz.getByRole('button', { name: '이전 질문' })
  const progress = quiz.getByRole('progressbar', { name: '시나리오 진행률' })
  const radios = quiz.getByRole('radio')
  const options = quiz.locator('label.quiz-option')

  await quiz.getByRole('heading', { name: '하루의 갈림길' }).waitFor()
  assert.equal(await radios.count(), 3)
  assert.equal(await progress.getAttribute('aria-valuenow'), '1')
  assert.equal(await previous.isDisabled(), true)
  assert.equal(await next.isDisabled(), true)

  await radios.first().focus()
  await radios.first().press('Space')
  assert.equal(await radios.first().isChecked(), true)
  await next.click()
  assert.equal(await progress.getAttribute('aria-valuenow'), '2')
  await options.nth(2).click()
  await previous.click()
  assert.equal(await radios.first().isChecked(), true)
  await options.nth(1).click()
  await next.click()
  assert.equal(await radios.nth(2).isChecked(), true)
  await next.click()

  for (const [step, option] of [0, 0, 0, 1, 1, 2].entries()) {
    assert.equal(await progress.getAttribute('aria-valuenow'), String(step + 3))
    assert.equal(await radios.count(), 3)
    await options.nth(option).click()
    if (step < 5) await next.click()
  }
  await quiz.getByRole('button', { name: '결과 보기' }).click()

  const resultHeading = quiz.getByRole('heading', { name: '자유 탐색형', level: 2 })
  await resultHeading.waitFor()
  assert.deepEqual(await quiz.locator('.quiz-result-scores strong').allTextContents(), ['3점', '3점', '2점'])
  assert.equal(await quiz.locator('.quiz-summary li').count(), 8)
  assert.match(await quiz.locator('.quiz-summary li').first().innerText(), /중요한 내용만 30분/)

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    quiz.getByRole('button', { name: '결과 이미지 저장' }).click(),
  ])
  assert.equal(download.suggestedFilename(), 'RE-SLEEP-exploration.png')
  const image = await readFile(await download.path())
  assert.equal(image.subarray(0, 8).toString('hex'), '89504e470d0a1a0a')
  assert.equal(image.readUInt32BE(16), 1200)
  assert.equal(image.readUInt32BE(20), 1500)

  await quiz.getByRole('button', { name: '다시 테스트하기' }).click()
  assert.equal(await progress.getAttribute('aria-valuenow'), '1')
  assert.equal(await next.isDisabled(), true)

  await page.goto(recordsURL)
  await page.reload()
  await quiz.getByRole('heading', { name: '자유 탐색형', level: 3 }).waitFor()
  await quiz.getByRole('button', { name: /자유 탐색형 열기/ }).click()
  await page.waitForURL(scenarioURL)
  await resultHeading.waitFor()
  assert.deepEqual(await quiz.locator('.quiz-result-scores strong').allTextContents(), ['3점', '3점', '2점'])
}
