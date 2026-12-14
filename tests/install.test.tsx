import { afterEach, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import Install from '../src/pages/Install'
import { AppSettings } from '../src/components/AppSettings'
import { detectDevice, requestInstall, useInstall } from '../src/engine/install'
const original = { ...useInstall.getInitialState() }
// Server rendering reads Zustand's initial snapshot. Mirror the simulated
// device before rendering without changing the live prompt handling.
function render(tree: Parameters<typeof renderToStaticMarkup>[0]) {
  Object.assign(
    useInstall.getInitialState(),
    { offer: undefined },
    useInstall.getState(),
  )
  return renderToStaticMarkup(tree)
}
const android =
  'Mozilla/5.0 (Linux; Android 14) Chrome/129.0 Mobile Safari/537.36'
const iphone =
  'Mozilla/5.0 (iPhone) AppleWebKit/605.1.15 Version/18 Mobile Safari/604.1'
const desktop = 'Mozilla/5.0 (Macintosh) Chrome/129 Safari/537.36'
const page = () =>
  render(
    <MemoryRouter initialEntries={['/install']}>
      <Install />
    </MemoryRouter>,
  )
const settings = () =>
  render(
    <MemoryRouter>
      <AppSettings />
    </MemoryRouter>,
  )
const offer = () =>
  Object.assign(new Event('beforeinstallprompt'), {
    prompt: vi.fn().mockResolvedValue({ outcome: 'dismissed' }),
  })
afterEach(() => {
  Object.assign(useInstall.getInitialState(), { offer: undefined }, original)
  useInstall.setState(original, true)
  vi.unstubAllGlobals()
})
it('does not expose or invoke a desktop prompt even on touch laptops', async () => {
  const event = offer()
  useInstall.setState({ ...detectDevice(desktop, 'Win32', 10), offer: event })
  expect(page()).not.toContain('Install Manabu')
  expect(settings()).not.toContain('/install')
  await requestInstall()
  expect(event.prompt).not.toHaveBeenCalled()
})
it('shows mobile settings entry and consumes an Android offer only on request', async () => {
  const event = offer()
  useInstall.setState({ ...detectDevice(android), offer: event })
  expect(settings()).toContain('href="/install"')
  expect(page()).toContain('Install Manabu')
  expect(event.prompt).not.toHaveBeenCalled()
  await Promise.all([requestInstall(), requestInstall()])
  expect(event.prompt).toHaveBeenCalledOnce()
  expect(page()).toContain('install later')
  expect(page()).not.toContain('class="primary"')
})
it('shows a manual guide when installation fails', async () => {
  const event = offer()
  event.prompt.mockRejectedValue(new Error('unsupported'))
  useInstall.setState({ ...detectDevice(android), offer: event })
  await requestInstall()
  expect(page()).toContain('could not open')
  expect(page()).toContain('Add to Home screen')
})
it.each([
  iphone,
  'Mozilla/5.0 (Macintosh) AppleWebKit/605.1.15 Version/18 Mobile Safari/604.1',
])('provides Safari steps on iOS and touch iPads %s', (ua) => {
  useInstall.setState({ ...detectDevice(ua, 'MacIntel', 5), offer: offer() })
  expect(page()).toContain('Add to Home Screen')
  expect(page()).toContain('Open as Web App')
  expect(page()).not.toContain('class="primary"')
})
it.each([
  android + ' Instagram',
  iphone + ' WhatsApp',
  android + '; wv)',
  iphone.replace('Version/18', 'CriOS/130'),
])('offers an external browser and copy option for %s', (ua) => {
  useInstall.setState({ ...detectDevice(ua), offer: offer() })
  expect(page()).toContain('Copy link')
  expect(page()).not.toContain('class="primary"')
})
it('removes install entries in an installed app', () => {
  useInstall.setState({
    ...detectDevice(android),
    installed: true,
    offer: offer(),
  })
  expect(page()).toContain('Manabu is installed')
  expect(page()).not.toContain('Install Manabu')
  expect(settings()).not.toContain('/install')
})
it('defers a real browser event and clears it after installation', async () => {
  const target = new EventTarget()
  vi.stubGlobal('window', target)
  vi.stubGlobal('navigator', { userAgent: android })
  vi.resetModules()
  const api = await import('../src/engine/install')
  const event = Object.assign(
    new Event('beforeinstallprompt', { cancelable: true }),
    { prompt: vi.fn() },
  )
  target.dispatchEvent(event)
  expect(event.defaultPrevented).toBe(true)
  expect(api.useInstall.getState().offer).toBe(event)
  expect(event.prompt).not.toHaveBeenCalled()
  target.dispatchEvent(new Event('appinstalled'))
  expect(api.useInstall.getState()).toMatchObject({
    installed: true,
    offer: undefined,
  })
})
it('recognises the matching installed app in a browser tab', async () => {
  vi.stubGlobal('window', new EventTarget())
  vi.stubGlobal('location', {
    origin: 'https://manabu.somnath.info',
    protocol: 'https:',
  })
  vi.stubGlobal('navigator', {
    userAgent: android,
    getInstalledRelatedApps: async () => [
      {
        platform: 'webapp',
        url: 'https://manabu.somnath.info/manifest.webmanifest',
      },
    ],
  })
  vi.resetModules()
  const api = await import('../src/engine/install')
  await vi.waitFor(() => expect(api.useInstall.getState().installed).toBe(true))
  expect(api.showInstall(api.useInstall.getState())).toBe(false)
})
it('hides the entry on iOS home screen launches', async () => {
  vi.stubGlobal('window', new EventTarget())
  vi.stubGlobal('navigator', { userAgent: iphone, standalone: true })
  vi.resetModules()
  const api = await import('../src/engine/install')
  expect(api.useInstall.getState().installed).toBe(true)
  expect(api.showInstall(api.useInstall.getState())).toBe(false)
})
