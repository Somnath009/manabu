import storiesText from './stories.txt?raw'
import dialogueText from './dialogues.txt?raw'
import listening from './listening.txt?raw'
import gaps from './gaps.txt?raw'
import { lessons, type Item } from './course'
import { spellings } from './spellings'
import { shuffle } from '../engine/deck'
const groups = (text: string) =>
  text
    .trim()
    .split('#')
    .slice(1)
    .map((block) => {
      const [header, ...rows] = block.trim().split('\n')
      const [title, tag, unit] = header.split('|')
      return { title, tag, unit, rows }
    })
export const plain = (text: string) =>
  text.replace(/\[([^:]+):([^\]]+)\]/g, '$1')
export const spoken = (text: string) =>
  text.replace(/\[([^:]+):([^\]]+)\]/g, '$2')
export type Question = {
  prompt: string
  answer: string
  others: string[]
  why: string
  passage?: string
  sound?: string
  translation?: string
  review?: string
}
function question(row: string): Question {
  const [prompt, answer, b, c, why] = row.split('|')
  return { prompt, answer, others: [b, c], why }
}
export const stories = groups(storiesText).map(
  ({ title, tag, unit, rows }, i) => ({
    title,
    words: tag.split(' '),
    unit,
    level: ['First steps', 'Everyday Japanese', 'Reading for detail'][
      Math.floor(i / 10)
    ],
    lines: rows.slice(0, -2).map((line) => line.split('|')),
    questions: rows.slice(-2).map(question),
  }),
)
export const talks = groups(dialogueText).map(({ title, tag, rows }) => ({
  title,
  level: tag,
  questions: rows.map((line) => {
    const [sound, translation, ...rest] = line.split('|')
    return { ...question(rest.join('|')), sound, translation }
  }),
}))
const listen = listening
  .trim()
  .split('\n')
  .map((line) => {
    const [sound, ...rest] = line.split('|')
    return { ...question(rest.join('|')), sound }
  })
const forms = gaps
  .trim()
  .split('\n')
  .map((line) => {
    const [prompt, answer, others, why, unit] = line.split('|')
    return {
      prompt,
      answer,
      others: others.split(' '),
      why,
      review: '/learn/grammar/' + unit,
    }
  })
const spelling = (i: Item) => i.spelling || spellings[i.front]
export const sections = ['Vocabulary', 'Grammar & reading', 'Listening']
export const seconds = [1200, 2400, 1800]
export function buildPaper(n: number): Question[][] {
  const vocab = lessons
    .filter((l) => l.course === 'vocabulary')
    .flatMap((l) => l.items)
  const slice = <T>(list: T[], count: number) =>
    list.filter((_, i) => i % 5 === n).slice(0, count)
  const taught = new Set(
    lessons
      .filter((l) => l.course === 'kanji')
      .flatMap((l) => l.items.map((i) => i.front)),
  )
  const pool = vocab.filter(
    (i) =>
      spelling(i) &&
      /[一-龯]/u.test(spelling(i)) &&
      [...spelling(i)].every((ch) => !/[一-龯]/u.test(ch) || taught.has(ch)) &&
      i.front.length > 1 &&
      ![
        'ありがとう',
        'おはよう',
        'すき',
        'おいしい',
        'おねがいします',
        'おはようございます',
        'いただきます',
      ].includes(i.front),
  )
  const kanji = slice(pool, 14)
  const alternatives = (list: string[], key: string) =>
    shuffle([...new Set(list.filter((s) => s !== key))]).slice(0, 3)
  const vocabQuestions = kanji.map((i, k) => {
    const written = k >= 8,
      answer = written ? spelling(i) : i.front
    const others = alternatives(
      kanji.map((j) => (written ? spelling(j) : j.front)),
      answer,
    )
    return {
      prompt: written
        ? 'Choose the spelling for ' + i.front + ' (' + i.answer + ').'
        : 'How do you read ' + spelling(i) + '?',
      answer,
      others,
      why:
        spelling(i) +
        ' is read ' +
        i.front +
        ' (' +
        i.answer +
        '). ' +
        i.example +
        ' ' +
        i.meaning,
      review: '/library/' + i.id,
    }
  })
  const readings = new Set(pool.slice(0, 70))
  const use = slice(
    vocab.filter(
      (i) =>
        !readings.has(i) &&
        i.example.includes(i.front) &&
        i.front.length >= 2 &&
        i.example.length > i.front.length + 2,
    ),
    11,
  ).map((i) => {
    const others = alternatives(
      vocab
        .filter((j) => j.answer !== i.answer && j.front.length >= 2)
        .map((j) => j.front),
      i.front,
    )
    return {
      prompt: i.example.replace(i.front, '＿') + ' · ' + i.meaning,
      answer: i.front,
      others,
      why:
        i.front + ' means “' + i.answer + '”. ' + i.example + ' ' + i.meaning,
      review: '/library/' + i.id,
    }
  })
  const passages = slice(stories, 6).flatMap((story) =>
    story.questions.map((q) => ({
      ...q,
      passage: story.lines.map(([s]) => plain(s)).join(' '),
      review: '/read/' + stories.indexOf(story),
    })),
  )
  const speech = slice(talks, 5).flatMap((t) =>
    t.questions
      .slice(0, 2)
      .map((q) => ({ ...q, review: '/talk/' + talks.indexOf(t) })),
  )
  return [
    [...vocabQuestions, ...use],
    [...slice(forms, 10), ...passages],
    [...slice(listen, 5), ...speech],
  ]
}
