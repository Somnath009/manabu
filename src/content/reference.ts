import grades from './grades.json'
import { basic, voiced, combinations, katakana } from './sounds'
import { catalogue } from './course'
export type Entry = {
  group?: string
  front: string
  answer: string
  reading: string
  id?: string
}
export const joyo = grades.join('')
export const scripts = ['Hiragana', 'Katakana', 'Kanji']
export const sets = ['Basic', 'Voiced', 'Combinations', 'All sounds']
export const kanjiSets = [
  'All grades',
  'Grade 1',
  'Grade 2',
  'Grade 3',
  'Grade 4',
  'Grade 5',
  'Grade 6',
  'Secondary',
  'N5 picks',
  'N4 picks',
  'N3 picks',
  'N2 picks',
  'N1 picks',
]
const picks = [
  '一二三四五六七八九十百千万日月火水木金土年時分半今毎週前後午上下中左右北南東西外大小長高安新古多少白赤青人男女子父母友私先生学校本語名何国会社員行来帰入出見聞読書話買食飲休立車電駅道山川天気雨空花魚犬円力手足口耳目店',
  '春夏秋冬朝昼夕夜晩曜明暗早近遠強弱広重軽好悪楽正青黒赤色写真映画音歌料理飯茶肉鳥牛馬海池公園町市家室場屋世界親兄弟姉妹夫妻族自心体頭顔首考思知教習勉働作使待持歩走止起寝切開閉売乗動着住送帰病院薬場便利図館紙字文英数試験問答始終度回道地転旅去年末計画野菜',
  '政経法議民連対部合市内相定回選実関決全表戦最現調化当約首性要制治務成期取都協加統資続記報受平比原支持変打直両式確果容必演達深流界向局球号題費付由解際置',
  '党革査容委派認策監総領税義区補評象責増減貿易輸職防軍条過状営質限独検技製産導告担率件置段判団商設賞程各種官失示了競規企約得保基造量移席効団',
  '氏統扱証株融裁影響展環境維織施提状幅閣財革認優批評論復備根価余額推供崎益援勢態構幹除幣憲許委準契振簡権請視競模規討就雇管審検提障策',
]
export const beginners: Record<string, [string, string]> = Object.fromEntries(
  `
一 いち one
二 に two
三 さん three
四 よん four
五 ご five
六 ろく six
七 なな seven
八 はち eight
九 きゅう nine
十 じゅう ten
百 ひゃく hundred
千 せん thousand
万 まん ten-thousand
円 えん yen
日 ひ day
月 つき moon
火 ひ fire
水 みず water
木 き tree
金 きん gold
土 つち earth
年 とし year
時 とき time
分 ふん minute
半 はん half
今 いま now
毎 まい every
週 しゅう week
前 まえ front
後 あと after
午 ご noon
上 うえ above
下 した below
中 なか inside
左 ひだり left
右 みぎ right
北 きた north
南 みなみ south
東 ひがし east
西 にし west
外 そと outside
大 だい large
小 しょう small
長 ながい long
高 たかい high
安 やすい cheap
新 あたらしい new
古 ふるい old
多 おおい many
少 すくない few
白 しろ white
赤 あか red
青 あお blue
人 ひと person
男 おとこ man
女 おんな woman
子 こ child
父 ちち father
母 はは mother
友 とも friend
私 わたし I
先 さき ahead
生 せい life
学 がく study
校 こう school
本 ほん book
語 ご language
名 な name
何 なに what
国 くに country
会 かい meeting
社 しゃ company
員 いん member
行 いく go
来 くる come
帰 かえる return
入 はいる enter
出 でる leave
見 みる see
聞 きく hear
読 よむ read
書 かく write
話 はなし story
買 かう buy
食 たべる eat
飲 のむ drink
休 やすむ rest
立 たつ stand
車 くるま car
電 でん electricity
駅 えき station
道 みち road
山 やま mountain
川 かわ river
天 てん sky
気 き spirit
雨 あめ rain
空 そら sky
花 はな flower
魚 さかな fish
犬 いぬ dog
力 ちから strength
手 て hand
足 あし foot
口 くち mouth
耳 みみ ear
目 め eye
店 みせ shop`
    .trim()
    .split('\n')
    .map((l) => {
      const [ch, y, gloss] = l.split(' ')
      return [ch, [y, gloss]]
    }),
)
const studyIds=new Map(catalogue.filter(i=>i.strokes).map(i=>[i.front,i.id]))
export function characters(script: number, set: number): Entry[][] {
  if (script === 2) {
    const list = set === 0 ? joyo : set <= 7 ? grades[set - 1] : picks[set - 8]
    return [
      [...new Set(list)]
        .filter((c) => joyo.includes(c))
        .map((front) => ({
          front,
          reading: beginners[front]?.[0] ?? '',
          answer: beginners[front]?.[1] ?? '',
          id: studyIds.get(front),
        })),
    ]
  }
  const rows = [
    basic,
    voiced,
    combinations,
    [...basic, ...voiced, ...combinations],
  ][set]
  return rows.map((row) =>
    row.map((i) => {
      const front = script === 1 ? katakana(i.front) : i.front
      return {
        front,
        group: i.group,
        reading: front,
        answer: i.answer,
        id: studyIds.get(front),
      }
    }),
  )
}
export function completeRow(row: Entry[]) {
  if (row[0].answer === 'ya') return [row[0], null, row[1], null, row[2]]
  if (row[0].answer === 'wa') return [row[0], null, null, null, row[1], row[2]]
  return row
}
