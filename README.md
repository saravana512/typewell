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

Run `npm run lint`, `npm test`, and `npm run build` from `UI` before submitting changes.
See the [UI guide](UI/README.md) for features and source organization. `BE` is reserved
for future backend work and is not needed to run the app.

## Deploy to GitHub Pages

In the repository's **Settings → Pages**, choose **GitHub Actions** as the
publishing source. The **Deploy to GitHub Pages** workflow runs on pushes to
`main`. For the first deploy, you can also select **Run workflow** on the
[Actions tab](https://github.com/saravana512/typewell/actions/workflows/deploy-pages.yml).

The workflow builds `UI` with the base path reported by GitHub Pages. The
default site URL is <https://saravana512.github.io/typewell/>; local development
still runs at `/`.