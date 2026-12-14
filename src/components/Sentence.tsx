import readings from '../content/readings.json'
import { useApp } from '../engine/store'

const dictionary: Record<string, string[]> = readings
// Readings are assigned to the exact sentence, since context changes the pronunciation.
export function Sentence({ text }: { text: string }) {
  const hints = useApp((s) => s.p.prefs.furigana)
  const kana = dictionary[text]
  if (!hints || !kana) return <b lang="ja">{text}</b>
  return (
    <b className="annotated" lang="ja">
      {text.split(/([一-龯々]+)/).map((part, i) =>
        i % 2 ? (
          <ruby key={i}>
            {part}
            <rt>{kana[(i - 1) / 2]}</rt>
          </ruby>
        ) : (
          part
        ),
      )}
    </b>
  )
}
