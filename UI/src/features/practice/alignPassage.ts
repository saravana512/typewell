type Match = 'correct' | 'incorrect'
type Run = { text: string; match: Match }

const MATCH = 0
const SUBSTITUTE = 1
const INSERT = 2
const OMIT = 3

function compareWord(input: string, target: string, complete: boolean) {
  if (target.startsWith(input) && (!complete || input === target)) {
    return { ops: null, consumed: input.length }
  }

  // Match the current input to the closest prefix; completed words match the whole target.
  // Each cell stores edits * base + extra keys, so equally short alignments prefer
  // pairing typed keys with passage letters over extra and skipped keys.
  const base = input.length + 1
  const width = target.length + 1
  const costs = new Uint32Array((input.length + 1) * width)
  for (let j = 1; j < width; j++) costs[j] = j * base
  for (let i = 1; i <= input.length; i++) {
    const row = i * width
    costs[row] = i * (base + 1)
    for (let j = 1; j < width; j++) {
      const cell = row + j
      costs[cell] = Math.min(
        costs[cell - width] + base + 1,
        costs[cell - 1] + base,
        costs[cell - width - 1] + (input[i - 1] === target[j - 1] ? 0 : base),
      )
    }
  }

  const last = input.length * width
  const edits = (j: number) => Math.floor(costs[last + j] / base)
  let consumed = complete ? target.length : Math.min(input.length, target.length)
  if (!complete) {
    const lastInput = input[input.length - 1]
    for (let j = 0; j < width; j++) {
      const endsWithMatch = j > 0 && target[j - 1] === lastInput
      const currentEndsWithMatch = consumed > 0 && target[consumed - 1] === lastInput
      if (
        edits(j) < edits(consumed) ||
        (edits(j) === edits(consumed) &&
          (endsWithMatch !== currentEndsWithMatch
            ? endsWithMatch
            : Math.abs(input.length - j) < Math.abs(input.length - consumed)))
      ) {
        consumed = j
      }
    }
  }

  // Walk back from the end, recording operations last to first. Taking extra and
  // skipped keys first places them as late as possible: where they were typed.
  const ops: number[] = []
  let i = input.length
  let j = consumed
  while (i > 0 || j > 0) {
    const cell = i * width + j
    if (i > 0 && costs[cell - width] + base + 1 === costs[cell]) {
      ops.push(INSERT)
      i--
    } else if (j > 0 && costs[cell - 1] + base === costs[cell]) {
      ops.push(OMIT)
      j--
    } else {
      ops.push(input[i - 1] === target[j - 1] ? MATCH : SUBSTITUTE)
      i--
      j--
    }
  }
  return { ops, consumed }
}

export function alignPassage(input: string, passage: string) {
  const runs: Run[] = []
  let correct = 0
  let errors = 0
  let omitted = 0
  let cursor = 0
  let completedWords = 0
  let runStart = 0
  let runMatch: Match = 'correct'
  // Extra keys are never drawn; they mark the passage character expected when they were typed.
  let extraKeys = false

  function show(match: Match, count = 1) {
    if (count === 0) return
    if (extraKeys) {
      extraKeys = false
      show('incorrect')
      if (--count === 0) return
    }
    if (match !== runMatch) {
      if (cursor > runStart) runs.push({ text: passage.slice(runStart, cursor), match: runMatch })
      runStart = cursor
      runMatch = match
    }
    cursor += count
  }

  const words = input.split(' ')
  for (let index = 0; index < words.length && cursor < passage.length; index++) {
    const word = words[index]
    const complete = index < words.length - 1
    if (!word && complete) {
      errors++
      extraKeys = true
      continue
    }
    const nextSpace = passage.indexOf(' ', cursor)
    const end = nextSpace < 0 ? passage.length : nextSpace
    const { ops, consumed } = compareWord(word, passage.slice(cursor, end), complete)
    if (!ops) {
      correct += consumed
      show('correct', consumed)
    } else {
      for (let k = ops.length - 1; k >= 0; k--) {
        const op = ops[k]
        if (op === INSERT) {
          errors++
          extraKeys = true
        } else if (op === MATCH) {
          correct++
          show('correct')
        } else {
          errors++
          if (op === OMIT) omitted++
          show('incorrect')
        }
      }
    }
    if (cursor === passage.length) completedWords++
    else if (complete) {
      correct++
      show('correct')
      completedWords++
    }
  }
  if (cursor > runStart) runs.push({ text: passage.slice(runStart, cursor), match: runMatch })
  return {
    runs,
    correct,
    errors,
    omitted,
    cursor,
    completedWords,
    cursorError: extraKeys && cursor < passage.length,
  }
}
