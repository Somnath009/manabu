import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, X } from 'lucide-react'
import { stop } from './Audio'
import type { Resource } from '../content/resources'

type Player = {
  setPlaybackRate(rate: number): void
  destroy(): void
}
type API = {
  Player: new (
    element: HTMLElement,
    options: {
      videoId?: string
      playerVars: Record<string, string | number>
      events: {
        onReady: (event: { target: Player }) => void
        onError: () => void
      }
    },
  ) => Player
}
declare global {
  interface Window {
    YT?: API
    onYouTubeIframeAPIReady?: () => void
  }
}
let api: Promise<API> | undefined
function loadPlayer() {
  if (window.YT?.Player) return Promise.resolve(window.YT)
  if (api) return api
  api = new Promise((resolve, reject) => {
    const script = document.createElement('script')
    const timer = window.setTimeout(failure, 12000)
    function failure() {
      clearTimeout(timer)
      script.remove()
      api = undefined
      reject(new Error('Player unavailable'))
    }
    window.onYouTubeIframeAPIReady = () => {
      clearTimeout(timer)
      if (window.YT?.Player) resolve(window.YT)
      else failure()
    }
    script.src = 'https://www.youtube.com/iframe_api'
    script.onerror = failure
    document.head.append(script)
  })
  return api
}
export function videoInfo(url: string) {
  const u = new URL(url)
  const id =
    u.hostname === 'youtu.be' ? u.pathname.slice(1) : u.searchParams.get('v')
  const list = u.searchParams.get('list')
  const start = Number(u.searchParams.get('t')?.replace(/s$/, '') ?? 0)
  if (
    !['youtu.be', 'youtube.com', 'www.youtube.com'].includes(u.hostname) ||
    (!id && !list)
  )
    return
  return {
    id,
    list,
    start,
    time: start
      ? Math.floor(start / 60) + ':' + String(start % 60).padStart(2, '0')
      : '',
  }
}
// Only initialise a fresh player. Pause, resume and speed changes belong to YouTube.
export function playerEvents(ready: () => void, fail: () => void) {
  return {
    onReady: ({ target }: { target: Pick<Player, 'setPlaybackRate'> }) => {
      target.setPlaybackRate(1)
      ready()
    },
    onError: fail,
  }
}
export function VideoPlayer({
  link,
  close,
}: {
  link: Resource
  close: () => void
}) {
  const host = useRef<HTMLDivElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const [state, set] = useState<'loading' | 'ready' | 'error' | 'local'>(
    'loading',
  )
  useEffect(() => {
    stop()
    dialog.current?.showModal()
    if (location.protocol === 'file:') {
      set('local')
      return
    }
    const info = videoInfo(link.url)!
    let player: Player | undefined
    let live = true
    const fail = () => {
      if (!live) return
      clearTimeout(timer)
      set('error')
    }
    const timer = setTimeout(fail, 18000)
    loadPlayer()
      .then((yt) => {
        if (!live || !host.current) return
        const mount = document.createElement('div')
        host.current.replaceChildren(mount)
        player = new yt.Player(mount, {
          videoId: info.id ?? undefined,
          playerVars: {
            controls: 1,
            autoplay: 1,
            playsinline: 1,
            origin: location.origin,
            rel: 0,
            start: info.start,
            ...(info.list ? { listType: 'playlist', list: info.list } : {}),
          },
          events: playerEvents(() => {
            if (!live) return
            clearTimeout(timer)
            set('ready')
          }, fail),
        })
      })
      .catch(fail)
    return () => {
      live = false
      clearTimeout(timer)
      player?.destroy()
    }
  }, [link.url])
  return (
    <dialog
      className="theater"
      ref={dialog}
      aria-label={link.title}
      onCancel={close}
    >
      <div className="between">
        <h3>{link.title}</h3>
        <button className="bare" aria-label="Close video" onClick={close}>
          <X />
        </button>
      </div>
      {state === 'loading' && <p role="status">Loading YouTube…</p>}
      <div
        className="frame"
        hidden={state !== 'ready' && state !== 'loading'}
        ref={host}
      />
      {state === 'local' && (
        <p>
          Open this chapter on YouTube and choose playback speed in the player.
          In-page playback is available on the hosted site.
        </p>
      )}
      {state === 'error' && (
        <p role="alert">
          This video couldn’t play here. Try the direct YouTube link.
        </p>
      )}
      <p>{link.tip}</p>
      <div className="between">
        <a
          className="textlink"
          target="_blank"
          rel="noopener noreferrer"
          href={link.url}
        >
          Open on YouTube <ArrowUpRight />
        </a>
      </div>
    </dialog>
  )
}
