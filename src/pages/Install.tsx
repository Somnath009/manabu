import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CheckCircle2,
  Copy,
  Download,
  Share,
  Smartphone,
} from 'lucide-react'
import { Navigation } from '../components/Navigation'
import { useInstall, requestInstall, canPrompt } from '../engine/install'
import './install.css'

export default function Install() {
  const state = useInstall()
  const {
    installed,
    checking,
    ios,
    android,
    embedded,
    browser,
    notice,
    prompting,
  } = state
  const [copy, setCopy] = useState('')
  const file = globalThis.location?.protocol === 'file:'
  const address = file
    ? 'https://manabu.somnath.info/install'
    : (globalThis.location?.origin ?? 'https://manabu.somnath.info') +
      '/install'
  const outside =
    embedded ||
    (ios && browser !== 'Safari') ||
    (android &&
      !['Chrome', 'Edge', 'Samsung Internet', 'Firefox'].includes(browser) &&
      !state.offer)
  const ready = installed || checking || file
  const native = canPrompt(state)
  async function copyLink() {
    try {
      await navigator.clipboard.writeText(address)
      setCopy('Link copied')
    } catch {
      setCopy('Select the address below and copy it.')
    }
  }
  const steps = ios
    ? [
        <>
          Tap <strong>Share</strong> <Share aria-hidden="true" /> in Safari. If
          hidden, open the <strong>More</strong> menu first.
        </>,
        <>
          Scroll down and choose <strong>Add to Home Screen</strong>. If
          missing, look in <strong>Edit Actions</strong>.
        </>,
        <>
          Turn on <strong>Open as Web App</strong> if shown, then tap{' '}
          <strong>Add</strong>.
        </>,
      ]
    : [
        <>
          Open the <strong>{outside ? 'Chrome' : browser}</strong> menu{' '}
          {browser === 'Samsung Internet' && !outside ? '☰' : '⋮'}.
        </>,
        <>
          Choose{' '}
          <strong>
            {browser === 'Samsung Internet' && !outside
              ? 'Add page to → Home screen'
              : 'Add to Home screen'}
          </strong>{' '}
          or <strong>Install app</strong>.
        </>,
        <>
          Choose <strong>Install</strong> if offered, then confirm. If only a
          shortcut is available, it opens Manabu in your browser.
        </>,
      ]
  return (
    <>
      <Navigation />
      <main className="content">
        <article className="install-guide panel">
          <div className="install-brand">
            <img src="/apple-touch-icon.png" width="64" height="64" alt="" />
            <div>
              <small>
                {file
                  ? 'Offline preview'
                  : installed
                    ? 'Installed'
                    : state.mobile
                      ? (ios ? 'iOS' : 'Android') + ' · ' + browser
                      : 'Desktop · ' + browser}
              </small>
              <h1>
                {installed
                  ? 'Manabu is installed'
                  : state.mobile && !file
                    ? 'Install Manabu'
                    : 'Manabu on your phone'}
              </h1>
            </div>
          </div>
          {installed ? (
            <p role="status">
              <CheckCircle2 /> You’re all set. Open Manabu from your device’s
              app list or home screen.
            </p>
          ) : checking ? (
            <p role="status">Checking installation…</p>
          ) : file || !state.mobile ? (
            <>
              <p>
                <Smartphone /> Open this address on your iPhone, iPad or Android
                device to see the steps for your browser.
              </p>
              <code>{address}</code>
              {!file && (
                <small>
                  On this computer, you can also use your browser’s app menu if
                  installation is supported.
                </small>
              )}
            </>
          ) : (
            <>
              <p>
                Open your lessons from your home screen. Study the charts,
                picture cards and core lessons offline after the first download.
              </p>
              {native && (
                <button className="primary" onClick={requestInstall}>
                  <Download /> Install Manabu
                </button>
              )}
              {(prompting || notice) && (
                <p role="status">
                  {prompting ? 'Waiting for your browser…' : notice}
                </p>
              )}
              {outside && (
                <section className="open-externally">
                  <strong>Open in {ios ? 'Safari' : 'Chrome'} first</strong>
                  <p>
                    Use the {embedded ? 'in-app menu' : 'share menu'} to open
                    this page in {ios ? 'Safari' : 'Chrome'}, or copy the link
                    and paste it there.
                  </p>
                  <button className="soft" onClick={copyLink}>
                    <Copy />
                    Copy link
                  </button>
                  <small role="status">{copy}</small>
                  <code>{address}</code>
                </section>
              )}
              {!prompting && (
                <details
                  open={!native && !outside}
                  key={native ? 'native' : 'manual'}
                >
                  <summary>
                    {native
                      ? 'Install manually'
                      : ios
                        ? 'Add in Safari'
                        : 'Add from the browser menu'}
                  </summary>
                  <ol>
                    {steps.map((step, i) => (
                      <li key={i}>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </details>
              )}
              {!outside && !native && !prompting && (
                <small>
                  {ios
                    ? 'Already added it? Launch Manabu from your home screen.'
                    : 'Missing the option? Check your app list or open this link in Chrome outside Instagram or WhatsApp.'}
                </small>
              )}
            </>
          )}
          <Link className="textlink" to={installed ? '/learn' : '/'}>
            {installed
              ? 'Go to lessons'
              : ready
                ? 'Explore Manabu'
                : 'Continue in browser'}{' '}
            <ArrowRight />
          </Link>
        </article>
      </main>
    </>
  )
}
