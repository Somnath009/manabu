import { useEffect, useState } from 'react'
import { Download, CircleCheck, Smartphone, CloudOff } from 'lucide-react'
import { books } from '../content/pictures'
import { useInstall } from '../engine/install'
import { bookCache, booksSaved, saveBooks } from '../engine/offline'

const paths = Object.values(books).map((b) => b.path)
export function AppSettings() {
  const { offer, installed } = useInstall()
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
  async function install() {
    if (!offer) return
    useInstall.setState({ offer: undefined })
    try {
      await offer.prompt()
    } catch {
      notify('Use your browser menu to add Manabu to your home screen.')
    }
  }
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
          {installed ? 'Manabu on this device' : 'Take Manabu with you'}
        </h2>
        {!installed && offer && (
          <button className="primary" onClick={install}>
            <Download /> Install Manabu
          </button>
        )}
      </div>
      {file ? (
        <p>
          This preview includes the lessons, pictures and books. To install
          Manabu, open the hosted site on your phone.
        </p>
      ) : (
        <>
          {!installed && !offer && (
            <p>
              On iPhone, open Manabu in Safari and tap Share → Add to Home
              Screen. Turn on Open as Web App and tap Add. On Android, look for
              Install app in your browser menu.
            </p>
          )}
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
