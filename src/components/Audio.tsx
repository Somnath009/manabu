import { audio as manifest } from '../content/sources.json'
import { Volume2, Repeat2, Square, Gauge, ChevronDown } from 'lucide-react'
import { useState, useEffect, useRef } from 'react'
import { pref, useApp } from '../engine/store'
import type { Profile } from '../engine/memory'
import { clipFor, toHira } from '../content/sounds'
let onSpeedChange: (() => void) | undefined
export function speedOf(prefs: Profile['prefs']) {
  return prefs.slow ? 0.72 : (prefs.speed ?? 0.82)
}
function applySpeed(a: HTMLAudioElement, speed: number) {
  a.defaultPlaybackRate = speed
  a.playbackRate = speed
  a.preservesPitch = true
  if ('webkitPreservesPitch' in a) a.webkitPreservesPitch = true
}
// Some media engines reset the rate when the source changes. Also handle a
// preference change while a clip is loading or an utterance is in progress.
useApp.subscribe((state, before) => {
  if (speedOf(state.p.prefs) === speedOf(before.p.prefs)) return
  onSpeedChange?.()
})
export function SpeedControl() {
  const speed = useApp((s) => speedOf(s.p.prefs))
  const rates = [
    ...new Set([0.5, 0.6, 0.72, 0.75, 0.82, 1, 1.25, 1.5, speed]),
  ].sort((a, b) => a - b)
  return (
    <label className="pace" title="Pronunciation and writing speed">
      <Gauge />
      <span>{speed}×</span>
      <ChevronDown />
      <select
        aria-label="Playback speed"
        value={speed}
        onChange={(e) => pref({ slow: false, speed: Number(e.target.value) })}
      >
        {rates.map((v) => (
          <option key={v} value={v}>
            {v}×{v === 1 ? ' · Normal' : v === 0.82 ? ' · Beginner' : ''}
          </option>
        ))}
      </select>
    </label>
  )
}
let token = 0
let interrupt: (() => void) | undefined
const jp = /^ja(-|_|$)/i
const google = (v: { lang: string; name?: string }) =>
  jp.test(v.lang) && /google/i.test(v.name ?? '')
export function japaneseVoice<T extends { lang: string; name?: string }>(
  voices: T[],
  preferred = '',
) {
  const local = voices.filter((v) => jp.test(v.lang))
  const female =
    /kyoko|o-?ren|nanami|ayumi|haruka|mizuki|female|女性|さくら|きょうこ/i
  const premium = /premium|プレミアム/i
  const enhanced = /premium|enhanced|natural|neural|online|高品質|拡張/i
  return (
    local.find((v) => preferred && v.name === preferred) ??
    local.find(google) ??
    local.find(
      (v) => female.test(v.name ?? '') && premium.test(v.name ?? ''),
    ) ??
    local.find(
      (v) => female.test(v.name ?? '') && enhanced.test(v.name ?? ''),
    ) ??
    local.find((v) => enhanced.test(v.name ?? '')) ??
    local.find((v) => female.test(v.name ?? '')) ??
    local.find((v) => /flo\b|sandy\b|shelley\b/i.test(v.name ?? '')) ??
    local[0]
  )
}
export function stop() {
  token++
  onSpeedChange = undefined
  window.speechSynthesis?.cancel()
  interrupt?.()
  interrupt = undefined
}
const clips: Record<string, string> = manifest.recordings
const bad = new Map<string, number>()
const wait = (ms: number) =>
  new Promise<void>((resolve) => {
    // A new sound should release the previous button even between repeats.
    const timer = setTimeout(finish, ms)
    function finish() {
      clearTimeout(timer)
      if (interrupt === finish) interrupt = undefined
      resolve()
    }
    interrupt = finish
  })
// Track remaining practice time so changing pace also affects an active gap.
export function paceWait(ms: number, fixedSpeed?: number) {
  if (fixedSpeed !== undefined) return wait(ms / fixedSpeed)
  return new Promise<void>((resolve) => {
    let remaining = ms,
      last = Date.now(),
      speed = speedOf(useApp.getState().p.prefs)
    let timer: ReturnType<typeof setTimeout>
    function finish() {
      clearTimeout(timer)
      if (interrupt === finish) interrupt = undefined
      if (onSpeedChange === schedule) onSpeedChange = undefined
      resolve()
    }
    function schedule() {
      clearTimeout(timer)
      const now = Date.now()
      remaining -= Math.max(0, now - last) * speed
      last = now
      speed = speedOf(useApp.getState().p.prefs)
      timer = setTimeout(finish, Math.max(0, remaining) / speed)
    }
    interrupt = finish
    onSpeedChange = schedule
    schedule()
  })
}
function appleMobile() {
  const nav = globalThis.navigator
  return (
    !!nav &&
    (/iPhone|iPod|iPad/.test(nav.userAgent) ||
      (nav.platform === 'MacIntel' && nav.maxTouchPoints > 1))
  )
}
let applePlayer: HTMLAudioElement | undefined
function player() {
  if (!appleMobile()) return new Audio()
  // Keep one gesture-activated media element for a whole iOS chart sequence.
  return (applePlayer ??= new Audio())
}
export async function pronounce(
  text: string,
  opts: {
    repeat?: boolean
    fixedSpeed?: number
    notify?: (s: string) => void
  } = {},
) {
  stop()
  const rate = () => opts.fixedSpeed ?? speedOf(useApp.getState().p.prefs)
  const n = token,
    notify =
      opts.notify ??
      ((message: string) => {
        if (message.includes('.'))
          window.dispatchEvent(
            new CustomEvent('manabu:audio', { detail: message }),
          )
      })
  const { prefs } = useApp.getState().p
  if (!prefs.audio) {
    notify('Audio is off. Turn it on in Settings.')
    return
  }
  const synth = window.speechSynthesis
  let voices = synth?.getVoices?.() ?? []
  if (
    synth?.getVoices &&
    !voices.length &&
    !(
      appleMobile() &&
      clipFor(text) &&
      (!prefs.voice || prefs.voice === 'recorded')
    )
  ) {
    await wait(350)
    if (n !== token) return
    voices = synth.getVoices()
  }
  const choice = prefs.voice ?? ''
  const manual = voices.find((v) => jp.test(v.lang) && v.name === choice)
  const chosen =
    manual ?? (choice !== 'recorded' ? voices.find(google) : undefined)
  const url = !chosen && (clips[text] || clipFor(text))
  for (let r = 0; r < (opts.repeat ? 3 : 1); r++) {
    if (n !== token) return
    let played = false
    if (
      url &&
      typeof Audio !== 'undefined' &&
      (bad.get(url) ?? 0) < Date.now()
    ) {
      played = await new Promise<boolean>((resolve) => {
        const a = player()
        let settled = false
        const setRate = () => {
          if (settled) return
          try {
            applySpeed(a, rate())
          } catch {
            finish(false)
          }
        }
        if (opts.fixedSpeed === undefined) onSpeedChange = setRate
        const timeout = setTimeout(() => finish(false), 3500)
        function finish(ok: boolean) {
          if (settled) return
          settled = true
          clearTimeout(timeout)
          a.pause()
          a.onended =
            a.onerror =
            a.onplaying =
            a.onloadedmetadata =
            a.oncanplay =
              null
          if (n === token) {
            interrupt = undefined
            onSpeedChange = undefined
          }
          resolve(ok)
        }
        interrupt = () => finish(false)
        a.onloadedmetadata = a.oncanplay = setRate
        a.onplaying = () => {
          setRate()
          clearTimeout(timeout)
          notify('Recorded audio')
        }
        a.onended = () => finish(true)
        a.onerror = () => finish(false)
        a.src = url
        setRate()
        if (!settled) a.play()?.catch(() => finish(false))
      })
      if (n !== token) return
      if (!played) bad.set(url, Date.now() + 30000)
    }
    if (!played) {
      if (n !== token) return
      if (!voices.length && synth?.getVoices) voices = synth.getVoices()
      const voice = chosen ?? japaneseVoice(voices)
      if (!voice || typeof SpeechSynthesisUtterance === 'undefined') {
        notify(
          'No Japanese voice available. Try the video lesson or install a Japanese voice.',
        )
        return
      }
      const playSpeech = (speaker: SpeechSynthesisVoice) =>
        new Promise<boolean>((resolve) => {
          let current: SpeechSynthesisUtterance | undefined
          const speak = () => {
            if (current) {
              current.onend = current.onerror = null
              synth.cancel()
            }
            const kana = appleMobile() && clipFor(text)
            const msg = new SpeechSynthesisUtterance(kana ? toHira(text) : text)
            current = msg
            msg.voice = speaker
            msg.lang = 'ja-JP'
            msg.rate = rate()
            msg.onend = () => resolve(true)
            msg.onerror = () => resolve(false)
            synth.speak(msg)
          }
          interrupt = () => resolve(false)
          if (opts.fixedSpeed === undefined) onSpeedChange = speak
          notify(speaker.name)
          speak()
        })
      let success = await playSpeech(voice)
      if (n !== token) return
      if (!success && google(voice) && !manual) {
        const fallback = japaneseVoice(voices.filter((v) => !google(v)))
        if (fallback) success = await playSpeech(fallback)
      }
      if (n !== token) return
      onSpeedChange = undefined
      interrupt = undefined
      if (!success) {
        notify('Playback failed. Try another Japanese voice in Settings.')
        return
      }
    }
    if (opts.repeat && r < 2) await paceWait(1300, opts.fixedSpeed)
  }
  if (n === token) {
    notify('')
    return true
  }
}
export function VoiceSettings() {
  const { prefs } = useApp((s) => s.p)
  const [list, set] = useState<SpeechSynthesisVoice[]>([])
  const defaultVoice = japaneseVoice(list)
  useEffect(() => {
    const s = window.speechSynthesis
    if (!s) return
    const sync = () => set(s.getVoices().filter((v) => jp.test(v.lang)))
    sync()
    s.addEventListener('voiceschanged', sync)
    return () => s.removeEventListener('voiceschanged', sync)
  }, [])
  return (
    <section className="voice-options">
      <h3>Pronunciation</h3>
      <p>
        {defaultVoice ? (
          <>
            Automatic uses <strong>{defaultVoice.name}</strong> for sentences.{' '}
            {google(defaultVoice)
              ? 'Google Japanese also reads kana.'
              : 'Kana use recordings when available.'}
          </>
        ) : (
          'Recorded kana are available. Add a Japanese voice on your device to hear full sentences.'
        )}
      </p>
      <label className="between">
        Voice
        <select
          value={prefs.voice ?? ''}
          onChange={(e) => {
            stop()
            pref({ voice: e.target.value })
          }}
        >
          <option value="">
            Automatic · {defaultVoice?.name ?? 'Recorded kana'}
          </option>
          <option value="recorded">Recorded kana + automatic speech</option>
          {list.map((v) => (
            <option key={v.voiceURI} value={v.name}>
              {v.name}
            </option>
          ))}
        </select>
      </label>
      <p>
        Try the same sentence with different voices. For smoother speech, choose
        a Natural, Enhanced or Premium voice if available.
        {appleMobile() &&
          ' On iPhone, compare the recorded kana with Kyoko. Your selection is remembered on this device.'}
      </p>
      {appleMobile() && defaultVoice && (
        <div className="row">
          {['あ', 'し', 'つ', 'きょ'].map((kana) => (
            <AudioButton key={kana} text={kana} glyph={kana} label="" />
          ))}
        </div>
      )}
      <AudioButton
        text={
          defaultVoice ? 'おはようございます。今日は、いい天気ですね。' : 'あ'
        }
        label={defaultVoice ? 'Test voice' : 'Test recorded kana'}
      />
    </section>
  )
}
export function AudioButton({
  text,
  label = 'Listen',
  compact = false,
  glyph,
  fixedSpeed,
}: {
  text: string
  label?: string
  compact?: boolean
  glyph?: string
  fixedSpeed?: number
}) {
  const [status, set] = useState('')
  const local = useRef(0)
  useEffect(
    () => () => {
      if (local.current && token === local.current) stop()
    },
    [text],
  )

  const audio = useApp((s) => s.p.prefs.audio)
  if (!audio) return null
  function play(repeat = false) {
    if (status && !status.includes('.') && token === local.current && !repeat) {
      stop()
      set('')
      return
    }
    const promise = pronounce(text, {
      repeat,
      fixedSpeed,
      notify: (message) => {
        // A long device warning should never push an inline word or icon off screen.
        if ((compact || glyph) && message.includes('.')) {
          window.dispatchEvent(
            new CustomEvent('manabu:audio', { detail: message }),
          )
          set('')
          return
        }
        set(message)
      },
    })
    local.current = token
    const started = local.current
    promise.finally(() => {
      if (started === local.current && token !== started) set('')
    })
  }
  return (
    <span
      className={
        'sounds' +
        (glyph ? ' glyph-key' : compact ? ' compact-sound' : '') +
        (status && !status.includes('.') ? ' sounding' : '')
      }
    >
      <button
        aria-label={
          status && !status.includes('.')
            ? 'Stop playback'
            : glyph
              ? label
                ? glyph + ' · ' + label
                : 'Hear ' + glyph
              : label
        }
        className="soft"
        onClick={() => play()}
      >
        {glyph ? (
          <>
            <b lang="ja">{glyph}</b>
            {label && <small>{label}</small>}
          </>
        ) : (
          <>
            {status && !status.includes('.') ? <Square /> : <Volume2 />}
            {!compact && (
              <span className="play-label">
                <span aria-hidden="true">{label}</span>
                <span>{status && !status.includes('.') ? 'Stop' : label}</span>
              </span>
            )}
          </>
        )}
      </button>
      {!compact && !glyph && (
        <>
          {fixedSpeed === undefined && <SpeedControl />}
          <button
            className="bare"
            title="Repeat three times with pauses"
            aria-label="Repeat three times"
            onClick={() => play(true)}
          >
            <Repeat2 />3
          </button>
        </>
      )}
      {status && (!glyph || status.includes('.')) && (
        <small
          className={status.includes('.') ? undefined : 'sr-only'}
          role="status"
        >
          {status}
        </small>
      )}
    </span>
  )
}
export function AudioStatus() {
  const [message, tell] = useState('')
  useEffect(() => {
    let timeout: number
    function report(event: Event) {
      tell((event as CustomEvent<string>).detail)
      clearTimeout(timeout)
      timeout = window.setTimeout(() => tell(''), 4500)
    }
    window.addEventListener('manabu:audio', report)
    return () => {
      clearTimeout(timeout)
      window.removeEventListener('manabu:audio', report)
    }
  }, [])
  return message ? (
    <div className="audio-status" role="status">
      {message}
    </div>
  ) : null
}
