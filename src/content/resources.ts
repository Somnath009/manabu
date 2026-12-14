import { lessons, keyOf, kana, type Lesson } from './course'
export type Resource = {
  title: string
  url: string
  source: string
  tip: string
}
const video = (
  id: string,
  title: string,
  source: string,
  tip: string,
  start = 0,
): Resource => ({
  title,
  source,
  tip,
  url:
    'https://www.youtube.com/watch?v=' +
    id +
    (start ? '&t=' + start + 's' : ''),
})
export const hindi: Resource = {
  title: 'Japanese in Hindi',
  url: 'https://youtube.com/playlist?list=PLJnmf2_AZvXu2jgbP2yGstNvJksFZfCYx&si=9GfAA8yvxM0Z23le',
  source: 'YouTube playlist · Hindi',
  tip: 'Follow the playlist in Hindi and practise the same topic here.',
}
export const hiragana = {
  ...video(
    '6p9Il_j0zjc',
    'Write and read all Hiragana',
    'JapanesePod101',
    'Pause after each row and try writing it from memory.',
  ),
  url: 'https://youtu.be/6p9Il_j0zjc?si=0hwRx7QxVZOL4gFC',
}
export const katakanaVideo = video(
  's6DKRgtVLGA',
  'Write and read all Katakana',
  'JapanesePod101',
  'Follow each stroke, then read the example words.',
)
export const cafe = video(
  '2ffzW0pJEGM',
  'Order a drink at a café',
  'あいう',
  'Listen for the order, then speak the customer’s part.',
)
const particles = video(
  'o_EuKawOZAw',
  'Which particle fits?',
  'Japanese Ammo with Misa',
  'Listen for は, を and へ in complete sentences.',
)
const kanji = video(
  'mPppVDX_GiY',
  'Getting started with kanji',
  'JapanesePod101',
  'Look for components and connect each shape with one word.',
)
const sound = (sec: number, title: string) =>
  video(
    'SEXnKBz7J-s',
    title,
    'Lapera Japanese Class',
    'Repeat each sound aloud and keep each beat even.',
    sec,
  )
const numbers = video(
  'JGsrFaePwFg',
  'Count from one to ten',
  'Bocchi & Pocchi',
  'Count along, then count the objects around you.',
)
const videos: Record<string, Resource> = {
  'Sound changes': sound(697, 'Dakuten and handakuten'),
  'Particles and lookalikes': particles,
  'Names and loanwords': video(
    'k-p1KPTeY04',
    'Writing borrowed words',
    'Muzukashii Nihongo',
    'Notice how English sounds become Japanese syllables.',
  ),
  'Read the signs': video(
    '8dkFPu5a7WU',
    'Katakana reading drill',
    'Yae Nihongo Jikan',
    'Read each character before the speaker.',
    260,
  ),
  'First sentences': video(
    'GUymRdqBglo',
    'Build your first X は Y です sentence',
    'Japanese Ammo with Misa',
    'Swap in your name and introduce yourself.',
  ),
  'Polite requests and time': video(
    'OMYwNXorIAQ',
    'Polite requests beyond ください',
    'Japanese requests lesson',
    'Compare a shop order with a request for help.',
  ),
  'Nature in five characters': kanji,
  Greetings: video(
    'JjLWh_dPx-I',
    'Everyday greetings',
    'Nihongo Daily',
    'Pick one phrase each for morning, afternoon and evening.',
  ),
  'Meeting someone': video(
    '2j2YFxfMMe4',
    'Introduce yourself',
    'Learn With Juri',
    'Say your name and where you are from.',
  ),
  'Numbers 1–5': numbers,
  'Numbers 6–10': numbers,
  Colours: video(
    'eBoFWx48k8k',
    'Name the colours',
    'Ninjapanese',
    'Pause and name three objects by colour.',
  ),
  'My family': video(
    'd_cAZumeDc4',
    'Meet the family',
    'Japanese for Beginners · 4',
    'Listen for how the speaker describes their own family.',
  ),
  'At the café': cafe,
  Food: video(
    'egGLFJxrfrA',
    'Food and drinks',
    'あいう',
    'Build a tiny menu with three things you like.',
  ),
  Animals: video(
    'L-RqYRYsNYQ',
    'Animal names',
    'あいう',
    'Say the name when the animal appears.',
  ),
  Nature: video(
    'PLBG3T4GimY',
    'Nature vocabulary',
    'FuriGo',
    'Point out a mountain, river and tree on the map.',
  ),
  Time: video(
    'iPHSOE7nnNM',
    'Telling the time',
    'あいう',
    'Say the time on your phone in Japanese.',
  ),
  Directions: video(
    '6DA6Rjw40Bk',
    'Asking for directions',
    'Japanese for Beginners · 6',
    'Listen for left, right and straight ahead.',
  ),
  Transportation: video(
    'euUdZDj-LOw',
    'Train travel and announcements',
    'Nihongo-Dekiru',
    'Listen for the words for train and station.',
  ),
  School: video(
    'uDY2G6CRFsA',
    'Things in the classroom',
    'あいう',
    'Name five objects on your desk.',
  ),
  Work: video(
    'ay1PyWDVa6E',
    'Workplace sentences',
    'Learn Japanese Channel',
    'Write down one phrase you can use in a meeting.',
  ),
  Shopping: video(
    'jst-3HjlDZ4',
    'Ask about prices',
    'にほんごストーリー',
    'Repeat いくらですか, then listen for the price.',
  ),
  Feelings: video(
    'nmmj3N3RnqY',
    'Describe how you feel',
    'Nihongo-Learning',
    'Choose a word for how you feel today.',
  ),
  'Everyday verbs': video(
    'oHaQdTy0sBA',
    'Action words at a slow pace',
    'Tokyo Slow Japanese',
    'Act out each verb as you say it.',
  ),
  'Describing things': video(
    'qN-d-o5dWRU',
    'Adjectives with examples',
    'MLC Meguro',
    'Describe a meal or a room in one sentence.',
  ),
  'Useful expressions': video(
    'H3Ro9WjnmEg',
    'Everyday phrases',
    'Learn Japanese with Sakura',
    'Listen, pause and repeat three phrases without reading.',
  ),
}
export const minna: Resource = {
  title: 'JLPT N5 vocabulary',
  url: 'https://youtube.com/playlist?list=PLeYdnJmvMOJzhM3BDFROvegNBIOpTpJ73&si=KYwwxgAq9R08TZ8c',
  source: 'Minna no Nihongo · Playlist',
  tip: 'Pick a lesson and pause before each translation. Say the meaning aloud.',
}
export const beginner: Resource = {
  title: 'Absolute beginner Japanese',
  url: 'https://www.youtube.com/playlist?list=PLd5-Wp_4tLqZor0fbsXtP7t6npWeE-2IU',
  source: 'Japanese Ammo with Misa · Playlist',
  tip: 'Start with は and です. Replace the example name with your own.',
}
const verbs = video(
  'V4simApUbuI',
  'Beginner verbs in conversation',
  'Japanese Ammo with Misa',
  'Pick one verb. Listen for how it changes when you say what you want to do.',
)
const folktale = video(
  'xCpaYCpuYmk',
  'Listen to Issun-bōshi',
  'Oyasumi Japanese Channel',
  'Follow the pictures first. Replay one short line and copy the rhythm.',
)
const week = video(
  'kR8SaHyN_a4',
  'My week · N5–N4 listening',
  'Learn Easy Japanese with Kaneko',
  'Listen for a weekday, then try to catch the activity that follows.',
)
const review = video(
  '1FdjVHZi9Rk',
  'N5 vocabulary and grammar review',
  '日本語の森',
  'Try the questions before the explanation. Look up unfamiliar words in the library.',
)
const produce = video(
  'm1W-1FUOffY',
  'Fruit and vegetable quiz',
  'KCP NihonGO!',
  'Name the fruit before the speaker. Try the vegetable quiz at 2:38.',
)
const body = video(
  'j6YuhK6T5f4',
  'Parts of the body',
  'Ninjapanese',
  'Point to each body part and repeat its name.',
)
const days = video(
  'ZMhOB-btBQk',
  'Days of the week',
  'JapanesePod101',
  'Say today’s and tomorrow’s names. Listen for the repeated ようび ending.',
)
const drinks = video(
  '6m-rYmgjRec',
  'Drinks in Japan',
  'Ayano’s Japanese Learning Hub',
  'Listen for the different types of tea. Pick a drink to order at the café.',
)
export const picks = [minna, beginner, hindi, folktale, verbs, week, review]
const groups: [Resource, string[]][] = [
  [
    videos['My family'],
    ['Family at home', 'Family relationships', 'Relatives'],
  ],
  [
    videos.Transportation,
    ['At the station', 'Travelling further', 'On the road'],
  ],
  [
    produce,
    [
      'At the market',
      'Vegetables',
      'Leafy greens and potatoes',
      'In the kitchen',
      'Fruit basket',
      'At the fruit shop',
    ],
  ],
  [body, ['Head and face', 'Body parts']],
  [days, ['Days of the week', 'Weekend plans']],
  [drinks, ['Tea and juice', 'On the drinks menu']],
]
for (const [resource, titles] of groups)
  for (const title of titles) videos[title] = resource
const audioLesson: Record<string, number> = {
  Greetings: 1,
  'Meeting someone': 3,
  'My family': 4,
  Food: 5,
  'At the café': 6,
  Time: 9,
  Work: 10,
  Transportation: 13,
  Directions: 14,
  Shopping: 16,
  'Useful expressions': 2,
  'First sentences': 3,
  'Polite requests and time': 6,
}
export function materials(unit: Lesson) {
  const n = kana.indexOf(unit),
    result: Resource[] = []
  if (n >= 0) {
    result.push(
      n < 10
        ? sound(
            [123, 207, 248, 309, 383, 422, 482, 517, 576, 657][n],
            unit.title + ' pronunciation',
          )
        : video(
            '8dkFPu5a7WU',
            unit.title + ' pronunciation',
            'Yae Nihongo Jikan',
            'Listen once. Then repeat the row without looking.',
            [14, 59, 83, 107, 131, 155, 179, 204, 218, 242][n - 10],
          ),
    )
    result.push(n < 10 ? hiragana : katakanaVideo)
  } else if (videos[unit.title]) result.push(videos[unit.title])
  if (!result.length) result.push(unit.course === 'kanji' ? kanji : review)
  if (unit.title === 'Sound changes')
    result.push(
      sound(1000, 'Blended sounds'),
      sound(1482, 'Small っ'),
      sound(1572, 'Long vowels'),
    )
  if (unit.title === 'First sentences') result.push(particles)
  if (unit.course.endsWith('ana'))
    result.push({
      title: 'Memory cues and writing practice',
      source: 'Tofugu',
      url: 'https://www.tofugu.com/japanese/learn-' + unit.course + '/',
      tip: 'Compare the shapes and test yourself after each row.',
    })
  if (unit.course === 'vocabulary') result.push(minna)
  if (unit.course === 'grammar') result.push(beginner)
  if (unit.title === 'Everyday verbs') result.push(verbs)
  if (unit.title === 'Weekend plans') result.push(week)
  const num = audioLesson[unit.title]
  if (num)
    result.push({
      title: 'Listen to a real exchange · Lesson ' + num,
      source: 'Japan Foundation · Irodori',
      url:
        'https://www.irodori.jpf.go.jp/en/starter/audio/lesson' +
        String(num).padStart(2, '0') +
        '.html',
      tip: 'Play a short track twice. Listen for familiar words before looking at the text.',
    })
  else if (unit.course === 'vocabulary')
    result.push({
      title: 'More word lists with audio',
      source: 'Japan Foundation · Irodori',
      url: 'https://www.irodori.jpf.go.jp/en/resources.html',
      tip: 'Explore the Starter word lists at your own pace.',
    })
  if (unit.course === 'kanji')
    result.push({
      title: 'Kanji study by level',
      source: 'JLPT Practice Tests',
      url: 'https://jlptpass.jp/en/kanji/',
      tip: 'Compare similar shapes and try recalling their readings.',
    })
  return result
}
export const collections = lessons.map((l) => ({
  key: keyOf(l),
  topic: l.title,
  course: l.course,
  links: materials(l),
  sounds: kana.includes(l) ? l.items.map((i) => i.front).join('') : undefined,
}))
