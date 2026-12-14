import type { Lesson } from './course'
export const rowNames = [
  'Vowels',
  'K row',
  'S row',
  'T row',
  'N row',
  'H row',
  'M row',
  'Y row',
  'R row',
  'W row & N',
]
const kanaRows = [
  [
    'あいうえお',
    'a i u e o',
    '32223',
    'An apple tangled in a loop|Imagine two eels side by side|A little hat over a curved hook|An energetic zigzag with a tail|An oval loop and one loose drop',
    'あい love|いえ house|うえ above|え picture|あお blue',
  ],
  [
    'かきくけこ',
    'ka ki ku ke ko',
    '34232',
    'A kite string and a flying ribbon|A key with two teeth|A corner pointing left|A tall gate and a hanging cord|Two curved edges of a coin',
    'かお face|き tree|くうき air|いけ pond|こえ voice',
  ],
  [
    'さしすせそ',
    'sa shi su se so',
    '31231',
    'A sword and its curved sheath|A fishing hook|A string looping around a pole|A shelf with two uprights|A zigzag sewing thread',
    'あさ morning|しお salt|すし sushi|せかい world|そこ there',
  ],
  [
    'たちつてと',
    'ta chi tsu te to',
    '42112',
    'A tall cross next to two steps|A cheerleader kicking a leg|A rolling wave|A telephone receiver|Two paths touching',
    'たこ octopus|ちか underground|つき moon|て hand|いと thread',
  ],
  [
    'なにぬねの',
    'na ni nu ne no',
    '43221',
    'A knot under a small mark|A knee beside two lines|A noodle ending in a knot|A cat tail curling around a post|A single winding loop',
    'なつ summer|にく meat|いぬ dog|ねこ cat|きのこ mushroom',
  ],
  [
    'はひふへほ',
    'ha hi fu he ho',
    '31414',
    'A post and one hat over a loop|A hammock hanging low|A fountain with drops on each side|The peak of a hill|Two hats over a loop',
    'はな flower|ひ fire|ふね boat|へた unskilled|ほし star',
  ],
  [
    'まみむめも',
    'ma mi mu me mo',
    '32323',
    'Two shelves and a hanging loop|A winding path over a bridge|A knot with a long tail|A loop crossing a slanted line|A hook with two rungs',
    'まち town|みみ ear|むし insect|あめ rain|もも peach',
  ],
  [
    'やゆよ',
    'ya yu yo',
    '322',
    'A ribbon around a sloping pole|A fish with a long fin|A yo-yo on a string',
    'やま mountain|ゆき snow|よる night',
  ],
  [
    'らりるれろ',
    'ra ri ru re ro',
    '22121',
    'A rabbit ear above a curve|Two reeds by a river|A road ending in a loop|A flowing ribbon tied to a post|A road with an open end',
    'そら sky|とり bird|ひる daytime|これ this|いろ colour',
  ],
  [
    'わをん',
    'wa wo n',
    '231',
    'A wave beside a post|A path weaving over a hill|A winding country lane',
    'わたし I|みずをのむ drink water|ほん book',
  ],
  [
    'アイウエオ',
    'a i u e o',
    '22333',
    'An arrow and its tail|A person leaning forward|A bucket under a drop|A shelf with a central support|A pole holding a flag',
    'アイス ice cream|イス chair|ウール wool|エアコン air conditioner|オイル oil',
  ],
  [
    'カキクケコ',
    'ka ki ku ke ko',
    '23232',
    'A sail catching the wind|Two rails across a slope|An open beak|A kick off a ledge|Three sides of a box',
    'カメラ camera|ケーキ cake|クラス class|ケース case|ココア cocoa',
  ],
  [
    'サシスセソ',
    'sa shi su se so',
    '33222',
    'Two plugs in a socket|Two short marks stacked beside a rising sweep|A skier going downhill|A folded sleeve|A short drop and a long falling stroke',
    'サラダ salad|タクシー taxi|スープ soup|セーター sweater|ソファ sofa',
  ],
  [
    'タチツテト',
    'ta chi tsu te to',
    '33332',
    'A tag with a diagonal stripe|A sail on a mast|Two rain drops above a falling sweep|A roof above a curtain|A branch on a trunk',
    'タオル towel|チーズ cheese|シャツ shirt|テレビ television|トマト tomato',
  ],
  [
    'ナニヌネノ',
    'na ni nu ne no',
    '22241',
    'A bent signpost|Two flat rails|An X under a roof|A sign with four directions|One long slide',
    'バナナ banana|テニス tennis|カヌー canoe|ネクタイ necktie|ノート notebook',
  ],
  [
    'ハヒフヘホ',
    'ha hi fu he ho',
    '22114',
    'The sides of a tent|A seat with a back|A roof turning into a slope|A little hill|A balancing pole with two feet',
    'ハム ham|コーヒー coffee|フォーク fork|ヘルメット helmet|ホテル hotel',
  ],
  [
    'マミムメモ',
    'ma mi mu me mo',
    '23223',
    'A pointed mask|Three parallel feathers|An open triangle|A crossed path|A shelf on a rounded hook',
    'マスク mask|ミルク milk|ゲーム game|メニュー menu|モーター motor',
  ],
  [
    'ヤユヨ',
    'ya yu yo',
    '223',
    'A tie around a pole|A low bench|A shelf facing left',
    'タイヤ tyre|ユニフォーム uniform|ヨーグルト yogurt',
  ],
  [
    'ラリルレロ',
    'ra ri ru re ro',
    '22213',
    'A cap over a curved roof|Two reeds of different lengths|Two runners diverging|A single angled seat|A square window',
    'ラジオ radio|プリン pudding|ルール rule|レモン lemon|ロボット robot',
  ],
  [
    'ワヲン',
    'wa wo n',
    '232',
    'A wide open bucket|A roof with a middle line|A short mark beside a rising sweep',
    'ワイン wine|ヲタク enthusiast|パン bread',
  ],
]
export const kana = kanaRows.map(
  ([chars, sounds, counts, hints, words], r): Lesson => ({
    course: r < 10 ? 'hiragana' : 'katakana',
    slug: r % 10 ? 'row-' + (r % 10) : 'vowels',
    title: rowNames[r % 10],
    goal:
      'Read and write ' +
      [...chars].join(' · ') +
      (r < 10 ? ' in hiragana.' : ' in katakana.'),
    items: [...chars].map((front, i) => {
      const answer = sounds.split(' ')[i],
        [example, ...meaning] = words.split('|')[i].split(' ')
      return {
        front,
        id: (r < 10 ? 'hiragana-' : 'katakana-') + answer,
        answer,
        reading: answer === 'wo' ? 'お' : front,
        note:
          hints.split('|')[i] +
          (answer === 'wo'
            ? '. Written “wo” in romaji, usually pronounced “o”.'
            : ''),
        example,
        meaning: meaning.join(' '),
        strokes: Number(counts[i]),
      }
    }),
  }),
)
