import { physicalKey } from './fingers.js'

export type Lesson = {
  id: string
  unit: number
  title: string
  description: string
  newKeys: string[]
  tip: string
  tryText: string
  drillText: string
  wordsText: string
  checkText: string
}

export type Unit = { id: number; title: string; description: string; lessons: Lesson[] }

function lesson(
  unit: number, id: string, title: string, description: string, newKeys: string[],
  tip: string, tryText = '', drillText = '', wordsText = '', checkText = '',
): Lesson {
  return { unit, id, title, description, newKeys, tip, tryText, drillText, wordsText, checkText }
}

export const CURRICULUM: Unit[] = [
  {
    id: 0, title: 'Getting ready', description: 'Set up a comfortable, confident starting position.',
    lessons: [
      lesson(0, 'posture', 'Sit comfortably', 'Set up your body before your hands begin.', [], 'Relax your shoulders, sit tall, keep your feet supported, and let your wrists float naturally above the keyboard.'),
      lesson(0, 'find-home', 'Find the home row', 'Use the small bumps to find your place without looking.', [], 'Feel for the bumps on F and J. Place your left fingers on A S D F and your right fingers on J K L ;.'),
      lesson(0, 'space-bar', 'Meet the space bar', 'Use a thumb for the space between words.', [], 'Keep your fingers resting on the home row. Tap the space bar gently with either thumb, then return to a relaxed position.', '  ', '   ', '  ', '   '),
    ],
  },
  {
    id: 1, title: 'Home row', description: 'Build a steady foundation with the keys under your fingers.',
    lessons: [
      lesson(1, 'home-fj', 'Start with F and J', 'Find the home bumps and learn the two index keys.', ['f', 'j'], 'F: left index finger. J: right index finger. Feel the bumps and return to home.', 'f j f j', 'fff jjj fjf jfj', 'ff fj jf', 'fj jf ff jj'),
      lesson(1, 'home-dk', 'Add D and K', 'Move your middle fingers one key inward.', ['d', 'k'], 'D: left middle finger. K: right middle finger. Reach from F or J, then return.', 'd k d k', 'ddk kkd fdk jkd', 'fjd dkj', 'dk kd ddk kkd'),
      lesson(1, 'home-sl', 'Add S and L', 'Bring in the ring fingers while keeping a light touch.', ['s', 'l'], 'S: left ring finger. L: right ring finger. Reach from A or ;, then return.', 's l s l', 'sls lsl dsl kls', 'sls lsl', 'sl ls sll ssl'),
      lesson(1, 'home-a-semicolon', 'Meet A and semicolon', 'Complete the home row with your pinkies.', ['a', ';'], 'A: left pinky. Semicolon: right pinky. Keep your wrists relaxed.', 'a ; a ;', 'asdf jkl; a;s l;k', 'ask sad', 'a; ;a asdf jkl;'),
      lesson(1, 'home-gh', 'Reach to G and H', 'Your index fingers reach inward, then return home.', ['g', 'h'], 'G: left index finger, reach from F. H: right index finger, reach from J.', 'g h g h', 'fgf jhj gh hg', 'had hag glad', 'gh hg ggh hhh'),
      lesson(1, 'home-words', 'Your first words', 'Join home-row keys into familiar words.', [], 'Read the whole word first. Type gently and return each finger to its home key.', 'a s d f j k l ;', 'asdf jkl; gh gh', 'ask sad lad flash glass hall', 'a sad lad had a glass'),
      lesson(1, 'home-checkpoint', 'Home-row checkpoint', 'Use the whole home row with an even rhythm.', [], 'Accuracy first. Let your fingers return home after each reach.', 'asdf jkl;', 'fjdksla; ghf jkl', 'a glad lad asks', 'a sad lad had a glass'),
    ],
  },
  {
    id: 2, title: 'Top row', description: 'Reach up one row and return to your home keys.',
    lessons: [
      lesson(2, 'top-ei', 'Reach for E and I', 'Your middle fingers reach up from D and K.', ['e', 'i'], 'E: left middle finger, reach up from D. I: right middle finger, reach up from K.', 'e i e i', 'ded iki eik ide', 'did like', 'eek kid'),
      lesson(2, 'top-ru', 'Reach for R and U', 'Your index fingers reach up from F and J.', ['r', 'u'], 'R: left index from F. U: right index from J. Reach, press, return.', 'r u r u', 'frf juj ruf jur', 'fur rude', 'fur rude'),
      lesson(2, 'top-ty', 'Reach for T and Y', 'Stretch your index fingers up and slightly inward.', ['t', 'y'], 'T: left index from F. Y: right index from J. Keep your hands relaxed.', 't y t y', 'ftf jyj ty yt', 'they try', 'they try'),
      lesson(2, 'top-wo', 'Reach for W and O', 'Your ring fingers reach up from S and L.', ['w', 'o'], 'W: left ring from S. O: right ring from L. Return to the home row.', 'w o w o', 'sws lol wol sow', 'slow flow', 'words look'),
      lesson(2, 'top-qp', 'Reach for Q and P', 'Your pinkies reach up to finish the top row.', ['q', 'p'], 'Q: left pinky from A. P: right pinky from ;.', 'q p q p', 'aqa ;p; qap pql', 'quip pop', 'quiet power'),
      lesson(2, 'top-words', 'Words from the top row', 'Blend top-row reaches with keys you already know.', [], 'Look at the next word while you finish the current one.', 'the you write', 'quiet power type your', 'the you write quiet power', 'you write the top words'),
      lesson(2, 'top-checkpoint', 'Top-row checkpoint', 'Mix home-row and top-row reaches.', [], 'Reach, press, return. Let accuracy set the pace.', 'the quiet', 'we type your words', 'the quiet writer', 'you write the words'),
    ],
  },
  {
    id: 3, title: 'Bottom row', description: 'Reach down with a relaxed hand and return home.',
    lessons: [
      lesson(3, 'bottom-vm', 'Reach for V and M', 'Your index fingers curl down from F and J.', ['v', 'm'], 'V: left index from F. M: right index from J.', 'v m v m', 'fvf jmj vm mv', 'vim move', 'move my jam'),
      lesson(3, 'bottom-c-comma', 'Reach for C and comma', 'Your middle fingers curl down from D and K.', ['c', ','], 'C: left middle from D. Comma: right middle from K.', 'c , c ,', 'dcd k,k c,k', 'come,', 'come, come'),
      lesson(3, 'bottom-x-period', 'Reach for X and period', 'Your ring fingers curl down from S and L.', ['x', '.'], 'X: left ring from S. Period: right ring from L.', 'x . x .', 'sxs l.l x.l', 'six. mix.', 'mix it. relax.'),
      lesson(3, 'bottom-z-slash', 'Reach for Z and slash', 'Your pinkies reach down to Z and slash.', ['z', '/'], 'Z: left pinky from A. Slash: right pinky from ;.', 'z / z /', 'aza ;/; z/; /az', 'zoo / zip', 'zip / zoom'),
      lesson(3, 'bottom-bn', 'Reach for B and N', 'Your index fingers reach down and inward.', ['b', 'n'], 'B: left index from F. N: right index from J.', 'b n b n', 'fbf jnj bn nb', 'ban, born', 'brave new day'),
      lesson(3, 'bottom-words', 'Words from every row', 'Use the whole alphabet with a gentle rhythm.', [], 'Read ahead one word. Keep your fingers returning to home.', 'jump brave zebra', 'mix, move, next, cozy', 'jump brave zebra mix', 'a brave zebra can jump'),
      lesson(3, 'bottom-checkpoint', 'Alphabet checkpoint', 'Bring every letter together in short, clear phrases.', [], 'Accuracy matters more than speed. Pause and reset your hands if needed.', 'the quick brown fox', 'jumps over a lazy dog', 'bright minds move quickly', 'the quick brown fox jumps'),
    ],
  },
  {
    id: 4, title: 'Capitals & punctuation', description: 'Use the opposite pinky for Shift and add expressive punctuation.',
    lessons: [
      lesson(4, 'right-shift', 'Capitals with right Shift', 'Use your right pinky for Shift while the left hand types.', ['ShiftRight'], 'For left-hand letters, hold right Shift with your right pinky. Keep your left hand free to type.', 'A S D F', 'A a S s D d F f', 'Ask, Sad, Flash', 'A lad asks a sad dad.'),
      lesson(4, 'left-shift', 'Capitals with left Shift', 'Use your left pinky for Shift while the right hand types.', ['ShiftLeft'], 'For right-hand letters, hold left Shift with your left pinky.', 'J K L U I O', 'J j K k L l U u', 'I Like You', 'I Like your new book.'),
      lesson(4, 'apostrophe', 'Apostrophes', 'Use the right pinky for an apostrophe.', ["'"], "Reach from ; with your right pinky. Keep the apostrophe inside the word.", "don't it's", "I'm we'll you're", "don't it's I'm", "I don't know if it's yours."),
      lesson(4, 'questions-exclamations', 'Questions and exclamations', 'Use Shift with the key that makes ? or !.', ['1'], 'Question mark is Shift + /. Exclamation mark is Shift + 1. Use the opposite pinky for Shift.', '? ! ?', 'why? yes! wow!', 'Can you type?', 'Yes! You can.'),
      lesson(4, 'sentences', 'Write real sentences', 'Mix capitals, spaces, and punctuation naturally.', [], 'Read a little ahead. Use opposite-hand Shift and let punctuation breathe.', 'Hello, world.', 'I can type with care.', "Don't rush; enjoy it!", 'Can you write a clear sentence?'),
    ],
  },
  {
    id: 5, title: 'Numbers & symbols', description: 'Reach to the number row and use Shift for common symbols.',
    lessons: [
      lesson(5, 'numbers-1-5', 'Numbers 1 to 5', 'Your left hand reaches up to the number row.', ['2', '3', '4', '5'], 'Use the matching left-hand finger, then return it to its home key.', '1 2 3 4 5', '12 34 55 4321', '12345', 'I have 5 fingers on each hand.'),
      lesson(5, 'numbers-6-0', 'Numbers 6 to 0', 'Your right hand reaches up to complete the number row.', ['6', '7', '8', '9', '0'], 'Reach with the finger above each key and return home after each press.', '6 7 8 9 0', '67 89 00 09876', '67890', 'My code is 70618.'),
      lesson(5, 'symbols', 'Useful symbols', 'Hold Shift for the symbols above the number keys.', ['@', '#', '$', '%', '&', '(', ')', '-'], 'Use the opposite pinky for Shift: @ is Shift+2, # is Shift+3, and so on.', '@ # $ % & ( ) -', '$5 & 10% #1', 'Email: hello@typewell.com', 'Save 20% and enjoy!'),
    ],
  },
  {
    id: 6, title: 'Fluency', description: 'Build a smooth rhythm and prepare for everyday typing.',
    lessons: [
      lesson(6, 'letter-pairs', 'Common letter pairs', 'Notice familiar patterns: th, er, in, an, re, on.', [], 'Keep a steady rhythm through the pair; avoid pecking at each letter.', 'the there', 'inner dinner another', 'in the morning', 'There is another reason.'),
      lesson(6, 'top-words', 'Everyday words', 'Practice common words without stopping between letters.', [], 'Keep your eyes on the text and let your hands find the keys.', 'the and you', 'that have with this', 'people time about work', 'You have time to do the work.'),
      lesson(6, 'read-ahead', 'Read ahead', 'Let your eyes move to the next word before your fingers finish.', [], 'Try to see one word ahead. If accuracy slips, slow down and reset.', 'A little practice', 'makes each day easier', 'look ahead while you type', 'A little practice makes each day easier.'),
      lesson(6, 'graduation', 'Your typing graduation', 'Celebrate what you have learned and continue in Practice.', [], 'You have built the foundations. Choose a comfortable pace and keep accuracy first.', 'Type with care.', 'Small steps build a strong habit.', 'Ready for your next challenge?', 'I can type with confidence.'),
    ],
  },
]

export const LESSONS = CURRICULUM.flatMap(unit => unit.lessons)
export const LESSON_BY_ID = new Map(LESSONS.map(item => [item.id, item]))

export function lessonText(lesson: Lesson): string[] {
  return [lesson.tryText, lesson.drillText, lesson.wordsText, lesson.checkText].filter(Boolean)
}

export function introducedKeys(): Set<string> {
  const learned = new Set<string>([' '])
  for (const item of LESSONS) {
    item.newKeys.forEach(key => learned.add(key))
    for (const text of lessonText(item)) {
      for (const character of text) {
        const key = physicalKey(character)
        if (!learned.has(key)) {
          throw new Error(`Lesson ${item.id} uses "${character}" (${key}) before it is introduced`)
        }
      }
    }
  }
  return learned
}

export function unitForLesson(lessonId: string): Unit | undefined {
  return CURRICULUM.find(unit => unit.lessons.some(item => item.id === lessonId))
}
