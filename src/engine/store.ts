import { create } from 'zustand'
import { fresh, type Profile } from './memory'

const storageKey = 'manabu.display.v1'
function readSettings() {
  try {
    return JSON.parse(globalThis.localStorage?.getItem(storageKey) ?? 'null')
  } catch {
    return null
  }
}
export function loadProfile(): Profile {
  const p = fresh()
  const saved = readSettings()
  if (typeof saved?.dark === 'boolean') p.prefs.dark = saved.dark
  if (
    typeof saved?.speed === 'number' &&
    saved.speed >= 0.5 &&
    saved.speed <= 1.5
  )
    p.prefs.speed = saved.speed
  if (typeof saved?.voice === 'string') p.prefs.voice = saved.voice
  return p
}
export const useApp = create<{ p: Profile }>(() => ({ p: loadProfile() }))
export function pref(patch: Partial<Profile['prefs']>) {
  useApp.setState(({ p }) => ({ p: { prefs: { ...p.prefs, ...patch } } }))
  if (!('dark' in patch || 'speed' in patch || 'voice' in patch)) return
  const { dark, speed, voice } = useApp.getState().p.prefs
  try {
    const previous = readSettings()
    globalThis.localStorage?.setItem(
      storageKey,
      JSON.stringify({
        dark:
          'dark' in patch
            ? dark
            : typeof previous?.dark === 'boolean'
              ? previous.dark
              : undefined,
        speed,
        voice,
      }),
    )
  } catch {
    // Fall back to the active session.
  }
}
