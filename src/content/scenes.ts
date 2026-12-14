export const levels = ['Beginner', 'Intermediate', 'Advanced'] as const
export type Level = (typeof levels)[number]
export type Scene = {
  place: string
  line: string
  question: string
  answer: string
  others: string[]
  why: string
}
// Keep the answer with its explanation. The UI shuffles choices on each attempt.
export const scenes: Record<Level, Scene[]> = {
  Beginner: [
    {
      place: 'The bakery',
      line: 'パンをふたつください。',
      question: 'What should you put in the bag?',
      answer: 'Two bread rolls',
      others: ['One bread roll', 'Two apples'],
      why: 'パン means bread and ふたつ means two things. ください makes this a request.',
    },
    {
      place: 'The station',
      line: 'えきはみぎです。',
      question: 'Which way is the station?',
      answer: 'To the right',
      others: ['To the left', 'Straight ahead'],
      why: 'えき is station. みぎ is right and ひだり is left.',
    },
    {
      place: 'A new class',
      line: 'はじめまして。ゆきです。',
      question: 'When would you say this?',
      answer: 'Meeting someone new',
      others: ['Leaving a café', 'Going to bed'],
      why: 'はじめまして is used when meeting for the first time. ゆきです means “I’m Yuki.”',
    },
    {
      place: 'The café',
      line: 'あたたかいおちゃをください。',
      question: 'What does the customer want?',
      answer: 'Warm tea',
      others: ['Cold tea', 'Coffee'],
      why: 'あたたかい means warm. It describes おちゃ, tea.',
    },
    {
      place: 'At home',
      line: 'ねこはつくえのしたにいます。',
      question: 'Where is the cat?',
      answer: 'Under the desk',
      others: ['On the desk', 'By the door'],
      why: 'つくえのした means under the desk. います tells you a living thing is there.',
    },
    {
      place: 'The park',
      line: 'あした、こうえんにいきます。',
      question: 'When is the trip to the park?',
      answer: 'Tomorrow',
      others: ['Today', 'Yesterday'],
      why: 'あした is tomorrow. こうえんにいきます means “I’m going to the park.”',
    },
    {
      place: 'The fruit stand',
      line: 'このりんごはひゃくえんです。',
      question: 'How much is this apple?',
      answer: '100 yen',
      others: ['10 yen', '1,000 yen'],
      why: 'ひゃく is one hundred. えん is the Japanese word for yen.',
    },
    {
      place: 'The classroom',
      line: 'もういちど、おねがいします。',
      question: 'How can you help?',
      answer: 'Repeat what you said',
      others: ['Speak faster', 'Write your name'],
      why: 'もういちど means one more time. おねがいします makes the request polite.',
    },
  ],
  Intermediate: [
    {
      place: 'Station announcement',
      line: '次の電車は京都には止まりません。京都へ行く方は、その次の電車にお乗りください。',
      question: 'Which train should you take to Kyoto?',
      answer: 'The one after the next train',
      others: ['The next train', 'The last train tonight', 'Any train'],
      why: '止まりません means “does not stop”. その次 refers to the train after the one just mentioned.',
    },
    {
      place: 'The noodle shop',
      line: 'うどんを二つお願いします。一つはねぎを入れないでください。',
      question: 'How should the kitchen prepare the order?',
      answer: 'Leave spring onions out of one bowl',
      others: [
        'No spring onions in either bowl',
        'Add extra to both bowls',
        'Serve only one bowl',
      ],
      why: '一つは singles out one bowl. 入れないでください means “please don’t put it in”.',
    },
    {
      place: 'The bookshop',
      line: 'この店は水曜日以外は毎日、朝十時から夜八時まで開いています。',
      question: 'When can you go in?',
      answer: 'Thursday at 7 p.m.',
      others: ['Wednesday at noon', 'Friday at 9 a.m.', 'Sunday at 9 p.m.'],
      why: '水曜日以外 excludes Wednesday. The other days run from 10 a.m. to 8 p.m.',
    },
    {
      place: 'Meeting a friend',
      line: '駅に着いたら、東口を出て、左に曲がってください。すぐ右にカフェがあります。',
      question: 'Which route takes you to the café?',
      answer: 'East exit, turn left, look right',
      others: [
        'East exit, turn right, look left',
        'West exit, turn left, look right',
        'East exit, turn left, look left',
      ],
      why: '東口 is the east exit. 左に曲がって tells you to turn left. 右 describes the location of the café.',
    },
    {
      place: 'The museum',
      line: '入場料は大人が八百円、学生が五百円です。六歳未満は無料です。',
      question:
        'One adult, one student and a five-year-old visit. What is the total?',
      answer: '1,300 yen',
      others: ['800 yen', '1,800 yen', '2,100 yen'],
      why: '未満 excludes the named age. A child under six enters free, so only the adult and student pay.',
    },
    {
      place: 'An invitation',
      line: '映画を見に行きませんか。土曜日は仕事ですが、日曜日なら大丈夫です。',
      question: 'Which plan suits the speaker?',
      answer: 'A film on Sunday',
      others: [
        'A film on Saturday',
        'Working together on Sunday',
        'Dinner on Saturday',
      ],
      why: '行きませんか is an invitation. 日曜日なら signals that Sunday would work.',
    },
    {
      place: 'The library',
      line: '本は二週間借りられますが、雑誌はここで読んでください。',
      question: 'What can you take home?',
      answer: 'Books for two weeks',
      others: [
        'Magazines for two weeks',
        'Books for two days',
        'Books and magazines',
      ],
      why: '借りられます expresses permission or possibility. The phrase ここで limits magazine reading to the library.',
    },
    {
      place: 'A rainy day',
      line: '雨がやんでから出かけましょう。それまでここで待ちませんか。',
      question: 'What is the speaker suggesting?',
      answer: 'Wait here until the rain stops',
      others: [
        'Go out before it rains',
        'Buy an umbrella now',
        'Cancel the trip',
      ],
      why: 'やんでから puts going out after the rain stops. それまで means until then.',
    },
  ],
  Advanced: [
    {
      place: '会議の変更',
      line: '会議は三時に繰り下げる予定でしたが、部長の都合で当初の二時に戻りました。資料は開始の三十分前までにお配りください。',
      question: '資料の配布期限はいつですか。',
      answer: '午後一時半',
      others: ['午後二時', '午後二時半', '午後三時'],
      why: '当初の二時に戻りました restores the original 2 p.m. start. Counting back thirty minutes gives 1:30 p.m.',
    },
    {
      place: '取引先への返信',
      line: '先方から、明日の午前中に担当者を一人、本社に送ってほしいとの連絡がありました。あなた自身が行くことになりました。',
      question: '先方にどう伝えるのが最も適切ですか。',
      answer: '明日の午前中に私が伺います。',
      others: [
        '明日の午前中に私がいらっしゃいます。',
        '明日の午前中に伺っていただきます。',
        '明日の午前中にお越しください。',
      ],
      why: '伺います humbly describes your own visit. いらっしゃいます honours someone else, while お越しください invites the other person to come.',
    },
    {
      place: '臨時休館',
      line: '通常、月曜は休館ですが、祝日に当たる場合は開館し、翌平日を休館といたします。今週は月曜と火曜が祝日で、水曜は平日です。',
      question: '今週、休館になる日はいつですか。',
      answer: '水曜日',
      others: ['月曜日', '火曜日', '月曜日と火曜日'],
      why: '翌平日 means the next weekday that is not a holiday. Tuesday is also a holiday, so Wednesday becomes the closure day.',
    },
    {
      place: '契約の条件',
      line: '契約の更新を希望しない場合に限り、満了日の一か月前までに書面でお知らせください。ご連絡がない場合は自動的に更新されます。',
      question: '現在の契約を継続したい場合はどうしますか。',
      answer: '特に連絡する必要はない。',
      others: [
        '一か月前に書面を提出する。',
        '満了日に電話する。',
        '新たに契約を申し込む。',
      ],
      why: '場合に限り restricts the notice requirement to people declining renewal. The second sentence confirms automatic renewal.',
    },
    {
      place: '遠回しな返事',
      line: 'ご提案の趣旨は理解できます。ただ、今の人員で来月中に実施するとなると、少々厳しいのではないでしょうか。',
      question: '話し手の意図に最も近いものはどれですか。',
      answer: '現状では期限内の実施が難しいと伝えたい。',
      others: [
        '提案の趣旨をもう一度聞きたい。',
        '来月の実施を正式に承認したい。',
        '人員を減らしてほしい。',
      ],
      why: 'ただ introduces a reservation. 少々厳しいのではないでしょうか softens the concern about feasibility with current staffing.',
    },
    {
      place: '乗り換え案内',
      line: '急行は途中の桜町で各駅停車に接続します。桜町の次の緑川には急行は停車いたしません。',
      question: '急行に乗っている人が緑川へ行くにはどうすればいいですか。',
      answer: '桜町で各駅停車に乗り換える。',
      others: [
        '緑川まで急行に乗り続ける。',
        '緑川で各駅停車に乗り換える。',
        '桜町で別の急行に乗り換える。',
      ],
      why: '接続します signals a connection. The express skips 緑川, so the change must happen one stop earlier at 桜町.',
    },
    {
      place: '調査結果',
      line: '利用者数は前年を上回ったものの、一人当たりの購入額が落ち込んだため、売り上げは前年並みにとどまった。',
      question: '調査結果と一致するのはどれですか。',
      answer: '客は増えたが、売り上げはほぼ変わらなかった。',
      others: [
        '客も売り上げも減少した。',
        '客は減ったが、一人当たりの購入額が増えた。',
        '売り上げは前年を大幅に上回った。',
      ],
      why: 'ものの marks a contrast. Spending per customer fell, leaving sales at roughly the previous year’s level, 前年並み.',
    },
    {
      place: '配送について',
      line: '本日正午以降のご注文は、翌営業日の発送となります。土日祝日は発送を行っておりません。',
      question:
        '金曜の正午ちょうどに注文し、翌月曜が祝日なら、発送はいつですか。',
      answer: '火曜日',
      others: ['金曜日', '土曜日', '月曜日'],
      why: '以降 includes noon itself. The next business day skips Saturday, Sunday and the Monday holiday, so dispatch is Tuesday.',
    },
  ],
}
