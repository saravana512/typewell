import assert from 'node:assert/strict'
import test from 'node:test'
import { DEFAULT_SETTINGS, parseSettings } from '../.test-build/app/settings.js'
import { dailyThemeId, THEME_IDS, THEMES } from '../.test-build/features/display/themes.js'
import { makePassage } from '../.test-build/features/practice/passages.js'
import {
  configKey,
  configLabel,
  isMode,
  isTestConfig,
} from '../.test-build/features/practice/testConfig.js'
import {
  comparableResults,
  parseHistory,
  personalBests,
} from '../.test-build/features/progress/history.js'
import { LESSONS, introducedKeys, lessonText } from '../.test-build/features/learn/curriculum.js'
import { allMappedKeys, fingerForKey, physicalKey } from '../.test-build/features/learn/fingers.js'
import {
  EMPTY_LESSON_PROGRESS,
  parseLessonProgress,
  saveLessonResult,
  weakKeys,
} from '../.test-build/features/learn/lessonProgress.js'

const config = { mode: 'time', target: 30, punctuation: false, numbers: false }
const result = (id, settings = config, wpm = 60, accuracy = 98) => ({
  id,
  date: '2026-12-15T12:00:00.000Z',
  wpm,
  accuracy,
  seconds: 30,
  mode: settings?.mode ?? 'time',
  ...(settings ? { config: settings } : {}),
})

test('practice modes and test configurations accept only supported targets', () => {
  assert.equal(isMode('quote'), true)
  assert.equal(isMode('practice'), false)
  assert.equal(isTestConfig(config), true)
  assert.equal(isTestConfig({ ...config, target: 17 }), false)
  assert.equal(isTestConfig({ ...config, mode: 'words', target: 25 }), true)
  assert.equal(
    isTestConfig({
      ...config,
      mode: 'quote',
      target: 'A quiet moment.',
      punctuation: false,
      numbers: false,
    }),
    true,
  )
  assert.equal(
    isTestConfig({
      ...config,
      mode: 'quote',
      target: 'A quiet moment.',
      punctuation: true,
    }),
    false,
  )
  assert.equal(configLabel(config), '30s · no punctuation · no numbers')
  assert.equal(
    configLabel({ mode: 'quote', target: 'A quiet moment.', punctuation: false, numbers: false }),
    'Quote: A quiet moment.',
  )
})

test('passage generation honors mode lengths, punctuation, numbers, and quote text', () => {
  const random = Math.random
  Math.random = () => 0
  try {
    assert.equal(makePassage('time', 10, false, false).split(' ').length, 350)

    const words = makePassage('words', 10, true, true).split(' ')
    assert.equal(words.length, 10)
    assert.equal(words[0], 'The')
    assert.equal(words[4], 'the,')
    assert.equal(words[7], '0')
    assert.equal(words[9], 'the.')

    assert.equal(
      makePassage('quote', 10, true, true),
      'Almost everything will work again if you unplug it for a few minutes, including you.',
    )
  } finally {
    Math.random = random
  }
})

test('settings round-trip all preferences without losing inactive mode choices', () => {
  const settings = {
    ...DEFAULT_SETTINGS,
    mode: 'quote',
    duration: 120,
    wordCount: 100,
    punctuation: true,
    numbers: true,
    theme: 'lavender',
    appearance: 'system',
    caretStyle: 'block',
    typingFont: 'jetbrains-mono',
    favoriteThemes: ['classic', 'lavender'],
    dailyTheme: true,
  }
  assert.deepEqual(parseSettings(JSON.stringify(settings)), settings)
})

test('missing settings use defaults, while malformed and out-of-range data throw', () => {
  assert.deepEqual(parseSettings(null), DEFAULT_SETTINGS)
  for (const raw of [
    '{',
    'null',
    '{}',
    JSON.stringify({ ...parseSettings(null), duration: 31 }),
    JSON.stringify({ ...parseSettings(null), dark: 'true' }),
  ]) {
    assert.throws(() => parseSettings(raw))
  }
})

test('legacy theme settings migrate dark mode and fill new appearance defaults', () => {
  const legacy = {
    mode: 'words',
    duration: 60,
    wordCount: 50,
    punctuation: true,
    numbers: false,
    dark: true,
  }
  const migrated = parseSettings(JSON.stringify(legacy))
  assert.equal(migrated.appearance, 'dark')
  assert.equal(migrated.theme, 'classic')
  assert.equal(migrated.caretStyle, 'line')
  assert.equal(migrated.typingFont, 'roboto-mono')
})

test('all palettes have light and dark colors and daily theme is stable within a date', () => {
  assert.equal(THEMES.length, 19)
  assert.equal(new Set(THEME_IDS).size, THEMES.length)
  for (const theme of THEMES) {
    for (const mode of ['light', 'dark']) {
      for (const token of [
        'bg',
        'panel',
        'sidebar',
        'ink',
        'muted',
        'line',
        'accent',
        'error',
        'focus',
        'button',
      ]) {
        assert.match(theme[mode][token], /^#[\da-f]{6}$/i, `${theme.name} ${mode} ${token}`)
      }
    }
  }
  assert.equal(dailyThemeId(new Date(2026, 11, 16)), dailyThemeId(new Date(2026, 11, 16)))
  assert.notEqual(dailyThemeId(new Date(2026, 11, 16)), 'classic')
  assert.notEqual(dailyThemeId(new Date(2026, 11, 16)), dailyThemeId(new Date(2026, 11, 17)))
})

test('theme text, status, accent, and button label colors meet 4.5:1 contrast', () => {
  const luminance = (hex) => {
    const [r, g, b] = hex
      .match(/[a-f\d]{2}/gi)
      .map((value) => parseInt(value, 16) / 255)
      .map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }
  const contrast = (first, second) => {
    const [lighter, darker] = [luminance(first), luminance(second)].sort((a, b) => b - a)
    return (lighter + 0.05) / (darker + 0.05)
  }
  const pairs = [
    ['ink', 'panel'],
    ['muted', 'panel'],
    ['accent', 'softAccent'],
    ['error', 'errorBg'],
    ['buttonText', 'button'],
    ['buttonText', 'buttonHover'],
    ['buttonText', 'brand'],
  ]
  for (const theme of THEMES)
    for (const mode of ['light', 'dark']) {
      for (const [foreground, background] of pairs) {
        assert.ok(
          contrast(theme[mode][foreground], theme[mode][background]) >= 4.5,
          `${theme.name} ${mode}: ${foreground} on ${background}`,
        )
      }
    }
})

test('legacy history remains readable but is never assigned guessed settings', () => {
  const legacy = result('old', null, 150)
  const history = parseHistory(JSON.stringify([legacy, result('new')]))
  assert.deepEqual(history[0], legacy)
  assert.deepEqual(
    comparableResults(history, config).map((item) => item.id),
    ['new'],
  )
  assert.deepEqual(
    personalBests(history).map((item) => item.id),
    ['new'],
  )
})

test('comparisons separate mode, target, punctuation and numbers', () => {
  const variants = [
    { ...config, target: 15 },
    { ...config, mode: 'words', target: 25 },
    { ...config, punctuation: true },
    { ...config, numbers: true },
    { ...config, punctuation: true, numbers: true },
  ]
  const history = [
    result('matching'),
    ...variants.map((settings, index) => result(String(index), settings)),
  ]
  assert.deepEqual(
    comparableResults(history, config).map((item) => item.id),
    ['matching'],
  )
  assert.equal(personalBests(history).length, 6)
})

test('quotes compare only with the exact same passage', () => {
  const quote = { mode: 'quote', target: 'A quiet moment.', punctuation: false, numbers: false }
  const other = { ...quote, target: 'A different moment.' }
  const history = [result('same', quote), result('different', other)]
  assert.deepEqual(
    comparableResults(history, quote).map((item) => item.id),
    ['same'],
  )
  assert.notEqual(configKey(quote), configKey(other))
})

test('personal best uses highest speed, then accuracy, without mutating history', () => {
  const history = [
    result('slow', config, 50),
    result('less-accurate', config, 70, 95),
    result('best', config, 70, 99),
  ]
  assert.deepEqual(
    personalBests(history).map((item) => item.id),
    ['best'],
  )
  assert.equal(history.length, 3)
})

test('history rejects malformed configuration instead of poisoning comparisons', () => {
  const invalid = [
    { ...result('bad'), config: { ...config, target: 17 } },
    { ...result('bad'), mode: 'words' },
    { ...result('bad'), config: { mode: 'quote', target: '', punctuation: false, numbers: false } },
    { ...result('bad'), accuracy: 101 },
    { ...result('bad'), seconds: 0 },
  ]
  for (const item of invalid) assert.throws(() => parseHistory(JSON.stringify([item])))
  assert.deepEqual(parseHistory(null), [])
})

test('appearance settings reject unknown themes, favorites, fonts, and caret styles', () => {
  const base = { ...DEFAULT_SETTINGS }
  for (const change of [
    { theme: 'made-up' },
    { favoriteThemes: ['made-up'] },
    { typingFont: 'comic-sans' },
    { caretStyle: 'dot' },
    { appearance: 'automatic' },
    { dailyTheme: 'yes' },
  ])
    assert.throws(() => parseSettings(JSON.stringify({ ...base, ...change })))
})

test('every lesson only practices physical keys introduced by that lesson or earlier', () => {
  assert.equal(LESSONS.length, 36)
  assert.doesNotThrow(() => introducedKeys())
  for (const lesson of LESSONS) {
    for (const key of lesson.newKeys) assert.ok(fingerForKey(key), `${lesson.id}: ${key}`)
    for (const text of lessonText(lesson)) {
      for (const character of text)
        assert.ok(fingerForKey(physicalKey(character)), `${lesson.id}: ${character}`)
    }
  }
})

test('every physical key has a finger assignment', () => {
  for (const key of allMappedKeys()) assert.ok(fingerForKey(key), key)
  assert.equal(fingerForKey('F').label, 'Left index finger')
  assert.equal(fingerForKey(' ').label, 'Thumb')
  assert.equal(fingerForKey('ShiftRight').label, 'Right pinky')
})

test('lesson progress round-trips and keeps the best accuracy and weak keys', () => {
  const completed = saveLessonResult(EMPTY_LESSON_PROGRESS, 'home-fj', 98, ['f', 'j', 'f'])
  const parsed = parseLessonProgress(JSON.stringify(completed))
  assert.deepEqual(parsed, completed)
  assert.equal(parsed.completed['home-fj'].stars, 2)
  assert.deepEqual(parsed.completed['home-fj'].missedKeys, ['f', 'j'])
  assert.deepEqual(weakKeys(parsed), ['f', 'j'])
  assert.equal(parseLessonProgress(null).lastLessonId, LESSONS[0].id)
})

test('lesson progress rejects malformed records and incomplete results', () => {
  for (const raw of [
    '{',
    'null',
    JSON.stringify({ completed: {}, lastLessonId: 'made-up', unlockedThrough: 0 }),
    JSON.stringify({
      completed: {
        'home-fj': {
          stars: 4,
          bestAccuracy: 100,
          completedAt: new Date().toISOString(),
          missedKeys: [],
        },
      },
      lastLessonId: 'home-fj',
      unlockedThrough: 0,
    }),
    JSON.stringify({
      completed: {
        'home-fj': { stars: 1, bestAccuracy: 98, completedAt: 'bad-date', missedKeys: ['?'] },
      },
      lastLessonId: 'home-fj',
      unlockedThrough: 0,
    }),
  ])
    assert.throws(() => parseLessonProgress(raw))
  assert.throws(() => saveLessonResult(EMPTY_LESSON_PROGRESS, 'home-fj', 94, []))
})
