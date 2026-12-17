import { useCallback, useEffect, useState } from 'react'
import { EMPTY_LESSON_PROGRESS, LESSON_PROGRESS_KEY, parseLessonProgress } from './lessonProgress'
import type { LessonProgress } from './lessonProgress'

export function useLessonProgress(onError: (message: string) => void) {
  const [progress, setProgress] = useState<LessonProgress>(EMPTY_LESSON_PROGRESS)

  useEffect(() => {
    try {
      setProgress(parseLessonProgress(localStorage.getItem(LESSON_PROGRESS_KEY)))
    } catch (error) {
      onError(error instanceof Error ? error.message : 'Could not load lesson progress.')
    }
  }, [onError])

  const update = useCallback((next: LessonProgress) => {
    try {
      localStorage.setItem(LESSON_PROGRESS_KEY, JSON.stringify(next))
      setProgress(next)
    } catch (error) {
      onError(error instanceof Error ? error.message : 'Could not save lesson progress.')
    }
  }, [onError])

  return { progress, update }
}
