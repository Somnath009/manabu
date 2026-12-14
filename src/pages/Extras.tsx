import { AppSettings } from '../components/AppSettings'
import { Guide } from './Videos'
import { cafe } from '../content/resources'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { useApp, pref } from '../engine/store'
import { AudioButton, VoiceSettings, stop } from '../components/Audio'
import { shuffle } from '../engine/deck'
const menu = [
  ['おちゃ', 'Tea', 350],
  ['コーヒー', 'Coffee', 400],
  ['みず', 'Water', 0],
] as const
function Dialog({
  choices,
  prompt,
  meaning,
  tip,
  onCorrect,
}: {
  choices: string[]
  prompt: string
  meaning: string
  tip: string
  onCorrect: () => void
}) {
  const [options] = useState(() => shuffle(choices)),
    [msg, set] = useState('')
  return (
    <>
      <small>Barista</small>
      <h3 lang="ja">{prompt}</h3>
      <AudioButton text={prompt} />
      <p>{meaning}</p>
      <div className="stack">
        {options.map((choice) => (
          <button
            key={choice}
            onClick={() => {
              if (choice === choices[0]) onCorrect()
              else set(tip)
            }}
          >
            {choice}
          </button>
        ))}
      </div>
      <p role="status">{msg}</p>
    </>
  )
}
export function Explore() {
  const audio = useApp((s) => s.p.prefs.audio)
  const [step, set] = useState(0),
    [order, pick] = useState(0)
  const [drink, english, price] = menu[order]
  return (
    <>
      <div className="eyebrow">Explore Japan · 京都</div>
      <h1>Conversation Café</h1>
      <Link to="/talk" className="textlink">
        Practise 25 conversations <ArrowRight />
      </Link>
      <p>Order a drink in Kyoto and confirm that you’ll have it here. </p>
      <div className="cafe">
        <svg
          viewBox="0 0 740 210"
          role="img"
          aria-label="A small Japanese lakeside café with a cup of tea on its wooden counter"
        >
          <rect width="740" height="210" fill="#efd4a9" />
          <image
            href="/fuji.webp"
            width="740"
            height="190"
            preserveAspectRatio="xMidYMid slice"
          />
          <path
            d="M0 0H740V12H0ZM25 0H46V180H25ZM680 0H706V180H680ZM240 0H250V180H240ZM490 0H500V180H490Z"
            fill="#68432c"
          />
          <path d="M0 158H740V210H0Z" fill="#a8653f" />
          <path d="M0 164H740M0 198H740" stroke="#cb9065" strokeWidth="4" />
          <path
            fill="#304e41"
            d="M0 0H154V80Q80 98 0 80ZM161 0H306V74Q238 94 161 78ZM312 0H452V45Q384 70 312 55Z"
          />
          <text x="84" y="53" fill="#f7edd7" fontSize="33" letterSpacing="12">
            喫茶店
          </text>
          <ellipse cx="367" cy="185" rx="90" ry="12" fill="#67402c" />
          <ellipse cx="365" cy="178" rx="73" ry="12" fill="#ceaa79" />
          <path
            fill="#ebeddb"
            d="M309 115Q311 180 344 181H386Q419 180 421 115Z"
          />
          <ellipse cx="365" cy="115" rx="56" ry="12" fill="#fdf8df" />
          <ellipse
            cx="365"
            cy="117"
            rx="50"
            ry="9"
            fill={order === 0 ? '#899958' : order === 1 ? '#604333' : '#9cc6cb'}
          />
          <path
            d="M320 149Q363 158 411 149"
            fill="none"
            stroke="#4e7964"
            strokeWidth="6"
          />
        </svg>
      </div>
      <section className="panel focus">
        <div className="eyebrow">
          {step < 3 ? 'Step ' + (step + 1) + ' of 3' : 'Order complete'}
        </div>
        {step === 0 ? (
          <>
            <h2>Choose your drink</h2>
            <p>
              {audio ? 'Listen to' : 'Read'} the menu. Then say the drink name
              followed by をください (please give me).
            </p>
            {menu.map(([name, label, yen], i) => (
              <div className="line between" key={name}>
                <AudioButton text={name} compact />
                <button aria-pressed={order === i} onClick={() => pick(i)}>
                  {name} · {label}
                </button>
                <span>¥{yen}</span>
              </div>
            ))}
            <p>
              店内 (てんない) means inside the shop. To confirm, say
              はい、おねがいします。
            </p>
            <AudioButton
              text={drink + 'をください。'}
              label="Rehearse your order"
            />
            <button className="primary" onClick={() => set(1)}>
              Order {english.toLowerCase()} <ArrowRight />
            </button>
          </>
        ) : step === 1 ? (
          <Dialog
            key={1}
            prompt="ごちゅうもんは？"
            meaning={
              'What would you like? Ask for ' + english.toLowerCase() + '.'
            }
            choices={[order, ...[0, 1, 2].filter((i) => i !== order)].map(
              (i) => menu[i][0] + 'をください。',
            )}
            tip={'Look for ' + drink + ' followed by をください。'}
            onCorrect={() => set(2)}
          />
        ) : step === 2 ? (
          <Dialog
            key={2}
            prompt="てんないでよろしいですか。"
            meaning="Will you have it here? Confirm politely."
            choices={[
              'はい、おねがいします。',
              'いいえ。',
              'おはようございます。',
            ]}
            tip="いいえ means no. おはようございます is a morning greeting. Start with はい."
            onCorrect={() => {
              set(3)
            }}
          />
        ) : (
          <>
            <h2>ありがとうございます。</h2>
            <p>
              Thank you! Your {english.toLowerCase()} is ready. Total ¥{price}.
            </p>
            <AudioButton text="ありがとうございます。" />
            <button className="primary" onClick={() => set(0)}>
              Order again
            </button>
          </>
        )}
      </section>
      <Guide link={cafe} />
    </>
  )
}
export function Settings() {
  const p = useApp((s) => s.p)
  return (
    <>
      <div className="eyebrow">Preferences</div>
      <h1>Settings</h1>
      <AppSettings />
      <section className="panel setup">
        {p.prefs.audio && <VoiceSettings />}
        {(
          [
            ['dark', 'Dark theme'],
            ['romaji', 'Romaji reading hints'],
            ['furigana', 'Show pronunciation hints'],
            ['audio', 'Pronunciation audio'],

            ['reduced', 'Reduce motion'],
          ] as const
        ).map(([key, label]) => (
          <label className="between" key={key}>
            {label}
            <input
              type="checkbox"
              checked={p.prefs[key]}
              onChange={(e) => {
                stop()
                pref({ [key]: e.target.checked })
              }}
            />
          </label>
        ))}
      </section>
      <p>
        Theme, playback speed and voice are saved on this device when storage is
        available. Other settings reset on reload. Manabu keeps no study
        history.
      </p>
    </>
  )
}
export function About() {
  return (
    <article className="about">
      <div className="eyebrow">About & credits</div>
      <h1>Manabu · まなぶ</h1>
      <p>
        Learn a sound, write it, recognise it in context and recall it again
        after a break. Start with five vowels, then build up to everyday
        Japanese.
      </p>
      <h3>Educational preview</h3>
      <p>
        These original examples, memory cues and activities are drafts awaiting
        fluent-speaker review. Memory cues are associations, not historical
        origins. This foundation course does not cover a full JLPT level.
      </p>
      <h3>Writing & audio</h3>
      <p>
        Paths from <a href="https://kanjivg.tagaini.net/">KanjiVG</a> ©
        2009–2026 Ulrich Apel, release r20260714. The extracted paths and
        numbered, animated adaptations are available under{' '}
        <a href="https://creativecommons.org/licenses/by-sa/3.0/">
          CC BY-SA 3.0
        </a>
        . Guides load from GitHub on demand. The installed app can reuse
        recently opened guides offline.
      </p>
      <p>
        Writing feedback compares approximate stroke geometry. Google Japanese
        is preferred when available. The recorded kana option uses{' '}
        <a href="https://huggingface.co/datasets/arsalan-anwari/kana-sounds">
          Kana Sounds
        </a>
        , recorded by FUN Japanese Learning and compiled by Arsalan Anwari,
        under{' '}
        <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.
        Clips stream on demand at the selected speed. Other playback uses your
        Japanese device voice, which may use a network service. Pronunciation
        may vary. Disable audio in Settings for silent study.
      </p>
      <h3>Character references</h3>
      <p>
        The 2,136 everyday characters are grouped by Japanese school grade using
        the{' '}
        <a href="https://kanji.gracefulsandbox.com/kanji-list.html">
          Jōyō grade index
        </a>
        . Dictionary lookups send the selected kanji to{' '}
        <a href="https://kanjiapi.dev/">Kanji API</a>. KANJIDIC is the property
        of the{' '}
        <a href="https://www.edrdg.org/edrdg/licence.html">
          Electronic Dictionary Research and Development Group
        </a>
        . Displayed readings and meanings retain their{' '}
        <a href="https://creativecommons.org/licenses/by-sa/4.0/">
          CC BY-SA 4.0 licence
        </a>
        .
      </p>
      <h3>Video lessons</h3>
      <p>
        Preview images load from YouTube. Videos start at normal speed. Adjust
        playback in YouTube’s own player. A standalone copy opens videos
        directly on YouTube.
      </p>
      <h3>Further study</h3>
      <p>
        <a href="https://www.irodori.jpf.go.jp/en/">
          Japan Foundation · Irodori
        </a>{' '}
        offers additional everyday practice. For exam information visit the{' '}
        <a href="https://www.jlpt.jp/e/">official JLPT site</a>.
      </p>
      <p>
        Map illustration created with OpenAI. Icons by Lucide. Picture cards use
        Basic Vocabulary and To Japan’s N5 Kanji with Pictures. Each card links
        to its original page.
      </p>
      <Link to="/learn" className="primary">
        See lessons
      </Link>
      <section className="creator" aria-labelledby="creator-name">
        <div className="signature" aria-hidden="true">
          SP
        </div>
        <div>
          <span className="eyebrow">Designed & built by</span>
          <h2 id="creator-name">Somnath Paul</h2>
          <small>Full-stack developer · Kolkata, India</small>
          <p>
            I built Manabu while learning Japanese myself. I wanted one place to
            hear a word, practise writing it and try it in a conversation.
          </p>
          <a
            className="textlink"
            href="https://www.somnath.info/"
            target="_blank"
            rel="noreferrer"
          >
            Visit my portfolio <ArrowUpRight />
          </a>
        </div>
      </section>
    </article>
  )
}
