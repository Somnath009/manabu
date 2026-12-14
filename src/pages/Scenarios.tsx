import { useApp } from '../engine/store'
import { useState, useEffect, useRef } from 'react'
import {
  ArrowRight,
  ChevronLeft,
  Headphones,
  MapPin,
  RotateCcw,
} from 'lucide-react'
import { scenes, type Scene, type Level } from '../content/scenes'
import { AudioButton, stop } from '../components/Audio'
import { shuffle } from '../engine/deck'

function Situation({
  scene,
  listen,
  finish,
}: {
  scene: Scene
  listen: boolean
  finish: (ok: boolean) => void
}) {
  const [options] = useState(() => shuffle([scene.answer, ...scene.others]))
  const [choice, choose] = useState('')
  const [shown, reveal] = useState(!listen)
  const feedback = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (choice) feedback.current?.scrollIntoView({ block: 'nearest' })
  }, [choice])
  const advanced = /[一-龯ぁ-んァ-ン]/.test(scene.question)
  return (
    <article className="situation">
      <div className="scene-line">
        <small>
          <MapPin /> {scene.place}
        </small>
        {shown || choice ? (
          <p lang="ja">{scene.line}</p>
        ) : (
          <p>Listen for the detail that answers the question.</p>
        )}
        <div className="row center">
          <AudioButton text={scene.line} />
          {listen && !choice && (
            <button className="textlink bare" onClick={() => reveal(!shown)}>
              {shown ? 'Hide' : 'Show'} transcript
            </button>
          )}
        </div>
      </div>
      <div className="scene-body">
        <h2 lang={advanced ? 'ja' : 'en'}>{scene.question}</h2>
        <div className="choices" lang={advanced ? 'ja' : 'en'}>
          {options.map((opt, i) => (
            <button
              key={opt}
              disabled={!!choice}
              className={
                choice
                  ? opt === scene.answer
                    ? 'right'
                    : opt === choice
                      ? 'wrong'
                      : ''
                  : ''
              }
              onClick={() => choose(opt)}
            >
              <span>{String.fromCharCode(65 + i)}</span>
              {opt}
            </button>
          ))}
        </div>
        {choice && (
          <div className="explain" ref={feedback} role="status">
            <b>
              {choice === scene.answer
                ? 'Correct!'
                : 'Answer · ' + scene.answer}
            </b>
            <p>{scene.why}</p>
            <button
              className="primary"
              onClick={() => finish(choice === scene.answer)}
            >
              Continue <ArrowRight />
            </button>
          </div>
        )}
      </div>
    </article>
  )
}
export function Scenarios({
  level,
  listen,
  exit,
}: {
  level: Level
  listen: boolean
  exit: () => void
}) {
  const [round, replace] = useState(() => shuffle(scenes[level]))
  const [index, step] = useState(0)
  const [errors, mark] = useState<Scene[]>([])
  const scene = round[index]
  function reset(items: Scene[]) {
    replace(shuffle(items))
    step(0)
    mark([])
    window.scrollTo(0, 0)
  }
  return (
    <section className="scene-round">
      <div className="between">
        <button className="bare" onClick={exit}>
          <ChevronLeft /> Practice
        </button>
        <small>
          {level} · {Math.min(index + 1, round.length)} / {round.length}
        </small>
      </div>
      <progress value={index} max={round.length} />
      {scene ? (
        <Situation
          scene={scene}
          key={scene.line}
          listen={listen}
          finish={(ok) => {
            stop()
            if (!ok) mark([...errors, scene])
            step(index + 1)
            window.scrollTo(0, 0)
          }}
        />
      ) : (
        <div className="panel focus">
          <h2>
            {round.length - errors.length} of {round.length} correct
          </h2>
          <p>
            {errors.length
              ? 'Try those situations again. Look for the clues in the explanation.'
              : 'You made it through every situation. Try a different level or switch how you practise.'}
          </p>
          <div className="row center">
            {!!errors.length && (
              <button className="primary" onClick={() => reset(errors)}>
                <RotateCcw />
                Retry missed ({errors.length})
              </button>
            )}
            <button onClick={() => reset(scenes[level])}>Play again</button>
            <button onClick={exit}>Change level</button>
          </div>
        </div>
      )}
    </section>
  )
}
export function SceneBanner({
  level,
  launch,
}: {
  level: Level
  launch: (listen: boolean) => void
}) {
  const audio = useApp((s) => s.p.prefs.audio)
  return (
    <section className="scene-banner">
      <img src="/journey.webp" alt="" />
      <div>
        <span className="eyebrow">
          <MapPin /> {scenes[level].length} situations · {level}
        </span>
        <h2>A day in Japan</h2>
        <p>
          {level === 'Beginner'
            ? 'Catch a direction, help a customer and find a missing cat. Start with short phrases in kana.'
            : level === 'Intermediate'
              ? 'Follow station announcements, work out prices and catch changes of plan in everyday Japanese.'
              : 'Read between the lines in Japanese. Handle business requests, revised deadlines and subtle refusals.'}
        </p>
        <div className="row">
          <button className="primary" onClick={() => launch(false)}>
            Read & play <ArrowRight />
          </button>
          {audio && (
            <button onClick={() => launch(true)}>
              <Headphones /> Listen first
            </button>
          )}
        </div>
      </div>
    </section>
  )
}
