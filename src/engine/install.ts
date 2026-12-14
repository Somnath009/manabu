import { create } from 'zustand'

interface InstallEvent extends Event {
  prompt: () => Promise<unknown>
}

export const useInstall = create<{ offer?: InstallEvent; installed: boolean }>(
  () => ({
    installed:
      !!globalThis.matchMedia?.('(display-mode: standalone)').matches ||
      !!(
        globalThis.navigator as
          (Navigator & { standalone?: boolean }) | undefined
      )?.standalone,
  }),
)

// Listen before the lazy settings route loads. Each prompt can be used once.
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault()
    useInstall.setState({ offer: event as InstallEvent })
  })
  window.addEventListener('appinstalled', () =>
    useInstall.setState({ offer: undefined, installed: true }),
  )
}
