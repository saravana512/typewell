# Typewell UI

A frontend-only typing practice website built with React, TypeScript, and Vite.

## Run locally

Use Node.js 20.19+, 22.13+, or 24+ and npm (required by the lint tooling).

```sh
cd UI
npm install
npm run dev
```

Open the local URL printed by Vite.

```sh
npm run build  # Type-check and create the production build in dist/
npm run lint   # Run ESLint
npm test       # Test settings validation and history comparisons (Node test runner)
npm exec playwright install chromium  # Install the browser for end-to-end tests
npm run test:e2e  # Exercise the main user flows in Chromium
npm run preview
```

## Source layout

| Directory                                        | Owns                                                                                    |
| ------------------------------------------------ | --------------------------------------------------------------------------------------- |
| [`src/app`](src/app)                             | App shell, navigation, and persisted practice/display settings                          |
| [`src/features/practice`](src/features/practice) | Test options, passage generation, session state, typing input and caret, and results    |
| [`src/features/progress`](src/features/progress) | Stored history, comparisons, personal bests, and the progress view                      |
| [`src/features/display`](src/features/display)   | Theme palettes, appearance settings, and the theme picker                               |
| [`src/features/sound`](src/features/sound)       | Audio playback, sound preferences, and volume controls                                  |
| [`src/features/guide`](src/features/guide)       | The typing handbook content, page, and responsive styles                                |
| [`src/features/learn`](src/features/learn)       | Interactive touch-typing course, curriculum, finger guidance, and saved lesson progress |
| [`src/shared`](src/shared)                       | Reusable UI (headings, icons, banners, charts) and global styles                        |

Keep feature-specific styles and logic with the feature. The app owns the active
session so switching pages does not interrupt the timer. Shared display
preferences and audio controls are reused in the desktop sidebar and mobile top bar.

## Features

- Timed tests (15, 30, 60, or 120 seconds), word-count tests, and quotes.
- Optional punctuation and numbers for time/word modes.
- Live WPM, accuracy, caret tracking, visual keyboard, and test results.
- The line caret glides Monkeytype-style (100 ms, near-linear ease-in-out) between
  characters, on backspace, and across line wraps, and only blinks when you pause typing.
  The caret realigns on resize or font changes and respects reduced-motion preferences.
- Practice history and personal best stored locally in the browser (last 100 tests).
- Results include a session speed chart, mistyped/correct character counts,
  comparison with up to 10 previous matching tests, and an accuracy-focused next step.
  Start a new test, retry the same text, or open progress directly from results.
  The session chart samples cumulative WPM approximately once per second and at completion.
- Progress includes speed and accuracy charts for up to 20 recent matching tests,
  plus personal bests grouped by mode, duration/word count, punctuation, and numbers.
  Quotes are compared only when their text matches exactly.
- Nineteen full-app color themes with independent Light/Dark/System appearance,
  live theme previews, favorites, and an optional deterministic daily theme.
  Classic Light is the default. Themes: Classic, Matcha, Ocean, Latte, Paper,
  Autumn, Midnight, Nord, Slate, Lavender, Rosewood, Sakura, Sunset, Neon,
  Dracula, Solarized, Monochrome, High Contrast, and Color-safe.
  Close the theme picker with its X button, Escape, or a click outside.
- Typing font (Roboto Mono, JetBrains Mono, or Soft Serif) and caret style
  (line, block, or underline) can be personalized. Color-safe errors use both
  orange and an underline rather than relying on color alone.
- Theme, appearance, font, caret, favorites, mode, duration, word count,
  punctuation, and number preferences are saved locally and restored on reload.
  Existing saved dark-mode preferences migrate to the matching appearance.
  Storage errors are displayed explicitly.
- Responsive layouts, a practical typing handbook with links into relevant lessons, and keyboard-accessible controls.
- A 36-lesson touch-typing course across seven units, from posture and home row
  through numbers, symbols, and fluency. Lessons teach finger placement and
  reach-and-return movements with a color-coded keyboard, hand guide, opposite
  Shift reminders, stop-on-error drills, accuracy-based stars, retryable missed
  keys, a daily weak-key warm-up, and locally saved progress.
- Getting Ready opens with single-screen setup lessons: replay the hand placement
  animation, then try finding the F and J bumps with live key feedback.
- A first-visit guided tour highlights practice options, the visual keyboard,
  display and sound settings, lessons, progress, and the handbook. Replay it
  from **Help & shortcuts → Take the site tour**.
- Course lessons have no timer and unlock in order; learners can explicitly skip
  ahead. A "Don't look" option hides the keyboard, and a gentle stretch reminder
  appears after ten minutes in the course.
- Escape restarts the practice test; Tab moves between controls.
- The typing area focuses automatically when practice opens or test options change.
  Start typing at the blinking caret; the timer waits for your first keystroke.
- The original Classic keyboard sound is enabled by default at 100% volume for new users.
  A dismissible first-visit notice explains that sound is on.
- Open the speaker beside the appearance control to choose **Classic**, **Soft (Topre)**,
  **Creamy (linear)**, **Tactile (MX Brown)**, **Clicky (MX Blue)**, or
  **Typewriter**. Use **Preview** to hear the selected style
  without starting a test. The same menu includes the mute toggle and volume
  controls (0-100%). On mobile, both appearance and sound controls are in the
  top bar. Escape closes the sound panel without restarting the test.

Sound style, mute, and volume preferences are saved in this browser. Existing
mute and volume preferences are respected. Both typing and preview stay silent
when muted or at 0%. Audio begins only after interaction, subject to browser
audio permissions.

Classic uses `public/sounds/keyboard-taps-clean.wav`, a cleaned copy of the
supplied recording. The unchanged original is kept at `public/sounds/keyboard-taps.wav`.
The cleaned version removes sub-70Hz rumble, gently rolls off above 12kHz,
adds a 1.5dB presence boost at 2.8kHz, and uses light transient compression and
per-tap level balancing. Short fades prevent clicks at slice boundaries, with
peaks below -2dBFS. It retains the original 44.1kHz, 16-bit mono format and
does not synthesize or replace the recorded key sounds. The alternative sounds
are real recordings: Mechvibes' Topre, EnjoyPBT Oreo, Cherry MX Brown and
Cherry MX Blue keyboards, and a Smith-Corona typewriter. Each keyboard tap keeps
the full press and release of the key. See the
[sound credits](public/sounds/credits.txt) for sources, edits, and licenses.

Web Audio plays the selected recording per press: 80ms slices for Classic and
240ms slices at the original pitch for the other styles. Letters, Space, Enter,
and Backspace/Delete use different taps. Packs are hosted with the app; the
saved, audible selection preloads without starting playback. Apart from previews,
only practice input triggers sounds; modifier keys, shortcuts, and held-key
repeats do not. Mobile text input
is supported. Turning sound off also stops active taps. Playback/load errors show
a message and switch sound off; enable it again to retry. No audio library or
backend is needed.

The timer starts on the first keystroke and continues when focus leaves the test.
WPM counts correct characters, with five characters per word. Practice aligns
input within each word so an extra or missed letter does not throw off the next
word. Accuracy includes mistyped keys, skipped letters, and mistakes later
corrected. Pasting is disabled.
Changing test options starts a fresh test.

There are no backend calls, authentication, or server-side persistence. `../BE`
is intentionally empty for future backend work. Browser history is device- and
browser-specific and is removed when site storage is cleared. Theme and appearance
preferences are browser-specific as well. Summaries and records cover the retained
100 tests, not lifetime activity. Older saved results remain
visible, but results without configuration metadata are excluded from grouped
records and comparisons because their original options are unknown.
Google Fonts is optional; system fallback fonts work offline.
