import { isCaretStyle, isThemeId, isTypingFont } from '../features/display/themes.js'
import type { DisplayOptions } from '../features/display/themes.js'
import { DURATIONS, isMode, WORD_COUNTS } from '../features/practice/testConfig.js'
import type { PracticeOptions } from '../features/practice/testConfig.js'
import { isRecord } from '../shared/isRecord.js'

export type Settings = PracticeOptions & DisplayOptions

export const DEFAULT_SETTINGS: Settings = {
  mode: 'time', duration: 30, wordCount: 25, punctuation: false, numbers: false,
  theme: 'classic', appearance: 'light', caretStyle: 'line', typingFont: 'roboto-mono',
  favoriteThemes: [], dailyTheme: false,
}

export function parseSettings(raw: string | null): Settings {
  if (raw === null) return { ...DEFAULT_SETTINGS }
  const value: unknown = JSON.parse(raw)
  if (!isRecord(value) || !isMode(value.mode) ||
    typeof value.duration !== 'number' || !DURATIONS.includes(value.duration) ||
    typeof value.wordCount !== 'number' || !WORD_COUNTS.includes(value.wordCount) ||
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
