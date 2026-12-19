import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ChangeEvent, ComponentPropsWithRef, KeyboardEvent } from 'react'
import type { ChartPoint } from '../../shared/ProgressChart'
import type { Result } from '../progress/history'
import { alignPassage } from './alignPassage'
import { makePassage } from './passages'
import type { PracticeOptions, TestConfig } from './testConfig'

type Status = 'ready' | 'running' | 'finished'
const EMPTY_INPUT = { typed: '', alignment: alignPassage('', '') }

export function useTypingTest(
  { mode, duration, wordCount, punctuation, numbers }: PracticeOptions,
  isPracticePage: boolean,
  onComplete: (result: Result) => void,
  playSound: (phase: 'press' | 'prepare', key?: string) => void,
) {
  const [passage, setPassage] = useState(() => makePassage(mode, wordCount, punctuation, numbers))
  const [{ typed, alignment }, setInput] = useState(EMPTY_INPUT)
  const [status, setStatus] = useState<Status>('ready')
  const [elapsed, setElapsed] = useState(0)
  const [attempts, setAttempts] = useState({ total: 0, errors: 0 })
  const [finishedResult, setFinishedResult] = useState<Result | null>(null)
  const [speedPoints, setSpeedPoints] = useState<ChartPoint[]>([])
  const [notice, setNotice] = useState('')
  const [focused, setFocused] = useState(false)
  const [lastKey, setLastKey] = useState('')
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const pressedKeys = useRef(new Set<string>())
  const startedAt = useRef<number | null>(null)
  const saved = useRef(false)

  const { correct } = alignment
  const wpm = elapsed > 0 ? Math.round(correct / 5 / (elapsed / 60)) : 0
  const accuracy = attempts.total
    ? Math.round(((attempts.total - attempts.errors) / attempts.total) * 100)
    : 100
  const config = useMemo<TestConfig>(
    () => ({
      mode,
      target: mode === 'time' ? duration : mode === 'words' ? wordCount : passage,
      punctuation: mode !== 'quote' && punctuation,
      numbers: mode !== 'quote' && numbers,
    }),
    [mode, duration, wordCount, passage, punctuation, numbers],
  )
  const typingVisible = isPracticePage && status !== 'finished'

  const restart = useCallback(
    (focus = true, samePassage = false) => {
      setInput(EMPTY_INPUT)
      setElapsed(0)
      setAttempts({ total: 0, errors: 0 })
      setStatus('ready')
      setLastKey('')
      setNotice('')
      setFinishedResult(null)
      setSpeedPoints([])
      startedAt.current = null
      saved.current = false
      if (!samePassage) setPassage(makePassage(mode, wordCount, punctuation, numbers))
      if (focus) requestAnimationFrame(() => inputRef.current?.focus())
    },
    [mode, wordCount, punctuation, numbers],
  )

  useEffect(() => {
    restart(false)
  }, [restart, duration])

  useEffect(() => {
    if (!typingVisible) {
      setFocused(false)
      pressedKeys.current.clear()
      return
    }
    const frame = requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }))
    return () => cancelAnimationFrame(frame)
  }, [typingVisible, restart, duration])

  useEffect(() => {
    if (status !== 'running') return
    const timer = window.setInterval(() => {
      const seconds = (performance.now() - (startedAt.current ?? performance.now())) / 1000
      setElapsed(mode === 'time' ? Math.min(duration, seconds) : seconds)
      if (mode === 'time' && seconds >= duration) setStatus('finished')
    }, 100)
    return () => window.clearInterval(timer)
  }, [status, duration, mode])

  useEffect(() => {
    if (status === 'ready') return
    const second = status === 'finished' ? elapsed : Math.floor(elapsed)
    if (second <= 0) return
    setSpeedPoints((previous) => {
      const last = previous[previous.length - 1]
      if (last && last.x >= second) return previous
      return [...previous, { x: second, y: wpm, label: `${second.toFixed(1)} seconds` }]
    })
  }, [elapsed, status, wpm])

  useEffect(() => {
    if (status !== 'finished' || saved.current) return
    saved.current = true
    const result: Result = {
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
      wpm,
      accuracy,
      seconds: Math.max(elapsed, 0.1),
      mode: config.mode,
      config,
    }
    setFinishedResult(result)
    onComplete(result)
  }, [status, wpm, accuracy, elapsed, config, onComplete])

  function handleTypingKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Tab') return
    setLastKey(event.key.toLowerCase())
    if (
      status === 'finished' ||
      (mode === 'time' &&
        startedAt.current !== null &&
        (performance.now() - startedAt.current) / 1000 >= duration)
    )
      return
    const keyId = event.code || event.key
    const isDeletion = event.key === 'Backspace' || event.key === 'Delete'
    if (
      !event.repeat &&
      !pressedKeys.current.has(keyId) &&
      !event.nativeEvent.isComposing &&
      (isDeletion || (!event.ctrlKey && !event.metaKey && !event.altKey)) &&
      (event.key.length === 1 || event.key === 'Enter' || isDeletion)
    ) {
      pressedKeys.current.add(keyId)
      playSound('press', event.key)
    }
  }

  function handleTyping(event: ChangeEvent<HTMLTextAreaElement>) {
    if (status === 'finished') return
    const value = event.target.value.replace(/\n/g, ' ').slice(0, passage.length * 2)
    const now = performance.now()
    if (
      startedAt.current !== null &&
      mode === 'time' &&
      (now - startedAt.current) / 1000 >= duration
    ) {
      setElapsed(duration)
      setStatus('finished')
      return
    }
    if (value === typed) return
    const nativeEvent = event.nativeEvent
    if (
      pressedKeys.current.size === 0 &&
      nativeEvent instanceof InputEvent &&
      !nativeEvent.isComposing
    ) {
      if (nativeEvent.inputType === 'insertText')
        playSound('press', nativeEvent.data?.slice(-1) ?? '')
      else if (nativeEvent.inputType === 'insertLineBreak') playSound('press', 'Enter')
      else if (nativeEvent.inputType === 'deleteContentBackward') playSound('press', 'Backspace')
      else if (nativeEvent.inputType === 'deleteContentForward') playSound('press', 'Delete')
    }
    if (startedAt.current === null) {
      startedAt.current = now
      setStatus('running')
    }
    let prefix = 0
    while (prefix < typed.length && prefix < value.length && typed[prefix] === value[prefix])
      prefix++
    let oldEnd = typed.length
    let newEnd = value.length
    while (oldEnd > prefix && newEnd > prefix && typed[oldEnd - 1] === value[newEnd - 1]) {
      oldEnd--
      newEnd--
    }
    const nextAlignment = alignPassage(value, passage)
    if (newEnd > prefix) {
      const errors = Math.max(0, nextAlignment.errors - alignment.errors)
      const omitted = Math.max(0, nextAlignment.omitted - alignment.omitted)
      setAttempts((previous) => ({
        total: previous.total + Math.max(newEnd - prefix + omitted, errors),
        errors: previous.errors + errors,
      }))
    }
    setInput({ typed: value, alignment: nextAlignment })
    setLastKey(value[value.length - 1]?.toLowerCase() ?? '')
    const seconds = Math.max((now - startedAt.current) / 1000, 0.1)
    setElapsed(mode === 'time' ? Math.min(duration, seconds) : seconds)
    if (nextAlignment.cursor === passage.length) setStatus('finished')
  }

  const inputProps: ComponentPropsWithRef<'textarea'> = {
    ref: inputRef,
    value: typed,
    onChange: handleTyping,
    onFocus: () => {
      setFocused(true)
      playSound('prepare')
    },
    onBlur: () => {
      setFocused(false)
      setLastKey('')
      pressedKeys.current.clear()
    },
    onPaste: (event) => {
      event.preventDefault()
      setNotice('One keystroke at a time. Pasting is disabled for practice.')
    },
    onDrop: (event) => event.preventDefault(),
    onKeyDown: handleTypingKeyDown,
    onKeyUp: (event) => {
      setLastKey('')
      pressedKeys.current.delete(event.code || event.key)
    },
  }

  return {
    status,
    typed,
    passage,
    alignment,
    config,
    elapsed,
    wpm,
    accuracy,
    correct,
    mistakes: attempts.errors,
    finishedResult,
    speedPoints,
    notice,
    focused,
    lastKey,
    inputRef,
    inputProps,
    restart,
  }
}
