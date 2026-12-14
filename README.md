# Manabu · まなぶ

A frontend-only Japanese learning preview built with React, Vite, TypeScript, React Router, Zustand, Tailwind CSS and a Vite PWA worker. No login or backend is required.

## Run

Use a recent Node 22 or 24 release and npm. With dependencies already installed, start at the second command.

```sh
npm ci
npm run dev
```

Run `npm run check` for ESLint, strict TypeScript, Vitest, the production build and a simulated offline run of the generated service worker. Use `npm run preview` to serve the resulting dist directory. For Vercel, use the Vite preset with the repository root, build command `npm run build` and output `dist`. The supplied rewrite serves the router on direct visits. Verify a fresh deep link on the deployed host before publishing.

Use `npm run standalone` for a single HTML file in preview/Manabu.html. It embeds the art, both original books, picture prompts, CSS and JavaScript. Hash routes work from disk. Run `node scripts/verify-standalone.mjs` after building to check the module syntax and compare the 166 embedded files to the originals. Normal hosted pages request individual images on demand and only open a PDF when selected. The standalone copy is larger because both books are inside it.

## Learning flow

- Start on the map or visit /roadmap for definitions, examples and six practical goals. Choose any topic in any order. The roadmap draws on the [Japan Foundation’s Irodori Starter approach](https://www.irodori.jpf.go.jp/assets/data/starter/pdf/X_howto_en.pdf). The path through the six stops is Manabu’s own.
- 248 lessons include 24 kana units, 120 characters in 24 kanji units, 800 vocabulary entries in 160 sets and 40 grammar units. The curriculum is aimed at beginning learners working toward N5. It is an independent selection.
- /read has 30 short readings with 60 questions. /talk offers 25 guided role plays. /exam has five unofficial original practice sets with English prompts, explanations, replayable audio and optional section timers. Scores are raw totals. Switching tabs does not pause the clock. Leaving or reloading clears the attempt.
- Data for new lessons lives in src/content/lexicon.txt, patterns.txt and characters.txt. Stories, conversations, listening prompts and question banks live in stories.txt, dialogues.txt, listening.txt and gaps.txt. Keep topic links in sync when editing and run npm run check.
- Under Lessons → Hiragana, tap a word or particle to see its meaning and hear its reading. Try the rhythm exercise by tapping each kana in sequence. The feedback compares the gaps between your taps. It never uses a microphone.
- Jump between discovery, writing, reading and quizzes. You can skip tasks and retry at any time. The score and missed set stay in the current activity. Only explicit theme, voice and playback speed choices persist locally. Other preferences reset on reload. Manabu ignores any study records saved by older versions and leaves them intact.
- /pictures offers 54 vocabulary and 110 kanji cards across 16 topics. The kanji set uses 108 different characters, with a second example for 書 and 会. Select picture first, Japanese first or quiz. Browse to search or open a specific card. Each revealed card links to the original book page. PDF viewers vary in their support for page fragments.
- /resources offers the two supplied guides with chapter links, videos, listening practice and graded readers. The PDF text and artwork belong to their respective creators. Confirm permission for distribution of the PDFs and illustrations before public release. The new examples and glosses are independently written and can differ from the guide. Basic Vocabulary has 56 pages and To Japan’s N5 Kanji with Pictures has 12.
- In Charts, tap a heading to select a row, or use Select to build a custom deck. Play all highlights each kana. Details opens a study card. Flashcards can repeat the missed set.
- Picture cards, chart flashcards (including selections), Recognise and Recall open in a repeatable order for the learner’s local date. Each card gets a turn at the front before the opener repeats. Open the deck again the next day to get the new order. Active rounds stay intact at midnight. A direct picture link opens that card first. Manual shuffles and retries are available at any time without saving progress.
- At /write, use the arrows or the character menu to change characters. Switching kana scripts keeps the same sound. Select a numbered preview to replay one stroke or use Play to watch the entire character. Memory hides the character and example until you request a hint or check your writing. The grid, guide opacity and writing mode carry over to the next character in the studio.
- Each kana chart has 46 basics, 25 marked sounds and 33 blended sounds. The Kanji chart contains 2,136 Jōyō characters by school grade, with unofficial example sets for N5–N1. Choose Show all to view the entire set. Full dictionary readings and stroke counts require a network lookup. These are reference entries, not 2,136 complete lessons.
- Videos includes the supplied hiragana video, Hindi playlist, Minna no Nihongo vocabulary playlist and additional beginner resources. Units include topic videos or a shared foundation review. Row links use timed YouTube chapters. Preview images load from YouTube. Clicking a video on the hosted site opens a YouTube player at normal speed with a direct link. The player’s own controls manage subsequent speed changes independently of study audio. Standalone file previews open YouTube in a separate tab.
- Choose a familiar unit under Practice. Vocabulary adds dictation, word order and missing kana. Grammar adds sentence order. The café teaches one exchange with a choice of three drinks. The studio supports tracing, guided and independent writing, adjustable guides, approximate geometry checks and print sheets.
- Map previews always play at 0.82× without a speed selector. On study pages, playback speed is shared by recordings, speech synthesis, repeats, chart playback and stroke animations. It defaults to 0.82×. A speed change restarts the current synthesized phrase. Actual speech rate and voice availability depend on the device.

## Practice levels

Choose any level on the Practice page. Beginner limits lesson choices to two and stays in the selected unit. Intermediate and Advanced draw distractors from compatible lessons and add extra assembly tiles. Advanced includes typed recall, which accepts Japanese keyboard input with normalized width, punctuation and spaces. The levels describe exercise difficulty, not a proficiency certification.

A day in Japan has eight situations per level. Read the dialogue or use Listen first with an optional transcript. Each response reveals an explanation. The end screen can repeat missed situations during the current visit. The full-screen map supports the left and right arrow keys, direct stop selection, lesson links and Escape.

## Code and data

- src/content contains the row definitions, word list, grammar, kanji and source manifest. Reusable lesson objects join stable item IDs, activities and example content.
- src/content/pictures.txt groups card rows by book, PDF page and topic. The columns are character or word, reading, meaning, example, translation and optional full word. The image name uses the book, page and zero-based position. src/content/readings.json maps each example to the kana pronunciations of its kanji groups in order.
- src/engine/memory.ts defines lesson steps. src/engine/store.ts stores display and playback choices in manabu.display.v1. Study history is never stored.
- src/components/Studio.tsx and src/engine/ink.ts only draw filtered path data from KanjiVG. They compare the stroke count, order, direction, endpoints and sampled shape. The score is practice feedback. Guides are fetched on demand from the pinned release on raw.githubusercontent.com and reused in memory until reload. This contacts a third party on first use. No downloaded archive is included. With a missing guide the studio switches to unscored freehand practice with an optional printed shape.
- src/components/Audio.tsx prefers Google Japanese when the browser provides it. Settings can override that choice. With no Google Japanese voice or in recorded mode, individual kana come from local overrides when available, then from [Kana Sounds](https://huggingface.co/datasets/arsalan-anwari/kana-sounds) by Arsalan Anwari, recordings from FUN Japanese Learning under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Clips are played at the selected speed, with pitch preservation where available. No recordings are bundled. A Japanese device voice handles longer text or unavailable recordings. Settings can also force a specific Japanese voice. If Google Japanese is unavailable, the speech fallback prefers known Japanese female voices where available. There is no microphone access.
- src/content/grades.json uses the [school-grade reference](https://kanji.gracefulsandbox.com/kanji-list.html), reordered by code point. The app sends a selected kanji to [Kanji API](https://kanjiapi.dev/) for optional details. Readings and glosses from KANJIDIC are the property of the Electronic Dictionary Research and Development Group and retain [their licence](https://www.edrdg.org/edrdg/licence.html). The map illustration was generated for this project.
- The production PWA caches the app shell, bundled lessons, maps and all 164 picture prompts during the first service worker installation. It can reuse recently fetched stroke diagrams and kanji dictionary responses. Videos, streamed audio, remote voices and new guides require a connection. No study history is stored.

## Install and use offline

1. Deploy the project at the root of an HTTPS site. Use the supplied Vercel config to serve deep links through the app shell. Include the static files at their original URLs.
2. On iPhone open the site in Safari, choose Share → Add to Home Screen and enable Open as Web App. Share https://manabu.somnath.info/install directly. On Android and iOS, the menu and App & settings link to the install guide. Only a user tap in a supported Android browser opens the native prompt. Desktop visitors can use their browser menu. The local HTML preview uses file URLs and is separate from the installable production app.
3. Launch the installed app online and visit App & settings. Wait for the offline status to confirm the worker is active. Use Save both PDFs offline to cache the two guides on this device. Opening a full PDF can also cache that book. The browser may reclaim cached files if storage runs low.
4. Before publishing, confirm the final HTTPS URL loads /write and /pictures directly, then verify those routes again in airplane mode. Check the writing pad, navigation and keyboard on target phones in portrait and landscape.

The standalone HTML embeds the books and card images. The deployable ZIP contains the built site and Vercel routing config. The source ZIP contains the complete editable project. Bump the book cache version in src/engine/offline.ts when replacing either book under the same filename.

## Sources and release checks

KanjiVG © 2009–2026 Ulrich Apel, [project](https://kanjivg.tagaini.net/), [release r20260714](https://github.com/KanjiVG/kanjivg/releases/tag/r20260714). Extracted paths and numbered animated adaptations retain [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). The project supplied the generated Fuji illustration. The map is an original generated illustration. Interface icons are from Lucide. Teaching text and memory associations are original drafts. See src/content/sources.json and the About page.

Before public release, have a qualified speaker review all examples and readings, verify each audio clip mapping and recording with a fluent speaker, compare all guides against the source and calibrate handwriting tolerances on real devices. Check keyboard and screen reader use, phone and tablet layouts, Safari, Firefox and Chromium, voice interruption, session resets, PDF downloads, offline reloads and service worker updates. No live deployment has been verified.

The optional Playwright suite runs with `npm run e2e` on a machine with Playwright Chromium installed. It is separate from the browser-free checks.
