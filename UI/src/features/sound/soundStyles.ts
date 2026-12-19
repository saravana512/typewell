export const SOUND_STYLES = {
  classic: { label: 'Classic (default)', file: 'keyboard-taps-clean.wav', tapSeconds: 0.08 },
  soft: { label: 'Soft (Topre)', file: 'soft-taps.wav', tapSeconds: 0.24 },
  creamy: { label: 'Creamy (linear)', file: 'creamy-taps.wav', tapSeconds: 0.24 },
  tactile: { label: 'Tactile (MX Brown)', file: 'tactile-taps.wav', tapSeconds: 0.24 },
  mechanical: { label: 'Clicky (MX Blue)', file: 'mechanical-taps.wav', tapSeconds: 0.24 },
  typewriter: { label: 'Typewriter', file: 'typewriter-taps.wav', tapSeconds: 0.24 },
} as const

export type SoundStyle = keyof typeof SOUND_STYLES
export const DEFAULT_SOUND_STYLE: SoundStyle = 'classic'
// Six letter takes, then Space, Enter and Backspace/Delete.
export const SOUND_TAP_COUNT = 9

export function isSoundStyle(value: string): value is SoundStyle {
  return Object.prototype.hasOwnProperty.call(SOUND_STYLES, value)
}

export function parseSoundStyle(value: string | null): SoundStyle {
  if (value === null) return DEFAULT_SOUND_STYLE
  if (!isSoundStyle(value)) throw new Error('Invalid saved typing sound style.')
  return value
}
