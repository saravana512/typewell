import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { ChangeEvent, KeyboardEvent as ReactKeyboardEvent, ReactNode } from 'react'
import ProgressChart from './ProgressChart'
import type { ChartPoint } from './ProgressChart'
import { comparableResults, configKey, configLabel, DEFAULT_SETTINGS, parseHistory, parseSettings, personalBests } from './practice'
import type { Mode, Result, TestConfig } from './practice'
import { dailyThemeId, getThemeStyle, THEME_BY_ID, THEMES, TYPING_FONTS } from './themes'
import type { Appearance, CaretStyle, ThemeId, TypingFont } from './themes'
import './App.css'

type IconName = 'keyboard' | 'chart' | 'book' | 'arrow' | 'sun' | 'moon' | 'help' | 'reset' | 'clock' | 'zap' | 'target' | 'award' | 'chevron' | 'close' | 'check' | 'volume' | 'muted'
type Page = 'practice' | 'progress' | 'guide'
type Status = 'ready' | 'running' | 'finished'

const STORAGE_KEY = 'typewell.history.v1'
const SOUND_STORAGE_KEY = 'typewell.typing-sound.v1'
const VOLUME_STORAGE_KEY = 'typewell.typing-volume.v1'
const SETTINGS_STORAGE_KEY = 'typewell.settings.v1'
const WORDS = 'the quiet morning brings a little light into every corner of the room take your time and find a rhythm let each word flow from your mind to your hands small steps lead to great things when you show up every day keep going and enjoy the journey there is beauty in the simple act of making something new a warm cup of coffee sits beside an open book while soft rain falls outside our world is full of stories waiting to be told stay curious dream often and make space for what matters most'.split(' ')
const QUOTES = [
  'Almost everything will work again if you unplug it for a few minutes, including you.',
  'You do not have to see the whole staircase, just take the first step.',
  'Great things are done by a series of small things brought together.',
  'The secret of getting ahead is getting started.',
]
const KEY_ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm']

function Icon({ name, size = 20, ...props }: { name: IconName; size?: number; className?: string }) {
  const paths: Record<IconName, ReactNode> = {
    keyboard: <><rect x="2" y="5" width="20" height="14" rx="3" /><path d="M6 9h.01M10 9h.01M14 9h.01M18 9h.01M6 12h.01M10 12h.01M14 12h.01M18 12h.01M7 15h10" /></>,
    chart: <><path d="M4 3v17h17M8 15v-4m5 4V7m5 8v-6" /></>,
    book: <><path d="M12 5v15M3 4c4-1 6 0 9 2 3-2 5-3 9-2v14c-4-1-6 0-9 2-3-2-5-3-9-2Z" /></>,
    arrow: <path d="M5 12h14m-5-5 5 5-5 5" />,
    sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1" /></>,
    moon: <path d="M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10Z" />,
    help: <><circle cx="12" cy="12" r="9" /><path d="M9.5 9a2.5 2.5 0 0 1 5 .5c0 2-2.5 2-2.5 4M12 17h.01" /></>,
    reset: <><path d="M3 10a9 9 0 1 1 2 8M3 4v6h6" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    zap: <path d="m13 2-9 12h7l-1 8 10-13h-7Z" />,
    target: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1" /></>,
    award: <><circle cx="12" cy="9" r="6" /><path d="m8 14-1 8 5-3 5 3-1-8" /></>,
    chevron: <path d="m9 5 7 7-7 7" />,
    close: <path d="m6 6 12 12M6 18 18 6" />,
    check: <path d="m5 12 4 4L19 6" />,
    volume: <><path d="m11 5-6 4H2v6h3l6 4ZM15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14" /></>,
    muted: <><path d="m11 5-6 4H2v6h3l6 4ZM16 9l6 6m-6 0 6-6" /></>,
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>{paths[name]}</svg>
}

function makePassage(mode: Mode, count: number, punctuation: boolean, numbers: boolean) {
  if (mode === 'quote') return QUOTES[Math.floor(Math.random() * QUOTES.length)]
  const words = Array.from({ length: mode === 'words' ? count : 350 }, () => WORDS[Math.floor(Math.random() * WORDS.length)])
  return words.map((word, index) => {
    let value = numbers && index % 9 === 7 ? `${Math.floor(Math.random() * 100)}` : word
    if (punctuation) {
      if (index % 10 === 0) value = value[0].toUpperCase() + value.slice(1)
      if (index % 10 === 9 || index === words.length - 1) value += '.'
      else if (index % 10 === 4) value += ','
    }
    return value
  }).join(' ')
}

function App() {
  const [restored] = useState(() => {
    try { return { settings: parseSettings(localStorage.getItem(SETTINGS_STORAGE_KEY)), error: '' } }
    catch (cause) {
      console.error('Could not load practice settings:', cause)
      return { settings: DEFAULT_SETTINGS, error: 'Your saved practice settings could not be loaded. Default settings are in use.' }
    }
  })
  const [page, setPage] = useState<Page>('practice')
  const [mode, setMode] = useState<Mode>(restored.settings.mode)
  const [duration, setDuration] = useState(restored.settings.duration)
  const [wordCount, setWordCount] = useState(restored.settings.wordCount)
  const [punctuation, setPunctuation] = useState(restored.settings.punctuation)
  const [numbers, setNumbers] = useState(restored.settings.numbers)
  const [theme, setTheme] = useState<ThemeId>(restored.settings.theme)
  const [appearance, setAppearance] = useState<Appearance>(restored.settings.appearance)
  const [caretStyle, setCaretStyle] = useState<CaretStyle>(restored.settings.caretStyle)
  const [typingFont, setTypingFont] = useState<TypingFont>(restored.settings.typingFont)
  const [favoriteThemes, setFavoriteThemes] = useState<ThemeId[]>(restored.settings.favoriteThemes)
  const [dailyTheme, setDailyTheme] = useState(restored.settings.dailyTheme)
  const [favoritesOnly, setFavoritesOnly] = useState(false)
  const [today, setToday] = useState(() => new Date().toDateString())
  const [systemDark, setSystemDark] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches)
  const [passage, setPassage] = useState(() => makePassage(restored.settings.mode, restored.settings.wordCount, restored.settings.punctuation, restored.settings.numbers))
  const [typed, setTyped] = useState('')
  const [status, setStatus] = useState<Status>('ready')
  const [elapsed, setElapsed] = useState(0)
  const [attempts, setAttempts] = useState({ total: 0, errors: 0 })
  const [history, setHistory] = useState<Result[]>([])
  const [finishedResult, setFinishedResult] = useState<Result | null>(null)
  const [speedPoints, setSpeedPoints] = useState<ChartPoint[]>([])
  const [progressFilter, setProgressFilter] = useState('')
  const [error, setError] = useState('')
  const [settingsError, setSettingsError] = useState(restored.error)
  const [notice, setNotice] = useState('')
  const [focused, setFocused] = useState(false)
  const [help, setHelp] = useState(false)
  const [lastKey, setLastKey] = useState('')
  const [soundEnabled, setSoundEnabled] = useState(true)
  const [volume, setVolume] = useState(100)
  const [soundNotice, setSoundNotice] = useState(false)
  const [soundError, setSoundError] = useState('')
  const audioContext = useRef<AudioContext | null>(null)
  const decodedAudio = useRef<Promise<AudioBuffer> | null>(null)
  const soundAllowed = useRef(true)
  const volumeLevel = useRef(100)
  const audioSources = useRef(new Map<AudioBufferSourceNode, { gain: GainNode; level: number }>())
  const pressedKeys = useRef(new Set<string>())
  const mounted = useRef(false)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const textRef = useRef<HTMLDivElement>(null)
  const caretRef = useRef<HTMLSpanElement>(null)
  const animatedCaretRef = useRef<HTMLSpanElement>(null)
  const startedAt = useRef<number | null>(null)
  const saved = useRef(false)
  const helpButtonRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const settingsSnapshot = useRef(JSON.stringify(restored.settings))
  const dark = appearance === 'dark' || (appearance === 'system' && systemDark)
  const activeTheme = dailyTheme ? dailyThemeId(new Date(today)) : theme

  useEffect(() => {
    const value = JSON.stringify({
      mode, duration, wordCount, punctuation, numbers, theme, appearance,
      caretStyle, typingFont, favoriteThemes, dailyTheme,
    })
    if (value === settingsSnapshot.current) return
    settingsSnapshot.current = value
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, value)
      setSettingsError('')
    } catch (cause) {
      console.error('Could not save practice settings:', cause)
      setSettingsError('Your practice settings could not be saved. They will only apply until you reload.')
    }
  }, [mode, duration, wordCount, punctuation, numbers, theme, appearance, caretStyle, typingFont, favoriteThemes, dailyTheme])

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

  useEffect(() => {
    mounted.current = true
    try {
      const savedSound = localStorage.getItem(SOUND_STORAGE_KEY)
      if (savedSound !== null && savedSound !== 'true' && savedSound !== 'false') {
        throw new Error('Invalid saved typing sound preference.')
      }
      soundAllowed.current = savedSound !== 'false'
      setSoundEnabled(soundAllowed.current)
      if (savedSound === null) setSoundNotice(true)
      const savedVolume = localStorage.getItem(VOLUME_STORAGE_KEY)
      if (savedVolume !== null) {
        const value = Number(savedVolume)
        if (!savedVolume.trim() || !Number.isInteger(value) || value < 0 || value > 100) {
          throw new Error('Invalid saved typing volume.')
        }
        volumeLevel.current = value
        setVolume(value)
      }
      if (savedSound === null) localStorage.setItem(SOUND_STORAGE_KEY, 'true')
    } catch (cause) {
      console.error('Could not restore or save typing sound preferences:', cause)
      setSoundError('Your sound preferences could not be loaded or saved. Use the sound controls to try again.')
    }
    const sources = audioSources.current
    return () => {
      mounted.current = false
      soundAllowed.current = false
      sources.forEach((_, source) => source.stop())
      sources.clear()
      const context = audioContext.current
      audioContext.current = null
      decodedAudio.current = null
      if (context && context.state !== 'closed') {
        void context.close().catch((cause: unknown) => console.error('Could not close typing audio:', cause))
      }
    }
  }, [])

  useEffect(() => {
    try { setHistory(parseHistory(localStorage.getItem(STORAGE_KEY))) }
    catch (cause) {
      console.error('Could not load practice history:', cause)
      setError('Your saved history could not be loaded. New results may not be saved until browser storage is available.')
    }
  }, [])

  const correct = [...typed].reduce((count, char, index) => count + Number(char === passage[index]), 0)
  const wpm = elapsed > 0 ? Math.round((correct / 5) / (elapsed / 60)) : 0
  const accuracy = attempts.total ? Math.round(((attempts.total - attempts.errors) / attempts.total) * 100) : 100
  const config: TestConfig = {
    mode, target: mode === 'time' ? duration : mode === 'words' ? wordCount : passage,
    punctuation: mode !== 'quote' && punctuation, numbers: mode !== 'quote' && numbers,
  }
  const matchingHistory = comparableResults(history, config)
  const best = Math.max(0, ...matchingHistory.map(result => result.wpm))
  const records = personalBests(history)
  const selectedConfig = records.find(result => result.config && configKey(result.config) === progressFilter)?.config ?? records[0]?.config
  const filteredHistory = selectedConfig ? comparableResults(history, selectedConfig) : []
  const trendHistory = [...filteredHistory].reverse().slice(-20)
  const previousResults = finishedResult?.config
    ? comparableResults(history, finishedResult.config).filter(result => result.id !== finishedResult.id).slice(0, 10)
    : []
  const previousAverage = previousResults.length
    ? Math.round(previousResults.reduce((sum, result) => sum + result.wpm, 0) / previousResults.length) : null
  const improvement = previousAverage === null ? null : wpm - previousAverage
  const completedWords = typed.length === passage.length ? passage.split(' ').length : typed.split(' ').length - 1

  const restart = useCallback((focus = true, samePassage = false) => {
    setTyped('')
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
    if (textRef.current) textRef.current.scrollTop = 0
    if (focus) requestAnimationFrame(() => inputRef.current?.focus())
  }, [mode, wordCount, punctuation, numbers])

  useEffect(() => { restart(false) }, [restart, duration])

  useEffect(() => {
    if (page !== 'practice' || status === 'finished') {
      setFocused(false)
      pressedKeys.current.clear()
    }
  }, [page, status])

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
    setSpeedPoints(previous => {
      const last = previous[previous.length - 1]
      if (last && last.x >= second) return previous
      return [...previous, { x: second, y: wpm, label: `${second.toFixed(1)} seconds` }]
    })
  }, [elapsed, status, wpm])

  useEffect(() => {
    if (status !== 'finished' || saved.current) return
    saved.current = true
    const result: Result = {
      id: crypto.randomUUID(), date: new Date().toISOString(), wpm, accuracy, seconds: Math.max(elapsed, 0.1), mode,
      config: {
        mode, target: mode === 'time' ? duration : mode === 'words' ? wordCount : passage,
        punctuation: mode !== 'quote' && punctuation, numbers: mode !== 'quote' && numbers,
      },
    }
    const next = [result, ...history].slice(0, 100)
    setFinishedResult(result)
    if (result.config) setProgressFilter(configKey(result.config))
    setHistory(next)
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)) }
    catch (cause) {
      console.error('Could not save practice result:', cause)
      setError('This result could not be saved to your browser. You can still keep practicing.')
    }
  }, [status, wpm, accuracy, elapsed, mode, history, duration, wordCount, passage, punctuation, numbers])

  useEffect(() => {
    const shortcuts = (event: KeyboardEvent) => {
      if (event.key === '?' && event.target !== inputRef.current) {
        event.preventDefault()
        setHelp(true)
      }
      if (event.key === 'Escape' && !help && page === 'practice') {
        event.preventDefault()
        restart()
      }
    }
    window.addEventListener('keydown', shortcuts)
    return () => window.removeEventListener('keydown', shortcuts)
  }, [restart, help, page])

  useEffect(() => {
    if (help) dialogRef.current?.showModal()
    else dialogRef.current?.close()
  }, [help])

  const positionCaret = useCallback((animate: boolean) => {
    const character = caretRef.current
    const caret = animatedCaretRef.current
    const container = textRef.current
    if (!character || !caret || !container) return
    const characterBox = character.getBoundingClientRect()
    const containerBox = container.getBoundingClientRect()
    const style = getComputedStyle(container)
    const lineHeight = parseFloat(style.lineHeight)
    const height = parseFloat(style.fontSize) * 1.25
    const characterTop = characterBox.top - containerBox.top + container.scrollTop
    const row = Math.round(characterTop / lineHeight)
    const caretStyle = caret.dataset.style
    const isLine = caretStyle === 'line'
    const left = characterBox.left - containerBox.left + container.scrollLeft - 1
    const x = isLine ? Math.max(0, left) : left
    const caretHeight = caretStyle === 'underline' ? 2 : height
    const caretWidth = isLine ? 2 : Math.max(characterBox.width, 2)
    const y = caretStyle === 'underline'
      ? characterTop + characterBox.height - caretHeight
      : caretStyle === 'block' ? characterTop : characterTop + (characterBox.height - height) / 2
    const smooth = animate && caret.dataset.positioned === 'true' &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    caret.dataset.smooth = String(smooth)
    caret.style.width = `${caretWidth}px`
    caret.style.height = `${caretHeight}px`
    caret.style.transform = `translate3d(${x}px, ${y}px, 0)`
    caret.dataset.positioned = 'true'
    const scrollTarget = Math.max(0, (row - 1) * lineHeight)
    // Keep the active line in view without restarting the same scroll each key.
    if (!smooth || container.dataset.scrollTarget !== String(scrollTarget)) {
      container.scrollTo({ top: scrollTarget, behavior: smooth ? 'smooth' : 'instant' })
      container.dataset.scrollTarget = String(scrollTarget)
    }
  }, [])

  useLayoutEffect(() => {
    positionCaret(status === 'running')
  }, [typed, passage, page, status, positionCaret])

  useLayoutEffect(() => {
    positionCaret(false)
  }, [caretStyle, typingFont, positionCaret])

  const typingVisible = page === 'practice' && status !== 'finished'

  useLayoutEffect(() => {
    const caret = animatedCaretRef.current
    if (!caret || caretStyle !== 'line') return
    caret.dataset.idle = 'false'
    if (!focused) return
    const timer = window.setTimeout(() => { caret.dataset.idle = 'true' }, 550)
    return () => window.clearTimeout(timer)
  }, [typed, passage, typingVisible, caretStyle, focused])

  useEffect(() => {
    if (!typingVisible) return
    const frame = requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }))
    return () => cancelAnimationFrame(frame)
  }, [typingVisible, restart, duration])

  useEffect(() => {
    const container = textRef.current
    if (!container) return
    let active = true
    const reposition = () => positionCaret(false)
    const observer = new ResizeObserver(reposition)
    observer.observe(container)
    document.fonts.addEventListener('loadingdone', reposition)
    void document.fonts.ready.then(() => { if (active) reposition() })
    return () => {
      active = false
      observer.disconnect()
      document.fonts.removeEventListener('loadingdone', reposition)
    }
  }, [typingVisible, positionCaret])

  function updateSoundEnabled(enabled: boolean) {
    soundAllowed.current = enabled
    setSoundEnabled(enabled)
    setSoundNotice(false)
    if (!enabled) {
      audioSources.current.forEach((_, source) => source.stop())
      audioSources.current.clear()
    }
    try { localStorage.setItem(SOUND_STORAGE_KEY, String(enabled)) }
    catch (cause) {
      console.error('Could not save typing sound preference:', cause)
      setError('Your sound preference could not be saved. It will only apply until you reload.')
    }
  }

  function updateVolume(value: number) {
    volumeLevel.current = value
    setVolume(value)
    audioSources.current.forEach(({ gain, level }) => {
      gain.gain.setTargetAtTime(level * value / 100, gain.context.currentTime, 0.005)
    })
    try { localStorage.setItem(VOLUME_STORAGE_KEY, String(value)) }
    catch (cause) {
      console.error('Could not save typing volume:', cause)
      setError('Your volume could not be saved. It will only apply until you reload.')
    }
  }

  function toggleSound() {
    const enabled = !soundEnabled
    setSoundError('')
    updateSoundEnabled(enabled)
    if (enabled) void playTypingSound('prepare')
  }

  async function playTypingSound(phase: 'press' | 'prepare' = 'press', key = '') {
    if (!soundAllowed.current || volumeLevel.current === 0) return
    if (phase === 'prepare' && !navigator.userActivation?.isActive) return
    const requestedAt = performance.now()
    try {
      if (typeof AudioContext !== 'function') throw new Error('Web Audio is not supported.')
      const context = audioContext.current ?? new AudioContext({ latencyHint: 'interactive' })
      audioContext.current = context
      if (context.state === 'suspended') await context.resume()
      if (!soundAllowed.current || !mounted.current) return
      if (context.state !== 'running') throw new Error('Audio playback is paused or blocked by the browser.')
      decodedAudio.current ??= fetch(`${import.meta.env.BASE_URL}sounds/keyboard-taps-clean.wav`, { signal: AbortSignal.timeout(10000) })
        .then(response => {
          if (!response.ok) throw new Error(`Keyboard recording returned ${response.status}.`)
          return response.arrayBuffer()
        })
        .then(data => context.decodeAudioData(data))
      const recording = await decodedAudio.current
      if (!soundAllowed.current || volumeLevel.current === 0 || !mounted.current || audioContext.current !== context) return
      if (recording.duration < 0.72) throw new Error('Keyboard recording is too short.')
      // Discard cold-load keystrokes instead of replaying them in a delayed burst.
      if (phase === 'prepare' || performance.now() - requestedAt > 120) return

      let sampleIndex: number
      let pitch = 1
      if (key === ' ') {
        sampleIndex = 6
        pitch = 0.93
      } else if (key === 'Enter') {
        sampleIndex = 7
        pitch = 0.96
      } else if (key === 'Backspace' || key === 'Delete') {
        sampleIndex = 8
        pitch = 1.04
      } else {
        let hash = 0
        for (const character of key.toLowerCase()) hash = (hash * 31 + character.charCodeAt(0)) >>> 0
        sampleIndex = hash % 6
        pitch = 0.99 + (hash % 4) * 0.01
      }
      const source = context.createBufferSource()
      const gain = context.createGain()
      source.buffer = recording
      source.playbackRate.value = pitch
      const level = sampleIndex >= 6 ? 0.75 : 0.65
      gain.gain.value = level * volumeLevel.current / 100
      source.connect(gain)
      gain.connect(context.destination)
      audioSources.current.set(source, { gain, level })
      source.onended = () => {
        source.disconnect()
        gain.disconnect()
        audioSources.current.delete(source)
      }
      source.start(context.currentTime, sampleIndex * 0.08, 0.08)
    } catch (cause) {
      console.error('Could not play typing sound:', cause)
      if (!mounted.current || !soundAllowed.current) return
      decodedAudio.current = null
      updateSoundEnabled(false)
      setSoundError('Typing sound is unavailable. Check your browser audio settings, then enable sound to retry.')
    }
  }

  function handleTypingKeyDown(event: ReactKeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Tab') return
    setLastKey(event.key.toLowerCase())
    if (status === 'finished' || (mode === 'time' && startedAt.current !== null && (performance.now() - startedAt.current) / 1000 >= duration)) return
    const keyId = event.code || event.key
    const isDeletion = event.key === 'Backspace' || event.key === 'Delete'
    if (!event.repeat && !pressedKeys.current.has(keyId) && !event.nativeEvent.isComposing &&
      (isDeletion || (!event.ctrlKey && !event.metaKey && !event.altKey)) &&
      (event.key.length === 1 || event.key === 'Enter' || isDeletion)) {
      pressedKeys.current.add(keyId)
      void playTypingSound('press', event.key)
    }
  }

  function handleTyping(event: ChangeEvent<HTMLTextAreaElement>) {
    if (status === 'finished') return
    const value = event.target.value.replace(/\n/g, ' ').slice(0, passage.length)
    const now = performance.now()
    if (startedAt.current !== null && mode === 'time' && (now - startedAt.current) / 1000 >= duration) {
      setElapsed(duration)
      setStatus('finished')
      return
    }
    if (value === typed) return
    const nativeEvent = event.nativeEvent
    if (pressedKeys.current.size === 0 && nativeEvent instanceof InputEvent && !nativeEvent.isComposing) {
      if (nativeEvent.inputType === 'insertText') void playTypingSound('press', nativeEvent.data?.slice(-1) ?? '')
      else if (nativeEvent.inputType === 'insertLineBreak') void playTypingSound('press', 'Enter')
      else if (nativeEvent.inputType === 'deleteContentBackward') void playTypingSound('press', 'Backspace')
      else if (nativeEvent.inputType === 'deleteContentForward') void playTypingSound('press', 'Delete')
    }
    if (startedAt.current === null) {
      startedAt.current = now
      setStatus('running')
    }
    let prefix = 0
    while (prefix < typed.length && prefix < value.length && typed[prefix] === value[prefix]) prefix++
    const added = value.slice(prefix)
    const errors = [...added].reduce((sum, char, index) => sum + Number(char !== passage[prefix + index]), 0)
    setAttempts(previous => ({ total: previous.total + added.length, errors: previous.errors + errors }))
    setTyped(value)
    setLastKey(value[value.length - 1]?.toLowerCase() ?? '')
    const seconds = Math.max((now - startedAt.current) / 1000, 0.1)
    setElapsed(mode === 'time' ? Math.min(duration, seconds) : seconds)
    if (value.length === passage.length) setStatus('finished')
  }

  function closeHelp() {
    setHelp(false)
    helpButtonRef.current?.focus()
  }

  const navItems: { page: Page; label: string; icon: IconName }[] = [
    { page: 'practice', label: 'Typing practice', icon: 'keyboard' },
    { page: 'progress', label: 'My progress', icon: 'chart' },
    { page: 'guide', label: 'Typing guide', icon: 'book' },
  ]

  return (
    <div className={`app ${dark ? 'dark' : ''} ${activeTheme === 'colorblind-friendly' ? 'color-safe-errors' : ''}`}
      data-theme={activeTheme} data-caret-style={caretStyle}
      style={getThemeStyle(activeTheme, dark, TYPING_FONTS.find(font => font.id === typingFont)!.family)}>
      <aside className="sidebar">
        <a className="brand" href="#practice" onClick={() => setPage('practice')} aria-label="Typewell home">
          <span className="brand-icon"><Icon name="keyboard" size={24} /></span>
          typewell<span className="brand-period">.</span>
        </a>
        <div className="sidebar-label">YOUR LITTLE FOCUS SPACE</div>
        <nav aria-label="Main navigation">
          {navItems.map(item => (
            <button className={`nav-item ${page === item.page ? 'active' : ''}`} key={item.page} onClick={() => setPage(item.page)} aria-current={page === item.page ? 'page' : undefined}>
              <Icon name={item.icon} /><span>{item.label}</span>{page === item.page && <span className="nav-dot" />}
            </button>
          ))}
        </nav>
        <div className="sidebar-note">
          <div className="plant" aria-hidden="true"><span /><span /><span /><i /></div>
          <p>A little practice.<br />A little better, every day.</p>
          <span>Progress, not perfection.</span>
        </div>
        <div className="sidebar-bottom">
          <div className="appearance-controls">
            <ThemeControls appearance={appearance} caretStyle={caretStyle} typingFont={typingFont} favorites={favoriteThemes} dailyTheme={dailyTheme} favoritesOnly={favoritesOnly} activeTheme={activeTheme} dark={dark} systemDark={systemDark} onThemeChange={setTheme} onAppearanceChange={setAppearance} onCaretStyleChange={setCaretStyle} onTypingFontChange={setTypingFont} onFavoritesChange={setFavoriteThemes} onDailyThemeChange={setDailyTheme} onFavoritesOnlyChange={setFavoritesOnly} />
            <SoundControls enabled={soundEnabled} volume={volume} onToggle={toggleSound} onVolumeChange={updateVolume} />
          </div>
          <button ref={helpButtonRef} onClick={() => setHelp(true)}><Icon name="help" size={18} /><span>Help & shortcuts</span><kbd>?</kbd></button>
          <div className="sidebar-footer">Made for your flow <span>✳</span></div>
        </div>
      </aside>

      <main>
        <header className="topbar">
          <div className="breadcrumb">Your workspace <Icon name="chevron" size={13} /><span>{navItems.find(item => item.page === page)?.label}</span></div>
          <div className="topbar-actions"><div className="local-badge"><span /> No account. Just you.</div><ThemeControls mobile appearance={appearance} caretStyle={caretStyle} typingFont={typingFont} favorites={favoriteThemes} dailyTheme={dailyTheme} favoritesOnly={favoritesOnly} activeTheme={activeTheme} dark={dark} systemDark={systemDark} onThemeChange={setTheme} onAppearanceChange={setAppearance} onCaretStyleChange={setCaretStyle} onTypingFontChange={setTypingFont} onFavoritesChange={setFavoriteThemes} onDailyThemeChange={setDailyTheme} onFavoritesOnlyChange={setFavoritesOnly} /><SoundControls mobile enabled={soundEnabled} volume={volume} onToggle={toggleSound} onVolumeChange={updateVolume} /><button className="mobile-action" onClick={() => setHelp(true)} aria-label="Help and shortcuts"><Icon name="help" size={17} /></button></div>
        </header>
        <div className="main-content">
          {settingsError && <div className="error-banner" role="alert">{settingsError}<button onClick={() => setSettingsError('')} aria-label="Dismiss settings error"><Icon name="close" size={16} /></button></div>}
          {error && <div className="error-banner" role="alert">{error}<button onClick={() => setError('')} aria-label="Dismiss error"><Icon name="close" size={16} /></button></div>}
          {soundNotice && <div className="sound-notice"><Icon name="volume" size={18} /><p role="status"><strong>Typing sound is on by default.</strong> Adjust the volume or mute it using the speaker beside the appearance setting. Audio starts when you type.</p><button onClick={() => setSoundNotice(false)} aria-label="Dismiss sound notification"><Icon name="close" size={16} /></button></div>}
          {soundError && <p className="sound-error" role="alert">{soundError}</p>}

          {page === 'practice' && <>
            <section className="page-heading">
              <div><div className="eyebrow"><span /> FIND YOUR FLOW</div><h1>Small keystrokes.<br className="mobile-break" /> Big progress<span>.</span></h1><p>A quiet place to clear your mind and let your fingers do the talking.</p></div>
              <div className="heading-stamp" aria-hidden="true"><Icon name="keyboard" size={39} /><span>one word at a time</span><i>✦</i></div>
            </section>

            <section className="practice-section" aria-label="Typing practice">
              <div className="practice-settings">
                <div className="segmented" aria-label="Practice mode">
                  {(['time', 'words', 'quote'] as const).map(item => <button key={item} aria-label={item === 'quote' ? 'Quote' : item === 'time' ? 'Time' : 'Words'} aria-pressed={mode === item} className={mode === item ? 'selected' : ''} onClick={() => setMode(item)}>{item === 'time' && <Icon name="clock" size={15} />}{item === 'words' && <span className="mode-symbol">A</span>}{item === 'quote' && <span className="mode-symbol quote-symbol">“</span>}{item === 'quote' ? 'Quote' : item === 'time' ? 'Time' : 'Words'}</button>)}
                </div>
                <span className="settings-divider" />
                <div className="duration-options" aria-label={mode === 'time' ? 'Test duration' : 'Word count'}>
                  {mode === 'quote' ? <span className="quote-label">A little inspiration</span> : (mode === 'time' ? [15, 30, 60, 120] : [10, 25, 50, 100]).map(value => <button key={value} aria-pressed={(mode === 'time' ? duration : wordCount) === value} className={(mode === 'time' ? duration : wordCount) === value ? 'selected' : ''} onClick={() => mode === 'time' ? setDuration(value) : setWordCount(value)}>{value}{mode === 'time' && <span>s</span>}</button>)}
                </div>
                <div className="text-options">
                  <button disabled={mode === 'quote'} aria-label="Punctuation" title="Punctuation" aria-pressed={punctuation} className={punctuation ? 'enabled' : ''} onClick={() => setPunctuation(!punctuation)}><b>@</b><span>Punctuation</span></button>
                  <button disabled={mode === 'quote'} aria-label="Numbers" title="Numbers" aria-pressed={numbers} className={numbers ? 'enabled' : ''} onClick={() => setNumbers(!numbers)}><b>#</b><span>Numbers</span></button>
                </div>
              </div>

              <div className={`typing-card ${status === 'finished' ? 'is-finished' : ''}`}>
                <div className="test-topline"><span className="language-label"><span className="language-dot" /> English <span className="muted">/</span> {mode === 'quote' ? 'a little wisdom' : 'everyday words'}</span><span className={`test-state ${status === 'running' ? 'running' : ''}`}><span />{status === 'ready' ? 'Ready when you are' : status === 'running' ? 'In the flow' : 'Nicely done'}</span></div>
                <div className="live-stats">
                  <div className="timer-stat"><span className="stat-number">{mode === 'time' ? Math.max(0, Math.ceil(duration - elapsed)) : completedWords}<span>{mode === 'time' ? 's' : ` / ${mode === 'quote' ? passage.split(' ').length : wordCount}`}</span></span><span className="stat-caption">{mode === 'time' ? 'time remaining' : 'words completed'}</span></div>
                  <div className="mini-stat"><Icon name="zap" size={16} /><strong>{wpm}</strong><span>wpm</span></div>
                  <div className="mini-stat"><Icon name="target" size={16} /><strong>{accuracy}<small>%</small></strong><span>accuracy</span></div>
                  <div className="test-progress" aria-hidden="true"><span style={{ width: `${status === 'finished' ? 100 : mode === 'time' ? elapsed / duration * 100 : typed.length / passage.length * 100}%` }} /></div>
                </div>

                {status === 'finished' ? <div className="results" role="status">
                  <span className="result-icon"><Icon name="check" size={24} /></span>
                  <h2>That's a little more progress.</h2>
                  <p>{improvement === null ? 'Your first result with these settings. A fresh benchmark.' : `${improvement > 0 ? '+' : ''}${improvement} WPM vs your previous ${previousResults.length} comparable ${previousResults.length === 1 ? 'test' : 'tests'}.`}</p>
                  <div className="result-numbers"><div><strong>{wpm}</strong><span>words per minute</span></div><div><strong>{accuracy}<small>%</small></strong><span>accuracy</span></div><div><strong>{Math.round(elapsed)}<small>s</small></strong><span>time practiced</span></div></div>
                  <ProgressChart title="Your speed this session" points={speedPoints} unit="WPM" startLabel="Start" endLabel={`${elapsed.toFixed(1)}s`} />
                  <div className="result-feedback">
                    <span><strong>{attempts.errors}</strong> mistyped characters, including corrected mistakes</span>
                    <span><strong>{correct}</strong> correct characters in your final text</span>
                    <p>{accuracy >= 98 ? 'A steady, accurate session. Try a longer test to build endurance.' : 'For your next test, slow down a little and aim for 98% accuracy.'}</p>
                  </div>
                  <div className="result-actions">
                    <button className="primary-button" onClick={() => restart()}>New test <Icon name="arrow" size={17} /></button>
                    <button className="secondary-button" onClick={() => restart(true, true)}>Retry same text</button>
                    <button className="secondary-button" onClick={() => setPage('progress')}>View progress</button>
                  </div>
                </div> : <div className={`typing-area ${focused ? 'focused' : ''}`}>
                  <div className="typing-words" ref={textRef} aria-hidden="true">
                    {passage.split('').map((char, index) => <span key={index} ref={index === typed.length ? caretRef : undefined} className={`${index < typed.length ? char === typed[index] ? 'correct' : 'incorrect' : ''} ${index === typed.length ? 'current-character' : ''}`}>{char}</span>)}
                    <span ref={animatedCaretRef} className="typing-caret" data-style={caretStyle}><span key={caretStyle === 'line' ? 'line' : typed.length} /></span>
                  </div>
                  <textarea ref={inputRef} aria-label="Typing test input" value={typed} onChange={handleTyping} onFocus={() => { setFocused(true); void playTypingSound('prepare') }} onBlur={() => { setFocused(false); setLastKey(''); pressedKeys.current.clear() }} onPaste={event => { event.preventDefault(); setNotice('One keystroke at a time. Pasting is disabled for practice.') }} onDrop={event => event.preventDefault()} onKeyDown={handleTypingKeyDown} onKeyUp={event => { setLastKey(''); pressedKeys.current.delete(event.code || event.key) }} autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false} aria-describedby="typing-instructions" />
                </div>}
                <div className="test-bottomline"><span id="typing-instructions">{notice || (status === 'finished' ? 'Result saved on this device when browser storage is available.' : status === 'running' ? 'Stay relaxed. Accuracy comes before speed.' : 'The timer starts with your first keystroke.')}</span><button className="restart-button" onClick={() => restart()} aria-label="Restart typing test" title="Restart (Escape)"><Icon name="reset" size={17} /><span>Restart</span><kbd>esc</kbd></button></div>
              </div>
              <div className="under-test"><span><span className="tiny-dot" /> A little focus goes a long way.</span><span><kbd>esc</kbd> restart test</span></div>
            </section>

            <section className="keyboard-section" aria-label="Visual keyboard">
              <div className="keyboard">{KEY_ROWS.map((row, i) => <div className={`key-row row-${i}`} key={row}>{row.split('').map(key => <span className={`key ${lastKey === key && focused ? 'pressed' : ''} ${'fj'.includes(key) ? 'home-key' : ''}`} key={key}>{key}</span>)}</div>)}<div className="key-row"><span className={`key space-key ${lastKey === ' ' && focused ? 'pressed' : ''}`}>space</span></div></div>
              <p>Relax your shoulders. Find your rhythm.</p>
            </section>

            <section className="bottom-cards">
              <div className="tip-card"><span className="card-icon"><Icon name="sun" size={22} /></span><div><div className="card-eyebrow">A GENTLE REMINDER</div><h3>Slow is smooth. Smooth is fast.</h3><p>Focus on getting it right. Speed will find its way.</p></div></div>
              <button className="personal-best" onClick={() => { setProgressFilter(configKey(config)); setPage('progress') }}><span className="card-icon"><Icon name="award" size={22} /></span><div><div className="card-eyebrow">BEST WITH THESE SETTINGS</div><h3>{matchingHistory.length ? <>{best} <span>words per minute</span></> : <>Your story starts here</>}</h3><p className="config-description">{configLabel(config)}</p></div><Icon name="arrow" size={19} /></button>
            </section>
          </>}

          {page === 'progress' && <>
            <section className="page-heading"><div><div className="eyebrow"><span /> EVERY SESSION COUNTS</div><h1>Look how far you've come<span>.</span></h1><p>Your last 100 tests, saved right here in this browser. Totals cover retained history only.</p></div></section>
            <div className="progress-controls">
              <label htmlFor="progress-config">Compare matching tests</label>
              <select id="progress-config" value={selectedConfig ? configKey(selectedConfig) : ''} onChange={event => setProgressFilter(event.target.value)} disabled={!records.length}>
                {!records.length && <option value="">Complete a new test to start comparing</option>}
                {records.map(result => result.config && <option key={configKey(result.config)} value={configKey(result.config)}>{configLabel(result.config)}</option>)}
              </select>
            </div>
            <div className="summary-grid"><Summary icon="award" label="Best in selected group" value={Math.max(0, ...filteredHistory.map(result => result.wpm))} unit="wpm" /><Summary icon="keyboard" label="Saved tests" value={history.length} unit="sessions" /><Summary icon="clock" label="Saved practice time" value={Math.round(history.reduce((total, result) => total + result.seconds, 0) / 60)} unit="minutes" /></div>
            <section className="progress-charts" aria-label="Trends for matching tests">
              <ProgressChart title="Speed over time" points={trendHistory.map((result, index) => ({ x: index, y: result.wpm, label: new Date(result.date).toLocaleString() }))} unit="WPM" startLabel="Older" endLabel="Latest" />
              <ProgressChart title="Accuracy over time" points={trendHistory.map((result, index) => ({ x: index, y: result.accuracy, label: new Date(result.date).toLocaleString() }))} unit="%" maximum={100} startLabel="Older" endLabel="Latest" />
            </section>
            <p className="progress-note">Trends show up to 20 recent tests with identical settings. Quotes are compared only with the same quote. Older results without settings stay in history but are excluded from comparisons.</p>
            {!!records.length && <section className="history-card records-card">
              <div className="section-title"><h2>Your personal bests</h2><span>One record per configuration · saved history</span></div>
              <div className="table-scroll"><table><thead><tr><th>Test configuration</th><th>Speed</th><th>Accuracy</th></tr></thead><tbody>
                {records.map(result => result.config && <tr key={configKey(result.config)}><td className="configuration-cell">{configLabel(result.config)}</td><td><strong>{result.wpm}</strong> wpm</td><td>{result.accuracy}%</td></tr>)}
              </tbody></table></div>
            </section>}
            <section className="history-card"><div className="section-title"><h2>Your recent sessions</h2><span>Last 100 tests · this device</span></div>{history.length ? <div className="table-scroll"><table><thead><tr><th>Date</th><th>Configuration</th><th>Speed</th><th>Accuracy</th><th>Duration</th></tr></thead><tbody>{history.map(result => <tr key={result.id}><td>{new Date(result.date).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</td><td className="configuration-cell">{result.config ? configLabel(result.config) : `${result.mode} · original settings unavailable`}</td><td><strong>{result.wpm}</strong> wpm</td><td>{result.accuracy}%</td><td>{Math.round(result.seconds)}s</td></tr>)}</tbody></table></div> : <div className="empty-state"><Icon name="chart" size={36} /><h3>A fresh start looks good on you.</h3><p>Complete your first typing test and watch your progress grow.</p><button className="primary-button" onClick={() => setPage('practice')}>Let's practice <Icon name="arrow" size={17} /></button></div>}</section>
          </>}

          {page === 'guide' && <>
            <section className="page-heading"><div><div className="eyebrow"><span /> BUILD GOOD HABITS</div><h1>Find your keys. Find your flow<span>.</span></h1><p>No shortcuts to better typing. Just a few simple habits.</p></div></section>
            <div className="guide-grid">{[
              ['01', 'Make yourself comfortable', 'Sit upright, relax your shoulders, and keep your feet on the floor. Let your wrists float naturally above the keyboard.'],
              ['02', 'Come back to the home row', 'Rest your left fingers on A S D F and your right fingers on J K L ;. The bumps on F and J help you find your place without looking.'],
              ['03', 'Accuracy before everything', 'Start slowly and aim for clean keystrokes. Read a word ahead, resist looking down, and let your muscle memory grow with practice.'],
              ['04', 'A little, often', 'A few focused minutes each day beat one long session. Take breaks, stretch your hands, and celebrate the small improvements.'],
            ].map(([number, title, text]) => <article className="guide-card" key={number}><span>{number}</span><h2>{title}</h2><p>{text}</p></article>)}</div>
            <div className="guide-cta"><div><h2>Ready to put it into practice?</h2><p>Your next little improvement is one test away.</p></div><button className="primary-button" onClick={() => setPage('practice')}>Start typing <Icon name="arrow" size={18} /></button></div>
          </>}

          <footer className="page-footer"><span>Less noise. More flow.</span><span>typewell <span className="footer-flower">✳</span> A space to get better.</span></footer>
        </div>
      </main>
      <dialog ref={dialogRef} onCancel={closeHelp} onClick={event => { if (event.target === event.currentTarget) closeHelp() }} aria-labelledby="help-title">
        <div className="dialog-content"><button className="dialog-close" onClick={closeHelp} aria-label="Close help"><Icon name="close" /></button><span className="card-icon"><Icon name="keyboard" size={25} /></span><h2 id="help-title">A little help finding your flow.</h2><p>Choose a timed test, a word count, or a quote. Click the text and type what you see. Use Backspace to correct mistakes.</p><dl><div><dt>Restart your test</dt><dd><kbd>esc</kbd></dd></div><div><dt>Move between controls</dt><dd><kbd>tab</kbd></dd></div><div><dt>Start the timer</dt><dd>Type the first character</dd></div></dl><p className="help-note">WPM is correct characters divided by five, per minute. Accuracy includes corrected mistakes. Tests keep running if you leave the practice view. History stays in this browser only; there is no backend or account.</p><button className="primary-button" onClick={closeHelp}>Got it <Icon name="check" size={16} /></button></div>
      </dialog>
    </div>
  )
}

function ThemeControls({ appearance, caretStyle, typingFont, favorites, dailyTheme, favoritesOnly, activeTheme, dark, systemDark,
  onThemeChange, onAppearanceChange, onCaretStyleChange, onTypingFontChange, onFavoritesChange, onDailyThemeChange, onFavoritesOnlyChange, mobile = false,
}: {
  appearance: Appearance
  caretStyle: CaretStyle
  typingFont: TypingFont
  favorites: ThemeId[]
  dailyTheme: boolean
  favoritesOnly: boolean
  activeTheme: ThemeId
  dark: boolean
  systemDark: boolean
  onThemeChange: (value: ThemeId) => void
  onAppearanceChange: (value: Appearance) => void
  onCaretStyleChange: (value: CaretStyle) => void
  onTypingFontChange: (value: TypingFont) => void
  onFavoritesChange: (value: ThemeId[]) => void
  onDailyThemeChange: (value: boolean) => void
  onFavoritesOnlyChange: (value: boolean) => void
  mobile?: boolean
}) {
  const groupedThemes = [...new Set((favoritesOnly ? THEMES.filter(item => favorites.includes(item.id)) : THEMES).map(item => item.group))]
  const detailsRef = useRef<HTMLDetailsElement>(null)

  useEffect(() => {
    const dismissOnOutsideClick = (event: MouseEvent) => {
      const details = detailsRef.current
      if (details?.open && event.target instanceof Node && !details.contains(event.target)) {
        details.open = false
      }
    }
    document.addEventListener('click', dismissOnOutsideClick, true)
    return () => document.removeEventListener('click', dismissOnOutsideClick, true)
  }, [])

  function closeThemes() {
    const details = detailsRef.current
    details?.querySelector('summary')?.focus()
    if (details) details.open = false
  }

  return (
    <details ref={detailsRef} className={`theme-settings ${mobile ? 'mobile-theme-settings' : ''}`}
      onBlur={event => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
          event.currentTarget.open = false
        }
      }}
      onKeyDown={event => {
        if (event.key === 'Escape') {
          event.preventDefault()
          event.stopPropagation()
          closeThemes()
        }
      }}>
      <summary aria-label="Theme and display settings" title="Theme and display settings"><span aria-hidden="true">◉</span>{!mobile && <span>Theme & display</span>}</summary>
      <div className="theme-popover" role="group" aria-label="Theme and display settings">
        <div className="theme-panel-heading">
          <div><strong>Make it yours</strong><span>Changes apply across the whole app.</span></div>
          <button type="button" className="theme-close" aria-label="Close theme settings" onClick={closeThemes}><Icon name="close" size={18} /></button>
        </div>
        <div className="theme-control-block">
          <span className="theme-control-label">Appearance</span>
          <div className="appearance-options" role="group" aria-label="Appearance">
            {(['light', 'dark', 'system'] as const).map(item => <button key={item} type="button" className={appearance === item ? 'selected' : ''} aria-pressed={appearance === item} onClick={() => onAppearanceChange(item)}>{item === 'system' ? 'System' : item[0].toUpperCase() + item.slice(1)}</button>)}
          </div>
          {appearance === 'system' && <span className="theme-system-note">Following your device: {systemDark ? 'Dark' : 'Light'}.</span>}
        </div>
        <div className="theme-list-heading">
          <span className="theme-control-label">Themes <small>{dailyTheme ? `Today: ${THEME_BY_ID.get(activeTheme)?.name}` : ''}</small></span>
          <button type="button" className={`favorite-filter ${favoritesOnly ? 'selected' : ''}`} aria-pressed={favoritesOnly} onClick={() => onFavoritesOnlyChange(!favoritesOnly)}>★ Favorites</button>
        </div>
        {groupedThemes.length ? <div className="theme-list">
          {groupedThemes.map(group => <section className="theme-group" key={group} aria-label={group}>
            <h3>{group}</h3>
            <div className="theme-grid">
              {(favoritesOnly ? THEMES.filter(item => item.group === group && favorites.includes(item.id)) : THEMES.filter(item => item.group === group)).map(item => {
                const previewStyle = getThemeStyle(item.id, dark)
                return <article className={`theme-option ${activeTheme === item.id ? 'chosen' : ''}`} key={item.id} style={previewStyle}>
                  <button type="button" className="theme-choice" aria-label={`Use ${item.name} theme`} aria-pressed={activeTheme === item.id} onClick={() => { onThemeChange(item.id); onDailyThemeChange(false) }}>
                    <span className="theme-swatch" aria-hidden="true"><i /><b /></span>
                    <span className="theme-choice-copy"><strong>{item.name}{item.id === 'classic' ? ' · Default' : ''}</strong><small>{item.description}</small></span>
                    {activeTheme === item.id && <span className="theme-check" aria-label="Selected">✓</span>}
                  </button>
                  <button type="button" className={`theme-favorite ${favorites.includes(item.id) ? 'favorited' : ''}`} aria-label={`${favorites.includes(item.id) ? 'Remove' : 'Add'} ${item.name} ${favorites.includes(item.id) ? 'from' : 'to'} favorites`} aria-pressed={favorites.includes(item.id)} onClick={() => onFavoritesChange(favorites.includes(item.id) ? favorites.filter(id => id !== item.id) : [...favorites, item.id])}>{favorites.includes(item.id) ? '★' : '☆'}</button>
                </article>
              })}
            </div>
          </section>)}
        </div> : <p className="no-favorites">No favorites yet. Tap the star on a theme to save it here.</p>}
        <div className="theme-extra-controls">
          <label className="daily-theme-toggle"><input type="checkbox" checked={dailyTheme} onChange={event => onDailyThemeChange(event.currentTarget.checked)} /><span><strong>Theme of the day</strong><small>Explore a different palette each day.</small></span></label>
          <label className="theme-select"><span>Typing font</span><select value={typingFont} onChange={event => {
            const selected = TYPING_FONTS.find(font => font.id === event.currentTarget.value)
            if (selected) onTypingFontChange(selected.id)
          }}>{TYPING_FONTS.map(font => <option key={font.id} value={font.id}>{font.name}</option>)}</select></label>
          <label className="theme-select"><span>Caret style</span><select value={caretStyle} onChange={event => {
            const selected = event.currentTarget.value
            if (selected === 'line' || selected === 'block' || selected === 'underline') onCaretStyleChange(selected)
          }}><option value="line">Line</option><option value="block">Block</option><option value="underline">Underline</option></select></label>
        </div>
      </div>
    </details>
  )
}

function SoundControls({ enabled, volume, onToggle, onVolumeChange, mobile = false }: {
  enabled: boolean
  volume: number
  onToggle: () => void
  onVolumeChange: (value: number) => void
  mobile?: boolean
}) {
  return (
    <details className={`sound-settings ${mobile ? 'mobile-sound-settings' : ''}`} onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false
    }} onKeyDown={event => {
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        event.currentTarget.open = false
        event.currentTarget.querySelector('summary')?.focus()
      }
    }}>
      <summary aria-label="Sound settings" title={`Typing sound ${enabled && volume > 0 ? `on at ${volume}%` : 'muted'}`}><Icon name={enabled && volume > 0 ? 'volume' : 'muted'} size={18} /></summary>
      <div className="sound-popover" role="group" aria-label="Typing sound settings">
        <div className="sound-popover-heading"><strong>Typing sound</strong><button className={`sound-toggle ${enabled ? 'enabled' : ''}`} onClick={onToggle} aria-label="Typing sound" aria-pressed={enabled}>{enabled ? 'On' : 'Off'}</button></div>
        <div className="volume-label"><span>Volume</span><output>{volume}%{!enabled && ' · muted'}</output></div>
        <div className="volume-controls">
          <button aria-label="Decrease volume" onClick={() => onVolumeChange(Math.max(0, volume - 10))} disabled={volume === 0}>−</button>
          <input type="range" min="0" max="100" step="1" value={volume} aria-label="Typing sound volume" aria-valuetext={`${volume} percent${!enabled ? ', muted' : ''}`} onChange={event => onVolumeChange(event.currentTarget.valueAsNumber)} />
          <button aria-label="Increase volume" onClick={() => onVolumeChange(Math.min(100, volume + 10))} disabled={volume === 100}>+</button>
        </div>
        <p>{volume === 0 ? 'Volume is zero. Increase it to hear key taps.' : enabled ? 'A little rhythm for your keystrokes.' : 'Sound is muted. Turn it on to hear key taps.'}</p>
      </div>
    </details>
  )
}

function Summary({ icon, label, value, unit }: { icon: IconName; label: string; value: number; unit: string }) {
  return <div className="summary-card"><span className="card-icon"><Icon name={icon} /></span><p>{label}</p><strong>{value} <span>{unit}</span></strong></div>
}

export default App
