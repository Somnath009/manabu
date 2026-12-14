import { spellings } from '../content/spellings'
import { Sentence } from '../components/Sentence'
import { PictureLink } from '../components/PictureLink'
import { Watch } from './Videos'
import { Pronunciation, WordHunt } from '../components/Pronunciation'
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom'
import { useState } from 'react'
import {
  ArrowRight,
  X,
  Grid3x3,
  Headphones,
  PenLine,
  BookOpen,
  CircleCheck,
} from 'lucide-react'
import { type Item, lessons, keyOf, findItem } from '../content/course'
import { steps, PASS_RATE, type Cursor } from '../engine/memory'
import { useApp } from '../engine/store'
import { AudioButton } from '../components/Audio'
import { Studio } from '../components/Studio'
import { Logo } from '../components/Shared'
import { shuffle } from '../engine/deck'
export function Study({
  item,
  apply = false,
}: {
  item: Item
  apply?: boolean
}) {
  const { romaji, furigana } = useApp((s) => s.p.prefs)
  return (
    <div className="study">
      <div lang="ja" className={apply || !item.strokes ? 'word' : 'glyph'}>
        {item.kanji && !item.kanji.on ? (
          apply ? (
            <Sentence text={item.example} />
          ) : (
            item.front
          )
        ) : item.kanji && furigana ? (
          <>
            <ruby>
              {item.front}
              <rt>{item.reading}</rt>
            </ruby>
            {apply ? item.example.slice(1) : ''}
          </>
        ) : apply ? (
          item.example
        ) : item.parts && item.parts.length > 1 ? (
          item.parts.map((part, n) => (
            <span className="part" key={n}>
              {part}
            </span>
          ))
        ) : (
          item.front
        )}
      </div>
      {apply ? (
        <>
          <h2>{item.meaning}</h2>
          <AudioButton text={item.speech ?? item.example} />
          {!item.kanji && <WordHunt item={item} />}
        </>
      ) : (
        <>
          <h2>
            {item.strokes && !item.kanji && !romaji ? (
              <details>
                <summary>Show reading</summary>
                {item.answer}
              </details>
            ) : (
              item.answer
            )}
          </h2>
          {item.kanji?.on && !furigana && <p lang="ja">{item.reading}</p>}
          {item.id.startsWith('word-') &&
            (item.spelling || spellings[item.front]) && (
              <p lang="ja" className="written-form">
                {item.spelling || spellings[item.front]}
              </p>
            )}
          {(!item.kanji || item.kanji.on) && (
            <AudioButton text={item.reading} />
          )}
          <Pronunciation item={item} />
          {(item.kanji || item.id.startsWith('word-')) && (
            <PictureLink
              spelling={item.spelling}
              front={item.front}
              kanji={!!item.kanji}
            />
          )}
          {(item.strokes && (!item.kanji || item.kanji.on)) || item.parts ? (
            <p className="memory-note">
              {item.strokes ? 'Memory cue · ' : ''}
              {item.note}
            </p>
          ) : null}
          {item.kanji && (
            <div className="compound">
              {item.kanji.on && (
                <>
                  <p>Radical · {item.front} (the whole character)</p>
                  <p>
                    Kun reading · {item.reading}　 On reading · {item.kanji.on}
                  </p>
                </>
              )}
              <b>
                {item.kanji.compound} ({item.kanji.kana}) · {item.kanji.gloss}
              </b>
              <AudioButton text={item.kanji.kana} compact={!!item.kanji.on} />
            </div>
          )}
          {item.strokes ? (
            <small>
              {item.strokes} {item.strokes === 1 ? 'stroke' : 'strokes'}
            </small>
          ) : (
            <div className="flash-example">
              <div>
                <Sentence text={item.example} />
                <small>{item.meaning}</small>
              </div>
              <AudioButton
                text={item.example}
                label={'Hear ' + item.example}
                compact
              />
            </div>
          )}
        </>
      )}
    </div>
  )
}
export function Quiz({
  item,
  pool,
  reverse,
  count = 4,
  onAnswer,
}: {
  item: Item
  pool: Item[]
  count?: number
  reverse: boolean
  onAnswer: (ok: boolean) => void
}) {
  const label = (i: Item) => (reverse ? i.front : i.answer)
  const prompt = reverse
    ? (item.kanji
        ? 'Which character means'
        : item.strokes
          ? 'Which character reads'
          : 'Which written form matches') +
      ' “' +
      item.answer +
      '”?'
    : item.strokes && !item.kanji
      ? 'How do you read this?'
      : item.parts && item.parts.length === 1
        ? 'Choose the matching reading or meaning.'
        : 'What does this mean?'
  const [choices] = useState(() =>
    shuffle([
      item,
      ...shuffle(pool.filter((i) => label(i) !== label(item))).slice(
        0,
        count - 1,
      ),
    ]),
  )
  const [selected, set] = useState<Item>()
  return (
    <>
      <h2>{prompt}</h2>
      {!reverse && (
        <div className={item.strokes ? 'glyph' : 'word'} lang="ja">
          {item.front}
        </div>
      )}
      <div className="choices">
        {choices.map((i) => (
          <button
            key={i.id}
            disabled={!!selected}
            className={
              selected && (item === i ? 'right' : i === selected ? 'wrong' : '')
            }
            onClick={() => set(i)}
          >
            {label(i)}
          </button>
        ))}
      </div>
      {selected && (
        <>
          <p role="status">
            {selected === item
              ? 'Correct!'
              : selected.front + ' → ' + selected.answer + '.'}{' '}
            {item.front} → {item.answer}. {item.note}
          </p>
          <button
            className="primary"
            onClick={() => onAnswer(selected === item)}
          >
            Continue <ArrowRight />
          </button>
        </>
      )}
    </>
  )
}
export default function LessonPage() {
  const { course, lesson } = useParams(),
    [params] = useSearchParams()
  const [c, setCursor] = useState<Cursor>({
      step: 0,
      test: params.has('test'),
      missed: [],
    }),
    [result, setResult] = useState<Cursor>()
  const [retryIds, retry] = useState<string[]>()
  const l = lessons.find((l) => l.course === course && l.slug === lesson)
  if (!l) return <Navigate to="/learn" replace />
  const k = keyOf(l)
  const plan = retryIds
    ? steps(l.items, true).filter(({ item }) => retryIds.includes(item.id))
    : steps(l.items, c.test)
  const total = retryIds?.length ?? l.items.length
  const { item, type } = plan[c.step]
  const assessing = type === 'recognition' || type === 'recall'
  const position = l.items.indexOf(item)
  function jump(step: number) {
    setCursor({ ...c, step, missed: [] })
    window.scrollTo(0, 0)
  }
  function study(index: number, view = 'discover') {
    retry(undefined)
    const newPlan = steps(l!.items)
    const step = newPlan.findIndex(
      (s) => s.item === l!.items[index] && s.type === view,
    )
    setCursor({ step: Math.max(step, 0), test: false, missed: [] })
    window.scrollTo(0, 0)
  }
  function go(ok?: boolean) {
    const next = {
      ...c,
      step: c.step + 1,
      missed: ok === false ? [...c.missed, item.id] : c.missed,
    }
    if (next.step === plan.length) {
      setResult(next)
    } else setCursor(next)
    window.scrollTo(0, 0)
  }
  const nextUnit = lessons[lessons.indexOf(l) + 1]
  const nextLink = nextUnit ? '/learn/' + keyOf(nextUnit) : '/cafe'
  const nextTitle = nextUnit
    ? (nextUnit.course !== course
        ? nextUnit.course[0].toUpperCase() + nextUnit.course.slice(1) + ' · '
        : '') + nextUnit.title
    : 'Conversation Café'
  const passed = !!result && (total - result.missed.length) / total >= PASS_RATE
  return (
    <main className="focused learning">
      <header>
        <Logo />
        <Link to="/">
          Exit lesson <X />
        </Link>
      </header>
      <div className="lesson">
        <div className="between">
          <Link className="textlink" to={'/learn?course=' + course}>
            ← {course} · {l.title}
          </Link>
          {['hiragana', 'katakana', 'kanji'].includes(l.course) && (
            <Link className="textlink" to={'/charts?course=' + l.course}>
              <Grid3x3 /> Chart
            </Link>
          )}
          <small>
            {result ? plan.length : c.step + 1} / {plan.length}
          </small>
        </div>
        <progress value={result ? plan.length : c.step + 1} max={plan.length} />
        {!result && !assessing && (
          <div className="focus-tools">
            {!c.test && (
              <div className="step-select">
                {l.items.map((i, n) => (
                  <button
                    aria-label={'Study ' + i.front}
                    lang="ja"
                    key={i.id}
                    aria-pressed={i === item}
                    onClick={() => study(n)}
                  >
                    {i.strokes ? i.front : n + 1}
                  </button>
                ))}
              </div>
            )}
            <div className="row center">
              {!c.test && (
                <>
                  <button
                    aria-pressed={type === 'discover'}
                    onClick={() => study(position)}
                  >
                    <Headphones />
                    Learn
                  </button>
                  {item.strokes && (
                    <>
                      <button
                        aria-pressed={type === 'write'}
                        onClick={() => study(position, 'write')}
                      >
                        <PenLine />
                        Write
                      </button>
                      <button
                        aria-pressed={type === 'apply'}
                        onClick={() => study(position, 'apply')}
                      >
                        <BookOpen />
                        Read
                      </button>
                    </>
                  )}
                </>
              )}
              <button
                aria-pressed={type === 'recognition' || type === 'recall'}
                onClick={() => jump(plan.length - l.items.length)}
              >
                <CircleCheck />
                Quiz
              </button>
            </div>
          </div>
        )}
        <section
          className={'panel focus ' + type}
          key={result ? 'result' : c.step}
        >
          {result ? (
            <>
              <div className="eyebrow">Lesson summary</div>
              <h1>
                {!passed
                  ? 'Keep practising'
                  : retryIds
                    ? 'Review complete'
                    : result.missed.length
                      ? 'Unit complete'
                      : 'よくできました！'}
              </h1>
              <p>
                {total - result.missed.length} of {total} correct
                {!!result.missed.length &&
                  (passed
                    ? ' · Passed. Review the missed answers below.'
                    : ' · Try the missed answers again when you’re ready.')}
              </p>
              {result.missed.map((id) => (
                <p key={id}>
                  {findItem(id).front} → {findItem(id).answer} ·{' '}
                  {findItem(id).note}
                </p>
              ))}
              <div className="row center">
                {!!result.missed.length && (
                  <button
                    onClick={() => {
                      retry(result.missed)
                      setResult(undefined)
                      setCursor({ step: 0, missed: [], test: true })
                    }}
                  >
                    Retry missed ({result.missed.length})
                  </button>
                )}
                <Link className="textlink" to={'/practice?unit=' + k}>
                  Practise this lesson
                </Link>
                <Link className="primary" to={nextLink}>
                  Next · {nextTitle}
                  <ArrowRight />
                </Link>
              </div>
            </>
          ) : (
            <>
              {type !== 'discover' && (
                <div className="eyebrow">
                  {type === 'apply'
                    ? 'In a word'
                    : type === 'write'
                      ? 'Write · ' + item.answer
                      : 'Quick check · ' +
                        (retryIds ? c.step + 1 : position + 1) +
                        ' of ' +
                        total}
                </div>
              )}
              {(c.step === 0 || course === 'grammar') &&
                type === 'discover' && <>{!item.strokes && <p>{l.goal}</p>}</>}
              {['recognition', 'recall'].includes(type) ? (
                <Quiz
                  pool={l.items}
                  item={item}
                  reverse={type === 'recall'}
                  onAnswer={go}
                />
              ) : (
                <>
                  {type === 'write' ? (
                    <Studio item={item} />
                  ) : (
                    <Study item={item} apply={type === 'apply'} />
                  )}
                  <div className="row center next-buttons">
                    {type === 'discover' && item.strokes && (
                      <button onClick={() => go()}>
                        <PenLine />
                        Practise writing
                      </button>
                    )}
                    <button
                      className="primary"
                      onClick={() =>
                        type === 'discover' && item.strokes
                          ? jump(c.step + 3)
                          : go()
                      }
                    >
                      {type === 'discover' && item.strokes
                        ? position === l.items.length - 1
                          ? 'Try the quiz'
                          : 'Next · ' + l.items[position + 1].front
                        : 'Continue'}{' '}
                      <ArrowRight />
                    </button>
                  </div>
                  {type === 'write' && (
                    <small>
                      Optional · Try tracing, then write from memory.
                    </small>
                  )}
                </>
              )}
              {c.step > 0 && type !== 'recognition' && type !== 'recall' && (
                <button className="bare" onClick={() => jump(c.step - 1)}>
                  Back
                </button>
              )}
            </>
          )}
        </section>
        {!result && (
          <>
            {assessing && (
              <Link
                className="textlink study-again"
                to={'/learn/' + k + '?study=1'}
                onClick={() => study(0)}
              >
                Review lesson
              </Link>
            )}
            <Watch unit={l} />
            <div className="between free-route">
              <Link className="textlink" to={'/practice?unit=' + k}>
                Practise this lesson
              </Link>
              {k === 'hiragana/vowels' && !assessing && (
                <Link className="textlink" to="/learn?course=hiragana#try-it">
                  One sentence, three scripts
                </Link>
              )}
              <Link className="textlink" to={nextLink}>
                Skip to {nextTitle} <ArrowRight />
              </Link>
            </div>
          </>
        )}
      </div>
    </main>
  )
}
