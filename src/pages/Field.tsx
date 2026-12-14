import { useEffect, useState } from 'react'
import { Link, useParams, useLocation } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  MessagesSquare,
  Clock,
  Check,
  RotateCcw,
} from 'lucide-react'
import { AudioButton, SpeedControl, stop } from '../components/Audio'
import { useApp } from '../engine/store'
import { findItem } from '../content/course'
import { shuffle } from '../engine/deck'
import {
  stories,
  talks,
  plain,
  spoken,
  buildPaper,
  seconds,
  sections,
  type Question,
} from '../content/field'
import './field.css'
function Line({ text, hints }: { text: string; hints: boolean }) {
  if (!hints) return plain(text)
  return text.split(/(\[[^\]]+\])/).map((part, i) => {
    if (!part.startsWith('[')) return part
    const [word, kana] = part.slice(1, -1).split(':')
    return (
      <ruby key={i}>
        {word}
        <rt>{kana}</rt>
      </ruby>
    )
  })
}
function Passage({ story }: { story: (typeof stories)[number] }) {
  const { audio, furigana } = useApp((s) => s.p.prefs)
  const [hints, toggle] = useState(furigana)
  return (
    <article className="reader-sheet panel">
      <div className="between">
        <span className="eyebrow">{story.level}</span>
        {audio && <SpeedControl />}
      </div>
      <h1>{story.title}</h1>
      {story.lines.some(([jp]) => jp.includes('[')) && (
        <button
          className="hint-switch"
          aria-pressed={hints}
          onClick={() => toggle(!hints)}
        >
          Furigana {hints ? 'on' : 'off'}
        </button>
      )}
      {story.lines.map(([jp, en]) => (
        <div className="reader-line" key={jp}>
          <div className="between">
            <span lang="ja">
              <Line text={jp} hints={hints} />
            </span>
            <AudioButton
              compact
              label={'Hear ' + plain(jp)}
              text={spoken(jp)}
            />
          </div>
          <details>
            <summary>Translation</summary>
            {en}
          </details>
        </div>
      ))}
      <div className="word-keys">
        {story.words.map((w) => (
          <Link key={w} to={'/library/word-' + w}>
            <span lang="ja">{w}</span> · {findItem('word-' + w)?.answer}
          </Link>
        ))}
      </div>
    </article>
  )
}
function Feedback({ q, value }: { q: Question; value?: string }) {
  const correct = value === q.answer
  return (
    <div className="feedback" role="status">
      <strong>
        {correct ? 'Correct' : value ? 'Try this answer' : 'Skipped'} ·{' '}
        {q.answer}
      </strong>
      {q.sound && <p lang="ja">{q.sound}</p>}
      {q.translation && <small>{q.translation}</small>}
      <p>{q.why}</p>
      {q.review && (
        <Link to={q.review} className="textlink">
          Review lesson <ArrowRight />
        </Link>
      )}
    </div>
  )
}
function Answers({
  q,
  value,
  set,
  locked = false,
}: {
  q: Question
  value?: string
  set: (s: string) => void
  locked?: boolean
}) {
  const [options] = useState(() => shuffle([q.answer, ...q.others]))
  return (
    <div className="field-answers">
      {options.map((a) => (
        <button
          key={a}
          disabled={locked}
          aria-pressed={value === a}
          data-correct={locked && a === q.answer}
          onClick={() => set(a)}
        >
          {a}
          {locked && a === q.answer && <Check />}
        </button>
      ))}
    </div>
  )
}
function Exercise({ dialogue, id }: { dialogue: boolean; id: number }) {
  const unit = dialogue ? talks[id] : stories[id]
  const [index, move] = useState(0)
  const [value, select] = useState('')
  const [missed, mark] = useState<number[]>([])
  const [order, reorder] = useState(unit.questions.map((_, i) => i))
  const q = unit.questions[order[index]]
  const [hidden, hide] = useState(false)
  const audio = useApp((s) => s.p.prefs.audio)
  const path = dialogue ? '/talk' : '/read'
  function start(list: number[]) {
    stop()
    reorder(list)
    move(0)
    select('')
    mark([])
    window.scrollTo(0, 0)
  }
  return (
    <>
      <Link className="textlink" to={path}>
        <ArrowLeft />
        {dialogue ? 'All conversations' : 'All stories'}
      </Link>
      {dialogue ? (
        <>
          <div className="eyebrow">{unit.level}</div>
          <h1>{unit.title}</h1>
        </>
      ) : (
        <Passage story={stories[id]} />
      )}
      <section className="field-task panel">
        {q ? (
          <div key={index}>
            <div className="between">
              <small>
                {dialogue ? 'Turn' : 'Question'} {index + 1} of {order.length}
              </small>
              {dialogue && audio && (
                <button
                  className="hint-switch"
                  aria-pressed={hidden}
                  onClick={() => hide(!hidden)}
                >
                  {hidden ? 'Show text' : 'Listen only'}
                </button>
              )}
            </div>
            {q.sound && (
              <div className="partner">
                {!hidden && <p lang="ja">{q.sound}</p>}
                <AudioButton text={q.sound} />
                <details>
                  <summary>Translation</summary>
                  {q.translation}
                </details>
              </div>
            )}
            <h2>{q.prompt}</h2>
            <Answers
              q={q}
              value={value}
              locked={!!value}
              set={(a) => {
                select(a)
                if (a !== q.answer) mark([...missed, order[index]])
              }}
            />
            {value && (
              <>
                <Feedback
                  q={
                    dialogue
                      ? { ...q, sound: undefined, translation: undefined }
                      : q
                  }
                  value={value}
                />
                <div className="row">
                  {dialogue && (
                    <AudioButton text={q.answer} label="Hear reply" />
                  )}
                  <button
                    className="primary"
                    onClick={() => {
                      stop()
                      select('')
                      move(index + 1)
                      if (dialogue) window.scrollTo(0, 0)
                    }}
                  >
                    {index + 1 === order.length ? 'Finish' : 'Continue'}
                    <ArrowRight />
                  </button>
                </div>
              </>
            )}
          </div>
        ) : (
          <>
            <h2>
              {order.length - missed.length} of {order.length} correct
            </h2>
            <p>
              {dialogue
                ? 'Say your replies aloud, then try the exchange again.'
                : 'Retell the story in your own words, then check the translations.'}
            </p>
            <div className="row">
              {!!missed.length && (
                <button onClick={() => start(missed)}>
                  Retry missed ({missed.length})
                </button>
              )}
              <button onClick={() => start(unit.questions.map((_, i) => i))}>
                <RotateCcw />
                Restart
              </button>
              <Link
                className="primary"
                to={
                  path + '/' + ((id + 1) % (dialogue ? talks : stories).length)
                }
              >
                Next {dialogue ? 'conversation' : 'story'} <ArrowRight />
              </Link>
            </div>
          </>
        )}
      </section>
      {!dialogue && (
        <Link className="textlink" to={'/learn/grammar/' + stories[id].unit}>
          Study the grammar <ArrowRight />
        </Link>
      )}
    </>
  )
}
function Shelf({ dialogue }: { dialogue: boolean }) {
  const list = dialogue ? talks : stories
  const groups = [...new Set(list.map((x) => x.level))]
  const [level, change] = useState(groups[0])
  return (
    <>
      <Link className="textlink" to="/practice">
        <ArrowLeft />
        Practice
      </Link>
      <h1>{dialogue ? 'Conversations' : 'Short stories'}</h1>
      <p>
        {dialogue
          ? 'Read or listen, say your reply, then choose the line that fits your goal.'
          : 'Read once without translating. Tap a line’s translation if you need help, then answer two questions.'}
      </p>
      <div className="field-tabs">
        {groups.map((g) => (
          <button key={g} aria-pressed={level === g} onClick={() => change(g)}>
            {g}
          </button>
        ))}
      </div>
      <div className="field-shelf">
        {list.map(
          (s, i) =>
            s.level === level && (
              <Link
                className="panel"
                key={s.title}
                to={(dialogue ? '/talk/' : '/read/') + i}
              >
                {dialogue ? <MessagesSquare /> : <BookOpen />}
                <div>
                  <strong>{s.title}</strong>
                  <small lang="ja">
                    {dialogue
                      ? talks[i].questions[0].sound
                      : plain(stories[i].lines[0][0])}
                  </small>
                </div>
                <ArrowRight />
              </Link>
            ),
        )}
      </div>
    </>
  )
}
type Config = { paper: number; timed: boolean; withAudio: boolean }
function Exam({ config, exit }: { config: Config; exit: () => void }) {
  const [{ paper, timed, withAudio }] = useState(config)
  const [tests] = useState(() => buildPaper(paper).slice(0, withAudio ? 3 : 2))
  const [section, change] = useState(0),
    [index, go] = useState(0)
  const [answers, set] = useState<Record<string, string>>({})
  const [deadline, until] = useState(() => Date.now() + seconds[0] * 1000)
  const [left, tick] = useState(seconds[0])
  const [review, show] = useState(false)
  const [leaving, confirm] = useState(false)
  const list = tests[section],
    q = list?.[index],
    key = section + '-' + index
  useEffect(() => {
    if (!timed || !list) return
    function update() {
      const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000))
      tick(remaining)
      if (!remaining) {
        stop()
        change(section + 1)
        go(0)
        show(false)
        confirm(false)
        until(deadline + (seconds[section + 1] ?? 0) * 1000)
        window.scrollTo(0, 0)
      }
    }
    update()
    const timer = setInterval(update, 500)
    document.addEventListener('visibilitychange', update)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', update)
    }
  }, [deadline, section, timed, list])
  function count(n: number) {
    return tests[n].filter((item, i) => item.answer === answers[n + '-' + i])
      .length
  }
  function jump(i: number) {
    stop()
    go(i)
    window.scrollTo(0, 0)
  }
  if (!list)
    return (
      <section className="panel field-task">
        <span className="eyebrow">Practice score · Paper {paper + 1}</span>
        <h1>
          {tests.reduce((a, _, i) => a + count(i), 0)} of {tests.flat().length}{' '}
          correct
        </h1>
        <p>
          These are raw practice results. Official JLPT scores use a different
          scale.
        </p>
        {tests.map((part, n) => (
          <div key={n}>
            <h2>
              {sections[n]} · {count(n)}/{part.length}
            </h2>
            {part.map((item, i) => {
              const value = answers[n + '-' + i]
              return (
                <details className="exam-review" key={i}>
                  <summary>
                    {i + 1} ·{' '}
                    {value === item.answer
                      ? 'Correct'
                      : value
                        ? 'Review'
                        : 'Skipped'}{' '}
                    · {item.prompt}
                  </summary>
                  {item.passage && <p lang="ja">{item.passage}</p>}
                  {item.sound && <AudioButton text={item.sound} />}
                  <p>Your answer · {value || 'Skipped'}</p>
                  <Feedback q={item} value={value} />
                </details>
              )
            })}
          </div>
        ))}
        <button onClick={exit}>Choose a paper</button>
      </section>
    )
  const blanks = list.filter((_, i) => !answers[section + '-' + i]).length
  return (
    <section className="panel field-task">
      <div className="between">
        <span className="eyebrow">
          Paper {paper + 1} · {section + 1}/{tests.length}
        </span>
        {timed && (
          <strong role="timer">
            <Clock /> {Math.floor(left / 60)}:
            {String(left % 60).padStart(2, '0')}
          </strong>
        )}
        <button className="bare" onClick={() => confirm(!leaving)}>
          Exit
        </button>
      </div>
      {leaving && (
        <div className="feedback">
          Leave this paper and discard your answers?{' '}
          <button onClick={exit}>Leave</button>{' '}
          <button onClick={() => confirm(false)}>Stay</button>
        </div>
      )}
      <h1>{sections[section]}</h1>
      <progress value={list.length - blanks} max={list.length} />
      {review ? (
        <>
          <h2>{blanks ? blanks + ' unanswered' : 'All answered'}</h2>
          <p>Tap a number to review it. Submitting locks this section.</p>
          <div className="field-tabs">
            {list.map((_, i) => (
              <button
                key={i}
                aria-pressed={!!answers[section + '-' + i]}
                onClick={() => {
                  show(false)
                  jump(i)
                }}
              >
                {i + 1}
                {answers[section + '-' + i] && <Check />}
              </button>
            ))}
          </div>
          <button
            className="primary"
            onClick={() => {
              jump(0)
              show(false)
              change(section + 1)
              const duration = seconds[section + 1] ?? 0
              tick(duration)
              until(Date.now() + duration * 1000)
            }}
          >
            {section + 1 === tests.length
              ? 'Finish paper'
              : 'Submit & continue'}{' '}
            <ArrowRight />
          </button>
        </>
      ) : (
        <div key={key}>
          <small>
            Question {index + 1} of {list.length}
          </small>
          {q.passage && (
            <p className="partner" lang="ja">
              {q.passage}
            </p>
          )}
          {q.sound && <AudioButton text={q.sound} label="Play question" />}
          <h2>{q.prompt}</h2>
          <Answers
            q={q}
            value={answers[key]}
            set={(a) => {
              if (!timed || Date.now() < deadline) set({ ...answers, [key]: a })
            }}
          />
          {!timed && answers[key] && <Feedback q={q} value={answers[key]} />}
          <div className="between">
            <button disabled={!index} onClick={() => jump(index - 1)}>
              Back
            </button>
            <button
              className="primary"
              onClick={() => {
                if (index + 1 === list.length) {
                  stop()
                  show(true)
                  window.scrollTo(0, 0)
                } else jump(index + 1)
              }}
            >
              {index + 1 === list.length
                ? 'Review section'
                : answers[key]
                  ? 'Next'
                  : 'Skip'}{' '}
              <ArrowRight />
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
function Papers() {
  const audio = useApp((s) => s.p.prefs.audio)
  const [paper, choose] = useState(0),
    [timed, mode] = useState(false),
    [withAudio, include] = useState(audio)
  const [config, start] = useState<Config>()
  if (config)
    return (
      <Exam
        config={config}
        exit={() => {
          stop()
          start(undefined)
          window.scrollTo(0, 0)
        }}
      />
    )
  return (
    <>
      <Link className="textlink" to="/practice">
        <ArrowLeft />
        Practice
      </Link>
      <section className="panel field-task">
        <span className="eyebrow">JLPT N5 · Unofficial</span>
        <h1>Practice papers</h1>
        <p>
          Five original sets based on Manabu lessons. Practise at your own pace
          or try the N5 section timings. These papers use English prompts and
          allow replay.
        </p>
        <div className="field-tabs">
          {[0, 1, 2, 3, 4].map((n) => (
            <button
              aria-pressed={n === paper}
              key={n}
              onClick={() => choose(n)}
            >
              Paper {n + 1}
            </button>
          ))}
        </div>
        <div className="field-tabs">
          <button aria-pressed={!timed} onClick={() => mode(false)}>
            Study with explanations
          </button>
          <button aria-pressed={timed} onClick={() => mode(true)}>
            <Clock />
            Timed
          </button>
        </div>
        {sections.slice(0, withAudio ? 3 : 2).map((label, i) => (
          <div key={label} className="between exam-line">
            <strong>{label}</strong>
            <small>
              {[25, 22, 15][i]} questions{' '}
              {timed ? ' · ' + seconds[i] / 60 + ' min' : ''}
            </small>
          </div>
        ))}
        {audio ? (
          <label className="row">
            <input
              type="checkbox"
              checked={withAudio}
              onChange={(e) => include(e.target.checked)}
            />{' '}
            Include listening
          </label>
        ) : (
          <Link className="textlink" to="/settings">
            Enable audio for listening
          </Link>
        )}
        {withAudio && (
          <div className="between">
            <small>Check your sound first</small>
            <AudioButton
              text="にほんごをべんきょうしています。"
              label="Test audio"
            />
          </div>
        )}
        <p>
          {timed
            ? 'The timer continues when you switch tabs. Answers appear after the final section.'
            : 'Check an explanation after each answer.'}{' '}
          Leaving the page clears this attempt.
        </p>
        <button
          className="primary"
          onClick={() => {
            stop()
            start({ paper, timed, withAudio })
            window.scrollTo(0, 0)
          }}
        >
          Start paper {paper + 1} <ArrowRight />
        </button>
      </section>
    </>
  )
}
export default function Field() {
  const { id } = useParams(),
    { pathname } = useLocation()
  const dialogue = pathname.startsWith('/talk'),
    idx = Number(id)
  return (
    <section className="field-room">
      {pathname === '/exam' ? (
        <Papers />
      ) : (dialogue ? talks : stories)[idx] ? (
        <Exercise id={idx} dialogue={dialogue} />
      ) : (
        <Shelf dialogue={dialogue} />
      )}
    </section>
  )
}
