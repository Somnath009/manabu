import { Link } from 'react-router-dom'
import { Sun, Moon } from 'lucide-react'
import { pref, useApp } from '../engine/store'
export function Logo() {
  return (
    <Link to="/" className="logo">
      <img src="/mark.svg" alt="" />
      Manabu <span lang="ja">まなぶ</span>
    </Link>
  )
}
export function Theme() {
  const dark = useApp((s) => s.p.prefs.dark)
  return (
    <button
      className="bare"
      aria-label="Toggle theme"
      onClick={() => pref({ dark: !dark })}
    >
      {dark ? <Sun /> : <Moon />}
    </button>
  )
}
