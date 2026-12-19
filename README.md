# Typewell

Typewell is a free, local-first typing practice app. Practice in your browser,
build touch-typing skills with guided lessons, and track your progress without
creating an account.

**Try it:** [saravana512.github.io/typewell](https://saravana512.github.io/typewell/)

## What you can do

- Practice with timed tests, word-count tests, or inspirational quotes.
- Track live speed and accuracy, see the next key on a visual keyboard, and
  review results and personal bests.
- Follow a 36-lesson touch-typing course with finger guidance, accuracy-based
  stars, and practice for keys you miss.
- Personalize the app with 19 color themes, light or dark appearance, typing
  fonts, caret styles, and recorded typing sounds.
- Use the typing handbook and interactive tour for tips and help getting started.

See the [full UI guide](UI/README.md) for feature details and source organization.

## Run locally

Requirements: Node.js 20.19+, 22.13+, or 24+; npm.

```sh
git clone https://github.com/saravana512/typewell.git
cd typewell/UI
npm ci
npm run dev
```

Open the local URL printed by Vite. The app works at the root URL in development;
the GitHub Pages deployment uses `/typewell/`.

## Available commands

Run these from the `UI` directory:

| Command                                | Purpose                                                                                  |
| -------------------------------------- | ---------------------------------------------------------------------------------------- |
| `npm run dev`                          | Start the local development server.                                                      |
| `npm run build`                        | Type-check the app and create a production build in `dist/`.                             |
| `npm run lint`                         | Check TypeScript source with ESLint.                                                     |
| `npm test`                             | Run unit tests for settings, practice logic, history, lessons, themes, and sound assets. |
| `npm exec playwright install chromium` | Install Chromium for browser tests (once per machine).                                   |
| `npm run test:e2e`                     | Run the main user-flow tests in Chromium.                                                |
| `npm run preview`                      | Preview the production build locally.                                                    |

For the Pages-style build from the repository root:

```sh
npm --prefix UI run build -- --base /typewell/
```

## Tests and checks

The GitHub Actions workflow runs formatting and Git whitespace checks, ESLint,
unit tests, Chromium end-to-end tests, and the production build. Pull requests
targeting `main` run checks but do not deploy. A push to `main` deploys to Pages
only after all checks pass.

To run the checks locally from the repository root:

```sh
bash scripts/check-changes.sh origin/main
npm --prefix UI run lint
npm --prefix UI test
npm --prefix UI exec playwright install chromium
npm --prefix UI run test:e2e
npm --prefix UI run build -- --base /typewell/
```

The formatting check applies to changed files that Prettier supports; stage new
files so Git includes them in the changed-file check. See the [CI workflow](.github/workflows/deploy-pages.yml).

## Performance

The production build uses Vite's tree shaking and minification. The practice
screen loads immediately; lessons, the handbook, progress, and result charts
load on demand. Practice text uses a single text node for the untouched part
of the passage and groups adjacent highlights to keep the page lightweight.

## Privacy and saved progress

Typewell has no account system or application backend. Practice history, lesson
progress, and preferences are saved in browser storage on the device you use.
They are not synced between browsers or devices and may be removed when browser
site data is cleared. Google Fonts is optional; system fonts are used as a
fallback.

## Sound credits

The additional keyboard and typewriter recordings are credited in
[`UI/public/sounds/credits.txt`](UI/public/sounds/credits.txt). The sound menu
also links to these attributions and license details.

## Project layout

| Path                                     | Contents                                                            |
| ---------------------------------------- | ------------------------------------------------------------------- |
| [`UI/src/app`](UI/src/app)               | App shell, navigation, and settings.                                |
| [`UI/src/features`](UI/src/features)     | Practice, learning, progress, themes, sound, and handbook.          |
| [`UI/src/shared`](UI/src/shared)         | Reusable UI components and shared styles.                           |
| [`UI/tests`](UI/tests)                   | Unit and browser end-to-end tests.                                  |
| [`.github/workflows`](.github/workflows) | CI checks and GitHub Pages deployment.                              |
| [`BE`](BE)                               | Reserved for possible future backend work; not required by the app. |

## Deploy to GitHub Pages

In the repository settings, choose **Settings → Pages → Build and deployment →
GitHub Actions**. The [Check and deploy to GitHub Pages workflow](.github/workflows/deploy-pages.yml)
builds the `UI` app with the base path reported by Pages. The deployed site is
<https://saravana512.github.io/typewell/>.

## Contact

**Maintainer:** Saravana

For questions, bug reports, or feature ideas, please
[open a GitHub Issue](https://github.com/saravana512/typewell/issues). Avoid
posting private or sensitive information in public issues.
