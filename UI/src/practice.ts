export type Mode = 'time' | 'words' | 'quote'
export type TestConfig = {
  mode: Mode
  target: number | string
  punctuation: boolean
  numbers: boolean
}
export type Settings = {
  mode: Mode
  duration: number
  wordCount: number
  punctuation: boolean
  numbers: boolean
  theme: ThemeId
  appearance: Appearance
  caretStyle: CaretStyle
  typingFont: TypingFont
  favoriteThemes: ThemeId[]
  dailyTheme: boolean
}
export type Result = {
  id: string
  date: string
  wpm: number
  accuracy: number
  seconds: number
  mode: Mode
  config?: TestConfig
}

export const DEFAULT_SETTINGS: Settings = {
  mode: 'time', duration: 30, wordCount: 25, punctuation: false, numbers: false,
  theme: 'classic', appearance: 'light', caretStyle: 'line', typingFont: 'roboto-mono',
  favoriteThemes: [], dailyTheme: false,
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isMode(value: unknown): value is Mode {
  return value === 'time' || value === 'words' || value === 'quote'
}

function isConfig(value: unknown): value is TestConfig {
  if (!isRecord(value) || !isMode(value.mode) ||
    typeof value.punctuation !== 'boolean' || typeof value.numbers !== 'boolean') return false
  if (value.mode === 'quote') return typeof value.target === 'string' && value.target.length > 0 &&
    !value.punctuation && !value.numbers
  return typeof value.target === 'number' &&
    (value.mode === 'time' ? [15, 30, 60, 120] : [10, 25, 50, 100]).includes(value.target)
}

export function parseSettings(raw: string | null): Settings {
  if (raw === null) return { ...DEFAULT_SETTINGS }
  const value: unknown = JSON.parse(raw)
  if (!isRecord(value) || !isMode(value.mode) ||
    typeof value.duration !== 'number' || ![15, 30, 60, 120].includes(value.duration) ||
    typeof value.wordCount !== 'number' || ![10, 25, 50, 100].includes(value.wordCount) ||
    typeof value.punctuation !== 'boolean' || typeof value.numbers !== 'boolean') {
    throw new Error('Invalid saved practice settings.')
  }
  const legacyDark = value.dark
  const appearance = value.appearance ?? (legacyDark === true ? 'dark' : legacyDark === false ? 'light' : undefined)
  const theme = value.theme ?? 'classic'
  const caretStyle = value.caretStyle ?? 'line'
  const typingFont = value.typingFont ?? 'roboto-mono'
  const favoriteThemes = value.favoriteThemes ?? []
  const dailyTheme = value.dailyTheme ?? false
  if ((appearance !== 'light' && appearance !== 'dark' && appearance !== 'system') ||
    !isThemeId(theme) || !isCaretStyle(caretStyle) || !isTypingFont(typingFont) ||
    !Array.isArray(favoriteThemes) || !favoriteThemes.every(isThemeId) ||
    typeof dailyTheme !== 'boolean' || (legacyDark !== undefined && typeof legacyDark !== 'boolean')) {
    throw new Error('Invalid saved appearance settings.')
  }
  return {
    mode: value.mode, duration: value.duration, wordCount: value.wordCount,
    punctuation: value.punctuation, numbers: value.numbers, theme, appearance,
    caretStyle, typingFont, favoriteThemes: [...new Set(favoriteThemes)], dailyTheme,
  }
}

export function parseHistory(raw: string | null): Result[] {
  const value: unknown = JSON.parse(raw ?? '[]')
  if (!Array.isArray(value) || !value.every((item: unknown): item is Result => {
    if (!isRecord(item)) return false
    return typeof item.id === 'string' && typeof item.date === 'string' && Number.isFinite(Date.parse(item.date)) &&
      typeof item.wpm === 'number' && Number.isFinite(item.wpm) && item.wpm >= 0 &&
      typeof item.accuracy === 'number' && item.accuracy >= 0 && item.accuracy <= 100 &&
      typeof item.seconds === 'number' && Number.isFinite(item.seconds) && item.seconds > 0 &&
      isMode(item.mode) && (item.config === undefined || (isConfig(item.config) && item.config.mode === item.mode))
  })) throw new Error('Invalid saved practice history.')
  return value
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
import { isCaretStyle, isThemeId, isTypingFont } from './themes.js'
import type { Appearance, CaretStyle, ThemeId, TypingFont } from './themes.js'

