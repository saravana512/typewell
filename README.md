# Typewell

Typewell is a local-first typing practice app. It runs entirely in the browser,
with no account or backend required.

## Run locally

Use Node.js 20.19+, 22.13+, or 24+ and npm.

```sh
cd UI
npm ci
npm run dev
```

See the [UI guide](UI/README.md) for features and source organization. `BE` is reserved
for future backend work and is not needed to run the app.

## Run the checks locally

CI uses Node.js 24. After installing dependencies, run these commands from the
repository root:

```sh
bash scripts/check-changes.sh origin/main
npm --prefix UI run lint
npm --prefix UI test
npm --prefix UI exec playwright install chromium
npm --prefix UI run test:e2e
npm --prefix UI run build -- --base /typewell/
```

The first command checks Git whitespace and runs Prettier on added or changed
files that Prettier supports, not on untouched files. Stage new files first so
Git includes them. Omit `origin/main` to check only edits since `HEAD`. To fix a
formatting failure, run `./UI/node_modules/.bin/prettier --write <file>` from the
repository root, replacing `<file>` with the reported path.

The tests cover settings, practice history, lesson progress, passages, and sound
assets. Playwright end-to-end tests exercise practice, settings persistence,
course progression, and the guided tour in Chromium. Install Chromium once with
the command above before running `test:e2e`. The production build also type-checks
the app.

## Deploy to GitHub Pages

In the repository's **Settings → Pages**, choose **GitHub Actions** as the
publishing source. The **Check and deploy to GitHub Pages** workflow runs the
checks above on pull requests targeting `main` and pushes to `main`. Pull
requests validate the merged changes against the PR base and never deploy.
Pushes check changes since the previous branch tip. You can also select
**Run workflow** on the [Actions tab](https://github.com/saravana512/typewell/actions/workflows/deploy-pages.yml)
to check the latest commit against its first parent.

Only a passing run on `main` can upload and deploy the site. The deployment
uses the base path reported by GitHub Pages. The default site URL is
<https://saravana512.github.io/typewell/>; local development still runs at `/`.
