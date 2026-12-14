import { useEffect, useState } from 'react'
import { Download, CircleCheck, Smartphone, CloudOff } from 'lucide-react'
import { books } from '../content/pictures'
import { Link } from 'react-router-dom'
import { showInstall, useInstall } from '../engine/install'
import { bookCache, booksSaved, saveBooks } from '../engine/offline'

const paths = Object.values(books).map((b) => b.path)
export function AppSettings() {
  const { installed } = useInstall()
  const show = useInstall(showInstall)
  const [ready, setReady] = useState(false)
  const [saved, setSaved] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, notify] = useState('')
  const file = globalThis.location?.protocol === 'file:'
  useEffect(() => {
    let active = true
    if (
      file ||
      !import.meta.env.PROD ||
      !navigator.serviceWorker ||
      !window.caches
    )
      return
    navigator.serviceWorker.ready
      .then(async (registration) => {
        if (!active || !registration.active) return
        const cached = await booksSaved(paths)
        if (active) {
          setSaved(cached)
          setReady(true)
        }
      })
      .catch(() => {
        if (active) notify('Offline storage is unavailable in this browser.')
      })
    return () => {
      active = false
    }
  }, [file])
  async function updateBooks() {
    setBusy(true)
    notify('')
    try {
      if (saved) await caches.delete(bookCache)
      else await saveBooks(paths)
      const complete = await booksSaved(paths)
      setSaved(complete)
      if (complete === saved)
        throw new Error('Book cache update did not finish')
      notify(
        complete
          ? 'Both books are saved on this device.'
          : 'Offline copies removed.',
      )
    } catch {
      notify(
        'Could not update the offline books. Check your connection and available space, then try again.',
      )
    } finally {
      setBusy(false)
    }
  }
  return (
    <section className="panel install-panel">
      <div className="between">
        <h2>
          <Smartphone />{' '}
          {installed
            ? 'Manabu is installed'
            : show
              ? 'Take Manabu with you'
              : 'Offline access'}
        </h2>
        {show && (
          <Link className="button primary" to="/install">
            <Download />
            Install Manabu
          </Link>
        )}
      </div>
      {file ? (
        <p>This preview includes the lessons, pictures and books.</p>
      ) : (
        <>
          <div className="offline-row">
            {ready ? <CircleCheck /> : <CloudOff />}
            <div>
              <strong>
                {ready
                  ? 'Core lessons ready offline'
                  : 'Offline access pending'}
              </strong>
              <small>
                {ready
                  ? 'The map, charts, practice and picture cards are available on this device.'
                  : 'Open the published site online and allow the first download to finish.'}
              </small>
            </div>
          </div>
          {ready && (
            <button disabled={busy} onClick={updateBooks}>
              <Download />
              {busy
                ? 'Updating books…'
                : saved
                  ? 'Remove offline books'
                  : 'Save both PDFs offline · 22 MB'}
            </button>
          )}
        </>
      )}
      <small>
        Videos, new stroke guides and online voices need an internet connection.
        Freehand writing works offline.
      </small>
      {message && <p role="status">{message}</p>}
    </section>
  )
}
