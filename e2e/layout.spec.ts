import { test, expect } from '@playwright/test'

test('Flashcards hover keeps the toolbar and first row stationary', async ({
  page,
}, info) => {
  test.skip(info.project.name !== 'desktop', 'Hover requires a mouse')
  await page.goto('/charts')
  const cta = page.getByRole('button', { name: 'Flashcards · 46' })
  const first = page.locator('.series .tile').first()
  await expect(first).toBeVisible()
  for (const width of [1366, 1024, 768]) {
    await page.setViewportSize({ width, height: 850 })
    await page.mouse.move(0, 0)
    const before = await first.boundingBox()
    const size = await cta.boundingBox()
    await cta.hover()
    await expect(cta).toHaveCSS('transform', 'none')
    expect(await cta.boundingBox()).toEqual(size)
    expect(await first.boundingBox()).toEqual(before)
  }
})

test('The café title and preview fit the destination card', async ({
  page,
}) => {
  await page.goto('/?stop=cafe')
  const title = page.getByRole('heading', { name: 'Conversation' })
  await expect(title).toBeVisible()
  for (const width of [320, 375, 430, 621, 768, 901, 1101, 1366, 1536]) {
    await page.setViewportSize({ width, height: 850 })
    for (const item of [title, page.locator('.preview-word [lang=ja]')]) {
      const fits = await item.evaluate((el) => {
        const range = document.createRange()
        range.selectNodeContents(el)
        return (
          range.getClientRects().length === 1 &&
          el.scrollWidth <= el.clientWidth + 1
        )
      })
      expect(fits, 'Café sample at ' + width + 'px').toBe(true)
    }
  }
})

test('Study controls and details stay inside a narrow phone', async ({
  page,
}, info) => {
  test.skip(info.project.name !== 'phone', 'Narrow portrait view')
  await page.setViewportSize({ width: 320, height: 640 })
  await page.route('https://**/*', (route) => route.abort())
  for (const path of [
    '/',
    '/learn',
    '/learn/hiragana/vowels',
    '/write',
    '/library',
    '/practice',
    '/roadmap',
    '/pictures',
    '/videos',
    '/resources',
    '/settings',
    '/cafe',
    '/charts?course=kanji',
    '/charts',
  ]) {
    await page.goto(path)
    await expect(page.locator('main')).toBeVisible()
    await expect(page.locator('header .pace')).toHaveCount(0)
    const widths = await page.evaluate(() => [
      document.documentElement.scrollWidth,
      document.documentElement.clientWidth,
    ])
    expect(widths[0], path).toBeLessThanOrEqual(widths[1] + 1)
  }
  await page.getByRole('button', { name: 'Details', exact: true }).click()
  await page.locator('.series .tile').first().click()
  const card = page.getByRole('dialog', { name: 'Character study' })
  await expect(card).toBeVisible()
  expect(
    await card.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
  ).toBe(true)
  await card.getByRole('button', { name: 'Next' }).click()
  await expect(card.locator('.flash-glyph')).toHaveText('い')
})

test('page and navigation edges stay fixed between routes', async ({
  page,
}, info) => {
  test.skip(info.project.name !== 'desktop', 'Viewport matrix runs once')
  await page.route('https://**/*', (route) => route.abort())
  const geometry = new Map<number, number[]>()
  for (const path of [
    '/',
    '/learn',
    '/charts',
    '/practice',
    '/videos',
    '/pictures',
    '/settings',
    '/write',
    '/resources',
    '/library',
    '/roadmap',
    '/about',
    '/cafe',
    '/learn/hiragana/vowels',
  ]) {
    await page.goto(path)
    const rail = page.locator('.rail-inner, .learning header')
    const main = page.locator('main')
    await expect(main).toBeVisible()
    for (const [width, height] of [
      [320, 568],
      [375, 812],
      [390, 844],
      [640, 820],
      [768, 1024],
      [1024, 768],
      [1280, 720],
      [1440, 900],
      [1728, 920],
    ]) {
      await page.setViewportSize({ width, height })
      const header = await rail.boundingBox()
      const body = await main.boundingBox()
      const logo = await rail.locator('.logo').boundingBox()
      const current = [
        body!.x,
        body!.width,
        header!.x,
        header!.width,
        logo!.x,
        logo!.width,
        logo!.height,
      ]
      if (path === '/') geometry.set(width, current)
      expect(current, path + ' against home at ' + width).toEqual(
        geometry.get(width),
      )
      if (width >= 1440) expect(body!.width).toBe(1200)
      expect(
        Math.abs(header!.x - body!.x),
        path + ' left edge ' + width,
      ).toBeLessThan(1)
      expect(
        Math.abs(header!.width - body!.width),
        path + ' width ' + width,
      ).toBeLessThan(1)
      expect(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth -
            document.documentElement.clientWidth,
        ),
        path + ' overflow ' + width,
      ).toBeLessThanOrEqual(1)
      if (path === '/write' && height >= 720) {
        const board = await page.locator('.pen-board').boundingBox()
        const nav = await page.locator('.journey-links').boundingBox()
        const bottom = width <= 760 ? nav!.y : height
        expect(
          board!.y + board!.height,
          'writing board at ' + width,
        ).toBeLessThanOrEqual(bottom)
      }
    }
  }
})
