import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { parseSoundStyle, SOUND_STYLES, SOUND_TAP_COUNT } from '../.test-build/features/sound/soundStyles.js'

test('existing users without a style keep Classic; saved styles restore and invalid values are rejected', () => {
  assert.equal(parseSoundStyle(null), 'classic')
  assert.equal(parseSoundStyle('mechanical'), 'mechanical')
  for (const invalid of ['', 'unknown', 'constructor']) assert.throws(() => parseSoundStyle(invalid), /sound style/)
})

test('recorded packs have distinct, level-matched taps with a quick attack and clean boundaries', () => {
  for (const style of Object.keys(SOUND_STYLES).filter(style => style !== 'classic')) {
    const { file, tapSeconds } = SOUND_STYLES[style]
    const recording = readFileSync(new URL(`../public/sounds/${file}`, import.meta.url))
    assert.equal(recording.toString('ascii', 8, 16), 'WAVEfmt ')
    assert.equal(recording.readUInt16LE(20), 1, `${file} must use PCM`)
    assert.equal(recording.readUInt16LE(22), 1, `${file} must be mono`)
    assert.equal(recording.readUInt16LE(34), 16)
    assert.equal(recording.toString('ascii', 36, 40), 'data')
    const rate = recording.readUInt32LE(24)
    const framesPerTap = Math.round(rate * tapSeconds)
    const bytesPerTap = framesPerTap * 2
    assert.equal(recording.length - 44, SOUND_TAP_COUNT * bytesPerTap)
    const takes = new Set()
    for (let index = 0; index < SOUND_TAP_COUNT; index++) {
      const pcm = recording.subarray(44 + index * bytesPerTap, 44 + (index + 1) * bytesPerTap)
      const tap = Array.from({ length: framesPerTap }, (_, frame) => pcm.readInt16LE(2 * frame) / 32768)
      const peak = Math.max(...tap.map(Math.abs))
      const attack = tap.findIndex(value => Math.abs(value) >= 0.03)
      const rms = Math.sqrt(tap.reduce((sum, value) => sum + value ** 2, 0) / (0.08 * rate))
      assert.ok(peak < 0.8 && rms > 0.03 && rms < 0.08, `${style} tap ${index} level`)
      assert.ok(attack >= 0 && attack / rate < 0.005, `${style} tap ${index} has audible lead-in`)
      assert.equal(Math.abs(tap[0]) + Math.abs(tap.at(-1)), 0, `${style} tap ${index} boundary`)
      takes.add(pcm.toString('base64'))
    }
    assert.equal(takes.size, SOUND_TAP_COUNT, `${style} repeats a take`)
  }
})
