import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useState } from 'react'
import {
  CirclePlay,
  Play,
  ArrowUpRight,
  BookOpen,
  Headphones,
  ArrowRight,
  ListVideo,
} from 'lucide-react'
import {
  collections,
  minna,
  beginner,
  picks,
  hindi,
  hiragana,
  katakanaVideo,
  materials,
  type Resource,
} from '../content/resources'
import type { Lesson } from '../content/course'
import { VideoPlayer, videoInfo } from '../components/VideoPlayer'

export function Guide({
  link,
  compact = false,
  sounds,
  lesson = false,
}: {
  link: Resource
  compact?: boolean
  sounds?: string
  lesson?: boolean
}) {
  const [watch, open] = useState(false)
  const [missing, fail] = useState(false)
  const video = videoInfo(link.url)
  const Icon = video?.list
    ? ListVideo
    : video
      ? CirclePlay
      : link.source.includes('Irodori')
        ? Headphones
        : BookOpen
  if (!video || compact)
    return (
      <>
        <a
          className="reference"
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          title={link.tip}
          onClick={(e) => {
            if (
              !video ||
              e.ctrlKey ||
              e.metaKey ||
              e.shiftKey ||
              e.altKey ||
              location.protocol === 'file:'
            )
              return
            e.preventDefault()
            open(true)
          }}
        >
          <Icon />
          {link.title}
          {video?.time ? ' · ' + video.time : ''}
          {!video && <ArrowUpRight />}
        </a>
        {watch && <VideoPlayer link={link} close={() => open(false)} />}
      </>
    )
  return (
    <>
      <a
        className="feature-film"
        href={link.url}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => {
          if (
            e.ctrlKey ||
            e.metaKey ||
            e.shiftKey ||
            e.altKey ||
            location.protocol === 'file:'
          )
            return
          e.preventDefault()
          open(true)
        }}
      >
        <span className="poster">
          <img
            loading="lazy"
            className="scene"
            src={video.list ? '/journey.webp' : '/fuji.webp'}
            alt=""
          />
          {video.id && !missing && (
            <img
              loading="lazy"
              className="preview-image"
              referrerPolicy="no-referrer"
              src={'https://i.ytimg.com/vi/' + video.id + '/hqdefault.jpg'}
              alt=""
              onError={() => fail(true)}
            />
          )}
          {sounds && (
            <span className="kana-caption" lang="ja">
              {sounds}
            </span>
          )}
          {video.list && (
            <span className="hindi-stamp" lang={link === hindi ? 'hi' : 'en'}>
              {link === hindi ? 'हिन्दी' : 'Playlist'}
            </span>
          )}
          <span className="play-icon">
            <Play fill="currentColor" />
          </span>
          {video.time && <span className="chapter">From {video.time}</span>}
        </span>
        <span className="film-info">
          <small>{lesson ? 'Watch this lesson' : link.source}</small>
          <b>{link.title}</b>
          {lesson && <small>{link.source}</small>}
          <span>{link.tip}</span>
        </span>
      </a>
      {watch && <VideoPlayer link={link} close={() => open(false)} />}
    </>
  )
}
export function Watch({ unit }: { unit: Lesson }) {
  const [first, ...more] = materials(unit)
  return (
    <section className="lesson-film" aria-label="Video and study guides">
      <Guide link={first} lesson />
      <div className="references">
        {[...more, hindi].map((l) => (
          <Guide key={l.url} link={l} compact />
        ))}
      </div>
    </section>
  )
}
const featured = [
  hiragana,
  ...picks,
  katakanaVideo,
  ...['First sentences', 'Nature in five characters', 'At the café'].map(
    (title) => collections.find((c) => c.topic === title)!.links[0],
  ),
]
export default function Videos() {
  const navigate = useNavigate()
  const [params, set] = useSearchParams(),
    [q, search] = useState('')
  const topic = params.get('course') ?? 'start'
  const options = [
    'start',
    'hiragana',
    'katakana',
    'kanji',
    'vocabulary',
    'grammar',
  ]
  const query = q.trim().toLowerCase()
  const browsing = !query && topic === 'start'
  const groups = new Map<string, typeof collections>()
  for (const entry of collections) {
    const [first, ...others] = entry.links
    const match = [
      entry.topic,
      entry.sounds,
      entry.course,
      first.title,
      first.source,
      ...others
        .filter((l) => !featured.includes(l))
        .map((l) => l.title + ' ' + l.source),
    ]
      .join(' ')
      .toLowerCase()
      .includes(query)
    if (query ? !match : entry.course !== topic) continue
    const group = groups.get(first.url) ?? []
    group.push(entry)
    groups.set(first.url, group)
  }
  const selected = featured.filter(
    (l) =>
      browsing ||
      (!groups.has(l.url) &&
        (query
          ? (l.title + ' ' + l.source).toLowerCase().includes(query)
          : (topic === 'vocabulary' && l === minna) ||
            (topic === 'grammar' && l === beginner))),
  )
  return (
    <section className="screening">
      <div className="between">
        <h1>Video lessons</h1>
        <div className="video-tools">
          <input
            type="search"
            aria-label="Find a topic"
            placeholder="Search vowels, food, particles…"
            value={q}
            onChange={(e) => search(e.target.value)}
          />
          <select
            aria-label="Topic"
            value={topic}
            onChange={(e) => {
              search('')
              set({ course: e.target.value })
            }}
          >
            {options.map((c) => (
              <option key={c} value={c}>
                {c === 'start' ? 'Start here' : c[0].toUpperCase() + c.slice(1)}
              </option>
            ))}
          </select>
        </div>
      </div>
      <Link to="/resources" className="textlink">
        Books, picture decks & playlists <ArrowRight />
      </Link>
      <div className="movie-grid">
        {selected.map((link) => (
          <article key={link.url}>
            <Guide link={link} />
          </article>
        ))}
        {Array.from(groups, ([url, entries]) => {
          const first = entries[0]
          const extra = new Map(
            entries
              .flatMap((entry) => entry.links.slice(1))
              .filter((l) => !selected.includes(l))
              .map((l) => [l.url, l]),
          )
          return (
            <article key={url}>
              <Guide link={first.links[0]} sounds={first.sounds} />
              <div className="references">
                {entries.length > 8 ? (
                  <label className="related-topic">
                    Related lessons
                    <select
                      value=""
                      onChange={(event) =>
                        navigate('/learn/' + event.target.value)
                      }
                    >
                      <option value="" disabled>
                        Choose a lesson
                      </option>
                      {entries.map((c) => (
                        <option key={c.key} value={c.key}>
                          {c.topic}
                        </option>
                      ))}
                    </select>
                  </label>
                ) : (
                  entries.map((c) => (
                    <Link
                      key={c.key}
                      className="textlink"
                      to={'/learn/' + c.key}
                    >
                      Practise {c.topic} <ArrowRight />
                    </Link>
                  ))
                )}
                {Array.from(extra.values(), (l) => (
                  <Guide key={l.url} compact link={l} />
                ))}
              </div>
            </article>
          )
        })}
      </div>
      {!groups.size && !selected.length && (
        <p>No lesson found. Try “greetings” or “kanji”.</p>
      )}
      {!browsing && !selected.includes(hindi) && <Guide link={hindi} compact />}
    </section>
  )
}
