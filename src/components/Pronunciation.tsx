import { useApp } from '../engine/store'
import { useState } from 'react'
import { splitSounds } from '../content/sounds'
import { AudioButton, pronounce } from './Audio'
import type { Item } from '../content/course'
const cues: Record<string, string> = {
  a: 'Open your mouth and say a short “ah”. Keep the sound steady.',
  i: 'Spread your lips slightly, like the “ee” in see. Keep it short.',
  u: 'Say a short “oo” with relaxed lips. Avoid rounding them tightly.',
  e: 'Try the vowel in “bed”. Stop before it turns into “ay”.',
  o: 'Round your lips slightly. Keep “oh” pure, without a trailing “w”.',
  shi: 'Start with a soft “sh”, then a short “ee”. One beat.',
  chi: 'Use the “ch” in cheese, with a short vowel.',
  tsu: 'Join the “ts” in cats to a short Japanese u. Keep it in one beat.',
  fu: 'Let air slip between both lips. Keep your teeth off your lower lip.',
  n: 'Give ん its own beat. Try に・ほ・ん and tap three times.',
  wo: 'As a particle, を sounds like お. The spelling “wo” helps you type it.',
}
export function Pronunciation({ item }: { item: Item }) {
  const audio = useApp((s) => s.p.prefs.audio)
  if (item.strokes && !item.kanji) {
    const v = item.answer.slice(-1)
    return (
      <>
        <p className="cue">
          {cues[item.answer] ??
            (item.answer.startsWith('r')
              ? 'Tap the ridge behind your upper teeth once. '
              : '') +
              'Finish with the vowel ' +
              v +
              '. ' +
              cues[v]}
        </p>
        <div className="word-ear">
          <span lang="ja">{item.example}</span> {item.meaning}
          <AudioButton
            text={item.example}
            compact
            label={'Hear ' + item.example}
          />
        </div>
      </>
    )
  }
  const parts = splitSounds(item.reading)
  if (
    !audio ||
    parts.length < 2 ||
    parts.includes('っ') ||
    parts.includes('ッ') ||
    item.parts
  )
    return null
  return (
    <div className="beats">
      <small>Hear it in parts</small>
      <div className="row center">
        {parts.map((part, i) => (
          <button key={i} lang="ja" onClick={() => pronounce(part)}>
            {part}
          </button>
        ))}
      </div>
    </div>
  )
}
export function WordHunt({ item }: { item: Item }) {
  const { audio, romaji } = useApp((s) => s.p.prefs)
  const [selected, pick] = useState('')
  const sounds = Array.from(item.example)
  const hit = selected === item.front
  if (sounds.length < 2 || !sounds.includes(item.front)) return null
  return (
    <div className="hunt">
      <small>Find “{romaji ? item.answer : item.front}” in this word</small>
      <div className="row center">
        {sounds.map((s, n) => (
          <button
            key={n}
            lang="ja"
            onClick={() => {
              pick(s)
              if (audio) void pronounce(s)
            }}
          >
            {s}
          </button>
        ))}
      </div>
      {selected && (
        <p role="status">
          {hit
            ? 'Yes! ' + item.front + ' matches.'
            : 'Look for ' + item.front + ' and try again.'}
        </p>
      )}
    </div>
  )
}
