import { catalogue, courseOrder, keyOf, lessons } from '../content/course'
import { stories, talks } from '../content/field'
import { pictures } from '../content/pictures'

export const SITE_URL = 'https://manabu.somnath.info'
export const SITE_NAME = 'Manabu'
export const DEFAULT_OG_IMAGE = `${SITE_URL}/manabu-share.jpg`
export const DEFAULT_OG_IMAGE_ALT =
  'Manabu — Learn Japanese. A red train crosses a lake beneath Mount Fuji and cherry blossoms.'

const INDEX_ROBOTS =
  'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'

export type Breadcrumb = { name: string; url: string }

export type SeoNoscript = {
  heading: string
  summary: string
  items?: string[]
  links?: Array<{ href: string; label: string }>
}

export type SeoData = {
  title: string
  ogTitle?: string
  description: string
  canonical: string | null
  robots: string
  ogType: 'website' | 'article'
  breadcrumbs: Breadcrumb[]
  jsonLd: Record<string, unknown>
  noscript?: SeoNoscript
}

const vocabCount = pictures.filter((p) => p.book === 'vocabulary').length
const kanjiCount = pictures.filter((p) => p.book === 'kanji').length

const cap = (value: string) =>
  value ? value[0].toUpperCase() + value.slice(1) : value

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

export function trimDescription(text: string, max = 160): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  const slice = clean.slice(0, max - 1)
  const space = slice.lastIndexOf(' ')
  return (space > max * 0.6 ? slice.slice(0, space) : slice).trimEnd() + '…'
}

const personRef = { '@id': `${SITE_URL}/#person` }
const websiteRef = { '@id': `${SITE_URL}/#website` }

function baseGraph(): Record<string, unknown>[] {
  return [
    {
      '@type': 'Person',
      '@id': `${SITE_URL}/#person`,
      name: 'Somnath Paul',
      url: 'https://www.somnath.info/',
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      name: SITE_NAME,
      alternateName: 'まなぶ',
      url: `${SITE_URL}/`,
      inLanguage: ['en', 'ja'],
      publisher: personRef,
    },
  ]
}

function breadcrumbNode(
  url: string,
  items: Breadcrumb[],
): Record<string, unknown> {
  return {
    '@type': 'BreadcrumbList',
    '@id': `${url}#breadcrumb`,
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  }
}

function withPageJsonLd(
  url: string,
  title: string,
  description: string,
  breadcrumbs: Breadcrumb[],
  extra: Record<string, unknown>[] = [],
): Record<string, unknown> {
  const graph: Record<string, unknown>[] = [
    ...baseGraph(),
    {
      '@type': 'WebPage',
      '@id': `${url}#webpage`,
      url,
      name: title,
      description,
      isPartOf: websiteRef,
      inLanguage: 'en',
      ...(breadcrumbs.length
        ? { breadcrumb: { '@id': `${url}#breadcrumb` } }
        : {}),
    },
    ...(breadcrumbs.length ? [breadcrumbNode(url, breadcrumbs)] : []),
    ...extra,
  ]
  return { '@context': 'https://schema.org', '@graph': graph }
}

const courseSummaries: Record<string, { title: string; description: string }> =
  {
    hiragana: {
      title: 'Hiragana Lessons — 12 Guided Units · Manabu',
      description:
        'Learn Japanese hiragana across 12 guided units covering vowels, basic rows, voiced sounds and blended sounds with audio, handwriting and quizzes.',
    },
    katakana: {
      title: 'Katakana Lessons — 12 Guided Units · Manabu',
      description:
        'Learn Japanese katakana across 12 guided units with loanword examples, audio pronunciation, stroke order writing practice and recognition quizzes.',
    },
    kanji: {
      title: 'Kanji Lessons — 120 Essential Characters (24 Units) · Manabu',
      description:
        'Master 120 beginner Japanese kanji across 24 themed units with readings, stroke guides, memory cues, compound words and interactive quizzes.',
    },
    vocabulary: {
      title: 'Japanese Vocabulary Lessons — 800 Words (160 Sets) · Manabu',
      description:
        'Build everyday Japanese vocabulary with 800 beginner words across 160 themed lessons, native-speed audio, example sentences and recall quizzes.',
    },
    grammar: {
      title: 'Japanese Grammar Lessons — 40 Beginner Units · Manabu',
      description:
        'Learn essential Japanese grammar across 40 beginner units covering particles, verb forms, adjectives, requests, comparisons and sentence patterns.',
    },
  }

const chartSummaries: Record<string, { title: string; description: string }> = {
  hiragana: {
    title:
      'Hiragana Character Chart & Flashcards (46 Basic + Dakuten & Yōon) · Manabu',
    description:
      'Interactive Japanese hiragana chart with pronunciation audio, character details and flashcards for 46 basic, 25 voiced and 33 blended sounds.',
  },
  katakana: {
    title: 'Katakana Character Chart & Flashcards · Manabu',
    description:
      'Interactive Japanese katakana chart with pronunciation audio, character details and flashcards for all 104 basic, marked and blended sounds.',
  },
  kanji: {
    title: '2,136 Jōyō Kanji Chart by School Grade & JLPT N5–N1 · Manabu',
    description:
      'Browse all 2,136 Jōyō kanji grouped by Japanese school grade or N5–N1 picks with meanings, readings, stroke playback and flashcards.',
  },
}

const defaultNavLinks: Array<{ href: string; label: string }> = [
  { href: '/learn', label: 'Lessons' },
  { href: '/charts', label: 'Character charts' },
  { href: '/pictures', label: 'Picture cards' },
  { href: '/practice', label: 'Practice' },
  { href: '/write', label: 'Writing studio' },
  { href: '/library', label: 'Word library' },
  { href: '/read', label: 'Short stories' },
  { href: '/talk', label: 'Conversations' },
  { href: '/exam', label: 'JLPT N5 practice papers' },
  { href: '/videos', label: 'Video lessons' },
  { href: '/roadmap', label: 'Learning roadmap' },
  { href: '/resources', label: 'Resources & PDFs' },
]

export const pageTitle = (pathname: string) =>
  'Manabu · ' + (pathname.split('/')[1] || 'Learn Japanese')

export function resolveSeo(pathname: string, search = ''): SeoData {
  const cleanPath =
    pathname.length > 1 && pathname.endsWith('/')
      ? pathname.slice(0, -1)
      : pathname || '/'
  const params = new URLSearchParams(search)
  const route = resolveRouteSeo(cleanPath, params)
  return {
    ...route,
    title: pageTitle(cleanPath),
    ogTitle: route.ogTitle ?? route.title,
  }
}

function resolveRouteSeo(cleanPath: string, params: URLSearchParams): SeoData {
  if (cleanPath === '/' || cleanPath === '/explore') {
    const canonical = `${SITE_URL}/`
    const title =
      'Manabu · Learn Japanese — Hiragana, Katakana, Kanji & JLPT N5'
    const description =
      'Learn Japanese at your own pace with 248 guided lessons in hiragana, katakana, kanji, vocabulary, grammar, writing practice, picture cards and conversations.'
    const isAlias = cleanPath === '/explore'
    const jsonLd = withPageJsonLd(
      canonical,
      title,
      description,
      [{ name: 'Home', url: canonical }],
      [
        {
          '@type': 'WebApplication',
          '@id': `${SITE_URL}/#app`,
          name: 'Manabu · Learn Japanese',
          url: canonical,
          applicationCategory: 'EducationalApplication',
          operatingSystem: 'Any',
          browserRequirements: 'Requires JavaScript',
          isAccessibleForFree: true,
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD',
          },
          image: DEFAULT_OG_IMAGE,
          author: personRef,
        },
        {
          '@type': 'Course',
          '@id': `${SITE_URL}/#course`,
          name: 'Manabu Japanese Foundation Course',
          description,
          url: `${SITE_URL}/learn`,
          provider: personRef,
          inLanguage: ['en', 'ja'],
          isAccessibleForFree: true,
          educationalLevel: 'Beginner / JLPT N5',
          teaches: [
            'Hiragana',
            'Katakana',
            'Kanji',
            'Japanese Vocabulary',
            'Japanese Grammar',
            'Japanese Handwriting',
          ],
        },
      ],
    )
    return {
      title,
      description,
      canonical,
      robots: isAlias ? 'noindex, follow' : INDEX_ROBOTS,
      ogType: 'website',
      breadcrumbs: [{ name: 'Home', url: canonical }],
      jsonLd,
      noscript: {
        heading: 'Manabu · Learn Japanese (まなぶ)',
        summary: description,
        items: [
          '248 structured lessons across hiragana, katakana, kanji, vocabulary and grammar',
          'Interactive character charts including 2,136 Jōyō kanji',
          '164 illustrated picture flashcards, 30 short stories, 25 conversations and 5 N5 practice papers',
          'Japanese writing studio with stroke order guides and printable sheets',
        ],
        links: defaultNavLinks,
      },
    }
  }

  if (cleanPath === '/learn') {
    const rawCourse = params.get('course') ?? ''
    const course = courseOrder.includes(rawCourse) ? rawCourse : 'hiragana'
    const hasExplicitCourse =
      courseOrder.includes(rawCourse) && rawCourse !== 'hiragana'
    const canonical = hasExplicitCourse
      ? `${SITE_URL}/learn?course=${course}`
      : `${SITE_URL}/learn`
    const summary = courseSummaries[course]
    const courseLessons = lessons.filter((l) => l.course === course)
    const breadcrumbs: Breadcrumb[] = [
      { name: 'Home', url: `${SITE_URL}/` },
      { name: 'Lessons', url: `${SITE_URL}/learn` },
      ...(hasExplicitCourse ? [{ name: cap(course), url: canonical }] : []),
    ]
    return {
      title: summary.title,
      description: summary.description,
      canonical,
      robots: INDEX_ROBOTS,
      ogType: 'website',
      breadcrumbs,
      jsonLd: withPageJsonLd(canonical, summary.title, summary.description, breadcrumbs, [
        {
          '@type': 'Course',
          name: `Manabu ${cap(course)} Lessons`,
          description: summary.description,
          url: canonical,
          provider: personRef,
          inLanguage: ['en', 'ja'],
          isAccessibleForFree: true,
          numberOfCredits: courseLessons.length,
        },
      ]),
      noscript: {
        heading: `${cap(course)} Lessons`,
        summary: summary.description,
        items: courseLessons.slice(0, 12).map((l) => `${l.title}: ${l.goal}`),
        links: courseLessons.slice(0, 12).map((l) => ({
          href: `/learn/${keyOf(l)}`,
          label: `${l.title} (${cap(l.course)})`,
        })),
      },
    }
  }

  if (cleanPath.startsWith('/learn/')) {
    const parts = cleanPath.slice('/learn/'.length).split('/')
    if (parts.length === 2) {
      const courseSlug = safeDecode(parts[0])
      const lessonSlug = safeDecode(parts[1])
      const lesson = lessons.find(
        (l) => l.course === courseSlug && l.slug === lessonSlug,
      )
      if (lesson) {
        const canonical = `${SITE_URL}/learn/${encodeURIComponent(lesson.course)}/${encodeURIComponent(lesson.slug)}`
        const title = `${lesson.title} · ${cap(lesson.course)} Lesson · Manabu`
        const sample = lesson.items
          .slice(0, 5)
          .map((i) => `${i.front} (${i.answer})`)
          .join(', ')
        const description = trimDescription(
          `${lesson.goal} Practise ${sample} with pronunciation audio, writing guides and quizzes.`,
        )
        const courseUrl =
          lesson.course === 'hiragana'
            ? `${SITE_URL}/learn`
            : `${SITE_URL}/learn?course=${lesson.course}`
        const breadcrumbs: Breadcrumb[] = [
          { name: 'Home', url: `${SITE_URL}/` },
          { name: 'Lessons', url: `${SITE_URL}/learn` },
          { name: cap(lesson.course), url: courseUrl },
          { name: lesson.title, url: canonical },
        ]
        return {
          title,
          description,
          canonical,
          robots: INDEX_ROBOTS,
          ogType: 'article',
          breadcrumbs,
          jsonLd: withPageJsonLd(canonical, title, description, breadcrumbs, [
            {
              '@type': 'LearningResource',
              name: `${lesson.title} (${cap(lesson.course)})`,
              description,
              url: canonical,
              inLanguage: ['en', 'ja'],
              educationalLevel: 'Beginner / JLPT N5',
              learningResourceType: 'Interactive Lesson',
              isAccessibleForFree: true,
              author: personRef,
              teaches: lesson.goal,
            },
          ]),
          noscript: {
            heading: `${lesson.title} · ${cap(lesson.course)}`,
            summary: lesson.goal,
            items: lesson.items.map(
              (i) => `${i.front} (${i.reading}) — ${i.answer}: ${i.example} (${i.meaning})`,
            ),
            links: [
              { href: `/learn?course=${lesson.course}`, label: `All ${lesson.course} lessons` },
              ...lesson.items.slice(0, 8).map((i) => ({
                href: `/library/${encodeURIComponent(i.id)}`,
                label: `${i.front} (${i.answer})`,
              })),
            ],
          },
        }
      }
    }
  }

  if (cleanPath === '/charts') {
    const rawCourse = (params.get('course') ?? '').toLowerCase()
    const chartKey =
      rawCourse === 'katakana' || rawCourse === 'kanji' ? rawCourse : 'hiragana'
    const canonical =
      chartKey === 'hiragana'
        ? `${SITE_URL}/charts`
        : `${SITE_URL}/charts?course=${chartKey}`
    const summary = chartSummaries[chartKey]
    const breadcrumbs: Breadcrumb[] = [
      { name: 'Home', url: `${SITE_URL}/` },
      { name: 'Character charts', url: `${SITE_URL}/charts` },
      ...(chartKey !== 'hiragana'
        ? [{ name: cap(chartKey), url: canonical }]
        : []),
    ]
    return {
      title: summary.title,
      description: summary.description,
      canonical,
      robots: INDEX_ROBOTS,
      ogType: 'website',
      breadcrumbs,
      jsonLd: withPageJsonLd(canonical, summary.title, summary.description, breadcrumbs, [
        {
          '@type': 'LearningResource',
          name: summary.title,
          description: summary.description,
          url: canonical,
          inLanguage: ['en', 'ja'],
          learningResourceType: 'Reference Chart',
          isAccessibleForFree: true,
          author: personRef,
        },
      ]),
      noscript: {
        heading: `${cap(chartKey)} Character Chart`,
        summary: summary.description,
        links: defaultNavLinks,
      },
    }
  }

  if (cleanPath === '/practice') {
    const unitParam = params.get('unit') ?? ''
    const unit = lessons.find((l) => keyOf(l) === unitParam)
    const canonical = `${SITE_URL}/practice`
    const title = unit
      ? `Practise ${unit.title} (${cap(unit.course)}) · Manabu`
      : 'Japanese Practice — Quizzes, Dictation & Listening · Manabu'
    const description =
      'Practise Japanese kana, kanji, vocabulary and grammar at Beginner, Intermediate and Advanced levels with recognition, recall, dictation and listening.'
    const breadcrumbs: Breadcrumb[] = [
      { name: 'Home', url: `${SITE_URL}/` },
      { name: 'Practice', url: canonical },
    ]
    return {
      title,
      description,
      canonical,
      robots: INDEX_ROBOTS,
      ogType: 'website',
      breadcrumbs,
      jsonLd: withPageJsonLd(canonical, title, description, breadcrumbs, [
        {
          '@type': 'LearningResource',
          name: 'Manabu Japanese Practice',
          description,
          url: canonical,
          inLanguage: ['en', 'ja'],
          learningResourceType: 'Practice Activity',
          isAccessibleForFree: true,
          author: personRef,
        },
      ]),
      noscript: {
        heading: 'Japanese Practice',
        summary: description,
        links: [
          { href: '/read', label: 'Short stories' },
          { href: '/talk', label: 'Conversations' },
          { href: '/exam', label: 'JLPT N5 practice papers' },
          { href: '/learn', label: 'All lessons' },
        ],
      },
    }
  }

  if (cleanPath === '/write') {
    const itemParam = params.get('item') ?? ''
    const item = catalogue.find((i) => i.id === itemParam && i.strokes)
    const canonical = `${SITE_URL}/write`
    const title = item
      ? `Write ${item.front} (${item.answer}) · Writing Studio · Manabu`
      : 'Japanese Writing Studio — Hiragana, Katakana & Kanji Stroke Practice · Manabu'
    const description =
      'Practise Japanese handwriting with animated stroke order guides, tracing, memory mode, stroke checking and printable practice sheets.'
    const breadcrumbs: Breadcrumb[] = [
      { name: 'Home', url: `${SITE_URL}/` },
      { name: 'Writing studio', url: canonical },
    ]
    return {
      title,
      description,
      canonical,
      robots: INDEX_ROBOTS,
      ogType: 'website',
      breadcrumbs,
      jsonLd: withPageJsonLd(canonical, title, description, breadcrumbs, [
        {
          '@type': 'LearningResource',
          name: 'Manabu Writing Studio',
          description,
          url: canonical,
          inLanguage: ['en', 'ja'],
          learningResourceType: 'Handwriting Practice',
          isAccessibleForFree: true,
          author: personRef,
        },
      ]),
      noscript: {
        heading: 'Japanese Writing Studio',
        summary: description,
        links: defaultNavLinks,
      },
    }
  }

  if (cleanPath === '/pictures') {
    const cardParam = params.get('card') ?? ''
    const card = pictures.find((p) => p.id === cardParam)
    const deck =
      card?.book ?? (params.get('deck') === 'kanji' ? 'kanji' : 'vocabulary')
    const canonical =
      deck === 'kanji'
        ? `${SITE_URL}/pictures?deck=kanji`
        : `${SITE_URL}/pictures`
    const title = card
      ? `${card.word} (${card.meaning}) · Picture Flashcards · Manabu`
      : deck === 'kanji'
        ? 'Kanji Picture Cards — 110 Illustrated N5 Cards · Manabu'
        : 'Japanese Picture Flashcards — Vocabulary & Kanji Cards · Manabu'
    const description = card
      ? trimDescription(
          `Learn ${card.word} (${card.reading}) meaning "${card.meaning}" with an illustrated picture card and example sentence: ${card.example}`,
        )
      : deck === 'kanji'
        ? 'Study 110 illustrated Japanese kanji picture flashcards across everyday topics with readings, example sentences and quiz mode.'
        : 'Study 54 vocabulary and 110 kanji illustrated Japanese picture flashcards with audio pronunciation, example sentences and quiz mode.'
    const breadcrumbs: Breadcrumb[] = [
      { name: 'Home', url: `${SITE_URL}/` },
      { name: 'Picture cards', url: `${SITE_URL}/pictures` },
      ...(deck === 'kanji' ? [{ name: 'Kanji cards', url: canonical }] : []),
    ]
    return {
      title,
      description,
      canonical,
      robots: INDEX_ROBOTS,
      ogType: 'website',
      breadcrumbs,
      jsonLd: withPageJsonLd(canonical, title, description, breadcrumbs, [
        {
          '@type': 'LearningResource',
          name: title,
          description,
          url: canonical,
          inLanguage: ['en', 'ja'],
          learningResourceType: 'Flashcard',
          isAccessibleForFree: true,
          author: personRef,
        },
      ]),
      noscript: {
        heading: 'Japanese Picture Cards',
        summary: description,
        links: [
          {
            href: '/pictures',
            label: `Vocabulary picture cards (${vocabCount})`,
          },
          {
            href: '/pictures?deck=kanji',
            label: `Kanji picture cards (${kanjiCount})`,
          },
          { href: '/resources', label: 'PDF guides & resources' },
        ],
      },
    }
  }

  if (cleanPath === '/library') {
    const rawCourse = params.get('course') ?? ''
    const hasCourse =
      courseOrder.includes(rawCourse) && rawCourse !== 'hiragana'
    const canonical = hasCourse
      ? `${SITE_URL}/library?course=${rawCourse}`
      : `${SITE_URL}/library`
    const title = hasCourse
      ? `${cap(rawCourse)} Reference · Japanese Word & Character Library · Manabu`
      : `Japanese Word & Character Library (${catalogue.length} Entries) · Manabu`
    const description = trimDescription(
      `Search ${catalogue.length} Japanese hiragana, katakana, kanji, vocabulary words and grammar patterns with readings, memory notes, audio and examples.`,
    )
    const breadcrumbs: Breadcrumb[] = [
      { name: 'Home', url: `${SITE_URL}/` },
      { name: 'Library', url: `${SITE_URL}/library` },
      ...(hasCourse ? [{ name: cap(rawCourse), url: canonical }] : []),
    ]
    return {
      title,
      description,
      canonical,
      robots: INDEX_ROBOTS,
      ogType: 'website',
      breadcrumbs,
      jsonLd: withPageJsonLd(canonical, title, description, breadcrumbs, [
        {
          '@type': 'DefinedTermSet',
          name: 'Manabu Japanese Word & Character Library',
          description,
          url: `${SITE_URL}/library`,
          inLanguage: ['en', 'ja'],
        },
      ]),
      noscript: {
        heading: 'Japanese Word & Character Library',
        summary: description,
        links: catalogue.slice(0, 20).map((i) => ({
          href: `/library/${encodeURIComponent(i.id)}`,
          label: `${i.front} · ${i.answer}`,
        })),
      },
    }
  }

  if (cleanPath.startsWith('/library/')) {
    const rawId = cleanPath.slice('/library/'.length)
    const decodedId = safeDecode(rawId)
    const item = catalogue.find((i) => i.id === decodedId || i.id === rawId)
    if (item) {
      const canonical = `${SITE_URL}/library/${encodeURIComponent(item.id)}`
      const title = `${item.front} (${item.answer}) · Japanese Reference · Manabu`
      const description = trimDescription(
        `${item.front} (${item.reading}) means "${item.answer}". ${item.note} Example: ${item.example} — ${item.meaning}`,
      )
      const breadcrumbs: Breadcrumb[] = [
        { name: 'Home', url: `${SITE_URL}/` },
        { name: 'Library', url: `${SITE_URL}/library` },
        { name: `${item.front} (${item.answer})`, url: canonical },
      ]
      return {
        title,
        description,
        canonical,
        robots: INDEX_ROBOTS,
        ogType: 'article',
        breadcrumbs,
        jsonLd: withPageJsonLd(canonical, title, description, breadcrumbs, [
          {
            '@type': 'DefinedTerm',
            name: item.front,
            termCode: item.reading,
            description: item.answer,
            url: canonical,
            inDefinedTermSet: {
              '@type': 'DefinedTermSet',
              name: 'Manabu Japanese Word & Character Library',
              url: `${SITE_URL}/library`,
            },
          },
        ]),
        noscript: {
          heading: `${item.front} — ${item.answer}`,
          summary: `${item.reading}. ${item.note}`,
          items: [`${item.example} — ${item.meaning}`],
          links: [
            { href: '/library', label: 'Back to Library' },
            ...(item.strokes
              ? [{ href: `/write?item=${encodeURIComponent(item.id)}`, label: `Practise writing ${item.front}` }]
              : []),
          ],
        },
      }
    }
  }

  if (cleanPath === '/read') {
    const canonical = `${SITE_URL}/read`
    const title = `Japanese Short Stories — ${stories.length} Beginner Reading Passages · Manabu`
    const description = trimDescription(
      `Practise Japanese reading with ${stories.length} short graded stories featuring toggleable furigana, pronunciation audio, translations and comprehension questions.`,
    )
    const breadcrumbs: Breadcrumb[] = [
      { name: 'Home', url: `${SITE_URL}/` },
      { name: 'Practice', url: `${SITE_URL}/practice` },
      { name: 'Short stories', url: canonical },
    ]
    return {
      title,
      description,
      canonical,
      robots: INDEX_ROBOTS,
      ogType: 'website',
      breadcrumbs,
      jsonLd: withPageJsonLd(canonical, title, description, breadcrumbs, [
        {
          '@type': 'CollectionPage',
          name: 'Manabu Japanese Short Stories',
          description,
          url: canonical,
          inLanguage: ['en', 'ja'],
        },
      ]),
      noscript: {
        heading: 'Japanese Short Stories',
        summary: description,
        links: stories.map((s, idx) => ({
          href: `/read/${idx}`,
          label: `${s.title} (${s.level})`,
        })),
      },
    }
  }

  if (cleanPath.startsWith('/read/')) {
    const idStr = cleanPath.slice('/read/'.length)
    if (/^\d+$/.test(idStr)) {
      const idx = Number(idStr)
      const story = stories[idx]
      if (story) {
        const canonical = `${SITE_URL}/read/${idx}`
        const title = `${story.title} · ${story.level} Japanese Story · Manabu`
        const description = trimDescription(
          `Read "${story.title}" (${story.level}) in Japanese with optional furigana, line-by-line audio, English translations and comprehension questions.`,
        )
        const breadcrumbs: Breadcrumb[] = [
          { name: 'Home', url: `${SITE_URL}/` },
          { name: 'Short stories', url: `${SITE_URL}/read` },
          { name: story.title, url: canonical },
        ]
        return {
          title,
          description,
          canonical,
          robots: INDEX_ROBOTS,
          ogType: 'article',
          breadcrumbs,
          jsonLd: withPageJsonLd(canonical, title, description, breadcrumbs, [
            {
              '@type': 'Article',
              headline: story.title,
              description,
              url: canonical,
              inLanguage: ['en', 'ja'],
              author: personRef,
              educationalLevel: story.level,
            },
          ]),
          noscript: {
            heading: story.title,
            summary: `${story.level} Japanese reading passage`,
            items: story.lines.map(([jp, en]) => `${jp.replace(/\[([^:]+):[^\]]+\]/g, '$1')} — ${en}`),
            links: [
              { href: '/read', label: 'All short stories' },
              { href: `/learn/grammar/${story.unit}`, label: 'Study related grammar' },
            ],
          },
        }
      }
    }
  }

  if (cleanPath === '/talk') {
    const canonical = `${SITE_URL}/talk`
    const title = `Japanese Conversations — ${talks.length} Guided Role-Play Dialogues · Manabu`
    const description = trimDescription(
      `Practise everyday Japanese conversations across ${talks.length} guided role-play scenarios with audio prompts, reply choices and explanations.`,
    )
    const breadcrumbs: Breadcrumb[] = [
      { name: 'Home', url: `${SITE_URL}/` },
      { name: 'Practice', url: `${SITE_URL}/practice` },
      { name: 'Conversations', url: canonical },
    ]
    return {
      title,
      description,
      canonical,
      robots: INDEX_ROBOTS,
      ogType: 'website',
      breadcrumbs,
      jsonLd: withPageJsonLd(canonical, title, description, breadcrumbs, [
        {
          '@type': 'CollectionPage',
          name: 'Manabu Japanese Conversations',
          description,
          url: canonical,
          inLanguage: ['en', 'ja'],
        },
      ]),
      noscript: {
        heading: 'Japanese Conversations',
        summary: description,
        links: talks.map((t, idx) => ({
          href: `/talk/${idx}`,
          label: `${t.title} (${t.level})`,
        })),
      },
    }
  }

  if (cleanPath.startsWith('/talk/')) {
    const idStr = cleanPath.slice('/talk/'.length)
    if (/^\d+$/.test(idStr)) {
      const idx = Number(idStr)
      const talk = talks[idx]
      if (talk) {
        const canonical = `${SITE_URL}/talk/${idx}`
        const title = `${talk.title} · ${talk.level} Japanese Conversation · Manabu`
        const description = trimDescription(
          `Practise the "${talk.title}" Japanese dialogue (${talk.level}) with spoken audio prompts, natural replies and usage explanations.`,
        )
        const breadcrumbs: Breadcrumb[] = [
          { name: 'Home', url: `${SITE_URL}/` },
          { name: 'Conversations', url: `${SITE_URL}/talk` },
          { name: talk.title, url: canonical },
        ]
        return {
          title,
          description,
          canonical,
          robots: INDEX_ROBOTS,
          ogType: 'article',
          breadcrumbs,
          jsonLd: withPageJsonLd(canonical, title, description, breadcrumbs, [
            {
              '@type': 'LearningResource',
              name: talk.title,
              description,
              url: canonical,
              inLanguage: ['en', 'ja'],
              learningResourceType: 'Dialogue Practice',
              educationalLevel: talk.level,
              isAccessibleForFree: true,
              author: personRef,
            },
          ]),
          noscript: {
            heading: talk.title,
            summary: `${talk.level} Japanese conversation role-play`,
            items: talk.questions.map((q) => `${q.sound} — ${q.translation}`),
            links: [{ href: '/talk', label: 'All conversations' }],
          },
        }
      }
    }
  }

  if (cleanPath === '/exam') {
    const canonical = `${SITE_URL}/exam`
    const title = 'JLPT N5 Practice Papers — 5 Unofficial Mock Sets · Manabu'
    const description =
      'Test your beginner Japanese with 5 unofficial JLPT N5-style practice papers covering vocabulary, grammar, reading and listening with optional section timers.'
    const breadcrumbs: Breadcrumb[] = [
      { name: 'Home', url: `${SITE_URL}/` },
      { name: 'Practice', url: `${SITE_URL}/practice` },
      { name: 'Practice papers', url: canonical },
    ]
    return {
      title,
      description,
      canonical,
      robots: INDEX_ROBOTS,
      ogType: 'website',
      breadcrumbs,
      jsonLd: withPageJsonLd(canonical, title, description, breadcrumbs, [
        {
          '@type': 'LearningResource',
          name: 'Manabu JLPT N5 Practice Papers',
          description,
          url: canonical,
          inLanguage: ['en', 'ja'],
          educationalLevel: 'JLPT N5',
          learningResourceType: 'Practice Exam',
          isAccessibleForFree: true,
          author: personRef,
        },
      ]),
      noscript: {
        heading: 'JLPT N5 Practice Papers',
        summary: description,
        links: defaultNavLinks,
      },
    }
  }

  if (cleanPath === '/videos') {
    const rawCourse = params.get('course') ?? ''
    const hasCourse = courseOrder.includes(rawCourse)
    const canonical = hasCourse
      ? `${SITE_URL}/videos?course=${rawCourse}`
      : `${SITE_URL}/videos`
    const title = hasCourse
      ? `${cap(rawCourse)} Video Lessons · Manabu`
      : 'Japanese Video Lessons — Kana, Kanji, Vocabulary & Grammar · Manabu'
    const description = hasCourse
      ? `Watch curated beginner Japanese ${rawCourse} video lessons and playlists paired directly with Manabu study units.`
      : 'Watch curated beginner Japanese video lessons and playlists for hiragana, katakana, kanji, Minna no Nihongo vocabulary and grammar.'
    const breadcrumbs: Breadcrumb[] = [
      { name: 'Home', url: `${SITE_URL}/` },
      { name: 'Video lessons', url: `${SITE_URL}/videos` },
      ...(hasCourse ? [{ name: cap(rawCourse), url: canonical }] : []),
    ]
    return {
      title,
      description,
      canonical,
      robots: INDEX_ROBOTS,
      ogType: 'website',
      breadcrumbs,
      jsonLd: withPageJsonLd(canonical, title, description, breadcrumbs),
      noscript: {
        heading: 'Japanese Video Lessons',
        summary: description,
        links: defaultNavLinks,
      },
    }
  }

  if (cleanPath === '/roadmap') {
    const canonical = `${SITE_URL}/roadmap`
    const title = 'Japanese Learning Roadmap — Where to Start & 6 Goals · Manabu'
    const description =
      'Follow a beginner Japanese learning roadmap from hiragana and katakana to kanji, vocabulary, grammar and real conversations with practical goals.'
    const breadcrumbs: Breadcrumb[] = [
      { name: 'Home', url: `${SITE_URL}/` },
      { name: 'Learning roadmap', url: canonical },
    ]
    return {
      title,
      description,
      canonical,
      robots: INDEX_ROBOTS,
      ogType: 'website',
      breadcrumbs,
      jsonLd: withPageJsonLd(canonical, title, description, breadcrumbs),
      noscript: {
        heading: 'Japanese Learning Roadmap',
        summary: description,
        links: defaultNavLinks,
      },
    }
  }

  if (cleanPath === '/resources') {
    const canonical = `${SITE_URL}/resources`
    const title = 'Japanese Study Resources & Free PDF Guides · Manabu'
    const description =
      'Download Basic Vocabulary and N5 Kanji with Pictures PDF guides, explore picture flashcards, graded readers and curated Japanese study playlists.'
    const breadcrumbs: Breadcrumb[] = [
      { name: 'Home', url: `${SITE_URL}/` },
      { name: 'Resources', url: canonical },
    ]
    return {
      title,
      description,
      canonical,
      robots: INDEX_ROBOTS,
      ogType: 'website',
      breadcrumbs,
      jsonLd: withPageJsonLd(canonical, title, description, breadcrumbs, [
        {
          '@type': 'CollectionPage',
          name: 'Manabu Japanese Resources & PDF Guides',
          description,
          url: canonical,
          hasPart: [
            {
              '@type': 'DigitalDocument',
              name: 'Basic Vocabulary (56-page PDF)',
              url: `${SITE_URL}/books/basic-vocabulary.pdf`,
              encodingFormat: 'application/pdf',
            },
            {
              '@type': 'DigitalDocument',
              name: 'N5 Kanji with Pictures (12-page PDF)',
              url: `${SITE_URL}/books/picture-kanji.pdf`,
              encodingFormat: 'application/pdf',
            },
          ],
        },
      ]),
      noscript: {
        heading: 'Japanese Resources & PDF Guides',
        summary: description,
        links: [
          { href: '/books/basic-vocabulary.pdf', label: 'Basic Vocabulary PDF' },
          { href: '/books/picture-kanji.pdf', label: 'N5 Kanji with Pictures PDF' },
          { href: '/pictures', label: 'Picture flashcards' },
          { href: '/videos', label: 'Video lessons' },
        ],
      },
    }
  }

  if (cleanPath === '/cafe') {
    const canonical = `${SITE_URL}/cafe`
    const title = 'Conversation Café — Order a Drink in Japanese · Manabu'
    const description =
      'Practise ordering tea, coffee or water at a virtual Japanese café in Kyoto with interactive dialogue, audio pronunciation and polite Japanese phrases.'
    const breadcrumbs: Breadcrumb[] = [
      { name: 'Home', url: `${SITE_URL}/` },
      { name: 'Conversation Café', url: canonical },
    ]
    return {
      title,
      description,
      canonical,
      robots: INDEX_ROBOTS,
      ogType: 'website',
      breadcrumbs,
      jsonLd: withPageJsonLd(canonical, title, description, breadcrumbs, [
        {
          '@type': 'LearningResource',
          name: 'Manabu Conversation Café',
          description,
          url: canonical,
          inLanguage: ['en', 'ja'],
          learningResourceType: 'Interactive Dialogue',
          isAccessibleForFree: true,
          author: personRef,
        },
      ]),
      noscript: {
        heading: 'Conversation Café',
        summary: description,
        links: [
          { href: '/talk', label: '25 Japanese conversations' },
          { href: '/learn', label: 'Lessons' },
        ],
      },
    }
  }

  if (cleanPath === '/install') {
    const canonical = `${SITE_URL}/install`
    const title = 'Install Manabu Offline App — iOS, Android & Desktop'
    const description =
      'Install Manabu as an offline-ready Japanese learning web app on iPhone, iPad, Android or desktop to study lessons, charts and picture cards anywhere.'
    const breadcrumbs: Breadcrumb[] = [
      { name: 'Home', url: `${SITE_URL}/` },
      { name: 'Install Manabu', url: canonical },
    ]
    return {
      title,
      description,
      canonical,
      robots: INDEX_ROBOTS,
      ogType: 'website',
      breadcrumbs,
      jsonLd: withPageJsonLd(canonical, title, description, breadcrumbs),
      noscript: {
        heading: 'Install Manabu Offline App',
        summary: description,
        links: defaultNavLinks,
      },
    }
  }

  if (cleanPath === '/about') {
    const canonical = `${SITE_URL}/about`
    const title = 'About Manabu · まなぶ — Japanese Learning Preview & Credits'
    const description =
      'About Manabu, an independent beginner Japanese learning preview by Somnath Paul, including KanjiVG, Kana Sounds and KANJIDIC credits.'
    const breadcrumbs: Breadcrumb[] = [
      { name: 'Home', url: `${SITE_URL}/` },
      { name: 'About', url: canonical },
    ]
    return {
      title,
      description,
      canonical,
      robots: INDEX_ROBOTS,
      ogType: 'website',
      breadcrumbs,
      jsonLd: withPageJsonLd(canonical, title, description, breadcrumbs, [
        {
          '@type': 'AboutPage',
          name: 'About Manabu',
          url: canonical,
          mainEntity: personRef,
        },
      ]),
      noscript: {
        heading: 'About Manabu · まなぶ',
        summary: description,
        links: defaultNavLinks,
      },
    }
  }

  if (cleanPath === '/settings') {
    const canonical = `${SITE_URL}/settings`
    const title = 'App & Display Settings · Manabu'
    const description =
      'Adjust dark theme, romaji, furigana hints, pronunciation audio, playback speed and offline PDF caching in Manabu.'
    const breadcrumbs: Breadcrumb[] = [
      { name: 'Home', url: `${SITE_URL}/` },
      { name: 'Settings', url: canonical },
    ]
    return {
      title,
      description,
      canonical,
      robots: 'noindex, follow',
      ogType: 'website',
      breadcrumbs,
      jsonLd: withPageJsonLd(canonical, title, description, breadcrumbs),
    }
  }

  // Fallback for unknown / 404 routes
  const title = 'Page Not Found · Manabu'
  const description =
    'The requested page could not be found on Manabu. Explore Japanese lessons, character charts, picture cards and practice activities.'
  return {
    title,
    description,
    canonical: null,
    robots: 'noindex, nofollow',
    ogType: 'website',
    breadcrumbs: [],
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': baseGraph(),
    },
  }
}

function upsertMeta(
  attr: 'name' | 'property',
  key: string,
  content: string,
) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function upsertLink(
  rel: string,
  href: string | null,
  extra?: Record<string, string>,
) {
  const selector = extra?.hreflang
    ? `link[rel="${rel}"][hreflang="${extra.hreflang}"]`
    : `link[rel="${rel}"]`
  const existing = document.head.querySelector<HTMLLinkElement>(selector)
  if (!href) {
    existing?.remove()
    return
  }
  const el = existing ?? document.createElement('link')
  el.setAttribute('rel', rel)
  el.setAttribute('href', href)
  if (extra) {
    for (const [k, v] of Object.entries(extra)) el.setAttribute(k, v)
  }
  if (!existing) document.head.appendChild(el)
}

export function applySeo(pathname: string, search = ''): SeoData {
  const seo = resolveSeo(pathname, search)
  if (typeof document === 'undefined') return seo

  document.title = seo.title
  upsertMeta('name', 'description', seo.description)
  upsertMeta('name', 'robots', seo.robots)
  upsertLink('canonical', seo.canonical)
  upsertLink('alternate', seo.canonical, { hreflang: 'en' })
  upsertLink('alternate', seo.canonical, { hreflang: 'x-default' })

  const shareTitle = seo.ogTitle ?? seo.title
  upsertMeta('property', 'og:type', seo.ogType)
  upsertMeta('property', 'og:title', shareTitle)
  upsertMeta('property', 'og:description', seo.description)
  upsertMeta('property', 'og:url', seo.canonical ?? `${SITE_URL}/`)

  upsertMeta('name', 'twitter:title', shareTitle)
  upsertMeta('name', 'twitter:description', seo.description)
  upsertMeta('name', 'twitter:url', seo.canonical ?? `${SITE_URL}/`)

  let ld = document.getElementById('manabu-seo-ld')
  if (!ld) {
    ld = document.createElement('script')
    ld.id = 'manabu-seo-ld'
    ld.setAttribute('type', 'application/ld+json')
    document.head.appendChild(ld)
  }
  ld.textContent = JSON.stringify(seo.jsonLd)

  return seo
}
