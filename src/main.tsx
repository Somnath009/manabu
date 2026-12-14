import './engine/install'
import { trackHover } from './engine/hover'
import { createRoot } from 'react-dom/client'
import {
  BrowserRouter,
  HashRouter,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom'
import { useEffect, lazy, Suspense } from 'react'
import { useApp } from './engine/store'
import { AudioStatus, stop } from './components/Audio'
import './styles.css'
import './journey.css'
import './studio.css'
import './learning.css'
import './explore.css'
import './writing.css'
import './layout.css'
import './hiragana.css'
import Home from './pages/Home'
const Install = lazy(() => import('./pages/Install'))
const Workspace = lazy(() => import('./pages/Workspace'))
const Lesson = lazy(() => import('./pages/Lesson'))
const Router = location.protocol === 'file:' ? HashRouter : BrowserRouter
function App() {
  useEffect(() => trackHover(document), [])
  const { pathname, search } = useLocation()
  const pageKey = pathname === '/write' ? pathname : pathname + search
  const { dark, reduced } = useApp((s) => s.p.prefs)
  useEffect(() => {
    document
      .querySelector('meta[name=theme-color]')
      ?.setAttribute('content', dark ? '#000000' : '#faf8f0')
  }, [dark])
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pageKey])
  useEffect(() => {
    stop()
    document.title = 'Manabu · ' + (pathname.split('/')[1] || 'Learn Japanese')
  }, [pathname, search])
  return (
    <div
      className={'app' + (dark ? ' dark' : '') + (reduced ? ' reduced' : '')}
    >
      <AudioStatus />

      <Suspense fallback={<p className="loading">Loading Manabu…</p>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/install" element={<Install />} />

          <Route
            path="/learn/:course/:lesson"
            element={<Lesson key={pathname + search} />}
          />
          <Route path="*" element={<Workspace key={pageKey} />} />
        </Routes>
      </Suspense>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(
  <Router>
    <App />
  </Router>,
)
