import { AudioButton, SpeedControl, speedOf } from './Audio'
import {
  useState,
  useRef,
  useMemo,
  useEffect,
  type PointerEvent,
  type ReactNode,
} from 'react'
import {
  Play,
  Pause,
  Undo2,
  RotateCcw,
  Trash2,
  Printer,
  Lightbulb,
  Check,
  Grid2X2,
  Eye,
  EyeOff,
  PenLine,
} from 'lucide-react'
import { compare, guides, type Point } from '../engine/ink'
import { type Item } from '../content/course'
import { useApp } from '../engine/store'

export const strokeProgress = (elapsedMs: number, speed: number) =>
  (Math.max(0, elapsedMs) * speed) / 1000

type StudioProps = {
  item: Item
  picker?: (shown: boolean) => ReactNode
  externalSpeed?: boolean
}
const defaults = { mode: 'Trace', grid: true, opacity: 35 }
type Options = typeof defaults

export function Studio(props: StudioProps) {
  const [options, set] = useState(defaults)
  // Keep the learner's preferred tools but give each character fresh paper.
  return (
    <Pad
      key={props.item.front}
      {...props}
      options={options}
      update={(patch) => set((o) => ({ ...o, ...patch }))}
    />
  )
}

function Pad({
  item,
  picker,
  externalSpeed,
  options,
  update,
}: StudioProps & {
  options: Options
  update: (patch: Partial<Options>) => void
}) {
  const { mode, grid, opacity } = options
  const { p } = useApp()
  const ref = useRef<HTMLCanvasElement>(null),
    svg = useRef<SVGSVGElement>(null)
  const active = useRef<Point[]>([])
  const [lines, setLines] = useState<Point[][]>([]),
    [paths, setPaths] = useState<string[]>([])
  const speed = speedOf(p.prefs),
    [hint, setHint] = useState(false),
    [info, setInfo] = useState(''),
    [failed, setFailed] = useState(false)
  const count = item.strokes!
  const [solo, setSolo] = useState<number>()
  const limit = solo === undefined ? count : solo + 1
  const [playing, setPlaying] = useState(false),
    [time, setTime] = useState(0)
  const lastSpeed = useRef(speed)
  const shown = mode !== 'Memory' || hint
  const untouched = useRef(true)
  const [attempt, retry] = useState(0)
  useEffect(() => {
    let live = true
    guides(item.front, count)
      .then((d) => {
        if (live) {
          setPaths(d)
          setInfo('')
          if (
            untouched.current &&
            !p.prefs.reduced &&
            !matchMedia('(prefers-reduced-motion: reduce)').matches
          )
            setPlaying(true)
        }
      })
      .catch(() => {
        if (live) setFailed(true)
      })
    return () => {
      live = false
    }
  }, [item.front, count, p.prefs.reduced, attempt])
  useEffect(() => {
    if (lastSpeed.current === speed) return
    lastSpeed.current = speed
    // Preview a new rate after a completed demo, never over the learner’s ink.
    if (
      !shown ||
      playing ||
      time < limit ||
      !paths.length ||
      lines.length ||
      active.current.length ||
      p.prefs.reduced ||
      matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return
    setTime(solo ?? 0)
    setPlaying(true)
  }, [
    speed,
    shown,
    playing,
    time,
    limit,
    paths.length,
    lines.length,
    solo,
    p.prefs.reduced,
  ])
  useEffect(() => {
    if (!playing || !shown) return
    let last = performance.now(),
      id: number
    const tick = (now: number) => {
      const delta = strokeProgress(now - last, speed)
      last = now
      setTime((t) => Math.min(limit, t + delta))
      id = requestAnimationFrame(tick)
    }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [playing, speed, limit, shown])
  useEffect(() => {
    if (time >= limit || !shown) setPlaying(false)
  }, [time, limit, shown])
  function draw(strokes: Point[][]) {
    const ctx = ref.current!.getContext('2d')!
    const scale = ctx.canvas.width / 109
    ctx.setTransform(scale, 0, 0, scale, 0, 0)
    ctx.clearRect(0, 0, 109, 109)
    ctx.lineWidth = 3.5
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.strokeStyle = getComputedStyle(ref.current!).color
    strokes.forEach((line) => {
      ctx.beginPath()
      line.forEach(([x, y]) => ctx.lineTo(x, y))
      ctx.stroke()
    })
  }
  useEffect(() => {
    draw(lines)
  }, [lines, p.prefs.dark])
  function reset(ls: Point[][] = []) {
    active.current = []
    setLines(ls)
    setInfo('')
    setTime(0)
    setSolo(undefined)
    setPlaying(false)
    setHint(false)
  }
  function point(e: PointerEvent<HTMLCanvasElement>): Point {
    const r = e.currentTarget.getBoundingClientRect()
    return [
      ((e.clientX - r.left) * 109) / r.width,
      ((e.clientY - r.top) * 109) / r.height,
    ]
  }
  const reference = useRef<Point[][]>([])
  const [lengths, setLengths] = useState<number[]>([])
  const [starts, setStarts] = useState<Point[]>([])
  useEffect(() => {
    if (!paths.length) return
    const measured: number[] = []
    reference.current = Array.from(
      svg.current!.querySelectorAll<SVGPathElement>('.ref'),
      (el) => {
        const length = el.getTotalLength()
        measured.push(length)
        return Array.from({ length: 60 }, (_, i) => {
          const { x, y } = el.getPointAtLength((length * i) / 59)
          return [x, y] as Point
        })
      },
    )
    setLengths(measured)
    setStarts(reference.current.map((line) => line[0]))
  }, [paths])
  function check() {
    if (!paths.length) {
      setHint(true)
      setInfo(
        'Compare your writing with the printed shape. Stroke checks need an online guide.',
      )
      return
    }
    const msg = compare(lines, reference.current)
    setInfo(msg || 'Nice work! The strokes line up with the guide.')
    if (mode === 'Memory' && !hint) setHint(true)
  }

  function playStroke(i?: number) {
    setTime(i ?? 0)
    setSolo(i)
    setPlaying(true)
  }
  const selector = useMemo(() => picker?.(shown), [picker, shown])
  const previewing = time < limit && (time > 0 || playing)
  const currentStroke = previewing ? Math.floor(time) : lines.length
  const instruction = !shown
    ? 'Write from memory. Use a hint if you get stuck.'
    : mode === 'Memory'
      ? 'Compare your writing with the guide.'
      : !paths.length
        ? 'Trace the shape with a finger, pen or mouse.'
        : lines.length >= count
          ? 'Check your strokes or undo the last one.'
          : mode === 'Guided'
            ? 'Start at the dot and follow the highlighted stroke.'
            : 'Start at each number and trace in order.'
  const example = item.kanji?.compound ?? item.example
  const strokeLabel = count === 1 ? '1 stroke' : count + ' strokes'
  const demo = (
    <>
      {shown && paths.length > 0 && (
        <>
          <button
            aria-label={playing ? 'Pause' : 'Play'}
            title={playing ? 'Pause' : 'Play stroke order'}
            onClick={() => {
              if (playing) setPlaying(false)
              else if (time >= limit || !time) playStroke()
              else setPlaying(true)
            }}
          >
            {playing ? <Pause /> : <Play />}
            {picker && (playing ? 'Pause' : 'Play')}
          </button>
          <button
            aria-label="Replay"
            title="Replay all strokes"
            onClick={() => playStroke()}
          >
            <RotateCcw />
          </button>
        </>
      )}
      {!picker && !externalSpeed && <SpeedControl />}
      {!picker && (
        <button
          aria-label="Print practice sheet"
          onClick={() => window.print()}
          title="Print practice sheet"
        >
          <Printer />
        </button>
      )}
    </>
  )
  const tools = (
    <div className="guide-options">
      <button
        className="bare"
        aria-pressed={grid}
        onClick={() => update({ grid: !grid })}
      >
        <Grid2X2 /> Grid
      </button>
      {shown && (
        <label>
          Guide
          <input
            type="range"
            aria-label="Guide opacity"
            min="5"
            max="80"
            value={opacity}
            onChange={(e) => update({ opacity: +e.target.value })}
          />
        </label>
      )}
    </div>
  )
  const status = !paths.length && (
    <small role="status">
      {failed ? (
        <>
          Freehand mode · Guide unavailable.{' '}
          <button
            className="bare"
            onClick={() => {
              setFailed(false)
              retry((a) => a + 1)
            }}
          >
            Retry
          </button>
        </>
      ) : (
        'Loading stroke guide…'
      )}
    </small>
  )
  return (
    <div className={'studio ' + (picker ? 'writing-desk' : 'inline-pen')}>
      {picker && (
        <>
          <div className="pen-card pen-select">
            {selector}
            <div className="pen-voice">
              {p.prefs.audio ? (
                <AudioButton text={item.reading} />
              ) : (
                <SpeedControl />
              )}
            </div>
          </div>
          <div className="pen-card pen-reference">
            <div className="pen-sample">
              <span className="pen-stamp" lang="ja">
                {shown ? item.front : '?'}
              </span>
              <div>
                <small>
                  {shown
                    ? 'Example'
                    : item.kanji
                      ? 'Write this word'
                      : 'Write this sound'}
                </small>
                <b lang={shown ? 'ja' : undefined}>
                  {shown ? example : item.answer}
                </b>
                <small>
                  {shown ? (item.kanji?.gloss ?? item.meaning) : strokeLabel}
                </small>
              </div>
              {shown && (
                <AudioButton
                  compact
                  label="Hear example"
                  text={item.kanji?.kana ?? example}
                />
              )}
            </div>
            <p>
              <Lightbulb />
              {shown
                ? item.note
                : p.prefs.audio
                  ? 'Listen, picture the shape, then write it on the pad.'
                  : 'Picture the shape, then write it on the pad.'}
            </p>
          </div>
          <div className="pen-card pen-playback">
            <div className="pen-demo">
              <strong>
                {shown ? 'Stroke order' : 'Memory mode'}
                {shown && paths.length > 0 && (
                  <small className="stroke-duration">
                    {(1 / speed).toFixed(2)} s / stroke
                  </small>
                )}
              </strong>
              {demo}
            </div>
            {shown && paths.length > 0 && (
              <div className="stroke-strip">
                {paths.map((_, i) => (
                  <button
                    className="bare"
                    key={i}
                    title={'Play stroke ' + (i + 1)}
                    aria-label={'Play stroke ' + (i + 1)}
                    aria-current={
                      (previewing || mode === 'Guided') && currentStroke === i
                        ? 'step'
                        : undefined
                    }
                    onClick={() => playStroke(i)}
                  >
                    <svg viewBox="0 0 109 109" aria-hidden="true">
                      {paths.map((d, j) => (
                        <path
                          key={j}
                          d={d}
                          fill="none"
                          strokeWidth={i === j ? 7 : 5}
                          strokeLinecap="round"
                          stroke={i === j ? 'var(--red)' : 'currentColor'}
                          opacity={i === j ? 1 : j < i ? 0.7 : 0.14}
                        />
                      ))}
                    </svg>
                    {i + 1}
                  </button>
                ))}
              </div>
            )}
            {!shown && <small>Use Hint to see the stroke order.</small>}
            {status}
            {tools}
          </div>
        </>
      )}
      <div className="pen-board">
        <div className="pen-switch" role="group" aria-label="Writing mode">
          {['Trace', 'Guided', 'Memory'].map((m) => (
            <button
              className="bare"
              key={m}
              aria-pressed={m === mode}
              onClick={() => {
                if (m === mode) return
                untouched.current = false
                update({ mode: m })
                reset()
              }}
            >
              {m}
            </button>
          ))}
        </div>
        <div className="pen-caption">
          <small>
            <PenLine />
            {lines.length} / {strokeLabel}
          </small>
          {mode === 'Memory' ? (
            <button
              className="bare"
              aria-pressed={hint}
              onClick={() => {
                setHint(!hint)
                setTime(0)
                setSolo(undefined)
                setPlaying(false)
              }}
            >
              {hint ? <EyeOff /> : <Eye />}
              {hint ? 'Hide' : 'Hint'}
            </button>
          ) : (
            <small>
              {paths.length
                ? mode === 'Trace'
                  ? 'Follow the numbers'
                  : 'One stroke at a time'
                : 'Freehand'}
            </small>
          )}
        </div>
        <div className={'paper ' + (grid ? 'gridlines' : '')}>
          <svg viewBox="0 0 109 109" ref={svg} aria-label={count + ' strokes'}>
            {grid && (
              <path
                d="M54.5 0V109 M0 54.5H109 M0 0L109 109 M109 0L0 109"
                stroke="var(--ink)"
                opacity=".15"
                strokeDasharray="1 1.25"
                strokeWidth=".32"
                fill="none"
              />
            )}
            {!paths.length && shown && (
              <text
                x="54.5"
                y="87"
                textAnchor="middle"
                fontSize="95"
                fill="currentColor"
                opacity={info ? 0.65 : opacity / 100}
              >
                {item.front}
              </text>
            )}
            {paths.map((d, i) => (
              <g key={d} opacity={shown ? 1 : 0}>
                <path
                  className="ref"
                  d={d}
                  stroke="currentColor"
                  opacity={
                    mode === 'Guided' && i !== currentStroke
                      ? 0.045
                      : opacity / 100
                  }
                  strokeLinecap="round"
                  fill="none"
                  strokeWidth="3.5"
                />
                <path
                  d={d}
                  stroke="var(--green)"
                  strokeLinecap="round"
                  fill="none"
                  strokeWidth="3.5"
                  strokeDasharray={lengths[i]}
                  strokeDashoffset={
                    (lengths[i] ?? 0) * (1 - Math.min(1, Math.max(0, time - i)))
                  }
                  opacity={
                    time > i &&
                    time < limit &&
                    (solo === undefined || i === solo)
                      ? 1
                      : 0
                  }
                />
                {starts[i] && (mode !== 'Guided' || i === currentStroke) && (
                  <g transform={'translate(' + starts[i].join(' ') + ')'}>
                    <circle r="4.4" fill="var(--red)" />
                    <text
                      y="2.2"
                      fontSize="6.4"
                      textAnchor="middle"
                      fill="var(--paper)"
                      fontWeight="700"
                    >
                      {i + 1}
                    </text>
                  </g>
                )}
              </g>
            ))}
          </svg>
          <canvas
            width={872}
            height={872}
            ref={ref}
            aria-label="Writing pad. Use a finger, pen or mouse, or practise on paper."
            onPointerDown={(e) => {
              if (!e.isPrimary || e.button !== 0) return
              untouched.current = false
              e.currentTarget.setPointerCapture(e.pointerId)
              setPlaying(false)
              setTime(0)
              setSolo(undefined)
              setInfo('')
              active.current = [point(e)]
            }}
            onPointerMove={(e) => {
              if (active.current.length && e.isPrimary) {
                active.current.push(point(e))
                draw([...lines, active.current])
              }
            }}
            onPointerUp={(e) => {
              if (active.current.length && e.isPrimary) {
                const next = [...lines, [...active.current, point(e)]]
                active.current = []
                setLines(next)
              }
            }}
            onLostPointerCapture={() => {
              if (active.current.length) {
                active.current = []
                draw(lines)
              }
            }}
            onPointerCancel={() => {
              active.current = []
              draw(lines)
            }}
          />
        </div>

        <div className="pen-actions">
          <button
            aria-label="Undo"
            title="Undo last stroke"
            disabled={!lines.length}
            onClick={() => reset(lines.slice(0, -1))}
          >
            <Undo2 />
            {picker && <span>Undo</span>}
          </button>
          <button
            aria-label="Clear"
            title="Clear pad"
            disabled={!lines.length}
            onClick={() => reset()}
          >
            <Trash2 />
            {picker && <span>Clear</span>}
          </button>
          <button
            className="primary"
            disabled={!lines.length || !!info}
            onClick={check}
          >
            <Check /> {paths.length ? 'Check strokes' : 'Compare'}
          </button>
        </div>
        <small className={'pen-tip' + (info ? ' feedback' : '')} role="status">
          {info || instruction}
          {info && paths.length > 0 && ' This check is approximate.'}
        </small>
        {!picker && (
          <>
            <div className="pen-demo">{demo}</div>
            {status}
            {tools}
          </>
        )}
      </div>
      <div className="sheet">
        {Array.from({ length: 20 }, (_, i) => (
          <div key={i} className="gridlines">
            {i < 8 ? item.front : ''}
          </div>
        ))}
      </div>
    </div>
  )
}
