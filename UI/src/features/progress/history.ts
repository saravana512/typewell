import { configKey, isMode, isTestConfig } from '../practice/testConfig.js'
import type { Mode, TestConfig } from '../practice/testConfig.js'
import { isRecord } from '../../shared/isRecord.js'

export type Result = {
  id: string
  date: string
  wpm: number
  accuracy: number
  seconds: number
  mode: Mode
  config?: TestConfig
}

export function parseHistory(raw: string | null): Result[] {
  const value: unknown = JSON.parse(raw ?? '[]')
  if (!Array.isArray(value) || !value.every((item: unknown): item is Result => {
    if (!isRecord(item)) return false
    return typeof item.id === 'string' && typeof item.date === 'string' && Number.isFinite(Date.parse(item.date)) &&
      typeof item.wpm === 'number' && Number.isFinite(item.wpm) && item.wpm >= 0 &&
      typeof item.accuracy === 'number' && item.accuracy >= 0 && item.accuracy <= 100 &&
      typeof item.seconds === 'number' && Number.isFinite(item.seconds) && item.seconds > 0 &&
      isMode(item.mode) && (item.config === undefined || (isTestConfig(item.config) && item.config.mode === item.mode))
  })) throw new Error('Invalid saved practice history.')
  return value
}

export function comparableResults(history: Result[], config: TestConfig): Result[] {
  const key = configKey(config)
  // Older history lacks the original options; never guess its comparison group.
  return history.filter(result => result.config && configKey(result.config) === key)
}

export function personalBests(history: Result[]): Result[] {
  const groups = new Map<string, Result>()
  for (const result of history) {
    if (!result.config) continue
    const key = configKey(result.config)
    const previous = groups.get(key)
    if (!previous || result.wpm > previous.wpm ||
      (result.wpm === previous.wpm && result.accuracy > previous.accuracy)) groups.set(key, result)
  }
  return [...groups.values()]
}
