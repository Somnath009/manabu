import { PracticePaths } from '../components/PracticePaths'
import { useApp } from '../engine/store'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  Download,
  Images,
  BookOpen,
} from 'lucide-react'
import { Guide } from './Videos'
import { picks, materials, cafe } from '../content/resources'
import { lessons, keyOf } from '../content/course'
import { books, pictures, asset, type Deck } from '../content/pictures'
import { AudioButton, SpeedControl } from '../components/Audio'
const stages = [
  {
    id: 'hiragana',
    name: 'Hiragana',
    example: 'あお',
    reading: 'あお',
    meaning: 'blue',
    definition:
      'Hiragana is a sound-based script. It spells many everyday words and the small words that connect a sentence.',
    try: 'Learn the five vowels. Mix them up, read あお, then write it without looking.',
    action: 'Learn the vowels',
  },
  {
    id: 'katakana',
    name: 'Katakana',
    example: 'バス',
    reading: 'バス',
    meaning: 'bus',
    definition:
      'Katakana represents the same basic sounds in a second set of shapes. You’ll often see it in borrowed words and names.',
    try: 'Compare あ and ア. Find バ on the chart, then look for バス on a bus sign.',
    action: 'Compare the sounds',
  },
  {
    id: 'kanji',
    name: 'Kanji',
    example: '山',
    reading: 'やま',
    meaning: 'mountain',
    definition:
      'Kanji are characters that carry meaning. Their pronunciation can change with the word. 山 is やま by itself and さん in 富士山 (ふじさん).',
    try: 'Picture the three peaks of 山. Cover the character and draw it from memory.',
    action: 'Learn with pictures',
  },
  {
    id: 'vocabulary',
    name: 'Vocabulary',
    example: 'お茶',
    reading: 'おちゃ',
    meaning: 'tea',
    definition:
      'Vocabulary is the set of words and phrases you can recognise and use. Learn related words together in a familiar place.',
    try: 'Choose a drink. Name it from the picture, listen, then repeat its example sentence.',
    action: 'Try the drinks deck',
  },
  {
    id: 'grammar',
    name: 'Grammar',
    example: 'お茶を飲みます。',
    reading: 'おちゃをのみます。',
    meaning: 'I drink tea.',
    definition:
      'Grammar explains how words fit together. A particle is a short word that marks a role. Here を, pronounced “o”, marks the thing you drink.',
    try: 'Replace tea with water (水). Keep the particle を and the verb 飲みます in place.',
    action: 'Build a sentence',
  },
  {
    id: 'cafe',
    name: 'Conversation',
    example: 'お茶をください。',
    reading: 'おちゃをください。',
    meaning: 'Tea, please.',
    definition:
      'A conversation is a series of turns. Listen for the question, then use a short phrase to reply. ください means “please give me” here.',
    try: 'Order a drink and answer the barista. Play again with a different drink without reading the English.',
    action: 'Enter the café',
  },
]
const irodori =
  'https://www.irodori.jpf.go.jp/assets/data/starter/pdf/X_howto_en.pdf'
const tadoku =
  'https://tadoku.org/japanese/en/free-books-en/?level%5B%5D=l-start&level%5B%5D=l0'
function Landscape() {
  return (
    <svg
      className="guide-art"
      aria-hidden="true"
      viewBox="0 0 300 135"
      fill="none"
    >
      <circle cx="207" cy="57" r="39" fill="#ef846e" />
      <g
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        className="mist"
      >
        <path d="M46 37h58m-37-8h16m139 18h45m-50-7h18" />
      </g>
      <path d="M15 108q50-68 102-17l68 19z" fill="#80ab92" />
      <path d="M56 106q50-24 81-78h26q37 55 97 78z" fill="#517d83" />
      <path
        d="M109 67q17-19 28-39h26l30 40-27-13-5 9-14-13-18 17 2-12z"
        fill="#fff8ed"
      />
      <path d="M140 109q72-62 114-29l36 29z" fill="#346b57" />
      <path
        d="M15 109h269m-236 9h88m26 0h70m-118 8h69"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M45 106V76m28 30V76M33 74q26 5 53 0M38 86h42"
        stroke="#d86347"
        strokeWidth="6"
      />
      <path d="M30 71q29 6 59 0" stroke="#263b36" strokeWidth="4" />
      <path
        className="bird"
        d="M99 20q6-2 10 4 2-6 9-6m-4-8q4-1 7 3 2-4 6-4"
        stroke="currentColor"
        strokeWidth="2"
      />
    </svg>
  )
}
export function CourseIntro({ course }: { course: string }) {
  const s = stages.find((s) => s.id === course)!
  const unit = lessons.find((l) => l.course === course)!
  return (
    <div className="course-banner" key={course}>
      <img src="/fuji.webp" alt="" />
      <div>
        <span className="eyebrow">
          {['ひらがな', 'カタカナ', '漢字', '語彙', '文法'][stages.indexOf(s)]}{' '}
          · {lessons.filter((l) => l.course === course).length} lessons
        </span>
        <h2>{s.name}</h2>
        <p>{s.definition}</p>
        <div className="row">
          <Link className="primary" to={'/learn/' + keyOf(unit)}>
            Start with {unit.title.toLowerCase()} <ArrowRight />
          </Link>
          {(course === 'vocabulary' || course === 'kanji') && (
            <Link className="textlink" to={'/pictures?deck=' + course}>
              <Images />
              Picture cards
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}
export function Roadmap() {
  const audio = useApp((s) => s.p.prefs.audio)
  return (
    <article className="guide-page">
      <div className="guide-heading">
        <div>
          <div className="eyebrow">はじめよう · Start here</div>
          <h1>Learning roadmap</h1>
          <p>
            New to Japanese? Start with sounds. Already know hiragana and
            katakana? Jump to a picture deck or try placing an order. Practise
            short phrases from day one.
          </p>
        </div>
        <Landscape />
      </div>
      {audio && (
        <div className="row">
          <small>Example audio</small>
          <SpeedControl />
        </div>
      )}
      <div className="trail">
        {stages.map((s, i) => {
          const unit = lessons.find((l) => l.course === s.id)
          const url =
            s.id === 'kanji'
              ? '/pictures?deck=kanji&topic=Nature'
              : s.id === 'vocabulary'
                ? '/pictures?deck=vocabulary&topic=Drinks'
                : unit
                  ? '/learn/' + keyOf(unit)
                  : '/cafe'
          return (
            <section className="trail-stop" key={s.id}>
              <span className="station">{i + 1}</span>
              <div>
                <h2>{s.name}</h2>
                <p>{s.definition}</p>
                <div className="road-example">
                  <b lang="ja">{s.example}</b>
                  {s.example !== s.reading && (
                    <span lang="ja">{s.reading}</span>
                  )}
                  <small>{s.meaning}</small>
                  <AudioButton
                    compact
                    text={s.reading}
                    label={'Hear ' + s.name}
                  />
                </div>
                <p>{s.try}</p>
                <div className="row">
                  <Link to={url} className="primary">
                    {s.action} <ArrowRight />
                  </Link>
                  <Guide
                    compact
                    link={
                      s.id === 'vocabulary'
                        ? materials(
                            lessons.find((l) => l.title === 'Tea and juice')!,
                          )[0]
                        : unit
                          ? materials(unit)[0]
                          : cafe
                    }
                  />
                </div>
              </div>
            </section>
          )
        })}
      </div>
      <PracticePaths />
      <section className="panel">
        <h2>Keep reading and listening</h2>
        <p>
          Choose a short story. Look for familiar words on the first pass, then
          read one line aloud. Come back tomorrow and see which words you
          remember.
        </p>
        <div className="row">
          <a
            className="textlink"
            href={tadoku}
            target="_blank"
            rel="noreferrer"
          >
            Tadoku starter books <ArrowUpRight />
          </a>
          <Link to="/resources" className="textlink">
            Listening & downloads <ArrowRight />
          </Link>
        </div>
      </section>
      <p>
        Manabu’s route uses everyday goals inspired by the{' '}
        <a className="textlink" target="_blank" rel="noreferrer" href={irodori}>
          Japan Foundation’s Irodori Starter guide <ArrowUpRight />
        </a>
        .
      </p>
    </article>
  )
}
const chapters: [number, string][] = [
  [1, 'Classroom phrases'],
  [3, 'Greetings'],
  [4, 'Countries and languages'],
  [5, 'Everyday expressions'],
  [9, 'Counting'],
  [14, 'My family'],
  [16, 'Weekdays and months'],
  [19, 'Other families'],
  [21, 'Family quiz'],
  [23, 'Dates and time'],
  [28, 'Transport'],
  [34, 'Vegetables'],
  [37, 'Fruit'],
  [39, 'Picture quiz'],
  [46, 'Clocks and minutes'],
  [49, 'Drinks'],
  [54, 'Age'],
  [55, 'Body parts'],
  [56, 'Weeks, months and years'],
]
function Contents({ book }: { book: Deck }) {
  const sections =
    book === 'kanji'
      ? pictures
          .filter((p) => p.book === 'kanji' && p.id.endsWith('-0'))
          .map((p) => [p.page, p.topic] as const)
      : chapters
  return (
    <details className="book-index">
      <summary>Jump to a topic</summary>
      {sections.map(([page, title]) => (
        <a
          key={page}
          target="_blank"
          rel="noreferrer"
          href={asset(books[book].path) + '#page=' + page}
        >
          <span>{title}</span>
          <small>p. {page}</small>
        </a>
      ))}
    </details>
  )
}
export function Resources() {
  return (
    <article className="guide-page">
      <div className="between">
        <h1>Resources</h1>
        <Link className="textlink" to="/roadmap">
          Learning roadmap <ArrowRight />
        </Link>
      </div>
      <p>Use the books offline, or practise with the illustrations here.</p>
      <div className="books">
        {(['vocabulary', 'kanji'] as Deck[]).map((k) => {
          const b = books[k],
            cards = pictures.filter((p) => p.book === k)
          return (
            <section className="book-card" key={k}>
              <div className="book-cover">
                {(k === 'kanji' ? [1, 0, 4] : [33, 39, 36]).map((n) => (
                  <img key={n} alt="" src={asset(cards[n].image)} />
                ))}
              </div>
              <small>
                PDF · {b.pages} pages · {b.size}
              </small>
              <h2>{b.title}</h2>
              <p>{b.description}</p>
              <Link className="primary" to={'/pictures?deck=' + k}>
                <Images />
                {cards.length} picture cards
              </Link>
              <div className="between">
                <a
                  className="textlink"
                  target="_blank"
                  rel="noreferrer"
                  href={asset(b.path)}
                >
                  <BookOpen />
                  Read
                </a>
                <a
                  className="textlink"
                  download={b.path.split('/').pop()}
                  href={asset(b.path)}
                >
                  <Download />
                  Download PDF
                </a>
              </div>
              <Contents book={k} />
            </section>
          )
        })}
      </div>
      <div className="between">
        <h2>Playlists & listening</h2>
        <Link className="textlink" to="/videos">
          All videos <ArrowRight />
        </Link>
      </div>
      <div className="movie-grid">
        {picks.map((l) => (
          <article key={l.url}>
            <Guide link={l} />
          </article>
        ))}
      </div>
      <h2>Reading and real conversations</h2>
      <div className="reading-list">
        <a href={tadoku} target="_blank" rel="noreferrer">
          <b>
            Tadoku · Starter and Level 0 <ArrowUpRight />
          </b>
          <small>
            Follow a short illustrated story and read at your own pace.
          </small>
        </a>
        <a
          href="https://www.irodori.jpf.go.jp/en/starter/pdf.html"
          target="_blank"
          rel="noreferrer"
        >
          <b>
            Irodori · Starter A1 <ArrowUpRight />
          </b>
          <small>
            Try everyday dialogues with lesson PDFs and audio from the Japan
            Foundation.
          </small>
        </a>
      </div>
    </article>
  )
}
