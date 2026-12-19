type Match = 'correct' | 'incorrect'
type Run = { text: string; match: Match }
type Step = Run & { omitted?: true }

function compareWord(input: string, target: string, complete: boolean) {
  if (target.startsWith(input) && (!complete || input === target)) {
    const steps: Step[] = input ? [{ text: input, match: 'correct' }] : []
    return { steps, consumed: input.length }
  }

  // Match the current input to the closest prefix; completed words match the whole target.
  const width = target.length + 1
  const costs = new Uint32Array((input.length + 1) * width)
  for (let j = 1; j < width; j++) costs[j] = j
  for (let i = 1; i <= input.length; i++) {
    const row = i * width
    costs[row] = i
    for (let j = 1; j < width; j++) {
      const cell = row + j
      costs[cell] = Math.min(
        costs[cell - width] + 1,
        costs[cell - 1] + 1,
        costs[cell - width - 1] + Number(input[i - 1] !== target[j - 1]),
      )
    }
  }

  const last = input.length * width
  let consumed = complete ? target.length : Math.min(input.length, target.length)
  if (!complete) {
    const lastInput = input[input.length - 1]
    for (let j = 0; j < width; j++) {
      const endsWithMatch = j > 0 && target[j - 1] === lastInput
      const currentEndsWithMatch = consumed > 0 && target[consumed - 1] === lastInput
      if (
        costs[last + j] < costs[last + consumed] ||
        (costs[last + j] === costs[last + consumed] &&
          (endsWithMatch !== currentEndsWithMatch
            ? endsWithMatch
            : Math.abs(input.length - j) < Math.abs(input.length - consumed)))
      ) {
        consumed = j
      }
    }
  }

  const steps: Step[] = []
  let i = input.length
  let j = consumed
  while (i > 0 || j > 0) {
    const cell = i * width + j
    const matches = i > 0 && j > 0 && input[i - 1] === target[j - 1]
    if (i > 0 && j > 0 && costs[cell] === costs[cell - width - 1] + Number(!matches)) {
      steps.push({ text: target[--j], match: matches ? 'correct' : 'incorrect' })
      i--
    } else if (i > 0 && costs[cell] === costs[cell - width] + 1) {
      steps.push({ text: input[--i], match: 'incorrect' })
    } else {
      steps.push({ text: target[--j], match: 'incorrect', omitted: true })
    }
  }
  return { steps: steps.reverse(), consumed }
}

export function alignPassage(input: string, passage: string) {
  const runs: Run[] = []
  let correct = 0
  let errors = 0
  let omitted = 0
  let cursor = 0
  let completedWords = 0

  function add({ text, match, omitted: skipped }: Step) {
    if (match === 'correct') correct += text.length
    else errors += text.length
    if (skipped) omitted += text.length
    const last = runs[runs.length - 1]
    if (last?.match === match) last.text += text
    else runs.push({ text, match })
  }

  const words = input.split(' ')
  for (const [index, word] of words.entries()) {
    if (cursor === passage.length) break
    const complete = index < words.length - 1
    if (!word && complete) {
      add({ text: ' ', match: 'incorrect' })
      continue
    }
    const nextSpace = passage.indexOf(' ', cursor)
    const end = nextSpace < 0 ? passage.length : nextSpace
    const { steps, consumed } = compareWord(word, passage.slice(cursor, end), complete)
    steps.forEach(add)
    cursor += consumed
    if (cursor === passage.length) completedWords++
    else if (complete) {
      add({ text: ' ', match: 'correct' })
      cursor++
      completedWords++
    }
  }
  return { runs, correct, errors, omitted, cursor, completedWords }
}
