import { LESSON_BY_ID, LESSONS } from './curriculum.js'
import { allMappedKeys } from './fingers.js'

export const LESSON_PROGRESS_KEY = 'typewell.lessons.v1'

export type LessonResult = {
  stars: number
  bestAccuracy: number
  completedAt: string
  missedKeys: string[]
}

export type LessonProgress = {
  completed: Record<string, LessonResult>
  lastLessonId: string
  unlockedThrough: number
}

export const EMPTY_LESSON_PROGRESS: LessonProgress = {
  completed: {},
  lastLessonId: LESSONS[0]?.id ?? '',
  unlockedThrough: 0,
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function parseLessonProgress(raw: string | null): LessonProgress {
  if (raw === null) return { ...EMPTY_LESSON_PROGRESS, completed: {} }
  let value: unknown
  try {
    value = JSON.parse(raw)
  } catch {
    throw new Error('Saved lesson progress is not valid JSON.')
  }
  if (!isRecord(value) || !isRecord(value.completed) || typeof value.lastLessonId !== 'string'
    || !LESSON_BY_ID.has(value.lastLessonId) || !Number.isInteger(value.unlockedThrough)
    || (value.unlockedThrough as number) < 0 || (value.unlockedThrough as number) >= LESSONS.length) {
    throw new Error('Saved lesson progress has an invalid shape.')
  }

  const completed: Record<string, LessonResult> = {}
  for (const [id, result] of Object.entries(value.completed)) {
    if (!LESSON_BY_ID.has(id) || !isRecord(result) || !Number.isInteger(result.stars)
      || (result.stars as number) < 1 || (result.stars as number) > 3
      || typeof result.bestAccuracy !== 'number' || result.bestAccuracy < 95 || result.bestAccuracy > 100
      || typeof result.completedAt !== 'string' || Number.isNaN(Date.parse(result.completedAt))
      || !Array.isArray(result.missedKeys) || !result.missedKeys.every(key =>
        typeof key === 'string' && key.length === 1 && allMappedKeys().includes(key))) {
      throw new Error(`Saved lesson result "${id}" is invalid.`)
    }
    completed[id] = {
      stars: result.stars as number,
      bestAccuracy: result.bestAccuracy,
      completedAt: result.completedAt,
      missedKeys: [...new Set(result.missedKeys as string[])],
    }
  }
  return {
    completed,
    lastLessonId: value.lastLessonId,
    unlockedThrough: value.unlockedThrough as number,
  }
}

export function saveLessonResult(
  progress: LessonProgress, lessonId: string, accuracy: number, missedKeys: string[],
): LessonProgress {
  const index = LESSONS.findIndex(item => item.id === lessonId)
  if (index < 0 || accuracy < 95 || accuracy > 100) throw new Error('Cannot save an incomplete lesson.')
  const prior = progress.completed[lessonId]
  const bestAccuracy = Math.max(accuracy, prior?.bestAccuracy ?? 0)
  const stars = bestAccuracy >= 100 ? 3 : bestAccuracy >= 98 ? 2 : 1
  const nextLesson = LESSONS[index + 1]
  return {
    completed: {
      ...progress.completed,
      [lessonId]: { stars, bestAccuracy, completedAt: new Date().toISOString(), missedKeys: [...new Set(missedKeys)] },
    },
    lastLessonId: nextLesson?.id ?? lessonId,
    unlockedThrough: Math.max(progress.unlockedThrough, Math.min(index + 1, LESSONS.length - 1)),
  }
}

export function unlockNextLesson(progress: LessonProgress, lessonId: string): LessonProgress {
  const index = LESSONS.findIndex(item => item.id === lessonId)
  if (index < 0 || index >= LESSONS.length - 1) return progress
  return {
    ...progress,
    lastLessonId: LESSONS[index + 1].id,
    unlockedThrough: Math.max(progress.unlockedThrough, index + 1),
  }
}

export function weakKeys(progress: LessonProgress): string[] {
  const counts = new Map<string, number>()
  for (const result of Object.values(progress.completed)) {
    result.missedKeys.forEach(key => counts.set(key, (counts.get(key) ?? 0) + 1))
  }
  return [...counts].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([key]) => key)
}
