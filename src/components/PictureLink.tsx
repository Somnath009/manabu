import { spellings } from '../content/spellings'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { asset, pictures, pictureUrl } from '../content/pictures'
const senses: Record<string, string> = {
  高い: '高い (たかい) describes a high price or height. 高いかばん is an expensive bag. 高いビル is a tall building.',
  見る: '見る (みる) can mean “look at” or “watch”. You look at a mountain and watch TV. Japanese uses the same verb for both.',
  前: '前 (まえ) means “in front of” for places, as in 駅の前. For time, it means “before”, as in 食事の前 (before a meal).',
  電車: '電車 (でんしゃ) means an electric train. It’s often translated simply as “train” in daily conversation.',
  火: '火 and 日 can both be read ひ. 火 is fire. 日 means the sun or a day.',
  日: '日 and 火 can both be read ひ. 日 means the sun or a day. 火 is fire.',
  今日: '今 alone is いま (now). Together, 今日 is usually read きょう (today). Read it as one word.',
  足: '足 (あし) can mean a foot or a leg. Look at which part of the body the speaker points to.',
  花: '花 (flower) and 鼻 (nose) are both written はな in kana. The flower in this picture tells you to use 花.',
  雨: '雨 (rain) and 飴 (candy) are both written あめ in kana. In 雨が降る (it rains), the falling rain gives you the meaning.',
}
export function SenseNote({ word }: { word: string }) {
  return senses[word] ? <p className="sense-note">{senses[word]}</p> : null
}
export function PictureLink({
  front,
  kanji = false,
  spelling,
}: {
  front: string
  kanji?: boolean
  spelling?: string
}) {
  const p = kanji
    ? pictures.find((c) => c.book === 'kanji' && c.face === front)
    : pictures.find(
        (c) =>
          c.reading === front &&
          (c.word === front || c.word === (spelling || spellings[front])),
      )
  if (!p) return null
  return (
    <>
      <SenseNote word={p.word} />
      <Link className="picture-link" to={pictureUrl(p)}>
        <img src={asset(p.image)} alt="" />
        <span>
          <b lang="ja">{p.word}</b> · {p.meaning}
          <small>
            {front === 'たかい'
              ? 'Practise the height example'
              : 'Try picture recall'}
          </small>
        </span>
        <ArrowUpRight />
      </Link>
    </>
  )
}
