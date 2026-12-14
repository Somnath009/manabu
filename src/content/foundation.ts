import type { Lesson } from './course'
import lexicon from './lexicon.txt?raw'
import grammar from './patterns.txt?raw'
import characters from './characters.txt?raw'
import { pictures } from './pictures'
const groups = (raw: string) =>
  raw
    .trim()
    .split('#')
    .slice(1)
    .map((section) => {
      const [title, ...rows] = section.trim().split('\n')
      return { title, slug: title.toLowerCase().replaceAll(' ', '-'), rows }
    })
const clean = (s: string) => s.replaceAll('_', ' ')
export const words: Lesson[] = groups(lexicon).map(({ title, slug, rows }) => ({
  course: 'vocabulary',
  title,
  slug,
  goal: 'Read the five expressions, then cover the English and try each example.',
  items: rows.map((row) => {
    const [front, spelling, answer, example, meaning] = row.split('|')
    return {
      front,
      spelling,
      id: 'word-' + front,
      answer,
      reading: front,
      example,
      meaning,
      note: example + ' ' + meaning,
    }
  }),
}))
export const patterns: Lesson[] = groups(grammar).map(
  ({ title, slug, rows }) => ({
    course: 'grammar',
    title,
    slug,
    goal: rows[0],
    items: rows.slice(1).map((line, n) => {
      const [chunks, en, jp, translation, ...rule] = line.split(' ')
      const parts = chunks.split('|'),
        front = parts.join('')
      return {
        id: 'pattern-' + slug + '-' + n,
        parts,
        front,
        reading: front,
        answer: clean(en),
        note: rule.join(' '),
        example: jp + (translation.endsWith('?') ? '？' : '。'),
        meaning: clean(translation),
      }
    }),
  }),
)
const examples: Record<string, [string, string]> = {
  時: ['時間がありますか。', 'Do you have time?'],
  週: ['来週、また来ます。', 'I will come again next week.'],
  赤: ['赤いかばんを買いました。', 'I bought a red bag.'],
  青: ['空が青いです。', 'The sky is blue.'],
  黒: ['黒いねこがいます。', 'There is a black cat.'],
  色: ['どの色が好きですか。', 'Which colour do you like?'],
  私: ['私は学生です。', 'I am a student.'],
  語: ['毎日、日本語を勉強します。', 'I study Japanese every day.'],
  員: ['この会社の社員です。', 'I work for this company.'],
  休: ['明日は休みです。', 'Tomorrow is a day off.'],
  道: [
    'この道をまっすぐ行ってください。',
    'Please go straight down this road.',
  ],
  犬: ['犬と散歩します。', 'I take a walk with my dog.'],
  鳥: ['木の上に鳥がいます。', 'There is a bird in the tree.'],
  朝: ['朝、パンを食べます。', 'I eat bread in the morning.'],
  昼: ['昼ご飯は何ですか。', 'What is for lunch?'],
  夜: ['今夜、映画を見ます。', 'I will watch a film tonight.'],
}
const illustrated = new Map(
  pictures
    .filter((p) => p.book === 'kanji')
    .reverse()
    .map((p) => [p.face, p]),
)
export const kanjiUnits: Lesson[] = groups(characters).map(
  ({ title, slug, rows }) => ({
    course: 'kanji',
    title,
    slug,
    goal: 'Learn each character through a whole word. Read it aloud and trace the strokes.',
    items: rows.map((line) => {
      const [key, en, compound, kana, gloss] = line.split(' '),
        front = key[0]
      const card = illustrated.get(front)
      const [example, meaning] = card
        ? [card.example, card.translation]
        : examples[front]
      return {
        front,
        id: 'kanji-' + front,
        answer: clean(en),
        strokes: Number(key.slice(1)),
        reading: kana,
        kanji: { compound, kana, gloss: clean(gloss), on: '' },
        example,
        meaning,
        speech: example,
        note:
          'Find ' +
          front +
          ' in ' +
          compound +
          ' (' +
          kana +
          '). ' +
          clean(gloss),
      }
    }),
  }),
)
