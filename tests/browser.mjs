import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { mkdir } from 'node:fs/promises'
import { setTimeout as delay } from 'node:timers/promises'
import { fileURLToPath } from 'node:url'
import { chromium, expect } from 'playwright/test'
import { checkQuiz } from './quiz-browser.mjs'
import { checkSounds } from './sound-browser.mjs'
import { checkTime } from './time-browser.mjs'

const externalURL = process.env.RE_SLEEP_BASE_URL
const baseURL = externalURL || 'http://127.0.0.1:5179/'
const output = new URL('../test-results/', import.meta.url)
const routes = [
  ['홈', '당신은 어떤 갓생을 살고 있나요?'],
  ['24시간 시뮬레이터', '24시간 생활 시뮬레이터'],
  ['생활 선택', '하루의 갈림길'],
  ['비교 리포트', '생활 방식 비교 리포트'],
  ['사운드 체험', '밤의 소리를 들어보세요'],
  ['나의 기록', '하루의 기록'],
]

async function waitForServer(server) {
  for (let attempt = 0; attempt < 48; attempt += 1) {
    if (server?.exitCode !== null && server?.exitCode !== undefined) throw new Error('Vite exited before opening the preview')
    try {
      if ((await fetch(baseURL)).ok) return
    } catch {
      // Vite is still starting.
    }
    await delay(250)
  }
  throw new Error(`Could not reach the test preview at ${baseURL}`)
}

async function checkNavigation(page) {
  await page.goto(baseURL)
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: '본문 바로가기' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('main')).toBeFocused()

  await page.getByRole('link', { name: '프로젝트 소개', exact: true }).click()
  await expect(page.locator('#about')).toBeFocused()
  await expect(page).toHaveURL(baseURL)
  await page.getByRole('link', { name: '체험 시작하기', exact: true }).click()
  await expect(page.getByRole('heading', { level: 1, name: '24시간 생활 시뮬레이터' })).toBeVisible()
  await page.goBack()
  await expect(page.getByRole('heading', { level: 1, name: /당신은 어떤/ })).toBeVisible()

  const nav = page.getByRole('navigation', { name: '주 메뉴' })
  const sizes = [1440, 768, 390, 320]
  for (const width of sizes) {
    await page.setViewportSize({ width, height: 950 })
    for (const [index, [label, heading]] of routes.entries()) {
      if (width <= 720) await page.getByRole('button', { name: '메뉴 열기' }).click()
      const link = nav.getByRole('link', { name: label, exact: true })
      await link.click()
      await expect(page.locator('#site-navigation [aria-current="page"]')).toHaveText(label)
      await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible()

      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
      assert.ok(overflow <= 1, `${label} exceeds viewport by ${overflow}px at ${width}px`)
      if (width === 1440 || width === 390) {
        await page.screenshot({ path: fileURLToPath(new URL(`${width}-${index}.png`, output)), animations: 'disabled', fullPage: true })
      }
    }
  }
  const menu = page.getByRole('button', { name: '메뉴 열기' })
  await menu.focus()
  await page.keyboard.press('Enter')
  await expect(nav).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(nav).toBeHidden()
  await expect(menu).toBeFocused()
}

async function checkRecords(page) {
  await page.goto(new URL('#/records', baseURL).href)
  await expect(page.getByRole('heading', { name: '아직 저장한 기록이 없어요' })).toBeVisible()
  await page.getByRole('link', { name: '24시간 설계하기' }).click()
  for (const label of ['활동 우선형', '수면 우선형']) {
    await page.getByRole('button', { name: new RegExp(label) }).click()
    await page.getByRole('button', { name: '결과 저장', exact: true }).click()
  }
  await page.getByRole('navigation').getByRole('link', { name: '나의 기록' }).click()
  await expect(page.getByRole('heading', { name: /저장한 기록 2개/ })).toBeVisible()
  const first = page.getByRole('listitem').filter({ hasText: '수면 5시간' })
  await first.getByRole('button', { name: /열기/ }).click()
  await expect(page.getByRole('heading', { level: 1, name: '24시간 생활 시뮬레이터' })).toBeVisible()
  await expect(page.getByRole('slider', { name: '수면', exact: true })).toHaveValue('300')
  await page.getByRole('navigation').getByRole('link', { name: '나의 기록' }).click()
  await first.getByRole('button', { name: /삭제/ }).click()
  await expect(page.getByRole('heading', { name: /저장한 기록 1개/ })).toBeVisible()
  await page.getByRole('button', { name: '전체 기록 초기화' }).click()
  const dialog = page.getByRole('dialog', { name: '모든 기록을 삭제할까요?' })
  await dialog.getByRole('button', { name: '취소' }).click()
  await expect(dialog).toBeHidden()
  await expect(page.getByRole('heading', { name: /저장한 기록 1개/ })).toBeVisible()
  await page.getByRole('button', { name: '전체 기록 초기화' }).click()
  await dialog.getByRole('button', { name: '모든 기록 삭제' }).click()
  await page.reload()
  await expect(page.getByRole('heading', { name: '아직 저장한 기록이 없어요' })).toBeVisible()
}

const server = externalURL ? undefined : spawn(process.execPath, [
  'node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--port', '5179', '--strictPort',
], { stdio: 'inherit', windowsHide: true })
let browser
try {
  await waitForServer(server)
  await mkdir(output, { recursive: true })
  const channel = process.env.PLAYWRIGHT_CHANNEL || (process.platform === 'win32' ? 'msedge' : undefined)
  browser = await chromium.launch({ channel })

  const checks = [
    ['Navigation, focus and responsive layout', checkNavigation],
    ['Simulator and report', checkTime],
    ['Scenario, scores and image', checkQuiz],
    ['Web Audio player and timer', checkSounds],
    ['Saved records and deletion', checkRecords],
  ]
  for (const [name, check] of checks) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 950 }, reducedMotion: 'reduce', acceptDownloads: true })
    try {
      const page = await context.newPage()
      const errors = []
      page.on('pageerror', (error) => errors.push(error.message))
      page.on('console', (message) => {
        if (message.type() === 'error') errors.push(message.text())
      })
      await check(page, baseURL)
      assert.deepEqual(errors, [], `Browser errors in ${name}`)
      console.log(`✓ ${name}`)
    } finally {
      await context.close()
    }
  }
} finally {
  await browser?.close()
  server?.kill()
}
