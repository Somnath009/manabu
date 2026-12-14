import { lazy } from 'react'
import { Navigate, Link, Route, Routes } from 'react-router-dom'
import { Navigation } from '../components/Navigation'
import Charts from './Charts'
import Videos from './Videos'
import Home from './Home'
import { Learn, Library, Write } from './StudyHub'
import { Roadmap, Resources } from './Guides'
import Pictures from './Pictures'
import { Practice } from './Practice'
import { Settings, Explore, About } from './Extras'
const Field = lazy(() => import('./Field'))
export default function Workspace() {
  return (
    <Routes>
      <Route path="/explore" element={<Home />} />
      <Route
        path="*"
        element={
          <>
            <Navigation />
            <main className="content">
              <Routes>
                <Route path="/read/:id?" element={<Field />} />
                <Route path="/talk/:id?" element={<Field />} />
                <Route path="/exam" element={<Field />} />
                <Route path="/charts" element={<Charts />} />
                <Route path="/videos" element={<Videos />} />
                <Route path="/cafe" element={<Explore />} />
                <Route path="/roadmap" element={<Roadmap />} />
                <Route path="/pictures" element={<Pictures />} />
                <Route path="/resources" element={<Resources />} />
                {['dashboard', 'progress', 'onboarding', 'review'].map(
                  (path) => (
                    <Route
                      key={path}
                      path={'/' + path}
                      element={
                        <Navigate
                          to={path === 'review' ? '/practice' : '/roadmap'}
                          replace
                        />
                      }
                    />
                  ),
                )}
                <Route path="/learn" element={<Learn />} />
                <Route path="/practice" element={<Practice />} />

                <Route path="/library/:id?" element={<Library />} />
                <Route path="/write" element={<Write />} />

                <Route path="/settings" element={<Settings />} />
                <Route path="/about" element={<About />} />
                <Route
                  path="*"
                  element={
                    <>
                      <h1>Page not found</h1>
                      <Link to="/learn">Go to lessons</Link>
                    </>
                  }
                />
              </Routes>
            </main>
          </>
        }
      />
    </Routes>
  )
}
