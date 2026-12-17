export type GuideSection = {
  id: string
  number: string
  title: string
  summary: string
  points: string[]
  lessonId: string
  lessonLabel: string
  visual: 'posture' | 'home' | 'reach' | 'shift' | 'accuracy' | 'routine' | 'mistakes' | 'breaks'
}

export const GUIDE_SECTIONS: GuideSection[] = [
  {
    id: 'setup', number: '01', title: 'Set yourself up comfortably',
    summary: 'A relaxed body makes it easier to type accurately and practise for longer.',
    points: [
      'Sit back with your shoulders relaxed and feet supported.',
      'Keep elbows comfortably bent and wrists light, not pressed into the desk.',
      'Place the screen around eye level so your head can stay upright.',
    ],
    lessonId: 'posture', lessonLabel: 'Learn your starting position', visual: 'posture',
  },
  {
    id: 'home-row', number: '02', title: 'Find the home row',
    summary: 'Home row is your home base. Return your fingers here after reaching for another key.',
    points: [
      'Left hand: A, S, D, F. Right hand: J, K, L, semicolon.',
      'Feel the small bumps on F and J to find your position without looking.',
      'Rest your thumbs near the space bar.',
    ],
    lessonId: 'home-fj', lessonLabel: 'Practise F and J', visual: 'home',
  },
  {
    id: 'reach', number: '03', title: 'Reach, press, return',
    summary: 'Each finger has a home key and a small set of keys to reach. Move from the finger, not the whole hand.',
    points: [
      'Lift only the finger you need and reach for its assigned key.',
      'Press lightly, then bring that finger back to its home position.',
      'Use the visual keyboard and finger hint when a reach feels unfamiliar.',
    ],
    lessonId: 'top-ei', lessonLabel: 'Practise E and I reaches', visual: 'reach',
  },
  {
    id: 'shift', number: '04', title: 'Use the opposite Shift',
    summary: 'For a capital letter, hold Shift with the pinky on the other hand.',
    points: [
      'Left-hand letter? Hold right Shift with your right pinky.',
      'Right-hand letter? Hold left Shift with your left pinky.',
      'For ? and !, use the same opposite-hand Shift rule.',
    ],
    lessonId: 'right-shift', lessonLabel: 'Practise capital letters', visual: 'shift',
  },
  {
    id: 'accuracy', number: '05', title: 'Choose accuracy before speed',
    summary: 'A calm, correct rhythm builds reliable muscle memory. Speed tends to follow.',
    points: [
      'Look at the text, not your hands. Slow down when you start guessing.',
      'Correct mistakes instead of rushing past them.',
      'In lessons, aim for at least 95% accuracy before moving on.',
    ],
    lessonId: 'home-checkpoint', lessonLabel: 'Try a home-row checkpoint', visual: 'accuracy',
  },
  {
    id: 'routine', number: '06', title: 'Keep practice small and regular',
    summary: 'A short, repeatable routine is easier to keep than a long session.',
    points: [
      'Warm up with a few easy keys or a daily review.',
      'Spend a few focused minutes on one new lesson.',
      'Finish with a short practice test and notice one thing that improved.',
    ],
    lessonId: 'letter-pairs', lessonLabel: 'Build a smoother rhythm', visual: 'routine',
  },
  {
    id: 'mistakes', number: '07', title: 'Avoid common habits that slow you down',
    summary: 'Small technique adjustments can make practice feel more comfortable.',
    points: [
      'Try not to look down after every key; use the F and J bumps to reset.',
      'Avoid using one finger for every key. Follow the finger colors instead.',
      'Keep your hands soft and avoid striking keys harder than needed.',
    ],
    lessonId: 'home-checkpoint', lessonLabel: 'Review your finger placement', visual: 'mistakes',
  },
  {
    id: 'breaks', number: '08', title: 'Take breaks and listen to your hands',
    summary: 'Typing should feel comfortable. A pause is part of good practice.',
    points: [
      'After a focused session, relax your hands and look away from the screen.',
      'Gently open and close your hands; do not force a stretch.',
      'Stop if you feel pain or persistent discomfort.',
    ],
    lessonId: 'find-home', lessonLabel: 'Reset at the home row', visual: 'breaks',
  },
]
