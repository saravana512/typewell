import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { preload } from 'react-dom'
import { DEFAULT_SOUND_STYLE, parseSoundStyle, SOUND_STYLES, SOUND_TAP_COUNT } from './soundStyles'
import type { SoundStyle } from './soundStyles'

const SOUND_STORAGE_KEY = 'typewell.typing-sound.v1'
const VOLUME_STORAGE_KEY = 'typewell.typing-volume.v1'
const STYLE_STORAGE_KEY = 'typewell.typing-sound-style.v1'

function recordingUrl(style: SoundStyle) {
  return `${import.meta.env.BASE_URL}sounds/${SOUND_STYLES[style].file}`
}

async function loadRecording(context: AudioContext, style: SoundStyle): Promise<AudioBuffer> {
  const response = await fetch(recordingUrl(style), { signal: AbortSignal.timeout(10000) })
  if (!response.ok) throw new Error(`Keyboard recording returned ${response.status}.`)
  const recording = await context.decodeAudioData(await response.arrayBuffer())
  if (
    recording.length <
    Math.round(SOUND_TAP_COUNT * SOUND_STYLES[style].tapSeconds * recording.sampleRate)
  ) {
    throw new Error('Keyboard recording is too short.')
  }
  return recording
}

export function useTypingSound(onStorageError: (message: string) => void) {
  const [enabled, setEnabled] = useState(true)
  const [volume, setVolume] = useState(100)
  const [style, setStyle] = useState<SoundStyle>(DEFAULT_SOUND_STYLE)
  const [showNotice, setShowNotice] = useState(false)
  const [soundError, setSoundError] = useState('')
  const audioContext = useRef<AudioContext | null>(null)
  const recordings = useRef(new Map<SoundStyle, Promise<AudioBuffer>>())
  const soundAllowed = useRef(true)
  const volumeLevel = useRef(100)
  const selectedStyle = useRef<SoundStyle>(DEFAULT_SOUND_STYLE)
  const playback = useRef({ active: false, revision: 0 })
  const audioSources = useRef(new Map<AudioBufferSourceNode, { gain: GainNode; level: number }>())

  useEffect(() => {
    const session = playback.current
    session.active = true
    try {
      const savedSound = localStorage.getItem(SOUND_STORAGE_KEY)
      if (savedSound !== null && savedSound !== 'true' && savedSound !== 'false') {
        throw new Error('Invalid saved typing sound preference.')
      }
      soundAllowed.current = savedSound !== 'false'
      setEnabled(soundAllowed.current)
      if (savedSound === null) setShowNotice(true)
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
      selectedStyle.current = parseSoundStyle(localStorage.getItem(STYLE_STORAGE_KEY))
      setStyle(selectedStyle.current)
    } catch (cause) {
      console.error('Could not restore or save typing sound preferences:', cause)
      setSoundError(
        'Your sound preferences could not be loaded or saved. Use the sound controls to try again.',
      )
    }
    if (soundAllowed.current && volumeLevel.current > 0) {
      preload(recordingUrl(selectedStyle.current), { as: 'fetch', crossOrigin: 'anonymous' })
    }
    const sources = audioSources.current
    const cachedRecordings = recordings.current
    return () => {
      session.active = false
      session.revision++
      soundAllowed.current = false
      sources.forEach((_, source) => source.stop())
      sources.clear()
      const context = audioContext.current
      audioContext.current = null
      cachedRecordings.clear()
      if (context && context.state !== 'closed') {
        void context
          .close()
          .catch((cause: unknown) => console.error('Could not close typing audio:', cause))
      }
    }
  }, [])

  function updateEnabled(next: boolean) {
    soundAllowed.current = next
    setEnabled(next)
    setShowNotice(false)
    if (!next) {
      playback.current.revision++
      audioSources.current.forEach((_, source) => source.stop())
      audioSources.current.clear()
    }
    try {
      localStorage.setItem(SOUND_STORAGE_KEY, String(next))
    } catch (cause) {
      console.error('Could not save typing sound preference:', cause)
      onStorageError(
        'Your sound preference could not be saved. It will only apply until you reload.',
      )
    }
  }

  function updateVolume(value: number) {
    volumeLevel.current = value
    setVolume(value)
    if (value === 0) playback.current.revision++
    audioSources.current.forEach(({ gain, level }) => {
      gain.gain.setTargetAtTime((level * value) / 100, gain.context.currentTime, 0.005)
    })
    try {
      localStorage.setItem(VOLUME_STORAGE_KEY, String(value))
    } catch (cause) {
      console.error('Could not save typing volume:', cause)
      onStorageError('Your volume could not be saved. It will only apply until you reload.')
    }
  }

  function updateStyle(next: SoundStyle) {
    if (selectedStyle.current === next) return
    playback.current.revision++
    selectedStyle.current = next
    setStyle(next)
    setSoundError('')
    try {
      localStorage.setItem(STYLE_STORAGE_KEY, next)
    } catch (cause) {
      console.error('Could not save typing sound style:', cause)
      onStorageError('Your sound style could not be saved. It will only apply until you reload.')
    }
    void playSound('prepare')
  }

  function toggleSound() {
    const next = !enabled
    setSoundError('')
    updateEnabled(next)
    if (next) void playSound('prepare')
  }

  async function playSound(phase: 'press' | 'prepare' | 'preview', key = '') {
    if (!soundAllowed.current || volumeLevel.current === 0) return
    if (phase === 'prepare' && !navigator.userActivation?.isActive) return
    const requestedAt = performance.now()
    const requestedStyle = selectedStyle.current
    const session = playback.current
    const revision = session.revision
    const canPlay = () =>
      session.active &&
      soundAllowed.current &&
      volumeLevel.current > 0 &&
      session.revision === revision
    try {
      if (typeof AudioContext !== 'function') throw new Error('Web Audio is not supported.')
      const context = audioContext.current ?? new AudioContext({ latencyHint: 'interactive' })
      audioContext.current = context
      if (context.state === 'suspended') await context.resume()
      if (!canPlay()) return
      if (context.state !== 'running')
        throw new Error('Audio playback is paused or blocked by the browser.')
      const cache = recordings.current
      let pending = cache.get(requestedStyle)
      if (!pending) {
        pending = loadRecording(context, requestedStyle).catch((cause: unknown) => {
          if (cache.get(requestedStyle) === pending) cache.delete(requestedStyle)
          throw cause
        })
        cache.set(requestedStyle, pending)
      }
      const recording = await pending
      if (!canPlay()) return
      // Discard cold-load keystrokes instead of replaying them in a delayed burst.
      if (phase === 'prepare' || (phase === 'press' && performance.now() - requestedAt > 120))
        return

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
        for (const character of key.toLowerCase())
          hash = (hash * 31 + character.charCodeAt(0)) >>> 0
        sampleIndex = hash % 6
        pitch = 0.99 + (hash % 4) * 0.01
      }
      const source = context.createBufferSource()
      const gain = context.createGain()
      source.buffer = recording
      source.playbackRate.value = requestedStyle === 'classic' ? pitch : 1
      const level = sampleIndex >= 6 ? 0.75 : 0.65
      gain.gain.value = (level * volumeLevel.current) / 100
      source.connect(gain)
      gain.connect(context.destination)
      audioSources.current.set(source, { gain, level })
      source.onended = () => {
        source.disconnect()
        gain.disconnect()
        audioSources.current.delete(source)
      }
      const { tapSeconds } = SOUND_STYLES[requestedStyle]
      source.start(context.currentTime, sampleIndex * tapSeconds, tapSeconds)
    } catch (cause) {
      if (!canPlay()) return
      console.error('Could not play typing sound:', cause)
      updateEnabled(false)
      setSoundError(
        'Typing sound is unavailable. Check your browser audio settings, then enable sound to retry.',
      )
    }
  }

  // Stable wrappers let memoized controls skip rerenders on every keystroke.
  const latest = useRef({ toggleSound, updateVolume, updateStyle, playSound })
  useLayoutEffect(() => {
    latest.current = { toggleSound, updateVolume, updateStyle, playSound }
  })
  const controls = useMemo(
    () => ({
      toggleSound: () => latest.current.toggleSound(),
      updateVolume: (value: number) => latest.current.updateVolume(value),
      updateStyle: (next: SoundStyle) => latest.current.updateStyle(next),
      previewSound: () => {
        void latest.current.playSound('preview', 't')
      },
    }),
    [],
  )

  return {
    enabled,
    volume,
    style,
    showNotice,
    soundError,
    dismissNotice: () => setShowNotice(false),
    playSound,
    ...controls,
  }
}
