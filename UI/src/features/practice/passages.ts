import type { Mode } from './testConfig'

const WORDS = 'the quiet morning brings a little light into every corner of the room take your time and find a rhythm let each word flow from your mind to your hands small steps lead to great things when you show up every day keep going and enjoy the journey there is beauty in the simple act of making something new a warm cup of coffee sits beside an open book while soft rain falls outside our world is full of stories waiting to be told stay curious dream often and make space for what matters most'.split(' ')
const QUOTES = [
  'Almost everything will work again if you unplug it for a few minutes, including you.',
  'You do not have to see the whole staircase, just take the first step.',
  'Great things are done by a series of small things brought together.',
  'The secret of getting ahead is getting started.',
]

export function makePassage(mode: Mode, count: number, punctuation: boolean, numbers: boolean) {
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
