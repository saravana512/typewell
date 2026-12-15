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
npm run preview
```

## Features

- Timed tests (15, 30, 60, or 120 seconds), word-count tests, and quotes.
- Optional punctuation and numbers for time/word modes.
- Live WPM, accuracy, caret tracking, visual keyboard, and test results.
- Smooth caret movement while typing and backspacing, including line wraps.
  The caret realigns on resize/font load and respects reduced-motion preferences.
- Practice history and personal best stored locally in the browser (last 100 tests).
- Responsive layouts, light/dark appearance, typing guide, and keyboard-accessible controls.
- Escape restarts the practice test; Tab moves between controls.
- The typing area focuses automatically when practice opens or test options change.
  Start typing at the blinking caret; the timer waits for your first keystroke.
- Recorded keyboard sounds, enabled by default at 100% volume for new users.
  A dismissible first-visit notice explains that sound is on.
- Open the speaker beside the light/dark appearance control to mute/unmute or
  adjust volume with the slider and minus/plus buttons (0-100%). On mobile,
  both appearance and sound controls are in the top bar. Escape closes the sound
  panel without restarting the test.

Mute and volume preferences are saved in this browser. Existing saved mute
preferences are respected. Muting keeps your chosen volume; 0% is silent.
Audio begins only after interaction, subject to browser audio permissions.

Typing sounds use `public/sounds/keyboard-taps-clean.wav`, a cleaned copy of the
supplied recording. The unchanged original is kept at `public/sounds/keyboard-taps.wav`.
The cleaned version removes sub-70Hz rumble, gently rolls off above 12kHz,
adds a 1.5dB presence boost at 2.8kHz, and uses light transient compression and
per-tap level balancing. Short fades prevent clicks at slice boundaries, with
peaks below -2dBFS. It retains the original 44.1kHz, 16-bit mono format and
does not synthesize or replace the recorded key sounds.

Web Audio plays an 80ms slice per press, with different taps for letters, Space,
Enter, and Backspace/Delete. Only practice input triggers sounds; modifier keys,
shortcuts, and held-key repeats do not. Mobile text input is supported. Turning
sound off also stops active taps. Playback/load errors show a message and switch
sound off; enable it again to retry. No audio library or backend is needed.

The timer starts on the first keystroke and continues when focus leaves the test.
WPM counts correct characters, with five characters per word. Accuracy counts all
inserted characters, including mistakes later corrected. Pasting is disabled.
Changing test options starts a fresh test.

There are no backend calls, authentication, or server-side persistence. `../BE`
is intentionally empty for future backend work. Browser history is device- and
browser-specific and is removed when site storage is cleared. Appearance is
session-only. Google Fonts is optional; system fallback fonts work offline.
