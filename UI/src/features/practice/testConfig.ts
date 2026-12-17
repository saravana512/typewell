import { isRecord } from '../../shared/isRecord.js'

export const DURATIONS: readonly number[] = [15, 30, 60, 120]
export const WORD_COUNTS: readonly number[] = [10, 25, 50, 100]

export type Mode = 'time' | 'words' | 'quote'

export type PracticeOptions = {
  mode: Mode
  duration: number
  wordCount: number
  punctuation: boolean
  numbers: boolean
}

export type TestConfig = {
  mode: Mode
  target: number | string
  punctuation: boolean
  numbers: boolean
}

export function isMode(value: unknown): value is Mode {
  return value === 'time' || value === 'words' || value === 'quote'
}

export function isTestConfig(value: unknown): value is TestConfig {
  if (!isRecord(value) || !isMode(value.mode) ||
    typeof value.punctuation !== 'boolean' || typeof value.numbers !== 'boolean') return false
  if (value.mode === 'quote') return typeof value.target === 'string' && value.target.length > 0 &&
    !value.punctuation && !value.numbers
  return typeof value.target === 'number' &&
    (value.mode === 'time' ? DURATIONS : WORD_COUNTS).includes(value.target)
}

export function configKey(config: TestConfig): string {
  return JSON.stringify([config.mode, config.target, config.punctuation, config.numbers])
}

export function configLabel(config: TestConfig): string {
  if (config.mode === 'quote') return `Quote: ${String(config.target)}`
  return [
    `${config.target}${config.mode === 'time' ? 's' : ' words'}`,
    config.punctuation ? 'punctuation' : 'no punctuation',
    config.numbers ? 'numbers' : 'no numbers',
  ].join(' · ')
}
