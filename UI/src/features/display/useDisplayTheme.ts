import { useEffect, useMemo, useState } from 'react'
import { dailyThemeId, getThemeStyle, TYPING_FONTS } from './themes'
import type { DisplayOptions } from './themes'

export function useDisplayTheme({ appearance, dailyTheme, theme, typingFont }: DisplayOptions) {
  const [today, setToday] = useState(() => new Date().toDateString())
  const [systemDark, setSystemDark] = useState(
    () => window.matchMedia('(prefers-color-scheme: dark)').matches,
  )

  useEffect(() => {
    const query = window.matchMedia('(prefers-color-scheme: dark)')
    const update = () => setSystemDark(query.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    const timer = window.setInterval(() => setToday(new Date().toDateString()), 60_000)
    return () => window.clearInterval(timer)
  }, [])

  const dark = appearance === 'dark' || (appearance === 'system' && systemDark)
  const activeTheme = dailyTheme ? dailyThemeId(new Date(today)) : theme
  const fontFamily = TYPING_FONTS.find((font) => font.id === typingFont)?.family
  const style = useMemo(
    () => getThemeStyle(activeTheme, dark, fontFamily),
    [activeTheme, dark, fontFamily],
  )
  return { activeTheme, dark, systemDark, style }
}
