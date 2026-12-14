import { useApp, pref } from '../engine/store'
import { PictureLink } from '../components/PictureLink'
import { useRef, useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  Maximize2,
  Lightbulb,
  Play,
  Square,
  Volume2,
  MousePointer2,
  ListChecks,
  Minimize2,
  Eye,
  EyeOff,
  Shuffle,
  Printer,
  ChevronLeft,
  ChevronRight,
  X,
  Check,
  ArrowUpRight,
  Layers,
  PenLine,
} from 'lucide-react'
import { z } from 'zod'
import {
  characters,
  scripts,
  sets,
  kanjiSets,
  completeRow,
  type Entry,
} from '../content/reference'
import { findItem } from '../content/course'
import { dailyDeck, reshuffle, shuffle } from '../engine/deck'
import {
  SpeedControl,
  paceWait,
  AudioButton,
  AudioStatus,
  pronounce,
  stop,
} from '../components/Audio'
import { Studio } from '../components/Studio'
const dictionary = z.object({
  kanji: z.string(),
  meanings: z.array(z.string()),
  kun_readings: z.array(z.string()),
  on_readings: z.array(z.string()),
  stroke_count: z.number().int().positive().max(64),
})
const cache = new Map<string, z.infer<typeof dictionary>>()
function KanjiDetails({ entry }: { entry: Entry }) {
  const audio = useApp((s) => s.p.prefs.audio)
  const [data, set] = useState(cache.get(entry.front))
  const [error, fail] = useState(false),
    [writing, write] = useState(false)
  useEffect(() => {
    if (cache.has(entry.front)) return
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 7000)
    fetch('https://kanjiapi.dev/v1/kanji/' + encodeURIComponent(entry.front), {
      signal: controller.signal,
    })
      .then((r) => r.json())
      .then((raw) => {
        const result = dictionary.parse(raw)
        if (result.kanji !== entry.front) throw Error()
        cache.set(entry.front, result)
        set(result)
      })
      .catch(() => fail(true))
      .finally(() => clearTimeout(timer))
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [entry.front])
  return (
    <>
      <h3>{data?.meanings.slice(0, 4).join(' · ') || entry.answer}</h3>
      {entry.reading && (
        <div className="row center">
          Example sound · {entry.reading}
          <AudioButton text={entry.reading} compact />
        </div>
      )}
      {data ? (
        <>
          <div className="reading-block">
            {[
              ['Kun', data.kun_readings],
              ['On', data.on_readings],
            ].map(
              ([title, readings]) =>
                Array.isArray(readings) &&
                !!readings.length && (
                  <div className="row center" key={String(title)}>
                    <small>{title}</small>
                    {readings.slice(0, 6).map((reading) =>
                      audio ? (
                        <button
                          key={reading}
                          onClick={() =>
                            pronounce(reading.replace(/[.\-]/g, ''))
                          }
                        >
                          {reading}
                        </button>
                      ) : (
                        <span key={reading} lang="ja">
                          {reading}
                        </span>
                      ),
                    )}
                  </div>
                ),
            )}
          </div>
          <button onClick={() => write(!writing)}>
            <PenLine />
            {writing
              ? 'Close writing pad'
              : 'Write · ' + data.stroke_count + ' strokes'}
          </button>
          {writing && (
            <Studio
              externalSpeed
              item={{
                ...entry,
                strokes: data.stroke_count,
                id: entry.id ?? '',
                example: '',
                meaning: '',
                note: '',
              }}
            />
          )}
          <small>
            Readings · Kanji API / EDRDG ·{' '}
            <a
              href="https://creativecommons.org/licenses/by-sa/4.0/"
              target="_blank"
              rel="noreferrer"
            >
              CC BY-SA 4.0
            </a>
          </small>
        </>
      ) : (
        <p>
          {error
            ? 'Connect to load dictionary readings and stroke counts.'
            : 'Looking up readings…'}
        </p>
      )}
      <a
        className="textlink"
        href={
          'https://jisho.org/search/' +
          encodeURIComponent(entry.front + ' #kanji')
        }
        target="_blank"
        rel="noreferrer"
      >
        See words in Jisho <ArrowUpRight />
      </a>
    </>
  )
}
function Cards({
  items,
  initial,
  isKanji,
  close,
  drill,
}: {
  items: Entry[]
  initial: number
  isKanji: boolean
  close: () => void
  drill: boolean
}) {
  const romaji = useApp((s) => s.p.prefs.romaji)
  const [deck, replace] = useState(items),
    [pos, set] = useState(initial),
    [show, reveal] = useState(!drill),
    [missed, mark] = useState<Entry[]>([])
  const entry = deck[pos],
    item = entry?.id ? findItem(entry.id) : undefined
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    dialog.current?.showModal()
    return () => stop()
  }, [])
  function move(n: number) {
    stop()
    dialog.current?.scrollTo(0, 0)
    set(n)
    reveal(!drill)
  }
  function grade(ok: boolean) {
    if (!ok) mark([...missed, entry])
    move(pos + 1)
  }
  return (
    <dialog
      ref={dialog}
      aria-label="Character study"
      onCancel={close}
      className="flash"
    >
      <AudioStatus />
      <div className="between flash-head">
        <small>
          <Layers />
          {drill ? 'Flashcards' : 'Character'} ·{' '}
          {Math.min(pos + 1, deck.length)} / {deck.length}
        </small>
        {drill && deck.length - pos > 1 && (
          <button
            className="bare remix"
            aria-label="Shuffle remaining cards"
            title="Cards shuffle daily. Shuffle remaining cards now"
            onClick={() => {
              replace([
                ...deck.slice(0, pos),
                ...reshuffle(deck.slice(pos), entry),
              ])
              move(pos)
            }}
          >
            <Shuffle />
          </button>
        )}
        <button className="bare" aria-label="Close" onClick={close}>
          <X />
        </button>
      </div>
      {entry ? (
        <>
          <progress
            className="deck-progress"
            aria-label="Position in deck"
            max={deck.length}
            value={pos + 1}
          />
          <div className="flash-glyph" lang="ja">
            {entry.front}
          </div>
          {show ? (
            <div key={entry.front} className="flash-facts">
              {isKanji ? (
                <>
                  <div className="between kanji-sound">
                    <small>Kanji readings</small>
                    <SpeedControl />
                  </div>
                  <PictureLink front={entry.front} kanji />
                  <KanjiDetails entry={entry} />
                </>
              ) : (
                <div className="flash-sound">
                  {romaji || drill ? (
                    <h2>{entry.answer}</h2>
                  ) : (
                    <details key={entry.front}>
                      <summary>Show reading</summary>
                      {entry.answer}
                    </details>
                  )}
                  <AudioButton text={entry.reading} />
                </div>
              )}
              {item && (
                <>
                  <p className="flash-note">
                    <Lightbulb />
                    {item.note}
                  </p>
                  <div className="flash-example">
                    <div>
                      <b lang="ja">{item.example}</b>
                      <small>{item.meaning}</small>
                    </div>
                    <AudioButton
                      text={item.speech ?? item.example}
                      label={'Hear ' + item.example}
                      compact
                    />
                  </div>
                  <Link className="textlink" to={'/write?item=' + item.id}>
                    <PenLine />
                    Practise writing
                  </Link>
                </>
              )}
            </div>
          ) : (
            <button className="primary" onClick={() => reveal(true)}>
              Reveal answer
            </button>
          )}
          {drill ? (
            show && (
              <div className="between tools">
                <button onClick={() => grade(false)}>Review again</button>
                <button className="primary" onClick={() => grade(true)}>
                  <Check />
                  Knew it
                </button>
              </div>
            )
          ) : (
            <div className="between tools">
              <button
                onClick={() => move((pos + deck.length - 1) % deck.length)}
              >
                <ChevronLeft />
                Previous
              </button>
              <button onClick={() => move((pos + 1) % deck.length)}>
                Next
                <ChevronRight />
              </button>
            </div>
          )}
        </>
      ) : (
        <>
          <h2>Round complete</h2>
          <p>
            You knew {deck.length - missed.length} of {deck.length} cards.
          </p>
          <button
            className="primary"
            onClick={() => {
              replace(
                missed.length ? shuffle(missed) : reshuffle(items, deck[0]),
              )
              mark([])
              move(0)
            }}
          >
            {missed.length ? 'Repeat missed cards' : 'Shuffle again'}
          </button>
        </>
      )}
    </dialog>
  )
}
export default function Charts() {
  const [query] = useSearchParams()
  const index = Math.max(
    0,
    scripts.findIndex((s) => s.toLowerCase() === query.get('course')),
  )
  const [script, pick] = useState(index),
    [set, select] = useState(0),
    [full, toggle] = useState(false)
  const { audio, romaji } = useApp((s) => s.p.prefs)
  const hidden = !romaji
  const [chosen, choose] = useState<string[]>([]),
    [filter, search] = useState(''),
    [modal, open] = useState<{
      items: Entry[]
      initial: number
      drill: boolean
    }>()
  const [mode, change] = useState(index === 2 || !audio ? 'Details' : 'Listen')
  const [playing, highlight] = useState('')
  const [sequencing, sequence] = useState(false)
  const run = useRef(0)
  function halt() {
    run.current++
    sequence(false)
    highlight('')
    stop()
  }
  async function listen(list: Entry[]) {
    halt()
    const id = run.current
    sequence(list.length > 1)
    for (const [index, item] of list.entries()) {
      if (id !== run.current) return
      highlight(item.front)
      if (!(await pronounce(item.reading)) || id !== run.current) break
      if (index + 1 < list.length) await paceWait(650)
    }
    if (id === run.current) halt()
  }
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!sequencing || !playing) return
    const tile = root.current?.querySelector('.ringing')
    if (!tile) return
    const bounds = tile.getBoundingClientRect()
    const bar = root.current
      ?.querySelector('.play-strip')
      ?.getBoundingClientRect()
    const header = root.current?.classList.contains('cinema')
      ? 0
      : (document.querySelector('header')?.getBoundingClientRect().bottom ?? 0)
    if (
      bounds.top < header + 8 ||
      bounds.bottom > (bar?.top ?? window.innerHeight) - 8
    )
      tile.scrollIntoView({ block: 'center', inline: 'nearest' })
  }, [playing, sequencing])
  const isKanji = script === 2
  const rows = characters(script, set),
    entries = rows.flat(),
    all = entries.filter(
      (i) =>
        !filter ||
        [i.front, i.answer, i.reading].some((s) =>
          s.includes(filter.trim().toLowerCase()),
        ),
    )
  const selected = entries.filter((i) => chosen.includes(i.front))
  const pool = selected.length ? selected : all
  const [page, go] = useState(0),
    [showAll, seeAll] = useState(false)
  const size = 100
  const visible =
    isKanji && !showAll ? all.slice(page * size, page * size + size) : all
  function reset() {
    go(0)
    search('')
    choose([])
    halt()
  }
  useEffect(() => {
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !modal) toggle(false)
    }
    const sync = () => {
      if (!document.fullscreenElement) toggle(false)
    }
    document.addEventListener('keydown', esc)
    document.addEventListener('fullscreenchange', sync)
    return () => {
      run.current++
      stop()
      document.removeEventListener('keydown', esc)
      document.removeEventListener('fullscreenchange', sync)
    }
  }, [modal])
  function enlarge() {
    toggle(!full)
    if (full && document.fullscreenElement)
      document.exitFullscreen().catch(() => {})
    else if (!full) root.current?.requestFullscreen?.().catch(() => {})
  }
  function mark(keys: string[]) {
    const values = new Set(chosen),
      remove = keys.every((c) => values.has(c))
    keys.forEach((k) => (remove ? values.delete(k) : values.add(k)))
    choose([...values])
  }
  function cell(i: Entry | null, k: number) {
    if (!i)
      return <span aria-hidden="true" className="rest" key={'empty' + k} />
    return (
      <button
        key={i.front}
        aria-pressed={chosen.includes(i.front)}
        className={'tile' + (playing === i.front ? ' ringing' : '')}
        title={i.front}
        onClick={() => {
          if (mode === 'Listen' && !isKanji) return void listen([i])
          halt()
          if (mode === 'Select') mark([i.front])
          else open({ items: all, initial: all.indexOf(i), drill: false })
        }}
      >
        <span lang="ja">{i.front}</span>
        {!hidden && !isKanji && <small>{i.answer}</small>}
        {playing === i.front ? (
          <Volume2 />
        ) : (
          chosen.includes(i.front) && <Check />
        )}
      </button>
    )
  }
  const groups = isKanji
    ? []
    : set === 3
      ? [rows.slice(0, 10), rows.slice(10, 15), rows.slice(15)]
      : [rows]
  return (
    <div ref={root} className={'chart-room' + (full ? ' cinema' : '')}>
      <div className="chart-box">
        {full && <AudioStatus />}
        <div className="sheet-title">
          <h1>Character charts</h1>
          <div className="row">
            <button
              className="bare"
              title="Print chart"
              aria-label="Print chart"
              onClick={() => window.print()}
            >
              <Printer />
            </button>
            <button
              className="bare"
              aria-label={full ? 'Exit full screen' : 'Full screen'}
              onClick={enlarge}
            >
              {full ? <Minimize2 /> : <Maximize2 />}
              <span>{full ? 'Exit' : 'Full screen'}</span>
            </button>
          </div>
        </div>
        <div className="script-line">
          <div className="scripts">
            {scripts.map((s, n) => (
              <button
                className="bare"
                key={s}
                aria-label={s}
                aria-pressed={script === n}
                onClick={() => {
                  if (script === n) return
                  reset()
                  pick(n)
                  select(0)
                  change(n === 2 || !audio ? 'Details' : 'Listen')
                }}
              >
                <span lang="ja">{['あ', 'ア', '字'][n]}</span>
                {s}
              </button>
            ))}
          </div>
          <select
            aria-label="Character group"
            value={set}
            onChange={(e) => {
              reset()
              select(+e.target.value)
            }}
          >
            {(isKanji ? kanjiSets : sets).map((s, n) => (
              <option key={s} value={n}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div className="sheet-tools">
          <div className="chart-modes">
            <div className="interactions" role="group" aria-label="Tap action">
              {(['Listen', 'Details', 'Select'] as const)
                .filter((m) => (audio && !isKanji) || m !== 'Listen')
                .map((m) => {
                  const Icon =
                    m === 'Listen'
                      ? Volume2
                      : m === 'Details'
                        ? MousePointer2
                        : ListChecks
                  return (
                    <button
                      key={m}
                      className="bare"
                      aria-pressed={mode === m}
                      onClick={() => {
                        halt()
                        change(m)
                      }}
                    >
                      <Icon />
                      {m}
                    </button>
                  )
                })}
            </div>
            {!isKanji && audio && <SpeedControl />}
          </div>
          {!isKanji ? (
            <>
              <button className="bare" onClick={() => pref({ romaji: hidden })}>
                {hidden ? <Eye /> : <EyeOff />}
                {hidden ? 'Show' : 'Hide'} romaji
              </button>
              {audio && (
                <button
                  className="bare play-series"
                  onClick={() => (sequencing ? halt() : listen(pool))}
                >
                  {sequencing ? <Square /> : <Play />}
                  {sequencing
                    ? 'Stop'
                    : chosen.length
                      ? 'Play selected'
                      : 'Play all'}
                </button>
              )}
            </>
          ) : (
            <input
              type="search"
              value={filter}
              placeholder="Find a kanji"
              aria-label="Find a kanji"
              onChange={(e) => {
                go(0)
                search(e.target.value)
              }}
            />
          )}
          {!!chosen.length && (
            <button
              className="bare clear-selection"
              onClick={() => {
                halt()
                choose([])
              }}
            >
              Clear ({chosen.length})
            </button>
          )}
          <button
            className="primary"
            title="Open today’s shuffle"
            disabled={!pool.length}
            onClick={() => {
              halt()
              open({
                items: dailyDeck(pool, (e) => e.front),
                initial: 0,
                drill: true,
              })
            }}
          >
            {chosen.length ? <Layers /> : <Shuffle />}Flashcards · {pool.length}
          </button>
        </div>
        {isKanji ? (
          <>
            <div className="between kanji-info">
              <small>
                {set >= 8 ? 'Suggested study picks · Unofficial' : 'Jōyō kanji'}{' '}
                · {all.length.toLocaleString('en-US')} characters
              </small>
              <div className="row">
                {all.length > size && (
                  <button
                    onClick={() => {
                      seeAll(!showAll)
                      go(0)
                    }}
                  >
                    {showAll ? 'Use pages' : 'Show all'}
                  </button>
                )}
                {!showAll && (
                  <>
                    <button
                      title="Previous page"
                      disabled={!page}
                      onClick={() => go(page - 1)}
                    >
                      <ChevronLeft />
                    </button>
                    {page + 1} / {Math.max(1, Math.ceil(all.length / size))}
                    <button
                      title="Next page"
                      disabled={(page + 1) * size >= all.length}
                      onClick={() => go(page + 1)}
                    >
                      <ChevronRight />
                    </button>
                  </>
                )}
              </div>
            </div>
            <div className="ideographs">{visible.map(cell)}</div>
            {!all.length && <p>No match in this group. Try All grades.</p>}
          </>
        ) : (
          groups.map((group, n) => {
            const columns = group.flatMap((row) =>
              row[0].answer === 'wa' ? [row.slice(0, 2), row.slice(2)] : [row],
            )
            return (
              <section
                key={n}
                className={
                  'syllabary' +
                  (group[0][0].group === 'yoon' ? ' blends' : '') +
                  (columns.length === 5 ? ' voiced' : '')
                }
              >
                {groups.length > 1 && <h3>{sets[n]}</h3>}
                <div className="sound-grid">
                  {columns.map((row) => {
                    const start = row[0].answer
                    const nasal = start === 'n'
                    const label = hidden
                      ? row[0].front
                      : nasal
                        ? '–N'
                        : start === 'a'
                          ? 'A'
                          : start.slice(0, -1).toUpperCase()
                    const pressed = row.every((i) => chosen.includes(i.front))
                    return (
                      <div
                        key={start}
                        className={'series' + (nasal ? ' nasal' : '')}
                      >
                        <button
                          className="mark-row"
                          aria-label={
                            'Select ' + (hidden ? row[0].front : start) + ' row'
                          }
                          title={
                            'Select ' + (hidden ? row[0].front : start) + ' row'
                          }
                          aria-pressed={pressed}
                          onClick={() => {
                            halt()
                            mark(row.map((i) => i.front))
                          }}
                        >
                          {pressed ? <Check /> : label}
                        </button>
                        {completeRow(row).slice(0, 5).map(cell)}
                        {nasal && (
                          <div
                            className="column-seal"
                            aria-hidden="true"
                            lang="ja"
                          >
                            <span>
                              {script === 1 ? 'カタカナ' : 'ひらがな'}
                            </span>
                            <b>学</b>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </section>
            )
          })
        )}
        <small className="chart-hint">
          {isKanji
            ? 'Choose a character for readings and writing. Dictionary lookups need internet.'
            : (mode === 'Listen'
                ? 'Tap a character to hear it.'
                : mode === 'Details'
                  ? 'Tap a character for examples and writing.'
                  : 'Choose characters to build a flashcard deck.') +
              ' Tap a heading to select the whole group.'}
        </small>
        {sequencing && (
          <div className="play-strip" role="group" aria-label="Chart playback">
            <Volume2 />
            <b lang="ja">{playing}</b>
            <small>
              {pool.findIndex((item) => item.front === playing) + 1} /{' '}
              {pool.length}
            </small>
            <SpeedControl />
            <button className="bare" aria-label="Stop playback" onClick={halt}>
              <Square />
              Stop
            </button>
          </div>
        )}
        {modal && (
          <Cards {...modal} close={() => open(undefined)} isKanji={isKanji} />
        )}
      </div>
    </div>
  )
}
