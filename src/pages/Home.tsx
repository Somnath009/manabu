import { useApp } from '../engine/store'
import { Link, useSearchParams } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  Images,
  BookOpen,
  ChevronDown,
  MapPin,
  Maximize2,
  X,
  ChevronLeft,
  ChevronRight,
  Volume2,
} from 'lucide-react'
import { useRef, useEffect } from 'react'
import { Navigation } from '../components/Navigation'
import { kana } from '../content/kana'
import { introductory } from '../content/kanji'
import { extras, vocabulary } from '../content/units'
// Keep the curriculum out of the initial map bundle. Course counts are checked against the catalogue.
const starts = [kana[0], kana[10], introductory, vocabulary[0], extras[4]]
const counts = [12, 12, 24, 160, 40]

import { AudioButton, stop } from '../components/Audio'

const mapSpeed = 0.82
const places = [
  [
    'hiragana',
    'Hiragana',
    'Sakura Village',
    'Hiragana spells Japanese sounds. Tap a character to hear it, then read your first word.',
    19,
    86,
  ],
  [
    'katakana',
    'Katakana',
    'Lantern Market',
    'Katakana often spells borrowed words. Try reading アイス, ice cream, on a shop sign.',
    29,
    53,
  ],
  [
    'kanji',
    'Kanji',
    'Mountain Temple',
    'Kanji carry meaning. Find a mountain, a river and a tree in the shapes of five characters.',
    18,
    27,
  ],
  [
    'vocabulary',
    'Vocabulary',
    'Bamboo Garden',
    'Vocabulary means the words you know how to use. Start with five greetings.',
    73,
    30,
  ],
  [
    'grammar',
    'Grammar',
    'Lake Station',
    'Grammar is how words fit together. Build a sentence, then try a question or request.',
    80,
    51,
  ],
  [
    'cafe',
    'Conversation',
    'Lakeside Café',
    'A conversation is an exchange. Listen to the barista, order a drink and reply in Japanese.',
    73,
    85,
  ],
] as const
export default function Home() {
  const [query, setQuery] = useSearchParams()
  const dialog = useRef<HTMLDialogElement>(null)
  const active = places.findIndex(
    ([key]) => key === (query.get('stop') || 'hiragana'),
  )
  const index = Math.max(0, active)
  const [course, name, location, description] = places[index]
  const { audio, romaji } = useApp((s) => s.p.prefs)
  const blurb = audio
    ? description
    : course === 'hiragana'
      ? 'Hiragana spells Japanese sounds. Read the five vowels, then try writing them.'
      : course === 'cafe'
        ? 'A conversation is an exchange. Read the menu, order a drink and reply in Japanese.'
        : description
  const unit = starts[index]
  const menuPath = '/talk'
  const target = unit ? '/learn/' + unit.course + '/' + unit.slug : '/cafe'
  const picks = unit?.items.filter((i) => i.strokes)
  useEffect(() => {
    const node = dialog.current
    return () => node?.close()
  }, [])
  function cycle(delta: number) {
    setQuery(
      { stop: places[(index + delta + places.length) % places.length][0] },
      { replace: true },
    )
  }
  const map = (
    <div className="world">
      <img
        src="/journey.webp"
        alt="A lakeside valley beneath Mount Fuji, from Sakura Village to the temple, across the red bridge and down to the café."
        fetchPriority="high"
      />
      {places.map(([id, title, place, , x, y], n) => {
        return (
          <button
            style={{ left: x + '%', top: y + '%' }}
            key={id}
            aria-label={title + ' · ' + place}
            aria-pressed={index === n}
            className="marker"
            onClick={() => {
              setQuery({ stop: id }, { replace: true })
            }}
          >
            <span>{n + 1}</span>
            {title}
          </button>
        )
      })}
    </div>
  )
  return (
    <div className="journey">
      <Navigation />
      <main className="atlas">
        <div className="atlas-top">
          <h1>
            Your journey <span>学びの旅</span>
          </h1>
          <Link className="textlink map-guide" to="/roadmap">
            <MapPin />
            Learning roadmap <ArrowRight />
          </Link>{' '}
        </div>
        <div className="spread">
          <section className="passport" data-stop={course} key={course}>
            <div className="eyebrow">
              <span>{String(index + 1).padStart(2, '0')}</span>
              {location}
            </div>
            <h2>{name}</h2>
            <p>{blurb} </p>
            <div className="sample-zone">
              <div className="preview-controls">
                <small>
                  {audio ? (
                    <>
                      <Volume2 /> {picks?.length ? 'Tap a character' : 'Listen'}
                    </>
                  ) : picks?.length ? (
                    'Explore a character'
                  ) : (
                    'Example'
                  )}
                </small>
              </div>
              {picks?.length ? (
                <div className="sample">
                  {picks.map((i) =>
                    audio ? (
                      <AudioButton
                        key={i.id}
                        fixedSpeed={mapSpeed}
                        text={i.reading}
                        glyph={i.front}
                        label={i.kanji || romaji ? i.answer : ''}
                      />
                    ) : (
                      <Link
                        key={i.id}
                        className="quiet-character"
                        to={'/library/' + i.id}
                      >
                        <b lang="ja">{i.front}</b>
                        {(i.kanji || romaji) && <small>{i.answer}</small>}
                      </Link>
                    ),
                  )}
                </div>
              ) : (
                <div className="preview-word">
                  <span lang="ja">
                    {unit?.items[0].front ?? 'おちゃをください。'}
                  </span>
                  <AudioButton
                    compact
                    fixedSpeed={mapSpeed}
                    text={unit?.items[0].reading ?? 'おちゃをください。'}
                  />
                </div>
              )}
            </div>
            {unit && (
              <div className="unit-caption">
                <span>{unit.title}</span>
                <small>{counts[index]} lessons</small>
              </div>
            )}
            <Link className="primary" to={target}>
              {course === 'cafe'
                ? 'Enter the café'
                : index === 0
                  ? 'Start learning'
                  : 'Start lesson'}{' '}
              <ArrowRight />
            </Link>
            {unit ? (
              <Link className="textlink" to={'/learn?course=' + course}>
                Choose another lesson <ChevronDown />
              </Link>
            ) : (
              <Link className="textlink" to={menuPath}>
                More conversations <ArrowRight />
              </Link>
            )}
          </section>
          <section className="map-window" aria-label="Learning map">
            {map}
            <button
              title="Expand map"
              aria-label="Expand map"
              className="expand-map"
              onClick={() => {
                stop()
                dialog.current?.showModal()
              }}
            >
              <Maximize2 />
            </button>
          </section>
          <dialog
            ref={dialog}
            aria-label="Full-screen learning map"
            className="journey-view"
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft') cycle(-1)
              if (e.key === 'ArrowRight') cycle(1)
            }}
          >
            <div className="journey-layout">
              <div className="map-window journey-stage">{map}</div>
              <aside className="destination">
                <div className="between">
                  <span className="eyebrow">
                    <MapPin /> Learning map
                  </span>
                  <button
                    className="bare"
                    aria-label="Close map"
                    onClick={() => dialog.current?.close()}
                  >
                    <X />
                  </button>
                </div>
                <div className="spot-info" aria-live="polite" key={course}>
                  <span className="spot-symbol" lang="ja">
                    {['あ', 'ア', '山', '言', '文', '話'][index]}
                  </span>
                  <small>{location}</small>
                  <h2>{name}</h2>
                  <p>
                    {course === 'hiragana'
                      ? 'Start with the five vowels あ・い・う・え・お. Learn their shapes, then read your first word.'
                      : blurb}
                  </p>
                </div>
                <div className="spot-controls">
                  <div className="between">
                    <button
                      aria-label="Previous stop"
                      onClick={() => cycle(-1)}
                    >
                      <ChevronLeft />
                    </button>
                    <small>
                      Stop {index + 1} of {places.length}
                    </small>
                    <button aria-label="Next stop" onClick={() => cycle(1)}>
                      <ChevronRight />
                    </button>
                  </div>
                  <Link className="primary" to={target}>
                    {unit ? 'Start lesson' : 'Enter the café'} <ArrowRight />
                  </Link>
                  <Link
                    className="textlink"
                    to={unit ? '/learn?course=' + course : menuPath}
                  >
                    {unit
                      ? 'All ' + name.toLowerCase() + ' lessons'
                      : 'More conversations'}
                  </Link>
                </div>
              </aside>
            </div>
          </dialog>
        </div>
        <div className="study-doors">
          <Link to="/pictures">
            <Images />
            Picture flashcards <ArrowRight />
          </Link>
          <Link to="/resources">
            <BookOpen />
            Resources & PDFs <ArrowRight />
          </Link>
        </div>
        <section className="quick-chart">
          <h2>Character charts</h2>
          <div>
            {[
              ['あ', 'Hiragana', '46 basic kana'],
              ['ア', 'Katakana', '46 basic kana'],
              ['山', 'Kanji', '2,136 everyday kanji'],
            ].map(([icon, title, info]) => (
              <Link key={title} to={'/charts?course=' + title.toLowerCase()}>
                <strong lang="ja">{icon}</strong>
                <span>
                  {title}
                  <small>{info}</small>
                </span>
                <ArrowUpRight />
              </Link>
            ))}
          </div>
        </section>
        <footer>
          <Link to="/settings">
            <Volume2 />
            Voice & playback
          </Link>
          <Link to="/roadmap">Learning roadmap</Link>
          <Link to="/about">About</Link>
        </footer>
      </main>
    </div>
  )
}
