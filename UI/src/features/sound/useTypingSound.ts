import { useEffect, useRef, useState } from 'react'

const SOUND_STORAGE_KEY = 'typewell.typing-sound.v1'
const VOLUME_STORAGE_KEY = 'typewell.typing-volume.v1'

export function useTypingSound(onStorageError: (message: string) => void) {
  const [enabled, setEnabled] = useState(true)
  const [volume, setVolume] = useState(100)
  const [showNotice, setShowNotice] = useState(false)
  const [soundError, setSoundError] = useState('')
  const audioContext = useRef<AudioContext | null>(null)
  const decodedAudio = useRef<Promise<AudioBuffer> | null>(null)
  const soundAllowed = useRef(true)
  const volumeLevel = useRef(100)
  const audioSources = useRef(new Map<AudioBufferSourceNode, { gain: GainNode; level: number }>())
  const mounted = useRef(false)

  useEffect(() => {
    mounted.current = true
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

  function updateEnabled(next: boolean) {
    soundAllowed.current = next
    setEnabled(next)
    setShowNotice(false)
    if (!next) {
      audioSources.current.forEach((_, source) => source.stop())
      audioSources.current.clear()
    }
    try { localStorage.setItem(SOUND_STORAGE_KEY, String(next)) }
    catch (cause) {
      console.error('Could not save typing sound preference:', cause)
      onStorageError('Your sound preference could not be saved. It will only apply until you reload.')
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
      onStorageError('Your volume could not be saved. It will only apply until you reload.')
    }
  }

  function toggleSound() {
    const next = !enabled
    setSoundError('')
    updateEnabled(next)
    if (next) void playSound('prepare')
  }

  async function playSound(phase: 'press' | 'prepare', key = '') {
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
      updateEnabled(false)
      setSoundError('Typing sound is unavailable. Check your browser audio settings, then enable sound to retry.')
    }
  }

  return { enabled, volume, showNotice, soundError, dismissNotice: () => setShowNotice(false), toggleSound, updateVolume, playSound }
}
