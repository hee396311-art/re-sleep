export type SoundKind = 'rain' | 'waves' | 'white'

export interface SoundSession {
  start: () => Promise<void>
  setVolume: (volume: number) => void
  setTimer: (remainingMs: number | null) => void
  close: () => void
}

function createNoise(context: AudioContext, kind: SoundKind) {
  const buffer = context.createBuffer(1, context.sampleRate * 8, context.sampleRate)
  const samples = buffer.getChannelData(0)
  const isRain = kind === 'rain'
  const dropDecay = Math.exp(-1 / (context.sampleRate * 0.004))
  let drop = 0

  for (let index = 0; index < samples.length; index += 1) {
    const noise = Math.random() * 2 - 1

    if (isRain) {
      if (Math.random() < 24 / context.sampleRate) drop = 0.3 + Math.random() * 0.5
      samples[index] = noise * (0.3 + drop)
      drop *= dropDecay
    } else {
      samples[index] = noise
    }
  }

  return buffer
}

export function createSoundSession(kind: SoundKind, initialVolume: number): SoundSession {
  const context = new AudioContext()

  try {
    const source = context.createBufferSource()
    const volume = context.createGain()
    const timerGate = context.createGain()
    let waveOscillator: OscillatorNode | undefined

    source.buffer = createNoise(context, kind)
    source.loop = true
    volume.connect(timerGate).connect(context.destination)

    if (kind === 'rain') {
      const highpass = context.createBiquadFilter()
      highpass.type = 'highpass'
      highpass.frequency.value = 720
      highpass.Q.value = 0.4

      const lowpass = context.createBiquadFilter()
      lowpass.type = 'lowpass'
      lowpass.frequency.value = 5300
      lowpass.Q.value = 0.4

      source.connect(highpass).connect(lowpass).connect(volume)
    } else if (kind === 'waves') {
      const lowpass = context.createBiquadFilter()
      lowpass.type = 'lowpass'
      lowpass.frequency.value = 650
      lowpass.Q.value = 0.25

      const swell = context.createGain()
      swell.gain.value = 0.60

      const depth = context.createGain()
      depth.gain.value = 0.37

      waveOscillator = context.createOscillator()
      waveOscillator.frequency.value = 0.14
      waveOscillator.connect(depth)
      depth.connect(swell.gain)
      source.connect(lowpass).connect(swell).connect(volume)
    } else {
      source.connect(volume)
    }

    const level = { rain: 0.65, waves: 0.90, white: 0.13 }[kind]
    const volumeGain = (value: number) => Math.max(0, Math.min(value, 1)) ** 1.45 * level
    volume.gain.value = 0
    let started = false
    let closed = false

    return {
      async start() {
        if (closed || started) return
        source.start()
        waveOscillator?.start()
        volume.gain.setTargetAtTime(volumeGain(initialVolume), context.currentTime, 0.025)
        started = true
        await context.resume()
      },
      setVolume(value) {
        if (!closed) volume.gain.setTargetAtTime(volumeGain(value), context.currentTime, 0.025)
      },
      setTimer(remainingMs) {
        if (closed) return

        const now = context.currentTime
        timerGate.gain.cancelScheduledValues(now)
        timerGate.gain.setValueAtTime(1, now)

        if (remainingMs !== null) {
          const end = now + remainingMs / 1000
          timerGate.gain.setValueAtTime(1, Math.max(now, end - 0.12))
          timerGate.gain.linearRampToValueAtTime(0, end)
        }
      },
      close() {
        if (closed) return
        closed = true
        timerGate.disconnect()

        if (started) {
          source.stop()
          waveOscillator?.stop()
        }

        void context.close().catch(() => undefined)
      },
    }
  } catch (error) {
    void context.close().catch(() => undefined)
    throw error
  }
}
