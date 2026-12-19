import { expect, test } from '@playwright/test'

async function openApp(page, { tourComplete = true } = {}) {
  await page.addInitScript((complete) => {
    localStorage.setItem('typewell.typing-sound.v1', 'false')
    if (complete) localStorage.setItem('typewell.site-tour.v1', 'completed')
  }, tourComplete)
  await page.goto('/')
}

test('completes a word test and restores its saved result in Progress', async ({ page }) => {
  await openApp(page)
  await expect(page.getByText('Ready when you are')).toBeVisible()

  await page.getByRole('button', { name: 'Words' }).click()
  await page.getByRole('button', { name: '10', exact: true }).click()
  const passage = (await page.locator('.typing-words').textContent()).trim()
  expect(passage.split(/\s+/)).toHaveLength(10)

  await page.getByRole('textbox', { name: 'Typing test input' }).fill(passage)
  await expect(page.getByRole('heading', { name: "That's a little more progress." })).toBeVisible()
  await expect
    .poll(() =>
      page.evaluate(() => {
        const history = JSON.parse(localStorage.getItem('typewell.history.v1'))
        return history?.[0]?.config?.target
      }),
    )
    .toBe(10)

  await page.getByRole('button', { name: 'My progress' }).click()
  await expect(page.getByRole('heading', { name: "Look how far you've come" })).toBeVisible()
  await expect(page.getByRole('row').nth(1)).toContainText('10 words')
  await expect(page.getByText('1 sessions')).toBeVisible()

  await page.reload()
  await page.getByRole('button', { name: 'My progress' }).click()
  await expect(page.getByRole('row').nth(1)).toContainText('10 words')
})

test('quote mode keeps punctuation and numbers off and saves the exact passage', async ({
  page,
}) => {
  await openApp(page)
  await page.getByRole('button', { name: 'Quote' }).click()
  await expect(page.getByRole('button', { name: 'Punctuation' })).toBeDisabled()
  await expect(page.getByRole('button', { name: 'Numbers' })).toBeDisabled()

  const passage = (await page.locator('.typing-words').textContent()).trim()
  await page.getByRole('textbox', { name: 'Typing test input' }).fill(passage)
  await expect(page.getByRole('heading', { name: "That's a little more progress." })).toBeVisible()
  await expect
    .poll(() =>
      page.evaluate(() => {
        const [result] = JSON.parse(localStorage.getItem('typewell.history.v1'))
        return result?.config
      }),
    )
    .toEqual({
      mode: 'quote',
      target: passage,
      punctuation: false,
      numbers: false,
    })
})

test('persists theme, appearance, font, sound style, mute state, and volume', async ({ page }) => {
  await openApp(page)

  const theme = page.locator('aside .theme-settings')
  await theme.locator('summary').click()
  await theme.getByRole('button', { name: 'Use Matcha theme' }).click()
  await theme
    .getByRole('group', { name: 'Appearance' })
    .getByRole('button', { name: 'Dark' })
    .click()
  await theme.getByLabel('Typing font').selectOption('serif')

  const sound = page.locator('aside .sound-settings')
  await sound.locator('summary').click()
  await sound.getByLabel('Sound style').selectOption('typewriter')
  await sound.getByRole('button', { name: 'Decrease volume' }).click()
  await sound.getByRole('button', { name: 'Decrease volume' }).click()
  await sound.getByRole('button', { name: 'Decrease volume' }).click()
  await expect(sound.locator('output')).toContainText('70%')

  await expect
    .poll(() =>
      page.evaluate(() => ({
        settings: JSON.parse(localStorage.getItem('typewell.settings.v1')),
        style: localStorage.getItem('typewell.typing-sound-style.v1'),
        volume: localStorage.getItem('typewell.typing-volume.v1'),
        enabled: localStorage.getItem('typewell.typing-sound.v1'),
      })),
    )
    .toMatchObject({
      settings: { theme: 'matcha', appearance: 'dark', typingFont: 'serif' },
      style: 'typewriter',
      volume: '70',
      enabled: 'false',
    })

  await page.reload()
  await expect(page.locator('.app')).toHaveAttribute('data-theme', 'matcha')
  await expect(page.locator('.app')).toHaveClass(/dark/)
  await sound.locator('summary').click()
  await expect(sound.getByLabel('Sound style')).toHaveValue('typewriter')
  await expect(sound.locator('output')).toContainText('70%')
  await expect(sound.getByRole('button', { name: 'Typing sound' })).toHaveAttribute(
    'aria-pressed',
    'false',
  )
})

test('guided course unlocks lessons, records completion, and restores progress', async ({
  page,
}) => {
  await page.clock.install()
  await openApp(page)
  await page.getByRole('button', { name: 'Learn to type' }).click()

  await expect(page.getByRole('button', { name: 'Start with F and J, locked' })).toBeDisabled()
  await page.getByRole('button', { name: 'Sit comfortably', exact: true }).click()
  await page.getByRole('button', { name: 'Continue to the home row' }).click()
  await page.getByRole('button', { name: 'Try F and J' }).click()
  await page.keyboard.press('f')
  await expect(page.getByRole('status')).toContainText('F found. Now try J.')
  await page.keyboard.press('j')
  await expect(page.getByRole('status')).toContainText('Both keys found!')
  await page.getByRole('button', { name: 'Continue to the space bar' }).click()
  await page.getByRole('button', { name: 'Skip this lesson and unlock the next one' }).click()

  await expect(page.getByRole('heading', { name: 'Start with F and J' })).toBeVisible()
  const input = page.getByRole('textbox', { name: 'Type the lesson text' })
  await page.getByRole('button', { name: 'Continue', exact: true }).click()
  await input.press('f')
  await expect(page.getByText(/Keep going/)).toBeVisible()
  await page.clock.fastForward(2100)
  await expect(page.getByText('Space: press gently with either thumb.')).toBeVisible()
  await input.press('Space')
  await expect(page.getByText(/Keep going/)).toBeVisible()

  const stages = [
    ['j f j', 'Continue'],
    ['fff jjj fjf jfj', 'Continue'],
    ['ff fj jf', 'Continue'],
    ['fj jf ff jj', 'See results'],
  ]
  for (const [text, button] of stages) {
    await input.focus()
    await page.keyboard.type(text)
    await page.getByRole('button', { name: button, exact: true }).click()
  }

  await expect(page.getByRole('heading', { name: 'Lovely work!' })).toBeVisible()
  await expect
    .poll(() =>
      page.evaluate(() => {
        const progress = JSON.parse(localStorage.getItem('typewell.lessons.v1'))
        return progress?.completed?.['home-fj']?.bestAccuracy
      }),
    )
    .toBe(100)

  await page.getByRole('button', { name: 'Course map' }).click()
  await expect(page.getByRole('button', { name: 'Start with F and J, 3 stars' })).toBeVisible()
  await page.reload()
  await page.getByRole('button', { name: 'Learn to type' }).click()
  await expect(page.getByRole('button', { name: 'Start with F and J, 3 stars' })).toBeVisible()
})

test('first-visit tour advances, dismisses with Escape, and stays dismissed', async ({ page }) => {
  await openApp(page, { tourComplete: false })
  const tour = page.getByRole('dialog', { name: 'Welcome to Typewell' })
  await expect(tour).toBeVisible()

  await tour.getByRole('button', { name: 'Next' }).click()
  await expect(page.getByRole('dialog', { name: 'Make each test yours' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem('typewell.site-tour.v1')))
    .toBe('completed')

  await page.reload()
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('Escape restarts practice and pasted text is rejected', async ({ page }) => {
  await openApp(page)
  const input = page.getByRole('textbox', { name: 'Typing test input' })
  await input.pressSequentially('t')
  await expect(page.getByText('In the flow')).toBeVisible()

  await page.keyboard.press('Escape')
  await expect(page.getByText('Ready when you are')).toBeVisible()
  await expect(input).toHaveValue('')

  const prevented = await input.evaluate((element) => {
    const clipboardData = new DataTransfer()
    Object.defineProperty(clipboardData, 'getData', { value: () => 'pasted text' })
    const event = new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData })
    element.dispatchEvent(event)
    return event.defaultPrevented
  })
  expect(prevented).toBe(true)
  await expect(
    page.getByText('One keystroke at a time. Pasting is disabled for practice.'),
  ).toBeVisible()
})

test('mobile layout keeps the practice input visible and within the viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await openApp(page)
  await expect(page.getByRole('textbox', { name: 'Typing test input' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
    await page.evaluate(() => document.documentElement.clientWidth),
  )
})

test('long passages keep the DOM small and still highlight typing and corrections', async ({
  page,
}) => {
  await openApp(page)

  const words = page.locator('.typing-words')
  const passage = await words.textContent()
  expect(passage.split(' ')).toHaveLength(350)
  await expect(words.locator(':scope > span')).toHaveCount(2)

  const input = page.getByRole('textbox', { name: 'Typing test input' })
  await input.pressSequentially(`${passage.slice(0, 2)}!`)
  await expect(words.locator('.correct')).toHaveText(passage.slice(0, 2))
  await expect(words.locator('.incorrect')).toHaveText(passage[2])

  await input.press('Backspace')
  await expect(words.locator('.incorrect')).toHaveCount(0)
  await expect(words.locator('.current-character')).toHaveText(passage[2])
  await expect(words).toHaveText(passage)
})

for (const [name, firstWord, error, accuracy] of [
  ['an extra letter', 'txhe', 'h', 89],
  ['a missing letter', 'te', 'h', 88],
]) {
  test(`practice recovers from ${name} without marking later correct letters wrong`, async ({
    page,
  }) => {
    await page.addInitScript(() => {
      Math.random = () => 0
    })
    await openApp(page)
    await page.getByRole('button', { name: 'Words' }).click()
    await page.getByRole('button', { name: '10', exact: true }).click()

    const words = page.locator('.typing-words')
    const passage = await words.textContent()
    const input = page.getByRole('textbox', { name: 'Typing test input' })
    await input.pressSequentially(firstWord)
    await expect(words.locator('.incorrect')).toHaveText([error])
    expect(await words.textContent()).toBe(passage)
    await expect(words.locator('.current-character')).toHaveText(' ')

    await input.pressSequentially(' the ')
    await expect(words.locator('.incorrect')).toHaveText([error])
    await expect(words.locator('.correct').last()).toContainText('e the')
    await expect(words.locator('.current-character')).toHaveText('t')
    await expect(page.locator('.mini-stat').filter({ hasText: 'accuracy' })).toContainText(
      `${accuracy}%`,
    )
    const rest = Array(8).fill('the').join(' ')
    await input.pressSequentially(rest.slice(0, -1))
    await expect(words.locator('.current-character')).toHaveText('e')
    await input.pressSequentially('e')
    await expect(
      page.getByText('1 mistyped or skipped characters, including corrected mistakes'),
    ).toBeVisible()
  })
}

test('wrong keys mark expected letters without adding characters to the passage', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Math.random = () => 0
  })
  await openApp(page)
  await page.getByRole('button', { name: 'Words' }).click()
  await page.getByRole('button', { name: '10', exact: true }).click()

  const words = page.locator('.typing-words')
  const passage = await words.textContent()
  const input = page.getByRole('textbox', { name: 'Typing test input' })
  const marked = () =>
    words.evaluate((element) =>
      [...element.querySelectorAll('.incorrect')].map((node) => node.textContent),
    )

  await input.pressSequentially('kmksdfnvsdkjfvansdjkfvbsdjfv')
  await expect.poll(marked).toEqual(['the', ' '])
  expect(await words.textContent()).toBe(passage)

  await input.pressSequentially(' thexyz')
  await expect.poll(marked).toEqual(['the ', ' '])
  await expect(words.locator('.current-character')).toHaveClass(/incorrect/)
  expect(await words.textContent()).toBe(passage)

  await input.pressSequentially(' the')
  await expect(words.locator('.current-character')).not.toHaveClass(/incorrect/)
  await expect.poll(marked).toEqual(['the ', ' '])
  await expect(words.locator('.correct').last()).toHaveText('the')
  expect(await words.textContent()).toBe(passage)
})
