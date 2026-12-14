import { create } from 'zustand'
import { fresh, type Profile } from './memory'
export const useApp = create<{ p: Profile }>(() => ({ p: fresh() }))
export function pref(patch: Partial<Profile['prefs']>) {
  useApp.setState(({ p }) => ({ p: { prefs: { ...p.prefs, ...patch } } }))
}
