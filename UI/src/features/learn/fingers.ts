export type FingerId =
  | 'left-pinky' | 'left-ring' | 'left-middle' | 'left-index'
  | 'right-index' | 'right-middle' | 'right-ring' | 'right-pinky' | 'thumbs'

export type Finger = {
  id: FingerId
  label: string
  color: string
}

export const FINGERS: Record<FingerId, Finger> = {
  'left-pinky': { id: 'left-pinky', label: 'Left pinky', color: '#9b72cf' },
  'left-ring': { id: 'left-ring', label: 'Left ring finger', color: '#5285d8' },
  'left-middle': { id: 'left-middle', label: 'Left middle finger', color: '#35a99d' },
  'left-index': { id: 'left-index', label: 'Left index finger', color: '#58a86a' },
  'right-index': { id: 'right-index', label: 'Right index finger', color: '#c19c2e' },
  'right-middle': { id: 'right-middle', label: 'Right middle finger', color: '#dc8542' },
  'right-ring': { id: 'right-ring', label: 'Right ring finger', color: '#d66c9a' },
  'right-pinky': { id: 'right-pinky', label: 'Right pinky', color: '#d65b57' },
  thumbs: { id: 'thumbs', label: 'Thumb', color: '#84919a' },
}

const KEY_FINGERS: Record<string, FingerId> = {
  '`': 'left-pinky', '1': 'left-pinky', q: 'left-pinky', a: 'left-pinky', z: 'left-pinky',
  '2': 'left-ring', w: 'left-ring', s: 'left-ring', x: 'left-ring',
  '3': 'left-middle', e: 'left-middle', d: 'left-middle', c: 'left-middle',
  '4': 'left-index', '5': 'left-index', r: 'left-index', t: 'left-index', f: 'left-index', g: 'left-index', v: 'left-index', b: 'left-index',
  '6': 'right-index', '7': 'right-index', y: 'right-index', u: 'right-index', h: 'right-index', j: 'right-index', n: 'right-index', m: 'right-index',
  '8': 'right-middle', i: 'right-middle', k: 'right-middle', ',': 'right-middle',
  '9': 'right-ring', o: 'right-ring', l: 'right-ring', '.': 'right-ring',
  '0': 'right-pinky', '-': 'right-pinky', '=': 'right-pinky', p: 'right-pinky', '[': 'right-pinky', ']': 'right-pinky',
  '\\': 'right-pinky', ';': 'right-pinky', "'": 'right-pinky', '/': 'right-pinky',
  Tab: 'left-pinky', CapsLock: 'left-pinky', ShiftLeft: 'left-pinky',
  ShiftRight: 'right-pinky', Enter: 'right-pinky', Backspace: 'right-pinky',
  Space: 'thumbs', ' ': 'thumbs',
}

const REACH_FROM: Record<string, string> = {
  e: 'd', i: 'k', r: 'f', u: 'j', t: 'f', y: 'j', w: 's', o: 'l', q: 'a', p: ';',
  v: 'f', m: 'j', c: 'd', ',': 'k', x: 's', '.': 'l', z: 'a', '/': ';', b: 'f', n: 'j',
  '1': 'a', '2': 's', '3': 'd', '4': 'f', '5': 'f', '6': 'j', '7': 'j', '8': 'k', '9': 'l', '0': ';',
}

export function physicalKey(character: string): string {
  if (character.length !== 1) return character
  const shifted: Record<string, string> = {
    '!': '1', '@': '2', '#': '3', $: '4', '%': '5', '^': '6', '&': '7',
    '*': '8', '(': '9', ')': '0', _: '-', '+': '=', '{': '[', '}': ']',
    '|': '\\', ':': ';', '"': "'", '<': ',', '>': '.', '?': '/',
  }
  return shifted[character] ?? character.toLowerCase()
}

export function fingerForKey(key: string): Finger {
  const fingerId = KEY_FINGERS[physicalKey(key)]
  if (!fingerId) throw new Error(`No finger is mapped to key "${key}"`)
  return FINGERS[fingerId]
}

export function homeKeyFor(key: string): string {
  const normalized = physicalKey(key)
  return REACH_FROM[normalized] ?? ({
    'left-pinky': 'a', 'left-ring': 's', 'left-middle': 'd', 'left-index': 'f',
    'right-index': 'j', 'right-middle': 'k', 'right-ring': 'l', 'right-pinky': ';', thumbs: ' ',
  }[fingerForKey(normalized).id])
}

export function fingerHint(character: string): string {
  const key = physicalKey(character)
  const finger = fingerForKey(key)
  const home = homeKeyFor(key)
  if (key === ' ') return 'Space: press gently with either thumb.'
  const reach = home === key ? 'Return here after the press.' : `Reach from ${home.toUpperCase()}, then return.`
  const shift = character !== character.toLowerCase() || '!@#$%^&*()_+{}|:"<>?'.includes(character)
    ? ` Hold Shift with your ${finger.id.startsWith('left-') ? 'right' : 'left'} pinky.`
    : ''
  return `${character}: ${finger.label}. ${reach}${shift}`
}

export function allMappedKeys(): string[] {
  return Object.keys(KEY_FINGERS)
}
