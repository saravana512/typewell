import { useCallback, useEffect, useMemo, useState } from 'react'
import { Icon } from '../../shared/Icon'
import { PageHeading } from '../../shared/PageHeading'
import { CURRICULUM, LESSONS, LESSON_BY_ID } from './curriculum'
import type { Lesson } from './curriculum'
import { saveLessonResult, unlockNextLesson, weakKeys } from './lessonProgress'
import type { LessonProgress } from './lessonProgress'
import { LessonPlayer } from './LessonPlayer'
import { HandPlacement } from './HandPlacement'

const lessonIndexById = new Map<string, number>()
LESSONS.forEach((lesson, index) => {
  // Keep the first position for an ID, as the previous list searches did.
  if (!lessonIndexById.has(lesson.id)) lessonIndexById.set(lesson.id, index)
})
const indexedUnits = CURRICULUM.map((unit) => ({
  ...unit,
  indexedLessons: unit.lessons.map((lesson) => {
    const index = lessonIndexById.get(lesson.id)
    if (index === undefined) throw new Error(`Missing course index for ${lesson.id}.`)
    return { lesson, index }
  }),
}))

export function LearnPage({
  onPractice,
  onGuide,
  progress,
  update,
  initialLessonId,
  onInitialLessonHandled,
}: {
  onPractice: () => void
  onGuide: () => void
  progress: LessonProgress
  update: (next: LessonProgress) => void
  initialLessonId: string | null
  onInitialLessonHandled: () => void
}) {
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null)
  const [breakReminder, setBreakReminder] = useState(false)
  const [startedAt] = useState(Date.now())
  const reviewKeys = useMemo(() => weakKeys(progress), [progress])
  const completedCount = Object.keys(progress.completed).length
  const continueLesson = LESSON_BY_ID.get(progress.lastLessonId) ?? LESSONS[0]

  const openLesson = useCallback(
    (lesson: Lesson) => {
      setActiveLesson(lesson)
      update({ ...progress, lastLessonId: lesson.id })
    },
    [progress, update],
  )

  useEffect(() => {
    const timer = window.setTimeout(() => setBreakReminder(true), 10 * 60 * 1000)
    return () => window.clearTimeout(timer)
  }, [startedAt])

  useEffect(() => {
    if (!initialLessonId) return
    if (initialLessonId === 'daily-review') {
      if (reviewKeys.length) {
        const text = `${reviewKeys.join(' ')} ${reviewKeys.join(' ')}`
        setActiveLesson({
          id: 'daily-review',
          unit: 0,
          title: 'Daily key warm-up',
          description: 'A short review built from your missed keys.',
          newKeys: reviewKeys,
          tip: 'Take your time and return each finger to its home position.',
          tryText: text,
          drillText: text,
          wordsText: '',
          checkText: '',
        })
      }
    } else {
      const requestedLesson = LESSON_BY_ID.get(initialLessonId)
      if (requestedLesson) openLesson(requestedLesson)
    }
    onInitialLessonHandled()
  }, [initialLessonId, onInitialLessonHandled, openLesson, reviewKeys])

  function completeLesson(accuracy: number, missedKeys: string[]) {
    if (!activeLesson || activeLesson.id === 'daily-review') return
    if (accuracy < 95) return
    update(saveLessonResult(progress, activeLesson.id, accuracy, missedKeys))
  }

  function skipAhead() {
    if (!activeLesson) return
    const next = unlockNextLesson(progress, activeLesson.id)
    update(next)
    setActiveLesson(LESSON_BY_ID.get(next.lastLessonId) ?? null)
  }

  if (activeLesson) {
    const activeIndex = lessonIndexById.get(activeLesson.id)
    const nextLesson = activeIndex === undefined ? undefined : LESSONS[activeIndex + 1]
    const isSetup = activeLesson.id === 'posture' || activeLesson.id === 'find-home'
    return (
      <>
        {breakReminder && (
          <div className="break-reminder" role="status">
            <span>Time for a tiny stretch? You’ve been learning for a while.</span>
            <button onClick={() => setBreakReminder(false)} aria-label="Dismiss break reminder">
              <Icon name="close" size={16} />
            </button>
          </div>
        )}
        {isSetup ? (
          <HandPlacement
            key={activeLesson.id}
            lesson={activeLesson}
            onBack={() => setActiveLesson(null)}
            onFinish={() => {
              completeLesson(100, [])
              setActiveLesson(nextLesson ?? null)
            }}
          />
        ) : (
          <LessonPlayer
            key={activeLesson.id}
            lesson={activeLesson}
            onBack={() => setActiveLesson(null)}
            onNext={() => {
              if (activeLesson.id === 'graduation') {
                onPractice()
                return
              }
              if (nextLesson) {
                setActiveLesson(nextLesson)
                update({ ...progress, lastLessonId: nextLesson.id })
              } else setActiveLesson(null)
            }}
            onComplete={completeLesson}
          />
        )}
        {activeLesson.id !== 'daily-review' && nextLesson && (
          <button className="skip-ahead-link" onClick={skipAhead}>
            Skip this lesson and unlock the next one
          </button>
        )}
      </>
    )
  }

  return (
    <>
      <PageHeading
        eyebrow="LEARN AT YOUR OWN PACE"
        title="Learn to type"
        description="An interactive course for comfortable, accurate touch typing — one small lesson at a time."
        decoration={
          <button className="learn-back" onClick={onGuide}>
            <Icon name="book" size={16} /> Read the handbook
          </button>
        }
      />
      <section className="course-summary">
        <div>
          <span className="course-summary-number">
            {completedCount}
            <small> / {LESSONS.length}</small>
          </span>
          <span>lessons completed</span>
        </div>
        <div
          className="course-overall-track"
          aria-label={`${completedCount} of ${LESSONS.length} lessons complete`}
        >
          <span style={{ width: `${(completedCount / LESSONS.length) * 100}%` }} />
        </div>
        <button className="primary-button" onClick={() => openLesson(continueLesson)}>
          Continue: {continueLesson.title} <Icon name="arrow" size={16} />
        </button>
      </section>
      {reviewKeys.length > 0 && (
        <section className="daily-review-card">
          <div>
            <span className="card-icon">
              <Icon name="reset" size={21} />
            </span>
            <div>
              <h2>Daily key warm-up</h2>
              <p>A quick, no-pressure review of the keys that need a little more practice.</p>
            </div>
          </div>
          <button
            className="secondary-button"
            onClick={() => {
              const text = `${reviewKeys.join(' ')} ${reviewKeys.join(' ')}`
              setActiveLesson({
                id: 'daily-review',
                unit: 0,
                title: 'Daily key warm-up',
                description: 'A short review built from your missed keys.',
                newKeys: reviewKeys,
                tip: 'Take your time and return each finger to its home position.',
                tryText: text,
                drillText: text,
                wordsText: '',
                checkText: '',
              })
            }}
          >
            Start warm-up <Icon name="arrow" size={15} />
          </button>
        </section>
      )}
      <section className="course-map" aria-label="Course lessons">
        {indexedUnits.map((unit) => {
          const unitLessons = unit.indexedLessons
          const unitDone = unit.lessons.every((lesson) => Boolean(progress.completed[lesson.id]))
          return (
            <article className="course-unit" key={unit.id}>
              <div className="unit-heading">
                <span className="unit-number">0{unit.id}</span>
                <div>
                  <h2>{unit.title}</h2>
                  <p>{unit.description}</p>
                </div>
                {unitDone && (
                  <span className="unit-complete">
                    Complete <Icon name="check" size={14} />
                  </span>
                )}
              </div>
              <div className="unit-lessons">
                {unitLessons.map(({ lesson, index }) => {
                  const isDone = Boolean(progress.completed[lesson.id])
                  const locked = index > progress.unlockedThrough
                  return (
                    <button
                      className={`lesson-map-item ${isDone ? 'is-done' : ''} ${locked ? 'is-locked' : ''}`}
                      key={lesson.id}
                      disabled={locked}
                      onClick={() => openLesson(lesson)}
                      aria-label={`${lesson.title}${locked ? ', locked' : isDone ? `, ${progress.completed[lesson.id].stars} stars` : ''}`}
                    >
                      <span className="lesson-map-status">
                        {locked ? (
                          <Icon name="lock" size={13} />
                        ) : isDone ? (
                          <Icon name="check" size={14} />
                        ) : index === progress.unlockedThrough ? (
                          '›'
                        ) : (
                          '○'
                        )}
                      </span>
                      <span className="lesson-map-title">{lesson.title}</span>
                      {isDone && (
                        <span
                          className="lesson-stars"
                          aria-label={`${progress.completed[lesson.id].stars} stars`}
                        >
                          {'★'.repeat(progress.completed[lesson.id].stars)}
                        </span>
                      )}
                      {!isDone && !locked && (
                        <span className="lesson-map-arrow">
                          <Icon name="arrow" size={15} />
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
              {unitLessons.length > 0 && (
                <span className="sr-only">
                  {unitLessons.filter(({ index }) => index <= progress.unlockedThrough).length}{' '}
                  lessons available
                </span>
              )}
            </article>
          )
        })}
      </section>
      <div className="course-bottom-note">
        <HandPositionNote />
        <p>Remember: accuracy before speed. Your lesson progress stays in this browser.</p>
        {continueLesson && progress.unlockedThrough < LESSONS.length - 1 && (
          <button
            className="text-button"
            onClick={() => {
              const current = LESSONS[progress.unlockedThrough]
              if (current) update(unlockNextLesson(progress as LessonProgress, current.id))
            }}
          >
            Skip ahead <Icon name="arrow" size={14} />
          </button>
        )}
      </div>
    </>
  )
}

function HandPositionNote() {
  return (
    <span className="home-row-note">
      <kbd>A</kbd>
      <kbd>S</kbd>
      <kbd>D</kbd>
      <kbd>F</kbd>
      <span>home row</span>
      <kbd>J</kbd>
      <kbd>K</kbd>
      <kbd>L</kbd>
      <kbd>;</kbd>
    </span>
  )
}
