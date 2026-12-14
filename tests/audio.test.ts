import { it, expect, vi, afterEach } from 'vitest'
import { stop, japaneseVoice } from '../src/components/Audio'
afterEach(() => vi.unstubAllGlobals())
it('never selects an English substitute', () => {
  expect(japaneseVoice([{ lang: 'en-US' }, { lang: 'zh-CN' }])).toBeUndefined()
  expect(japaneseVoice([{ lang: 'en' }, { lang: 'ja-JP' }])?.lang).toBe('ja-JP')
})
it('interrupts speech on exit, even when a device lacks a speech engine', () => {
  const cancel = vi.fn()
  vi.stubGlobal('window', { speechSynthesis: { cancel } })
  stop()
  expect(cancel).toHaveBeenCalledOnce()
  vi.stubGlobal('window', {})
  expect(stop).not.toThrow()
})
import { pronounce } from '../src/components/Audio'
it('prefers a Japanese female voice and honours an explicit selection', () => {
  const voices = [
    { name: 'Kyoko', lang: 'en' },
    { name: 'Otoya', lang: 'ja-JP' },
    { name: 'Kyoko (Enhanced)', lang: 'ja-JP' },
  ]
  expect(japaneseVoice(voices)?.name).toBe('Kyoko (Enhanced)')
  expect(japaneseVoice(voices, 'Otoya')?.name).toBe('Otoya')
})
it('tries recorded kana at beginner speed before synthesis and repeats with pauses', async () => {
  vi.useFakeTimers()
  const runs: number[] = []
  const speak = vi.fn()
  vi.stubGlobal('window', { speechSynthesis: { speak, cancel: vi.fn() } })
  vi.stubGlobal(
    'Audio',
    class {
      playbackRate = 0
      pause() {}
      onended?: () => void
      play() {
        runs.push(this.playbackRate)
        this.onended?.()
        return Promise.resolve()
      }
    },
  )
  try {
    const pending = pronounce('あ', { repeat: true })
    await vi.runAllTimersAsync()
    await pending
    expect(speak).not.toHaveBeenCalled()
    expect(runs).toEqual([0.82, 0.82, 0.82])
  } finally {
    vi.useRealTimers()
  }
})
it('shows a useful error when no Japanese playback exists', async () => {
  vi.stubGlobal('window', {})
  const notify = vi.fn()
  await pronounce('ねこ', { notify })
  expect(notify).toHaveBeenCalledWith(
    expect.stringContaining('No Japanese voice'),
  )
})

import { pref, useApp } from '../src/engine/store'
import { fresh } from '../src/engine/memory'
import { speedOf } from '../src/components/Audio'
afterEach(() => {
  vi.useRealTimers()
  useApp.setState({ p: fresh() })
})
it('applies a changed rate on loading, during playback, and on the following repeats', async () => {
  vi.useFakeTimers()
  const tracks: Track[] = []
  class Track {
    playbackRate = 1
    defaultPlaybackRate = 1
    preservesPitch = false
    onloadedmetadata?: () => void
    onplaying?: () => void
    onended?: () => void
    pause() {}
    play() {
      tracks.push(this)
      return Promise.resolve()
    }
  }
  vi.stubGlobal('Audio', Track)
  vi.stubGlobal('window', {})
  pref({ speed: 0.5 })
  const done = pronounce('カ', { repeat: true })
  const [clip] = tracks
  expect(clip.playbackRate).toBe(0.5)
  pref({ speed: 1.25 })
  expect(clip.defaultPlaybackRate).toBe(1.25)
  clip.playbackRate = 1
  clip.onloadedmetadata?.()
  expect(clip.playbackRate).toBe(1.25)
  clip.playbackRate = 1
  clip.onplaying?.()
  expect(clip.playbackRate).toBe(1.25)
  expect(clip.preservesPitch).toBe(true)
  pref({ speed: 0.6 })
  expect(clip.playbackRate).toBe(0.6)
  clip.onended?.()
  await vi.advanceTimersByTimeAsync(700)
  pref({ speed: 1 })
  await vi.advanceTimersByTimeAsync(880)
  expect(tracks[1].playbackRate).toBe(1)
  tracks[1].onended?.()
  await vi.advanceTimersByTimeAsync(1300)
  expect(tracks[2].playbackRate).toBe(1)
  tracks[2].onended?.()
  expect(await done).toBe(true)
})
it('restarts only the current Japanese phrase on a rate change and ignores stale callbacks', async () => {
  const spoken: SpeechSynthesisUtterance[] = []
  const cancel = vi.fn()
  vi.stubGlobal('window', {
    speechSynthesis: {
      cancel,
      getVoices: () => [{ name: 'Kyoko', lang: 'ja-JP' }],
      speak: (msg: SpeechSynthesisUtterance) => spoken.push(msg),
    },
  })
  vi.stubGlobal(
    'SpeechSynthesisUtterance',
    class {
      text: string
      constructor(text: string) {
        this.text = text
      }
    },
  )
  pref({ speed: 0.5 })
  const pending = pronounce('おはようございます。', { notify: vi.fn() })
  expect(spoken[0].rate).toBe(0.5)
  pref({ speed: 0.75 })
  expect(spoken[0].onerror).toBeNull()
  expect(spoken[0].onend).toBeNull()
  expect(spoken[1].text).toBe(spoken[0].text)
  expect(spoken[1].rate).toBe(0.75)
  pref({ dark: true })
  expect(spoken.length).toBe(2)
  spoken[1].onend?.({} as SpeechSynthesisEvent)
  expect(await pending).toBe(true)
  pref({ speed: 1 })
  expect(spoken.length).toBe(2)
})
it('keeps the older slow preference until a speed is chosen and uses the session speed', () => {
  pref({ slow: true })
  expect(speedOf(useApp.getState().p.prefs)).toBe(0.72)
  pref({ speed: 1.5, slow: false })
  expect(speedOf(useApp.getState().p.prefs)).toBe(1.5)
})
it('prefers Google Japanese over enhanced voices for both kana and sentences, unless overridden', async () => {
  const voices = [
    { name: 'Google US English', lang: 'en-US' },
    { name: 'Kyoko (Enhanced)', lang: 'ja-JP' },
    { name: 'Google 日本語', lang: 'ja_JP' },
  ]
  const speakers: string[] = []
  vi.stubGlobal('window', {
    speechSynthesis: {
      getVoices: () => voices,
      cancel: vi.fn(),
      speak: (u: SpeechSynthesisUtterance) => {
        speakers.push(u.voice!.name)
        u.onend?.({} as SpeechSynthesisEvent)
      },
    },
  })
  vi.stubGlobal('SpeechSynthesisUtterance', class {})
  vi.stubGlobal(
    'Audio',
    class {
      constructor() {
        throw new Error('Google voice should handle short kana too')
      }
    },
  )
  expect(japaneseVoice(voices)).toBe(voices[2])
  expect(await pronounce('あ')).toBe(true)
  expect(await pronounce('お茶をください。')).toBe(true)
  pref({ voice: voices[1].name })
  expect(await pronounce('い')).toBe(true)
  expect(speakers).toEqual([voices[2].name, voices[2].name, voices[1].name])
})
it('falls back to a Japanese device voice if automatic Google speech fails', async () => {
  const voices = [
    { name: 'Google 日本語', lang: 'ja-JP' },
    { name: 'Kyoko', lang: 'ja-JP' },
  ]
  const speakers: string[] = []
  vi.stubGlobal('SpeechSynthesisUtterance', class {})
  vi.stubGlobal('window', {
    speechSynthesis: {
      getVoices: () => voices,
      cancel: vi.fn(),
      speak: (u: SpeechSynthesisUtterance) => {
        speakers.push(u.voice!.name)
        if (u.voice === voices[0]) u.onerror?.({} as SpeechSynthesisErrorEvent)
        else u.onend?.({} as SpeechSynthesisEvent)
      },
    },
  })
  expect(await pronounce('お茶をください。')).toBe(true)
  expect(speakers).toEqual(['Google 日本語', 'Kyoko'])
})

it('keeps map clips and speech at 0.82× without resetting the study speed', async () => {
  const rates: number[] = []
  const spoken: SpeechSynthesisUtterance[] = []
  vi.stubGlobal(
    'Audio',
    class {
      playbackRate = 1
      onloadedmetadata?: () => void
      onplaying?: () => void
      onended?: () => void
      pause() {}
      play() {
        rates.push(this.playbackRate)
        this.playbackRate = 1
        this.onloadedmetadata?.()
        rates.push(this.playbackRate)
        this.playbackRate = 1
        this.onplaying?.()
        rates.push(this.playbackRate)
        this.onended?.()
        return Promise.resolve()
      }
    },
  )
  vi.stubGlobal('window', {
    speechSynthesis: {
      getVoices: () => [{ lang: 'ja-JP', name: 'Kyoko' }],
      speak: (msg: SpeechSynthesisUtterance) => spoken.push(msg),
      cancel: vi.fn(),
    },
  })
  vi.stubGlobal('SpeechSynthesisUtterance', class {})
  pref({ speed: 1.5 })
  await pronounce('あ', { fixedSpeed: 0.82 })
  expect(rates).toEqual([0.82, 0.82, 0.82])
  const preview = pronounce('おちゃをください。', { fixedSpeed: 0.82 })
  expect(spoken[0].rate).toBe(0.82)
  expect(speedOf(useApp.getState().p.prefs)).toBe(1.5)
  pref({ speed: 1.25 })
  expect(spoken).toHaveLength(1)
  spoken[0].onend?.({} as SpeechSynthesisEvent)
  await preview
  const study = pronounce('おちゃをください。')
  expect(spoken[1].rate).toBe(1.25)
  spoken[1].onend?.({} as SpeechSynthesisEvent)
  await study
})
it('releases interrupted playback immediately during a repeat pause', async () => {
  vi.useFakeTimers()
  vi.stubGlobal('window', {})
  vi.stubGlobal(
    'Audio',
    class {
      pause() {}
      onended?: () => void
      play() {
        this.onended?.()
        return Promise.resolve()
      }
    },
  )
  const finished = vi.fn()
  const pending = pronounce('あ', { repeat: true }).then(finished)
  await vi.advanceTimersByTimeAsync(0)
  expect(finished).not.toHaveBeenCalled()
  stop()
  await vi.advanceTimersByTimeAsync(0)
  expect(finished).toHaveBeenCalledOnce()
  expect(vi.getTimerCount()).toBe(0)
  await pending
})
it('prefers Kyoko over legacy character voices on Apple devices', () => {
  const list = [
    'Eddy',
    'Flo',
    'Grandma',
    'Grandpa',
    'Kyoko',
    'Reed',
    'Rocko',
    'Sandy',
    'Shelley',
  ].map((name) => ({ name, lang: 'ja-JP' }))
  expect(japaneseVoice(list)?.name).toBe('Kyoko')
  expect(japaneseVoice(list, 'Flo')?.name).toBe('Flo')
  expect(
    japaneseVoice([...list, { name: 'Kyoko (Premium)', lang: 'ja-JP' }])?.name,
  ).toBe('Kyoko (Premium)')
})

import { loadProfile } from '../src/engine/store'
import { paceWait } from '../src/components/Audio'
import { strokeProgress } from '../src/components/Studio'

it('keeps the explicit theme and playback choices without storing study activity', () => {
  let value = 'broken'
  vi.stubGlobal('localStorage', {
    getItem: () => value,
    setItem: (_: string, v: string) => {
      value = v
    },
  })
  vi.stubGlobal('matchMedia', () => ({ matches: true }))
  expect(loadProfile().prefs.dark).toBe(true)
  pref({ dark: false })
  pref({ speed: 0.5, voice: 'Kyoko', audio: false, romaji: false })
  expect(JSON.parse(value)).toEqual({ dark: false, speed: 0.5, voice: 'Kyoko' })
  expect(loadProfile().prefs).toMatchObject({
    dark: false,
    speed: 0.5,
    voice: 'Kyoko',
    audio: true,
    romaji: true,
  })
  pref({ dark: true })
  vi.stubGlobal('matchMedia', () => ({ matches: false }))
  expect(loadProfile().prefs.dark).toBe(true)
})
it('remains usable if browser storage is blocked', () => {
  const blocked = () => {
    throw Error('unavailable')
  }
  vi.stubGlobal('localStorage', { getItem: blocked, setItem: blocked })
  pref({ dark: true })
  expect(useApp.getState().p.prefs.dark).toBe(true)
  expect(loadProfile()).toEqual(fresh())
})
it('scales chart pauses and adjusts a gap already in progress', async () => {
  vi.useFakeTimers()
  pref({ speed: 0.5 })
  const next = vi.fn()
  const done = paceWait(650).then(next)
  await vi.advanceTimersByTimeAsync(700)
  expect(next).not.toHaveBeenCalled()
  pref({ speed: 1.5 })
  await vi.advanceTimersByTimeAsync(199)
  expect(next).not.toHaveBeenCalled()
  await vi.advanceTimersByTimeAsync(1)
  await done
  expect(next).toHaveBeenCalledOnce()
})
it('animates a stroke in two seconds at half speed, and preserves progress on change', () => {
  expect(strokeProgress(2000, 0.5)).toBe(1)
  expect(strokeProgress(1000, 1.5)).toBe(1.5)
  expect(strokeProgress(500, 0.5) + strokeProgress(500, 1.5)).toBe(1)
})
it('reuses the iPhone media element even before speech voices are ready', async () => {
  const tracks: string[] = []
  const created = vi.fn()
  vi.stubGlobal('navigator', { userAgent: 'iPhone' })
  vi.stubGlobal('window', {
    speechSynthesis: { cancel: vi.fn(), getVoices: () => [] },
  })
  vi.stubGlobal(
    'Audio',
    class {
      constructor() {
        created()
      }
      src = ''
      onended?: () => void
      pause() {}
      play() {
        tracks.push(this.src)
        this.onended?.()
        return Promise.resolve()
      }
    },
  )
  expect(await pronounce('あ')).toBe(true)
  expect(await pronounce('い')).toBe(true)
  expect(created).toHaveBeenCalledOnce()
  expect(tracks[0]).not.toBe(tracks[1])
})
