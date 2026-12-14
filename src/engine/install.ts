import { create } from 'zustand'

interface InstallEvent extends Event {
  prompt: () => Promise<{ outcome?: string } | void>
  userChoice?: Promise<{ outcome: string }>
}

export function detectDevice(ua: string, platform = '', touch = 0) {
  const ios =
    /iPad|iPhone|iPod/i.test(ua) || (platform === 'MacIntel' && touch > 1)
  const android = /Android/i.test(ua) && !/Android TV|Smart-TV/i.test(ua)
  const mobile = ios || android
  const embedded =
    mobile &&
    (/Instagram|WhatsApp|FBAN|FBAV|FB_IAB|Messenger|TikTok|Bytedance|Line\/|MicroMessenger|LinkedInApp|;\s*wv\b/i.test(
      ua,
    ) ||
      (ios &&
        /AppleWebKit/i.test(ua) &&
        !/Safari|CriOS|EdgiOS|FxiOS/i.test(ua)))
  const browser = embedded
    ? /Instagram/i.test(ua)
      ? 'Instagram'
      : /WhatsApp/i.test(ua)
        ? 'WhatsApp'
        : 'In-app browser'
    : /SamsungBrowser/i.test(ua)
      ? 'Samsung Internet'
      : /Edg(A|iOS)?\//i.test(ua)
        ? 'Edge'
        : /FxiOS|Firefox/i.test(ua)
          ? 'Firefox'
          : /OPR\/|Opera/i.test(ua)
            ? 'Opera'
            : /Chrome|CriOS/i.test(ua)
              ? 'Chrome'
              : /Safari/i.test(ua)
                ? 'Safari'
                : 'Browser'
  return { ios, android, mobile, embedded, browser }
}
type Device = ReturnType<typeof detectDevice>
type Status = {
  offer?: InstallEvent
  installed: boolean
  checking: boolean
  prompting: boolean
  notice: string
}
const nav = globalThis.navigator as
  | (Navigator & {
      standalone?: boolean
      getInstalledRelatedApps?: () => Promise<
        { platform: string; url?: string; id?: string }[]
      >
    })
  | undefined
const standalone = globalThis.matchMedia?.('(display-mode: standalone)')
const running = () =>
  !!(
    standalone?.matches ||
    nav?.standalone ||
    globalThis.matchMedia?.('(display-mode: window-controls-overlay)').matches
  )
const file = globalThis.location?.protocol === 'file:'
const device = detectDevice(
  nav?.userAgent ?? '',
  nav?.platform,
  nav?.maxTouchPoints,
)
export const useInstall = create<Status & Device>(() => ({
  ...device,
  installed: running(),
  checking: false,
  prompting: false,
  notice: '',
}))
export function showInstall(state: Status & Device) {
  return state.mobile && !file && !state.installed && !state.checking
}
function installed() {
  useInstall.setState({
    installed: true,
    offer: undefined,
    checking: false,
    prompting: false,
    notice: '',
  })
}
export function canPrompt(state: Status & Device) {
  return (
    showInstall(state) &&
    state.android &&
    !state.embedded &&
    !!state.offer &&
    !state.prompting
  )
}
export async function requestInstall() {
  const state = useInstall.getState()
  const offer = state.offer
  if (!offer || !canPrompt(state)) return
  useInstall.setState({ offer: undefined, prompting: true, notice: '' })
  try {
    const result = (await offer.prompt()) ?? (await offer.userChoice)
    if (!useInstall.getState().installed) {
      useInstall.setState({
        notice:
          result?.outcome === 'accepted'
            ? 'Installation requested. Look for Manabu on your home screen or in your app list.'
            : 'You can install later from the browser menu.',
      })
    }
  } catch {
    useInstall.setState({
      notice: 'The install prompt could not open. Follow the steps below.',
    })
  } finally {
    useInstall.setState({ prompting: false })
  }
}
async function checkInstalled() {
  if (running()) return installed()
  if (!nav?.getInstalledRelatedApps || file) return
  useInstall.setState({ checking: true })
  let timer: ReturnType<typeof setTimeout> | undefined
  try {
    const apps = await Promise.race([
      nav.getInstalledRelatedApps(),
      new Promise<[]>((resolve) => {
        timer = setTimeout(() => resolve([]), 1500)
      }),
    ])
    if (
      apps.some(
        (app) =>
          app.platform === 'webapp' &&
          ((app.url &&
            new URL(app.url, location.origin).href ===
              location.origin + '/manifest.webmanifest') ||
            (app.id &&
              new URL(app.id, location.origin).href === location.origin + '/')),
      )
    )
      installed()
  } catch {
    // A restricted browser can still use the manual guide.
  } finally {
    clearTimeout(timer)
    useInstall.setState({ checking: false })
  }
}
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault()
    if (!device.android || device.embedded || file || running()) return
    useInstall.setState({
      offer: event as InstallEvent,
      installed: false,
      notice: '',
    })
  })
  window.addEventListener('appinstalled', installed)
  standalone?.addEventListener?.('change', () => {
    if (running()) installed()
  })
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) void checkInstalled()
  })
  void checkInstalled()
}
