import { PracticePaths } from '../components/PracticePaths'
import { useApp } from '../engine/store'
import { Link, useSearchParams } from 'react-router-dom'
import { useState } from 'react'
import { SceneBanner, Scenarios } from './Scenarios'
import { levels, type Level } from '../content/scenes'
import { choiceCount, practicePool, normalise, tiles } from '../engine/practice'
import {
  ArrowRight,
  PenLine,
  LayoutGrid,
  Headphones,
  Undo2,
  Puzzle,
  TextCursorInput,
  Combine,
  AudioLines,
  ListOrdered,
  Images,
  Layers,
  BookOpen,
  Keyboard,
  Shuffle,
} from 'lucide-react'
import { keyOf, lessons, type Item } from '../content/course'
import { dailyDeck, shuffle } from '../engine/deck'
import { AudioButton, stop } from '../components/Audio'
import { Quiz } from './Lesson'
const modes = [
  ['Recognise', 'Pick the reading or meaning.', LayoutGrid],
  ['Recall', 'Find the matching Japanese.', Undo2],
  ['Listen', 'Choose what you hear.', Headphones],
  ['Match pairs', 'Connect each pair of cards.', Combine],
  ['Missing kana', 'Fill the gap in a word.', TextCursorInput],
  ['Build a word', 'Put the kana in order.', Puzzle],
  ['Dictation', 'Rebuild what you hear.', AudioLines],
  ['Build a sentence', 'Arrange phrases in order.', ListOrdered],
] as const
type Task = {
  item: Item
  mode: string
  pool: Item[]
  done: (ok: boolean) => void
  level: Level
}
function Order({ item, mode, done, pool, level }: Task) {
  const [{ pieces: parts, required }] = useState(() =>
    tiles(item, pool, mode === 'Build a sentence', level),
  )
  const [picked, set] = useState<number[]>([])
  const guess = picked.map((i) => parts[i]).join('')
  const [checked, check] = useState(false)
  const ok = guess === item.front
  return (
    <>
      <h2>{mode === 'Dictation' ? 'Write what you hear' : item.answer}</h2>
      {mode === 'Dictation' && (
        <>
          <AudioButton text={item.reading} />
          <details>
            <summary>Meaning hint</summary>
            {item.answer}
          </details>
        </>
      )}
      <small>
        {required} tiles needed
        {parts.length > required
          ? ' · ' + (parts.length - required) + ' extra'
          : ''}
      </small>
      <div className="word">{guess || '＿'}</div>
      <div className="row center">
        {parts.map((part, i) => (
          <button
            key={i}
            disabled={
              picked.includes(i) || checked || picked.length === required
            }
            onClick={() => set([...picked, i])}
          >
            {part}
          </button>
        ))}
      </div>
      {checked ? (
        <>
          <p>
            {ok ? 'Correct!' : 'The correct order is ' + item.front + '.'}{' '}
            {item.note}
          </p>
          <button className="primary" onClick={() => done(ok)}>
            Next
          </button>
        </>
      ) : (
        <div className="row center tools">
          <button
            disabled={!picked.length}
            onClick={() => set(picked.slice(0, -1))}
          >
            Undo
          </button>
          <button
            className="primary"
            disabled={picked.length !== required}
            onClick={() => check(true)}
          >
            Check
          </button>
        </div>
      )}
    </>
  )
}
function Choice({ item, mode, pool, done, level }: Task) {
  const missing = mode === 'Missing kana'
  const [at] = useState(() => Math.floor(Math.random() * item.front.length))
  const answer = missing ? item.front[at] : item.front
  const [options] = useState(() =>
    shuffle([
      answer,
      ...shuffle(
        [
          ...new Set(pool.flatMap((i) => (missing ? [...i.front] : [i.front]))),
        ].filter((x) => x !== answer),
      ).slice(0, choiceCount[level] - 1),
    ]),
  )
  const [answerGiven, give] = useState('')
  return (
    <>
      <h2>{missing ? 'Fill the gap' : 'What did you hear?'}</h2>
      {missing ? (
        <>
          <div className="word">
            {item.front.slice(0, at) + '＿' + item.front.slice(at + 1)}
          </div>
          <p>{item.answer}</p>
        </>
      ) : (
        <>
          <AudioButton text={item.reading} />
          <details>
            <summary>Show text hint</summary>
            {item.answer}
          </details>
        </>
      )}
      <div className="choices">
        {options.map((x) => (
          <button
            key={x}
            className={
              answerGiven &&
              (x === answer ? 'right' : x === answerGiven ? 'wrong' : '')
            }
            disabled={!!answerGiven}
            onClick={() => give(x)}
          >
            {x}
          </button>
        ))}
      </div>
      {answerGiven && (
        <>
          <p>
            {answerGiven === answer ? 'Correct!' : 'Look for ' + answer + '.'}{' '}
            {item.front} · {item.answer} · {item.note}
          </p>
          <button
            className="primary"
            onClick={() => done(answerGiven === answer)}
          >
            Next
          </button>
        </>
      )}
    </>
  )
}
function Match({
  items,
  finish,
  pool,
  level,
}: {
  items: Item[]
  finish: () => void
  pool: Item[]
  level: Level
}) {
  const [right] = useState(() => {
    const extra = { Beginner: 0, Intermediate: 1, Advanced: 3 }[level]
    return shuffle([
      ...items,
      ...shuffle(pool.filter((i) => !items.includes(i))).slice(0, extra),
    ])
  })
  const [left, pick] = useState<Item>(),
    [done, set] = useState<string[]>([]),
    [msg, tell] = useState('')
  return (
    <>
      <h2>Connect each pair</h2>
      {right.length > items.length && (
        <p>
          {right.length - items.length} extra{' '}
          {right.length - items.length === 1 ? 'answer' : 'answers'} on the
          right. Match every item on the left.
        </p>
      )}
      <div className="pairs">
        {[items, right].map((side, n) => (
          <div key={n}>
            {side.map((i) => (
              <button
                key={i.id}
                className={done.includes(i.id) ? 'right' : ''}
                disabled={done.includes(i.id) || (!left && !!n)}
                aria-pressed={n === 0 && left === i}
                onClick={() => {
                  if (!n) {
                    pick(i)
                    tell('')
                    return
                  }
                  if (!left) return
                  if (left === i) {
                    set([...done, i.id])
                    pick(undefined)
                    tell('Correct!')
                  } else
                    tell(
                      level === 'Beginner'
                        ? i.answer + ' goes with ' + i.front + '. Try again.'
                        : 'Try a different match for ' + left.front + '.',
                    )
                }}
              >
                {n ? i.answer : i.front}
              </button>
            ))}
          </div>
        ))}
      </div>
      <p role="status">{msg}</p>
      {done.length === items.length && (
        <button className="primary" onClick={finish}>
          Finish
        </button>
      )}
    </>
  )
}
function TypeAnswer({ item, done }: Task) {
  const [input, write] = useState('')
  const [checked, check] = useState(false)
  const ok = [item.front, ...(item.kanji ? [item.reading] : [])].some(
    (a) => normalise(a) === normalise(input),
  )
  return (
    <form
      className="typed"
      onSubmit={(e) => {
        e.preventDefault()
        if (checked) done(ok)
        else if (normalise(input)) check(true)
      }}
    >
      <small>
        {item.id.split('-')[0] === 'word'
          ? 'Vocabulary'
          : item.id.split('-')[0]}
      </small>
      <h2>{item.answer}</h2>
      <p>
        {item.kanji
          ? 'Enter the kanji or its reading in hiragana.'
          : 'Type the Japanese exactly as it appears in this lesson.'}
      </p>
      <input
        type="text"
        lang="ja"
        autoComplete="off"
        spellCheck="false"
        placeholder="日本語"
        aria-label="Japanese answer"
        value={input}
        readOnly={checked}
        onChange={(e) => write(e.target.value)}
      />
      {checked ? (
        <>
          <p role="status">
            {ok ? 'Correct!' : 'Answer · ' + item.front + ' · ' + item.answer}
          </p>
          <button className="primary" type="submit">
            Next <ArrowRight />
          </button>
        </>
      ) : (
        <div className="row center">
          <button type="button" onClick={() => check(true)}>
            Reveal answer
          </button>
          <button
            disabled={!normalise(input)}
            type="submit"
            className="primary"
          >
            Check
          </button>
        </div>
      )}
    </form>
  )
}
type Session = { items: Item[]; mode: string; pool: Item[] }
export function Practice() {
  const audio = useApp((s) => s.p.prefs.audio)
  const [query] = useSearchParams()
  const [unit, select] = useState(
    lessons.some((l) => keyOf(l) === query.get('unit'))
      ? query.get('unit')!
      : keyOf(lessons[0]),
  )
  const [level, change] = useState<Level>('Beginner')
  const [scene, play] = useState<boolean>()
  const [length, limit] = useState('all')
  const [session, start] = useState<Session>()
  const [index, step] = useState(0)
  const [missed, mark] = useState<Item[]>([])
  const current = lessons.find((l) => keyOf(l) === unit)!
  const activities = modes.filter(
    ([name], i) =>
      (audio || (name !== 'Listen' && name !== 'Dictation')) &&
      (i < 4 ||
        (i < 7 && current.course === 'vocabulary') ||
        (i === 7 && current.course === 'grammar')),
  )
  function exit() {
    stop()
    start(undefined)
    play(undefined)
    window.scrollTo(0, 0)
  }
  function begin(mode: string, repeat?: Item[]) {
    stop()
    step(0)
    mark([])
    const list = repeat ?? current.items
    const cards =
      !repeat && (mode === 'Recognise' || mode === 'Recall')
        ? dailyDeck(list, (i) => i.id)
        : shuffle(list)
    const items = length === 'all' ? cards : cards.slice(0, 3)
    start({ items, mode, pool: practicePool(current, level) })
    window.scrollTo(0, 0)
  }
  if (scene !== undefined)
    return <Scenarios level={level} listen={scene} exit={exit} />
  if (session) {
    const { items, mode, pool } = session,
      item = items[index]
    function done(ok: boolean) {
      stop()
      if (!ok) mark([...missed, item])
      step(index + 1)
      window.scrollTo(0, 0)
    }
    const task = { item, mode, pool, done, level }
    return (
      <section className="lesson-round">
        <div className="between">
          <small>
            {level} · {current.title}
          </small>
          <button className="bare" onClick={exit}>
            End session
          </button>
        </div>
        <h2>{mode}</h2>
        {mode !== 'Match pairs' && (
          <progress value={index} max={items.length} />
        )}
        <section className="panel focus" key={item?.id ?? 'result'}>
          {!item ? (
            <>
              <h2>Practice complete</h2>
              <p>
                {mode === 'Match pairs'
                  ? 'All pairs matched.'
                  : items.length -
                    missed.length +
                    ' of ' +
                    items.length +
                    ' correct.'}
              </p>
              {missed.map((m) => (
                <p key={m.id}>
                  {m.front} · {m.answer}
                </p>
              ))}
              <div className="row center">
                {!!missed.length && (
                  <button onClick={() => begin(mode, missed)}>
                    Retry missed
                  </button>
                )}
                <button
                  className="primary"
                  onClick={() => begin(mode, current.items)}
                >
                  Play again
                </button>
                <button onClick={exit}>Change mode</button>
              </div>
            </>
          ) : mode === 'Match pairs' ? (
            <Match
              items={items}
              pool={pool}
              level={level}
              finish={() => step(items.length)}
            />
          ) : mode === 'Type from memory' ? (
            <TypeAnswer {...task} />
          ) : ['Listen', 'Missing kana'].includes(mode) ? (
            <Choice {...task} />
          ) : ['Build a word', 'Build a sentence', 'Dictation'].includes(
              mode,
            ) ? (
            <Order {...task} />
          ) : (
            <Quiz
              item={item}
              pool={pool}
              count={choiceCount[level]}
              reverse={mode === 'Recall'}
              onAnswer={done}
            />
          )}
        </section>
      </section>
    )
  }
  return (
    <section className="practice-room">
      <div className="between school-title">
        <h1>Practice</h1>
        <Link className="textlink" to="/pictures">
          <Images />
          Picture cards
        </Link>
      </div>
      <PracticePaths />
      <div
        className="grade-picker"
        role="group"
        aria-label="Practice difficulty"
      >
        {levels.map((name, i) => (
          <button
            key={name}
            aria-pressed={level === name}
            onClick={() => change(name)}
          >
            <span className="bars" aria-hidden="true">
              {[0, 1, 2].map((n) => (
                <i key={n} data-on={n <= i} />
              ))}
            </span>
            <span>
              {name}
              <small>
                {
                  [
                    'Two choices · one lesson',
                    'Up to four choices · mixed topics',
                    'Up to six choices · extra tiles',
                  ][i]
                }
              </small>
            </span>
          </button>
        ))}
      </div>
      <SceneBanner
        level={level}
        launch={(listen) => {
          play(listen)
          window.scrollTo(0, 0)
        }}
      />
      <section className="training">
        <div className="between">
          <h2>Practise a lesson</h2>
          <Link className="textlink" to={'/learn/' + unit + '?study=1'}>
            <BookOpen />
            Study first
          </Link>
        </div>
        <div className="practice-fields">
          <label>
            Lesson
            <select
              aria-label="Practice unit"
              value={unit}
              onChange={(e) => select(e.target.value)}
            >
              {[...new Set(lessons.map((l) => l.course))].map((course) => (
                <optgroup key={course} label={course.toUpperCase()}>
                  {lessons
                    .filter((l) => l.course === course)
                    .map((l) => (
                      <option key={keyOf(l)} value={keyOf(l)}>
                        {course} · {l.title}
                      </option>
                    ))}
                </optgroup>
              ))}
            </select>
          </label>
          <label>
            Round size
            <select
              aria-label="Round size"
              value={length}
              onChange={(e) => limit(e.target.value)}
            >
              <option value="all">Whole lesson</option>
              <option value="3">Quick 3</option>
            </select>
          </label>
        </div>
        <details className="peek">
          <summary>See answers before you start</summary>
          <div className="row">
            {current.items.map((i) => (
              <span key={i.id}>
                {i.front} · {i.answer}
              </span>
            ))}
          </div>
        </details>
        {!audio && (
          <p>
            Silent practice is on.{' '}
            <Link className="textlink" to="/settings">
              Enable pronunciation audio
            </Link>{' '}
            for listening exercises.
          </p>
        )}
        <div className="activity-grid">
          {activities.map(([mode, desc, Icon]) => (
            <button key={mode} onClick={() => begin(mode)}>
              <span className="activity-icon">
                <Icon />
              </span>
              <span>
                {mode}
                <small>{desc}</small>
              </span>
              <ArrowRight />
            </button>
          ))}
          {level === 'Advanced' && (
            <button onClick={() => begin('Type from memory')}>
              <span className="activity-icon">
                <Keyboard />
              </span>
              <span>
                Type from memory
                <small>Write in Japanese without choices.</small>
              </span>
              <ArrowRight />
            </button>
          )}
          <button onClick={() => begin(shuffle(activities)[0][0])}>
            <span className="activity-icon">
              <Shuffle />
            </span>
            <span>
              Surprise me<small>Try a random activity.</small>
            </span>
            <ArrowRight />
          </button>
        </div>
        <div className="practice-links">
          <Link to="/charts">
            <Layers />
            Custom flashcards
          </Link>
          <Link to="/write">
            <PenLine />
            Writing studio
          </Link>
        </div>
      </section>
    </section>
  )
}
