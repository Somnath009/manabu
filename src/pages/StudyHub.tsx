import { PracticePaths } from '../components/PracticePaths'
import { Introduction } from '../components/Introduction'
import { useState } from 'react'
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom'
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Printer,
  PenLine,
  MapPinned,
  CirclePlay,
  Grid3x3,
  BookOpen,
  Search,
  MessagesSquare,
} from 'lucide-react'
import { CourseIntro } from './Guides'
import { searchRank } from '../engine/search'
import { catalogue, keyOf, lessons, courseOrder } from '../content/course'
import { useApp } from '../engine/store'
import { AudioButton } from '../components/Audio'
import { Studio } from '../components/Studio'
import { Study } from './Lesson'
const courses = courseOrder
const sections: Record<string, [number, string][]> = {
  vocabulary: [
    [0, 'First words'],
    [10, 'Everyday essentials'],
    [20, 'Family and travel'],
    [30, 'Food and transport'],
    [38, 'People and languages'],
    [46, 'Places and directions'],
    [58, 'Tickets and travel'],
    [62, 'Home and furniture'],
    [70, 'School and work'],
    [80, 'Clothes and shopping'],
    [86, 'Counting and time'],
    [97, 'Calendar and weather'],
    [106, 'Food and ordering'],
    [114, 'Hobbies and health'],
    [119, 'Useful verbs'],
    [128, 'More actions'],
    [135, 'Describing things'],
    [144, 'Qualities and preferences'],
    [148, 'Everyday expressions'],
  ],
  grammar: [
    [0, 'First sentences'],
    [7, 'Places and particles'],
    [14, 'Verb forms'],
    [22, 'Adjectives and requests'],
    [29, 'Amounts and comparisons'],
    [34, 'Connecting ideas'],
  ],
  kanji: [
    [0, 'Nature and numbers'],
    [5, 'Time and directions'],
    [9, 'Descriptions and people'],
    [14, 'School and actions'],
    [19, 'Daily life'],
  ],
}
function ChapterPicker({ course }: { course: string }) {
  const ranges = sections[course]
  if (!ranges) return null
  return (
    <label className="chapter-jump">
      Jump to a topic
      <select
        aria-label="Jump to a topic"
        value=""
        onChange={(event) =>
          document
            .getElementById('unit-' + event.target.value)
            ?.scrollIntoView({ block: 'start' })
        }
      >
        <option value="" disabled>
          Choose a topic
        </option>
        {ranges.map(([n, title]) => (
          <option value={n} key={n}>
            {title}
          </option>
        ))}
      </select>
    </label>
  )
}
function useCourse() {
  const [query, set] = useSearchParams()
  const name = query.get('course') ?? ''
  return [
    courses.includes(name) ? name : courses[0],
    (course: string) => set({ course }),
  ] as const
}
const lessonSubjects = {
  hiragana: 'あ',
  katakana: 'ア',
  kanji: '山',
  vocabulary: '言',
  grammar: '文',
}
export function Learn() {
  const [course, select] = useCourse()
  const [search, update] = useState('')
  const query = search.toLowerCase().trim()
  const units = lessons.filter((l) => l.course === course)
  const results = query
    ? lessons
        .map((l) => ({
          l,
          rank: Math.min(
            l.title.toLowerCase().includes(query) ? 1 : Infinity,
            ...l.items.map((i) => searchRank(i, query)),
          ),
        }))
        .filter((x) => x.rank < 3)
        .sort((a, b) => a.rank - b.rank)
        .map((x) => x.l)
    : units
  const chart = ['hiragana', 'katakana', 'kanji'].includes(course)
  return (
    <section className="school">
      <div className="between school-title">
        <h1>Lessons</h1>
        <Link className="textlink" to="/roadmap">
          <MapPinned />
          Learning roadmap
        </Link>
      </div>
      <div className="subject-picker">
        {Object.entries(lessonSubjects).map(([c, glyph]) => (
          <button
            key={c}
            aria-pressed={c === course}
            onClick={() => {
              update('')
              select(c)
            }}
          >
            <b lang="ja">{glyph}</b>
            {c}
          </button>
        ))}
        <Link to="/cafe">
          <MessagesSquare />
          Conversation
        </Link>
      </div>
      <CourseIntro course={course} />
      <PracticePaths />
      <div className="course-tools">
        <label className="find-unit">
          <Search />
          <input
            type="search"
            aria-label="Find a lesson"
            value={search}
            placeholder="Find a lesson or word"
            onChange={(e) => update(e.target.value)}
          />
        </label>
        <Link
          className="textlink"
          to={(chart ? '/charts' : '/library') + '?course=' + course}
        >
          {chart ? <Grid3x3 /> : <BookOpen />}
          {chart ? 'Character chart' : 'Word library'}
        </Link>
        <Link className="textlink" to={'/videos?course=' + course}>
          <CirclePlay />
          Video lessons
        </Link>
      </div>
      {!query && <ChapterPicker course={course} />}
      <div className="lesson-grid">
        {results.map((l) => {
          const path = '/learn/' + keyOf(l)
          return (
            <article
              id={query ? undefined : 'unit-' + units.indexOf(l)}
              className="chapter-card"
              key={path}
            >
              <div className="chapter-heading">
                <span>
                  {query
                    ? lessonSubjects[l.course as keyof typeof lessonSubjects]
                    : String(units.indexOf(l) + 1).padStart(2, '0')}
                </span>
                <h3>
                  <Link to={path}>
                    {query && l.course + ' · '}
                    {l.title}
                  </Link>
                </h3>
              </div>
              <div
                className={
                  'chapter-sample' +
                  (l.items.every((i) => i.strokes) ? ' characters' : '')
                }
                lang="ja"
              >
                {l.items.map((i) => (
                  <span key={i.id}>{i.front}</span>
                ))}
              </div>
              <div className="chapter-actions">
                <Link
                  className="textlink"
                  to={path + '?study=1'}
                  aria-label={'Start ' + l.title}
                >
                  Start lesson <ArrowRight />
                </Link>
                <Link to={path + '?test=1'} aria-label={'Quiz on ' + l.title}>
                  Quiz
                </Link>
              </div>
            </article>
          )
        })}
      </div>
      {!results.length && (
        <div className="panel">
          <p>No matching lesson. Try another word or subject.</p>
          <button onClick={() => update('')}>Clear search</button>
        </div>
      )}
      {course === 'hiragana' && !query && <Introduction />}
    </section>
  )
}
export function Library() {
  const { id } = useParams()
  const [course, select] = useCourse(),
    [q, search] = useState('')
  const { p } = useApp()
  const item = catalogue.find((i) => i.id === id)
  if (id && !item) return <Navigate to="/library" />
  if (item) {
    return (
      <>
        <div className="between">
          <Link
            to={
              '/library?course=' +
              item.id.split('-')[0].replace('word', 'vocabulary')
            }
            className="textlink"
          >
            ← Library
          </Link>
        </div>
        <section className="panel focus">
          <Study item={item} />
          {item.strokes && (
            <>
              {item.kanji && (
                <div className="flash-example">
                  <div>
                    <b lang="ja">{item.example}</b>
                    <small>{item.meaning}</small>
                  </div>
                  <AudioButton
                    compact
                    text={item.speech ?? item.example}
                    label={'Hear ' + item.example}
                  />
                </div>
              )}
              <Link to={'/write?item=' + item.id} className="primary">
                <PenLine /> Write {item.front}
              </Link>
            </>
          )}
        </section>
      </>
    )
  }
  const results = lessons
    .filter((l) => q.trim() || l.course === course)
    .map((l) => {
      const matches = l.items
        .map((i) => ({ i, rank: searchRank(i, q) }))
        .filter((x) => Number.isFinite(x.rank))
        .sort((a, b) => a.rank - b.rank)
      return {
        ...l,
        items: matches.map((x) => x.i),
        rank: matches[0]?.rank ?? Infinity,
      }
    })
    .filter((l) => l.items.length)
    .sort((a, b) => a.rank - b.rank)
  return (
    <>
      <div className="eyebrow">Reference · 辞書</div>
      <h1>Library</h1>
      <div className="row tools">
        <input
          className="grow"
          type="search"
          placeholder="Search お茶, ocha or tea"
          aria-label="Search library"
          value={q}
          onChange={(e) => search(e.target.value)}
        />
      </div>
      {!q && (
        <div className="tabs">
          {courses.map((c) => (
            <button
              key={c}
              aria-pressed={c === course}
              onClick={() => select(c)}
            >
              {c}
            </button>
          ))}
        </div>
      )}
      {!results.length && <p>No matches. Try “a”, “あ” or “water”.</p>}
      {!q && <ChapterPicker course={course} />}
      {results.map((l, n) => (
        <section id={'unit-' + n} key={keyOf(l)} className="group">
          <h3>{l.title}</h3>
          <div className={l.items[0].strokes ? 'chart' : 'wordlist'}>
            {l.items.map((i) => (
              <Link key={i.id} to={'/library/' + i.id}>
                <span lang="ja">{i.front}</span>
                {(!i.strokes || i.kanji || p.prefs.romaji) && (
                  <small>{i.answer}</small>
                )}
              </Link>
            ))}
          </div>
        </section>
      ))}
    </>
  )
}
const writingSystems = ['hiragana', 'katakana', 'kanji']
const writingUnits = lessons.filter((l) => l.items[0].strokes)
const writingItems = writingUnits.flatMap((l) => l.items)
export function Write() {
  const romaji = useApp((s) => s.p.prefs.romaji)
  const [query, set] = useSearchParams()
  const item =
    writingItems.find((i) => i.id === query.get('item')) ?? writingItems[0]
  const script = writingUnits.find((l) => l.items.includes(item))!.course
  const rows = writingUnits.filter((l) => l.course === script)
  const group = rows.flatMap((l) => l.items)
  const index = group.indexOf(item)
  function select(id: string) {
    if (id !== item.id) set({ item: id }, { replace: true })
  }
  function changeScript(name: string) {
    const candidates = writingUnits
      .filter((l) => l.course === name)
      .flatMap((l) => l.items)
    select(
      (candidates.find((i) => i.answer === item.answer) ?? candidates[0]).id,
    )
  }
  function step(offset: number) {
    select(group[(index + offset + group.length) % group.length].id)
  }
  return (
    <section className="writing-room">
      <div className="desk-heading">
        <div>
          <div className="eyebrow">Pen & paper · 書く</div>
          <h1>Writing studio</h1>
        </div>
        <button
          onClick={() => window.print()}
          aria-label="Print practice sheet"
          title="Print practice sheet"
        >
          <Printer />
          <span>Print sheet</span>
        </button>
      </div>
      <Studio
        item={item}
        picker={(shown) => (
          <>
            <select
              className="pen-system"
              aria-label="Writing system"
              value={script}
              onChange={(e) => changeScript(e.target.value)}
            >
              {writingSystems.map((name) => (
                <option key={name} value={name}>
                  {name[0].toUpperCase() + name.slice(1)}
                </option>
              ))}
            </select>
            <div
              className="pen-switch"
              role="group"
              aria-label="Writing system"
            >
              {writingSystems.map((name) => (
                <button
                  className="bare"
                  key={name}
                  aria-pressed={script === name}
                  onClick={() => changeScript(name)}
                >
                  {name[0].toUpperCase() + name.slice(1)}
                </button>
              ))}
            </div>
            <div className="glyph-picker">
              <button aria-label="Previous character" onClick={() => step(-1)}>
                <ChevronLeft />
              </button>
              <select
                aria-label="Character"
                value={item.id}
                onChange={(e) => select(e.target.value)}
              >
                {rows.map((l) => (
                  <optgroup key={keyOf(l)} label={l.title}>
                    {l.items.map((i) => (
                      <option key={i.id} value={i.id}>
                        {shown
                          ? i.kanji || romaji
                            ? i.front + ' · ' + i.answer
                            : i.front
                          : i.answer}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
              <button aria-label="Next character" onClick={() => step(1)}>
                <ChevronRight />
              </button>
            </div>
          </>
        )}
      />
      <small className="desk-credit">
        Stroke guides by KanjiVG ·{' '}
        <Link className="textlink" to="/about">
          Credits
        </Link>
      </small>
    </section>
  )
}
