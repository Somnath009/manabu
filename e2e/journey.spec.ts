import { test, expect } from '@playwright/test'
test('leave writing, return to a fresh lesson and finish a quiz', async ({
  page,
}) => {
  await page.route('https://raw.githubusercontent.com/**', (route) =>
    route.abort(),
  )
  await page.goto('/')
  await page.getByRole('link', { name: 'Start learning' }).click()
  await page.getByRole('button', { name: 'Practise writing' }).click()
  await page.getByRole('link', { name: 'Exit lesson' }).click()
  await page.reload()
  await page.getByRole('link', { name: 'Start learning' }).click()
  await page.getByRole('button', { name: 'Practise writing' }).click()
  await expect(
    page.getByRole('button', { name: 'Memory', exact: true }),
  ).toBeVisible()
  const next = page.getByRole('button', { name: 'Continue', exact: true })
  for (let i = 0; i < 5; i++) {
    if (i) await page.getByRole('button', { name: 'Practise writing' }).click()
    await next.click()
    await next.click()
  }
  for (const name of ['a', 'い', 'u', 'え', 'o']) {
    await page.getByRole('button', { name, exact: true }).click()
    await next.click()
  }
  await expect(page.getByText('5 of 5 correct', { exact: false })).toBeVisible()
})
test('navigate to library and use a word detail', async ({ page }) => {
  await page.goto('/library')
  await page.getByRole('searchbox').fill('おちゃ')
  await page.getByRole('link', { name: 'おちゃ tea' }).click()
  await expect(page.getByText('I drink tea.')).toBeVisible()
  await page.locator('.picture-link').click()
  await page.getByRole('button', { name: 'Reveal answer' }).click()
  await expect(page.locator('.picture-answer')).toContainText('お茶')
  await expect(page.locator('.picture-answer a')).toHaveAttribute(
    'href',
    '/books/basic-vocabulary.pdf#page=50',
  )
})
test('read a picture in both directions and try a quiz', async ({ page }) => {
  await page.goto('/pictures?deck=kanji&card=kanji-2-0')
  await page.getByRole('button', { name: 'Japanese first' }).click()
  await expect(page.locator('.picture-mat')).toHaveText('山')
  await page.getByRole('button', { name: 'Quiz', exact: true }).click()
  await page
    .locator('.picture-choices')
    .getByText('山', { exact: true })
    .click()
  await expect(page.locator('.verdict')).toHaveText('Correct!')
  await page.getByRole('button', { name: 'Next', exact: true }).click()
  await expect(page.locator('.picture-mat img')).toHaveAttribute(
    'src',
    /^\/pictures\/kanji-/,
  )
  await expect(page.locator('.picture-mat img')).not.toHaveAttribute(
    'src',
    '/pictures/kanji-2-0.webp',
  )
})
test('opens a new topic from the map and starts a self-selected flashcard round', async ({
  page,
}) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Katakana · Lantern Market' }).click()
  await expect(
    page.getByRole('heading', { name: 'Katakana', exact: true }),
  ).toBeVisible()
  await page.getByRole('link', { name: 'Charts', exact: true }).click()
  await page.getByRole('button', { name: 'Katakana', exact: true }).click()
  await page.getByRole('button', { name: 'Select ka row' }).click()
  await page
    .getByRole('button', { name: 'Flashcards · 5', exact: true })
    .click()
  await page.getByRole('button', { name: 'Reveal answer' }).click()
  await expect(page.getByRole('button', { name: 'Knew it' })).toBeVisible()
})
test('menu hover leaves the map exposed and outside clicks dismiss it', async ({
  page,
}) => {
  await page.goto('/')
  const menu = page.getByRole('button', { name: 'More options' })
  await menu.click()
  await page.getByRole('link', { name: 'Picture cards', exact: true }).hover()
  await expect(page.locator('.curtain')).toHaveCount(0)
  await page.locator('.atlas-top h1').click()
  await expect(menu).toHaveAttribute('aria-expanded', 'false')
})
test('expanded map keeps the selected stop open and supports keyboard navigation', async ({
  page,
}) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Expand map' }).click()
  const map = page.getByRole('dialog', { name: 'Full-screen learning map' })
  await map.getByRole('button', { name: 'Kanji · Mountain Temple' }).click()
  await expect(map.getByRole('heading', { name: 'Kanji' })).toBeVisible()
  await page.keyboard.press('ArrowRight')
  await expect(map.getByRole('heading', { name: 'Vocabulary' })).toBeVisible()
  await expect(map.getByRole('link', { name: 'Start lesson' })).toHaveAttribute(
    'href',
    '/learn/vocabulary/greetings',
  )
  await page.keyboard.press('Escape')
  await expect(map).not.toBeVisible()
  await expect(page.locator('.passport h2')).toHaveText('Vocabulary')
})
test('switches between difficulty levels without changing the selected lesson', async ({
  page,
}) => {
  await page.goto('/practice?unit=vocabulary/greetings')
  for (const [label, count] of [
    ['Beginner', 2],
    ['Intermediate', 4],
    ['Advanced', 6],
  ] as const) {
    await page.getByRole('button', { name: new RegExp(label) }).click()
    await page.getByRole('button', { name: /Recognise/ }).click()
    await expect(page.locator('.choices button')).toHaveCount(count)
    await page.getByRole('button', { name: 'End session' }).click()
    await expect(page.getByLabel('Practice unit')).toHaveValue(
      'vocabulary/greetings',
    )
  }
  await page.getByRole('button', { name: 'Listen first' }).click()
  await page.getByRole('button', { name: 'Show transcript' }).click()
  await expect(page.locator('.scene-line p[lang=ja]')).toBeVisible()
  await page.locator('.choices button').first().click()
  await expect(page.locator('.explain')).toBeVisible()
})

test('writing desk lets learners practise by sound and keep their tools across scripts', async ({
  page,
}) => {
  await page.route('https://raw.githubusercontent.com/**', (route) =>
    route.fulfill({
      contentType: 'image/svg+xml',
      body: '<svg><path d="M10 20L90 20"/><path d="M40 10L40 90"/><path d="M20 50L90 50"/></svg>',
    }),
  )
  await page.goto('/write')
  const desk = page.locator('.writing-room')
  const button = (name: string) =>
    desk.getByRole('button', { name, exact: true })
  await expect(desk.getByLabel('Playback speed')).toHaveCount(1)
  await button('Play stroke 3').click()
  await expect(button('Play stroke 3')).toHaveAttribute('aria-current', 'step')
  await expect(desk.locator('.stroke-strip [aria-current]')).toHaveCount(0)
  const canvas = desk.locator('canvas')
  const box = await canvas.boundingBox()
  expect(box!.width).toBeGreaterThan(209)
  expect(Math.abs(box!.height - box!.width)).toBeLessThan(1)
  await canvas.scrollIntoViewIfNeeded()
  const pad = await canvas.boundingBox()
  await page.mouse.move(pad!.x + 38, pad!.y + 30)
  await page.mouse.down()
  await page.mouse.move(pad!.x + 95, pad!.y + 30, { steps: 5 })
  await page.mouse.up()
  await button('Check strokes').click()
  await expect(desk.locator('.pen-tip')).toContainText('You drew 1')
  await button('Undo').click()
  await expect(button('Check strokes')).toBeDisabled()
  await button('Memory').click()
  await button('Grid').click()
  await button('Next character').click()
  await expect(button('Memory')).toHaveAttribute('aria-pressed', 'true')
  await expect(button('Grid')).toHaveAttribute('aria-pressed', 'false')
  await expect(desk.locator('.pen-stamp')).toHaveText('?')
  if (await desk.locator('.pen-system').isVisible()) {
    await desk.locator('.pen-system').selectOption('katakana')
  } else {
    await button('Katakana').click()
  }
  await expect(desk.getByLabel('Character', { exact: true })).toHaveValue(
    'katakana-i',
  )
  await button('Hint').click()
  await expect(desk.locator('.pen-stamp')).toHaveText('イ')
})
test('explore a particle and correct a skipped beat in Hiragana', async ({
  page,
}) => {
  await page.goto('/learn/hiragana/vowels')
  await page.getByRole('link', { name: 'One sentence, three scripts' }).click()
  const lab = page.getByRole('region', { name: 'Hiragana practice' })
  await expect(lab).toBeFocused()
  const button = (name: string) =>
    lab.getByRole('button', { name, exact: true })
  await button('を').click()
  await expect(lab).toContainText('を sounds like お')
  await button('で').click()
  await expect(lab).toContainText('で marks where')
  await button('Katakana').click()
  await expect(button('コーヒー')).toHaveAttribute('data-lit', 'true')
  await button('Beat 1 · に').click()
  await button('Beat 3 · ん').click()
  await expect(lab).toContainText('Tap ほ next')
  await button('Beat 2 · ほ').click()
  await button('Beat 3 · ん').click()
  await expect(lab).toContainText('3 beats in order')
  await expect(
    lab.locator('.syllables [data-lit="true"], .syllables [data-done="true"]'),
  ).toHaveCount(0)
  await button('あいうえお').click()
  await expect(lab).toContainText('Five vowels')
  await expect(lab.locator('.syllables button')).toHaveCount(5)
})

test('mouse clicks and touch taps release temporary highlights while keeping feedback', async ({
  page,
  hasTouch,
}) => {
  await page.goto('/learn')
  const lab = page.getByRole('region', { name: 'Hiragana practice' })
  const word = lab.getByRole('button', { name: 'を', exact: true })
  const root = page.locator('html')
  if (hasTouch) await word.tap()
  else {
    await word.hover()
    await expect(root).toHaveAttribute('data-hover', '')
    await word.click()
  }
  await expect(root).not.toHaveAttribute('data-hover', '')
  await expect(word).toHaveAttribute('data-sounding', 'false', {
    timeout: 8000,
  })
  await expect(word).not.toHaveAttribute('aria-pressed', 'true')
  await expect(lab).toContainText('を sounds like お')
  await expect(lab.locator('.phrase [data-lit="true"]')).toHaveCount(0)
  await page.keyboard.press('Tab')
  await expect(lab.locator('button:focus-visible')).toHaveCount(1)
})
