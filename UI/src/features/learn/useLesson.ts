import { useCallback, useMemo, useState } from 'react'
import type { Lesson } from './curriculum'
import { physicalKey } from './fingers'

export type LessonStage = 'learn' | 'try' | 'drill' | 'words' | 'check' | 'complete'
const STAGES: Exclude<LessonStage, 'complete'>[] = ['learn', 'try', 'drill', 'words', 'check']
const TARGETS = ['tryText', 'drillText', 'wordsText', 'checkText'] as const

export function useLesson(lesson: Lesson, onComplete: (accuracy: number, missedKeys: string[]) => void) {
  const [stageIndex, setStageIndex] = useState(0)
  const [position, setPosition] = useState(0)
  const [correct, setCorrect] = useState(0)
  const [mistakes, setMistakes] = useState(0)
  const [missed, setMissed] = useState<string[]>([])
  const [retrying, setRetrying] = useState(false)
  const [retryText, setRetryText] = useState('')
  const [retryPosition, setRetryPosition] = useState(0)
  const [retryMistakes, setRetryMistakes] = useState(0)
  const stage: LessonStage = retrying ? 'drill'
    : stageIndex >= STAGES.length ? 'complete' : STAGES[stageIndex]
  const targetField = TARGETS[stageIndex - 1]
  const target = retrying ? retryText : targetField ? lesson[targetField] : ''
  const accuracy = correct + mistakes === 0 ? 100 : Math.round(correct / (correct + mistakes) * 100)
  const missedKeys = useMemo(() => [...new Set(missed)], [missed])
  const activePosition = retrying ? retryPosition : position

  const press = useCallback((character: string) => {
    if (stage === 'learn' || stage === 'complete' || !target) return false
    const activePosition = retrying ? retryPosition : position
    const expected = target[activePosition]
    if (character === expected) {
      if (retrying) setRetryPosition(value => value + 1)
      else {
        setCorrect(value => value + 1)
        setPosition(value => value + 1)
      }
      return true
    }
    if (retrying) setRetryMistakes(value => value + 1)
    else {
      setMistakes(value => value + 1)
      setMissed(value => [...value, physicalKey(expected)])
    }
    return false
  }, [position, retryPosition, retrying, stage, target])

  const advance = useCallback(() => {
    if (retrying) {
      setRetrying(false)
      setStageIndex(STAGES.length)
      return
    }
    if (stageIndex >= STAGES.length - 1) {
      onComplete(accuracy, missedKeys)
      setStageIndex(STAGES.length)
      return
    }
    setStageIndex(value => value + 1)
    setPosition(0)
  }, [accuracy, missedKeys, onComplete, retrying, stageIndex])

  const retryMissed = useCallback(() => {
    if (!missedKeys.length) return
    setRetryText(missedKeys.map(key => key === ' ' ? '  ' : `${key} ${key}`).join(' '))
    setRetryPosition(0)
    setRetryMistakes(0)
    setRetrying(true)
  }, [missedKeys])

  const restart = useCallback(() => {
    setStageIndex(0)
    setPosition(0)
    setCorrect(0)
    setMistakes(0)
    setMissed([])
    setRetrying(false)
    setRetryText('')
    setRetryPosition(0)
    setRetryMistakes(0)
  }, [])

  return {
    stage, target, position: activePosition, accuracy, mistakes, correct, missedKeys,
    nextCharacter: target[activePosition] ?? '',
    finishedTarget: activePosition >= target.length,
    press, advance, restart, retryMissed, retrying, retryMistakes,
  }
}
