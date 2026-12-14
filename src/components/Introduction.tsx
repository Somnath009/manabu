import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import {
  AudioLines,
  BookOpenText,
  Lightbulb,
  Volume2,
  Repeat2,
  Square,
  Check,
  Play,
  Music2,
} from 'lucide-react'
import { SpeedControl, speedOf, stop, pronounce } from './Audio'
import { useApp } from '../engine/store'
import { emptyTaps, tapBeat, rhythmFeedback } from '../engine/rhythm'
import { basic } from '../content/sounds'

const parts = [
  {
    text: '山',
    script: 'Kanji',
    sound: 'やま',
    hint: '山 means “mountain.” Here it’s read やま. Add で to say where you drink coffee.',
  },
  {
    text: 'で',
    script: 'Hiragana',
    sound: 'で',
    hint: 'で marks where the action happens. 山で means “on the mountain.”',
  },
  {
    text: 'コーヒー',
    script: 'Katakana',
    sound: 'コーヒー',
    hint: 'コーヒー means “coffee.” Each ー gives the vowel before it one extra beat.',
  },
  {
    text: 'を',
    script: 'Hiragana',
    sound: 'お',
    hint: 'を sounds like お here. It marks coffee as the thing being drunk.',
  },
  {
    text: 'のみます',
    script: 'Hiragana',
    sound: 'のみます',
    hint: 'のみます is the polite form of “drink.” コーヒーをのみます means “I drink coffee.”',
  },
]
const scripts = [
  {
    label: 'Hiragana',
    hint: 'Tap any part to see its meaning. Start with で to find out where the action happens.',
  },
  {
    label: 'Katakana',
    hint: 'Katakana often spells borrowed words. コーヒー means “coffee.”',
  },
  {
    label: 'Kanji',
    hint: '山 means “mountain.” Here you read it as やま, with two beats, ya and ma.',
  },
]
const sentence = 'やまでコーヒーをのみます。'
const rhythms = [
  {
    jp: 'にほん',
    gloss: 'Japan',
    hint: 'Tap に, ほ, then ん at an even pace. The final ん gets a full beat.',
  },
  {
    jp: 'さくら',
    gloss: 'Cherry blossom',
    hint: 'Tap さ, く, then ら. Give the middle sound く just as much time as the others.',
  },
  {
    jp: 'あいうえお',
    gloss: 'Five vowels',
    hint: 'Tap each vowel from left to right. Keep all five sounds separate and evenly spaced.',
    speech: 'あ、い、う、え、お。',
  },
]
const roman = new Map(basic.flat().map((k) => [k.front, k.answer]))
const delay = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms))

export function Introduction() {
  const { hash } = useLocation()
  const section = useRef<HTMLElement>(null)
  useEffect(() => {
    if (hash !== '#try-it') return
    const id = requestAnimationFrame(() => {
      section.current?.scrollIntoView({ block: 'start' })
      section.current?.focus({ preventScroll: true })
    })
    return () => cancelAnimationFrame(id)
  }, [hash])
  const { romaji, audio } = useApp((s) => s.p.prefs)
  const [script, pickScript] = useState(scripts[0])
  const [piece, pickPiece] = useState<(typeof parts)[number]>()
  const [target, select] = useState(rhythms[0])
  const [playing, setPlaying] = useState('')
  const [lit, light] = useState(-1)
  const [taps, setTaps] = useState(emptyTaps)
  const run = useRef(0)
  const beats = Array.from(target.jp)
  const complete = taps.times.length === beats.length

  useEffect(
    () => () => {
      run.current++
      stop()
    },
    [],
  )
  function cancel() {
    run.current++
    stop()
    setPlaying('')
    light(-1)
    return run.current
  }
  async function play(id: string, text: string, repeat = false) {
    const ticket = cancel()
    if (!audio || (playing === id && id !== 'part')) return
    setPlaying(id)
    await pronounce(text, { repeat })
    if (ticket === run.current) setPlaying('')
  }
  function choosePart(part: (typeof parts)[number]) {
    pickPiece(part)
    pickScript(scripts.find((s) => s.label === part.script)!)
    void play('part', part.sound)
  }
  function chooseScript(s: (typeof scripts)[number]) {
    pickPiece(undefined)
    pickScript(s)
    void play('part', parts.find((part) => part.script === s.label)!.sound)
  }
  async function listenBeats() {
    const ticket = cancel()
    if (playing === 'beats') return
    setPlaying('beats')
    setTaps(emptyTaps)
    for (const [index, ch] of beats.entries()) {
      if (run.current !== ticket) return
      light(index)
      const prefs = useApp.getState().p.prefs
      await Promise.all([
        prefs.audio && pronounce(ch),
        delay(670 / speedOf(prefs)),
      ])
    }
    if (run.current === ticket) cancel()
  }
  function tap(index: number, time: number) {
    const ticket = cancel()
    light(index)
    setTaps((previous) => tapBeat(previous, index, time))
    if (audio) void pronounce(beats[index])
    window.setTimeout(() => {
      if (run.current === ticket) light(-1)
    }, 180)
  }
  function listenButton(id: string, label: string, text: string) {
    const live = playing === id
    return (
      <button className="listen" onClick={() => play(id, text)}>
        {live ? <Square /> : <Volume2 />}
        {live ? 'Stop' : label}
      </button>
    )
  }
  return (
    <section
      ref={section}
      tabIndex={-1}
      id="try-it"
      className="hiragana-lab"
      aria-label="Hiragana practice"
    >
      <div className="lab-head">
        <h2>Try it yourself</h2>
        <div className="lab-speed">
          <span>{audio ? 'Audio speed' : 'Beat speed'}</span>
          <SpeedControl />
        </div>
      </div>
      <div className="lesson-grid">
        <article className="exercise read">
          <div className="topic">
            <i>
              <BookOpenText />
            </i>
            <h3>One sentence, three scripts</h3>
          </div>
          <div className="stage reading" data-script={script.label}>
            <div className="phrase" lang="ja">
              {parts.map((part) => (
                <button
                  key={part.text}
                  title={part.script}
                  data-sounding={part === piece && playing === 'part'}
                  data-lit={!piece && part.script === script.label}
                  onClick={() => choosePart(part)}
                >
                  {part.text}
                </button>
              ))}
              。
            </div>
            {romaji && (
              <span className="roman-line">Yama de kōhī o nomimasu.</span>
            )}
            <div className="translation">I drink coffee on the mountain.</div>
          </div>
          <div
            className="lab-choices"
            role="group"
            aria-label="Highlight a script"
          >
            {scripts.map((s) => (
              <button
                key={s.label}
                data-script={s.label}
                aria-pressed={!piece && script === s}
                onClick={() => chooseScript(s)}
              >
                <em />
                {s.label}
              </button>
            ))}
          </div>
          <p aria-live="polite">
            <Lightbulb />
            <span>{piece?.hint ?? script.hint}</span>
          </p>
          {audio && (
            <div className="lab-actions">
              {listenButton('sentence', 'Hear sentence', sentence)}
              <button onClick={() => play('repeat', sentence, true)}>
                {playing === 'repeat' ? (
                  <>
                    <Square />
                    Stop
                  </>
                ) : (
                  <>
                    <Repeat2 />
                    Repeat 3×
                  </>
                )}
              </button>
            </div>
          )}
        </article>
        <article className="exercise beat">
          <div className="topic">
            <i>
              <AudioLines />
            </i>
            <h3>Feel the rhythm</h3>
          </div>
          <div className="stage percussion">
            <div className="syllables">
              {beats.map((ch, i) => (
                <button
                  key={ch}
                  aria-label={'Beat ' + (i + 1) + ' · ' + ch}
                  data-lit={lit === i}
                  data-done={!complete && i < taps.times.length}
                  onClick={(e) => tap(i, e.timeStamp)}
                >
                  <b lang="ja">{ch}</b>
                  {romaji && <small>{roman.get(ch)}</small>}
                  <em />
                </button>
              ))}
            </div>
            <div className="translation" role="status">
              {complete ? (
                <>
                  <Check />
                  {beats.length} beats in order
                </>
              ) : (
                <>
                  {target.gloss} <span>·</span>{' '}
                  {taps.times.length ? taps.times.length + ' of ' : ''}
                  {beats.length} beats
                </>
              )}
            </div>
          </div>
          <div
            className="lab-choices"
            role="group"
            aria-label="Choose sounds to practise"
          >
            {rhythms.map((r) => (
              <button
                key={r.jp}
                lang="ja"
                aria-pressed={r === target}
                onClick={() => {
                  cancel()
                  setTaps(emptyTaps)
                  select(r)
                }}
              >
                {r.jp}
              </button>
            ))}
          </div>
          <p aria-live="polite">
            <Music2 />
            <span>{rhythmFeedback(taps, beats, target.hint)}</span>
          </p>
          <div className="lab-actions">
            {audio &&
              listenButton('word', 'Hear together', target.speech ?? target.jp)}
            <button onClick={listenBeats}>
              {playing === 'beats' ? (
                <>
                  <Square />
                  Stop beats
                </>
              ) : (
                <>
                  <Play />
                  Beat by beat
                </>
              )}
            </button>
          </div>
        </article>
      </div>
    </section>
  )
}
