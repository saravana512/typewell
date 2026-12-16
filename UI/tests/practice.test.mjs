import assert from 'node:assert/strict'
import test from 'node:test'
import { comparableResults, configKey, parseHistory, parseSettings, personalBests } from '../.test-build/practice.js'

const config = { mode: 'time', target: 30, punctuation: false, numbers: false }
const result = (id, settings = config, wpm = 60, accuracy = 98) => ({
  id, date: '2026-12-15T12:00:00.000Z', wpm, accuracy, seconds: 30,
  mode: settings?.mode ?? 'time', ...(settings ? { config: settings } : {}),
})

test('settings round-trip all preferences without losing inactive mode choices', () => {
  const settings = { mode: 'quote', duration: 120, wordCount: 100, punctuation: true, numbers: true, dark: true }
  assert.deepEqual(parseSettings(JSON.stringify(settings)), settings)
})

test('missing settings use defaults, while malformed and out-of-range data throw', () => {
  assert.equal(parseSettings(null).duration, 30)
  for (const raw of ['{', 'null', '{}', JSON.stringify({ ...parseSettings(null), duration: 31 }),
    JSON.stringify({ ...parseSettings(null), dark: 'true' })]) {
    assert.throws(() => parseSettings(raw))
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
