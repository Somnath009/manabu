import raw from './words.txt?raw'
import type { Lesson } from './course'
export const vocabulary: Lesson[] = raw
  .trim()
  .split('#')
  .slice(1)
  .map((section) => {
    const [title, ...rows] = section.trim().split('\n')
    return {
      course: 'vocabulary',
      title,
      slug: title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      goal:
        'Understand and use five words or phrases for ' +
        title.toLowerCase() +
        '.',
      items: rows.map((row) => {
        const [front, gloss, example, ...translation] = row.split(' ')
        const reading =
          front === 'こんにちは'
            ? 'こんにちわ'
            : front === 'こんばんは'
              ? 'こんばんわ'
              : front
        return {
          id: 'word-' + front,
          front,
          reading,
          answer: gloss.replaceAll('_', ' '),
          note:
            title + ' · Use the example to recall the word, then say it aloud.',
          example,
          meaning: translation.join(' '),
        }
      }),
    }
  })
const patterns = [
  [
    'hiragana',
    'Sound changes',
    [
      [
        'が',
        'ga',
        'Two marks called dakuten change k to g. They can also voice s, t and h rows.',
        'かぎ',
        'key',
      ],
      [
        'ぱ',
        'pa',
        'A small circle changes an h-row sound to p.',
        'ぱんだ',
        'panda',
      ],
      [
        'きゃ',
        'kya',
        'A small ゃ, ゅ or ょ blends into the preceding i-column sound in one beat.',
        'きゃく',
        'guest',
      ],
      [
        'きって',
        'kitte',
        'Small っ holds a beat before the next consonant.',
        'きって',
        'postage stamp',
      ],
      [
        'おおきい',
        'ōkii',
        'Give both long vowels two beats. Long o can also be written おう.',
        'おおきい',
        'big',
      ],
    ],
  ],
  [
    'hiragana',
    'Particles and lookalikes',
    [
      [
        'は',
        'wa as a topic marker',
        'Usually ha, but pronounced wa when it marks a topic.',
        'わたしはケンです。',
        'I’m Ken.',
      ],
      [
        'へ',
        'e as a direction marker',
        'Usually he. As a particle it points toward a destination.',
        'えきへいく。',
        'Go toward the station.',
      ],
      [
        'を',
        'o as an object marker',
        'Often typed wo, but usually pronounced o.',
        'みずをのむ。',
        'Drink water.',
      ],
      ['ぬ', 'nu', 'Look for the small knot at the end.', 'いぬ', 'dog'],
      [
        'め',
        'me',
        'Compare ぬ. This shape ends without a small knot.',
        'あめ',
        'rain',
      ],
    ],
  ],
  [
    'katakana',
    'Names and loanwords',
    [
      [
        'ガ',
        'ga',
        'The same voicing marks work in both scripts.',
        'ガラス',
        'glass',
      ],
      ['ピ', 'pi', 'The small circle changes ヒ to ピ.', 'ピアノ', 'piano'],
      [
        'ショ',
        'sho',
        'Small ョ blends with シ in one beat.',
        'ショップ',
        'shop',
      ],
      [
        'コーヒー',
        'coffee',
        'The line ー adds one beat to the preceding vowel.',
        'コーヒーをください。',
        'Coffee, please.',
      ],
      [
        'ティ',
        'ti',
        'Small ィ changes テ to a sound closer to English ti.',
        'ティー',
        'tea',
      ],
    ],
  ],
  [
    'katakana',
    'Read the signs',
    [
      [
        'シ',
        'shi',
        'The long stroke rises. Compare ツ, whose long stroke falls.',
        'タクシー',
        'taxi',
      ],
      ['ツ', 'tsu', 'The short marks start near the top.', 'シャツ', 'shirt'],
      [
        'ソ',
        'so',
        'The longer stroke runs down. Compare ン.',
        'ソース',
        'sauce',
      ],
      ['ン', 'n', 'The long stroke rises toward the right.', 'パン', 'bread'],
      [
        'アリス',
        'Alice',
        'Names are approximated with Japanese sounds.',
        'アリスです。',
        'I’m Alice.',
      ],
    ],
  ],
  [
    'grammar',
    'First sentences',
    [
      [
        'わたし|は|ケン|です',
        'I am Ken',
        'は marks the topic. End a polite noun statement with です.',
        'わたしはケンです。',
        'I am Ken.',
      ],
      [
        'これ|は|ほん|です',
        'This is a book',
        'これ points to something near you.',
        'これはほんです。',
        'This is a book.',
      ],
      [
        'がくせい|です|か',
        'Are you a student?',
        'End the statement with か to make a polite question.',
        'がくせいですか。',
        'Are you a student?',
      ],
      [
        'みず|を|のみます',
        'I drink water',
        'Put を after the object. The verb comes last.',
        'みずをのみます。',
        'I drink water.',
      ],
      [
        'ねこ|が|すきです',
        'I like cats',
        'が marks what you like with すき.',
        'ねこがすきです。',
        'I like cats.',
      ],
    ],
  ],
  [
    'grammar',
    'Polite requests and time',
    [
      [
        'おちゃ|を|ください',
        'Tea, please',
        'Noun + を + ください asks for an item.',
        'おちゃをください。',
        'Tea, please.',
      ],
      [
        'パン|を|ひとつ|ください',
        'One bread roll, please',
        'ひとつ counts one item. Put it before the request.',
        'パンをひとつください。',
        'One bread roll, please.',
      ],
      [
        'きのう|は|あめ|でした',
        'It rained yesterday',
        'でした marks a past polite noun statement.',
        'きのうはあめでした。',
        'It rained yesterday.',
      ],
      [
        'にく|を|たべません',
        'I do not eat meat',
        'Change ます to ません for a polite negative.',
        'にくをたべません。',
        'I do not eat meat.',
      ],
      [
        'おいしい|ケーキ|を|たべました',
        'I ate delicious cake',
        'The adjective describes the next noun. ました marks past action.',
        'おいしいケーキをたべました。',
        'I ate delicious cake.',
      ],
    ],
  ],
] as const
export const extras: Lesson[] = patterns.map(([course, title, list]) => ({
  course,
  title,
  slug: title.toLowerCase().replaceAll(' ', '-'),
  goal:
    course === 'grammar'
      ? 'Read each pattern and notice the word order.'
      : 'Listen for the difference, then read the example.',
  items: list.map(([front, answer, note, example, meaning]) => ({
    id: course + '-' + front,
    parts: front.split('|'),
    front: front.replaceAll('|', ''),
    reading:
      front === 'は'
        ? 'わ'
        : front === 'へ'
          ? 'え'
          : front === 'を'
            ? 'お'
            : front.replaceAll('|', ''),
    answer,
    note,
    example,
    meaning,
  })),
}))
