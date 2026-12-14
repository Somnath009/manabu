import { useInstall, showInstall } from '../engine/install'
import { NavLink, Link, useLocation } from 'react-router-dom'
import {
  Download,
  Map,
  Grid3x3,
  BookOpen,
  Shapes,
  CirclePlay,
  Settings2,
  Signpost,
  Bookmark,
  Images,
  PenLine,
  Info,
  X,
  Menu,
} from 'lucide-react'
import { useState, useEffect, useRef } from 'react'
import { Logo, Theme } from './Shared'

const pages = [
  ['Map', '/', Map],
  ['Lessons', '/learn', BookOpen],
  ['Charts', '/charts', Grid3x3],
  ['Practice', '/practice', Shapes],
  ['Videos', '/videos', CirclePlay],
] as const
export function Navigation() {
  const install = useInstall(showInstall)
  const { pathname } = useLocation()
  const [open, set] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const drawer = useRef<HTMLElement>(null)
  useEffect(() => {
    if (!open) return
    function dismiss(event: Event) {
      if (
        event.target instanceof Node &&
        !drawer.current?.contains(event.target) &&
        !trigger.current?.contains(event.target)
      )
        set(false)
    }
    function key(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        set(false)
        trigger.current?.focus()
      }
    }
    document.addEventListener('pointerdown', dismiss, true)
    document.addEventListener('focusin', dismiss)
    document.addEventListener('keydown', key)
    return () => {
      document.removeEventListener('pointerdown', dismiss, true)
      document.removeEventListener('focusin', dismiss)
      document.removeEventListener('keydown', key)
    }
  }, [open])
  return (
    <header className="rail">
      <div className="rail-inner">
        <Logo />
        <nav aria-label="Main navigation" className="journey-links">
          {pages.map(([title, url, Icon]) => (
            <NavLink key={url} end={url === '/'} to={url}>
              <Icon />
              {title}
            </NavLink>
          ))}
        </nav>
        <div className="utilities">
          <Theme />
          <button
            ref={trigger}
            aria-controls={open ? 'more-options' : undefined}
            aria-expanded={open}
            onClick={() => set(!open)}
            aria-label="More options"
            className="bare"
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
        {open && (
          <nav
            ref={drawer}
            id="more-options"
            className="drawer"
            aria-label="More options"
            onClick={() => set(false)}
          >
            <Link to="/roadmap">
              <Signpost />
              Learning roadmap
            </Link>
            <Link to="/pictures">
              <Images />
              Picture cards
            </Link>
            <Link to="/resources">
              <BookOpen />
              Resources & PDFs
            </Link>
            <Link to="/write">
              <PenLine />
              Writing studio
            </Link>
            <Link to="/library">
              <Bookmark />
              Word library
            </Link>
            {install && pathname !== '/install' && (
              <Link to="/install">
                <Download />
                Install Manabu
              </Link>
            )}
            <Link to="/settings">
              <Settings2 />
              App & settings
            </Link>
            <Link to="/about">
              <Info />
              About Manabu
            </Link>
          </nav>
        )}
      </div>
    </header>
  )
}
