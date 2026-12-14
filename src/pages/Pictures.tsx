import { useApp } from '../engine/store'
import { SenseNote } from '../components/PictureLink'
import { pictureMatches } from '../engine/search'
import { Sentence } from '../components/Sentence'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  ArrowRight,
  ArrowLeft,
  ArrowUpRight,
  Shuffle,
  BookOpen,
  RotateCcw,
  Images,
  CalendarDays,
} from 'lucide-react'
import { AudioButton, SpeedControl, stop } from '../components/Audio'
import { dailyDeck, reshuffle, shuffle } from '../engine/deck'
import { books, pictures, asset, type Picture } from '../content/pictures'

function Details({ p }: { p: Picture }) {
  const guide = books[p.book]
  return (
    <div className="picture-answer" aria-live="polite">
      <div className="word-line">
        <div>
          <strong lang="ja">{p.word}</strong>
          {p.word !== p.reading && <span lang="ja">{p.reading}</span>}
        </div>
        <AudioButton compact text={p.reading} label="Hear the word" />
      </div>
      <h3>{p.meaning}</h3>
      <div className="flash-example">
        <div>
          <Sentence text={p.example} />
          <small>{p.translation}</small>
        </div>
        <AudioButton compact text={p.example} label="Hear the sentence" />
      </div>
      <SenseNote word={p.word} />
      <a
        href={asset(guide.path) + '#page=' + p.page}
        className="textlink"
        rel="noreferrer"
        target="_blank"
      >
        {guide.title} · p. {p.page} <ArrowUpRight />
      </a>
    </div>
  )
}
const modes = ['Picture first', 'Japanese first', 'Quiz'] as const
function Round({ items, first }: { items: Picture[]; first?: Picture }) {
  const audio = useApp((s) => s.p.prefs.audio)
  const [deck, replace] = useState(() => {
    const rest = first ? items.filter((p) => p !== first) : items
    const cards = dailyDeck(rest, (p) => p.id)
    return first ? [first, ...cards] : cards
  })
  const [index, set] = useState(0)
  const [mode, change] = useState<(typeof modes)[number]>(modes[0])
  const [revealed, show] = useState(false)
  const [again, mark] = useState<Picture[]>([])
  const [choice, pick] = useState<Picture>()
  const p = deck[index]
  const flipped = mode === modes[1]
  const quiz = mode === modes[2]
  const visible = revealed || !!choice
  function move(i: number) {
    stop()
    set(i)
    show(false)
    pick(undefined)
  }
  function restart(list: Picture[]) {
    replace(list)
    mark([])
    move(0)
  }
  function grade(wrong: boolean) {
    mark(
      wrong
        ? [...again.filter((c) => c !== p), p]
        : again.filter((c) => c !== p),
    )
    move(index + 1)
  }
  if (!p)
    return (
      <div className="panel focus">
        <h2>End of this set</h2>
        <p>
          {again.length
            ? 'Revisit the pictures you marked or missed.'
            : 'Try the other side of the cards, or pick a new topic.'}
        </p>
        <div className="row center">
          {!!again.length && (
            <button className="primary" onClick={() => restart(shuffle(again))}>
              Try {again.length} again
            </button>
          )}
          <button onClick={() => restart(reshuffle(items, deck[0]))}>
            <Shuffle />
            Shuffle all
          </button>
        </div>
      </div>
    )
  return (
    <div className="round">
      <div className="picture-modes">
        {modes.map((m) => (
          <button
            key={m}
            aria-pressed={m === mode}
            onClick={() => {
              change(m)
              move(index)
            }}
          >
            {m}
          </button>
        ))}
      </div>
      <section className="picture-stage">
        <div className="between">
          <small>
            {p.topic} · {index + 1} / {deck.length}
          </small>
          {audio && <SpeedControl />}
        </div>
        <div className="picture-face" key={p.id + mode}>
          <div className="picture-mat">
            {flipped && !visible ? (
              <span lang="ja">{p.word}</span>
            ) : !visible && p.face === '今' ? (
              <CalendarDays className="calendar-cue" aria-label="Calendar" />
            ) : (
              <img
                alt={visible ? p.meaning : 'Picture clue for ' + p.topic}
                src={asset(p.image)}
              />
            )}
            {p.book === 'kanji' && visible && (
              <strong lang="ja">{p.face}</strong>
            )}
          </div>
          {visible ? (
            <div>
              {choice && (
                <div role="status" className="verdict" data-ok={choice === p}>
                  {choice === p
                    ? 'Correct!'
                    : 'You chose ' +
                      choice.word +
                      ' (' +
                      choice.meaning +
                      '). Here’s the answer.'}
                </div>
              )}
              <Details p={p} />
            </div>
          ) : (
            <div className="picture-recall">
              <h2>
                {quiz
                  ? 'Which word fits?'
                  : flipped
                    ? 'What does this mean?'
                    : 'Say it in Japanese'}
              </h2>
              {!flipped && (
                <details key={p.id} className="word-clue">
                  <summary>Meaning hint</summary>
                  {p.meaning}
                </details>
              )}
              {quiz ? (
                <Choices p={p} pick={pick} />
              ) : (
                <>
                  <p>
                    {flipped
                      ? 'Read the word aloud, then check the picture.'
                      : audio
                        ? 'Try from memory or listen for a hint.'
                        : 'Try from memory or open the meaning hint.'}
                  </p>
                  <div className="row center">
                    <AudioButton compact text={p.reading} label="Hear a hint" />
                    <button className="primary" onClick={() => show(true)}>
                      Reveal answer <ArrowRight />
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
        <div className="picture-controls">
          <button
            aria-label="Previous card"
            disabled={!index}
            onClick={() => move(index - 1)}
          >
            <ArrowLeft />
          </button>
          <button
            aria-label="Shuffle this set"
            title="Cards shuffle daily. Shuffle again now"
            disabled={deck.length < 2}
            onClick={() => {
              restart(reshuffle(deck, p))
            }}
          >
            <Shuffle />
          </button>
          {visible && !quiz && (
            <button onClick={() => grade(true)}>
              <RotateCcw />
              Again
            </button>
          )}
          <button
            className={visible ? 'primary' : ''}
            onClick={() =>
              visible ? grade(!!choice && choice !== p) : move(index + 1)
            }
          >
            {!visible ? 'Skip' : quiz ? 'Next' : 'Got it'} <ArrowRight />
          </button>
        </div>
      </section>
    </div>
  )
}
function Choices({ p, pick }: { p: Picture; pick: (p: Picture) => void }) {
  const [options] = useState(() =>
    shuffle([
      p,
      ...shuffle(
        pictures.filter(
          (x) => x.book === p.book && x.topic === p.topic && x.face !== p.face,
        ),
      ).slice(0, 3),
    ]),
  )
  return (
    <div className="picture-choices">
      {options.map((o) => (
        <button lang="ja" key={o.id} onClick={() => pick(o)}>
          {o.word}
        </button>
      ))}
    </div>
  )
}
export default function Pictures() {
  const [params, set] = useSearchParams()
  const book = params.get('deck') === 'kanji' ? 'kanji' : 'vocabulary'
  const all = pictures.filter((p) => p.book === book)
  const first = all.find((p) => p.id === params.get('card'))
  const topics = [...new Set(all.map((p) => p.topic))]
  const topic =
    first?.topic || topics.find((t) => t === params.get('topic')) || ''
  const items = all.filter((p) => !topic || p.topic === topic)
  const [q, search] = useState('')
  const results = items.filter((p) => pictureMatches(p, q))
  const [browse, toggle] = useState(false)
  return (
    <section className="picture-room">
      <div className="between">
        <h1>Picture cards</h1>
        <Link to="/resources" className="textlink">
          <BookOpen />
          PDFs
        </Link>
      </div>
      <p>
        {book === 'vocabulary'
          ? 'A picture gives you a clue. Recall the word, then check it in a sentence.'
          : 'A kanji can have several readings. Read the whole word and look for the highlighted character.'}{' '}
        Cards shuffle daily.
      </p>
      <div className="picture-settings">
        <div className="row">
          {(['vocabulary', 'kanji'] as const).map((k) => (
            <button
              key={k}
              aria-pressed={book === k}
              onClick={() => set({ deck: k })}
            >
              {k === 'kanji' ? 'Kanji' : 'Vocabulary'} ·{' '}
              {pictures.filter((p) => p.book === k).length}
            </button>
          ))}
        </div>
        <select
          aria-label="Picture topic"
          value={topic}
          onChange={(e) => set({ deck: book, topic: e.target.value })}
        >
          <option value="">All topics</option>
          {topics.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
        <button aria-pressed={browse} onClick={() => toggle(!browse)}>
          <Images />
          {browse ? 'Study cards' : 'Browse'}
        </button>
      </div>
      {browse ? (
        <>
          <input
            type="search"
            aria-label="Find a picture"
            placeholder="Search by word, reading or meaning"
            value={q}
            onChange={(e) => search(e.target.value)}
          />
          <div className="picture-grid">
            {results.map((p) => (
              <button
                key={p.id}
                onClick={() => {
                  toggle(false)
                  set({ deck: book, card: p.id })
                }}
              >
                <img loading="lazy" alt="" src={asset(p.image)} />
                <b lang="ja">{p.word}</b>
                <small>{p.meaning}</small>
              </button>
            ))}
          </div>
          {!results.length && (
            <p>No matching pictures. Try another topic or a shorter search.</p>
          )}
        </>
      ) : (
        <Round
          key={book + topic + (first?.id || '')}
          items={items}
          first={first}
        />
      )}
    </section>
  )
}
