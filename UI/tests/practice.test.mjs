import assert from 'node:assert/strict'
import test from 'node:test'
import { comparableResults, configKey, DEFAULT_SETTINGS, parseHistory, parseSettings, personalBests } from '../.test-build/practice.js'
import { dailyThemeId, THEME_IDS, THEMES } from '../.test-build/themes.js'

const config = { mode: 'time', target: 30, punctuation: false, numbers: false }
const result = (id, settings = config, wpm = 60, accuracy = 98) => ({
  id, date: '2026-12-15T12:00:00.000Z', wpm, accuracy, seconds: 30,
  mode: settings?.mode ?? 'time', ...(settings ? { config: settings } : {}),
})

test('settings round-trip all preferences without losing inactive mode choices', () => {
  const settings = {
    ...DEFAULT_SETTINGS, mode: 'quote', duration: 120, wordCount: 100, punctuation: true, numbers: true,
    theme: 'lavender', appearance: 'system', caretStyle: 'block', typingFont: 'jetbrains-mono',
    favoriteThemes: ['classic', 'lavender'], dailyTheme: true,
  }
  assert.deepEqual(parseSettings(JSON.stringify(settings)), settings)
})

test('missing settings use defaults, while malformed and out-of-range data throw', () => {
  assert.deepEqual(parseSettings(null), DEFAULT_SETTINGS)
  for (const raw of ['{', 'null', '{}', JSON.stringify({ ...parseSettings(null), duration: 31 }),
    JSON.stringify({ ...parseSettings(null), dark: 'true' })]) {
    assert.throws(() => parseSettings(raw))
  }
})

test('legacy theme settings migrate dark mode and fill new appearance defaults', () => {
  const legacy = { mode: 'words', duration: 60, wordCount: 50, punctuation: true, numbers: false, dark: true }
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
      for (const token of ['bg', 'panel', 'sidebar', 'ink', 'muted', 'line', 'accent', 'error', 'focus', 'button']) {
        assert.match(theme[mode][token], /^#[\da-f]{6}$/i, `${theme.name} ${mode} ${token}`)
      }
    }
  }
  assert.equal(dailyThemeId(new Date(2026, 11, 16)), dailyThemeId(new Date(2026, 11, 16)))
  assert.notEqual(dailyThemeId(new Date(2026, 11, 16)), 'classic')
  assert.notEqual(dailyThemeId(new Date(2026, 11, 16)), dailyThemeId(new Date(2026, 11, 17)))
})

test('theme text, status, accent, and button label colors meet 4.5:1 contrast', () => {
  const luminance = hex => {
    const [r, g, b] = hex.match(/[a-f\d]{2}/gi).map(value => parseInt(value, 16) / 255)
      .map(value => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }
  const contrast = (first, second) => {
    const [lighter, darker] = [luminance(first), luminance(second)].sort((a, b) => b - a)
    return (lighter + 0.05) / (darker + 0.05)
  }
  const pairs = [
    ['ink', 'panel'], ['muted', 'panel'], ['accent', 'softAccent'], ['error', 'errorBg'],
    ['buttonText', 'button'], ['buttonText', 'buttonHover'], ['buttonText', 'brand'],
  ]
  for (const theme of THEMES) for (const mode of ['light', 'dark']) {
    for (const [foreground, background] of pairs) {
      assert.ok(contrast(theme[mode][foreground], theme[mode][background]) >= 4.5,
        `${theme.name} ${mode}: ${foreground} on ${background}`)
    }
  }
})

test('legacy history remains readable but is never assigned guessed settings', () => {
  const legacy = result('old', null, 150)
  const history = parseHistory(JSON.stringify([legacy, result('new')]))
  assert.deepEqual(history[0], legacy)
  assert.deepEqual(comparableResults(history, config).map(item => item.id), ['new'])
  assert.deepEqual(personalBests(history).map(item => item.id), ['new'])
})

test('comparisons separate mode, target, punctuation and numbers', () => {
  const variants = [
    { ...config, target: 15 },
    { ...config, mode: 'words', target: 25 },
    { ...config, punctuation: true },
    { ...config, numbers: true },
    { ...config, punctuation: true, numbers: true },
  ]
  const history = [result('matching'), ...variants.map((settings, index) => result(String(index), settings))]
  assert.deepEqual(comparableResults(history, config).map(item => item.id), ['matching'])
  assert.equal(personalBests(history).length, 6)
})

test('quotes compare only with the exact same passage', () => {
  const quote = { mode: 'quote', target: 'A quiet moment.', punctuation: false, numbers: false }
  const other = { ...quote, target: 'A different moment.' }
  const history = [result('same', quote), result('different', other)]
  assert.deepEqual(comparableResults(history, quote).map(item => item.id), ['same'])
  assert.notEqual(configKey(quote), configKey(other))
})

test('personal best uses highest speed, then accuracy, without mutating history', () => {
  const history = [result('slow', config, 50), result('less-accurate', config, 70, 95), result('best', config, 70, 99)]
  assert.deepEqual(personalBests(history).map(item => item.id), ['best'])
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
    { theme: 'made-up' }, { favoriteThemes: ['made-up'] }, { typingFont: 'comic-sans' }, { caretStyle: 'dot' },
    { appearance: 'automatic' }, { dailyTheme: 'yes' },
  ]) assert.throws(() => parseSettings(JSON.stringify({ ...base, ...change })))
})
