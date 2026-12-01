import assert from 'node:assert/strict'

export async function checkSounds(page, baseURL) {
  await page.clock.install()
  await page.addInitScript(() => {
    const BrowserAudioContext = window.AudioContext
    const connections = AudioNode.prototype.connect
    const observations = []
    window.soundTestObservations = observations

    window.AudioContext = class extends BrowserAudioContext {
      constructor() {
        super()
        observations.push({ context: this, analyser: null })
      }
    }

    AudioNode.prototype.connect = function (...parameters) {
      const result = Reflect.apply(connections, this, parameters)
      if (parameters[0] !== this.context.destination) return result

      const observation = observations.find(({ context }) => context === this.context)
      if (observation) {
        observation.analyser = this.context.createAnalyser()
        Reflect.apply(connections, this, [observation.analyser])
      }
      return result
    }
  })

  await page.goto(new URL('#/sounds', baseURL).href)
  await page.getByRole('heading', { name: '밤의 소리를 들어보세요' }).waitFor()
  assert.equal(await page.evaluate(() => window.soundTestObservations.length), 0, 'sound must never start automatically')

  const button = (name) => page.getByRole('button', { name, exact: true })
  const timer = page.getByRole('timer')

  async function verifyAudio(expectedContexts) {
    await page.getByText('재생 중', { exact: true }).waitFor()
    await page.waitForFunction((count) => {
      const observations = window.soundTestObservations
      const current = observations.at(-1)
      if (observations.length !== count || !current?.analyser || current.context.state !== 'running') return false
      if (observations.slice(0, -1).some(({ context }) => context.state !== 'closed')) return false

      const samples = new Float32Array(current.analyser.fftSize)
      current.analyser.getFloatTimeDomainData(samples)
      return samples.some((sample) => Math.abs(sample) > 0.0001)
    }, expectedContexts)
  }

  const waitForAudioReleased = () => page.waitForFunction(() =>
    window.soundTestObservations.every(({ context }) => context.state === 'closed'),
  )

  await button('5분').click()
  assert.equal(await timer.textContent(), '05:00')
  await page.clock.fastForward(3_000)
  assert.equal(await timer.textContent(), '05:00', 'armed timer should wait for playback')

  await button('재생하기').click()
  await verifyAudio(1)
  await page.clock.fastForward(3_000)
  await page.waitForFunction(() => !document.querySelector('[role="timer"]').textContent.includes('05:00'))

  const volume = page.getByRole('slider', { name: '음량' })
  await volume.focus()
  await volume.press('ArrowRight')
  assert.equal(await volume.inputValue(), '53')
  await button('음소거').click()
  assert.equal(await volume.inputValue(), '0')
  await button('음소거 해제').click()
  assert.equal(await volume.inputValue(), '53')

  await button('일시정지').click()
  await waitForAudioReleased()
  const pausedTime = await timer.textContent()
  await page.clock.fastForward(8_000)
  assert.equal(await timer.textContent(), pausedTime, 'timer should pause with the sound')

  await page.getByRole('button', { name: '파도 소리 느린 간격으로 밀려오는 물결' }).click()
  await page.getByRole('heading', { name: '파도 소리', exact: true }).waitFor()
  assert.equal(await page.evaluate(() => window.soundTestObservations.length), 1, 'selecting a sound should wait for explicit play')
  await button('재생하기').click()
  await verifyAudio(2)

  await button('15분').click()
  assert.equal(await timer.textContent(), '15:00')
  await button('취소').click()
  assert.equal(await timer.textContent(), '—:—')
  await page.clock.fastForward(901_000)
  await button('일시정지').waitFor()

  await page.getByRole('button', { name: '백색소음 일정하게 흐르는 부드러운 소음' }).click()
  await waitForAudioReleased()
  await page.getByRole('heading', { name: '백색소음', exact: true }).waitFor()
  await button('재생하기').click()
  await verifyAudio(3)

  await button('10분').click()
  await page.clock.fastForward(601_000)
  await page.getByText('설정한 시간이 지나 재생을 멈췄어요.', { exact: true }).waitFor()
  await button('재생하기').waitFor()
  assert.equal(await timer.textContent(), '—:—')
  await waitForAudioReleased()

  await button('재생하기').click()
  await verifyAudio(4)
  await page.getByRole('navigation', { name: '주 메뉴' }).getByRole('link', { name: '홈', exact: true }).click()
  await page.waitForURL('**/#/')
  await waitForAudioReleased()
}
