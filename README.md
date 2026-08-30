# Specboards Homebrew tap

The Homebrew tap for the [Specboards](https://specboards.ai) CLI.

## Install

```bash
brew install specboards/tap/specboards
specboards help
```

`brew install` taps this repo for you, so there is no separate `brew tap` step.

## What you get

`specboards` manages your Specboards work items (status, assignment, and GitHub
links) from the terminal, against the same `/api/v1` surface the web app uses.
Authenticate once with `specboards auth`, then `specboards whoami` to check it.

The formula installs the published
[`@specboards/cli`](https://www.npmjs.com/package/@specboards/cli) npm tarball
and depends on `node`. If you would rather not go through Homebrew:

```bash
npx @specboards/cli whoami     # run without installing
npm install -g @specboards/cli # or install globally
```

## Upgrading

```bash
brew update && brew upgrade specboards
```

## Maintainers

`Formula/specboards.rb` is a copy, not the source. Edit
`packaging/homebrew/specboards.rb` in
[Specboards/Specboards](https://github.com/Specboards/Specboards) and copy it
here on each release; that directory's `README.md` has the steps for bumping
`url` and `sha256`.

## Licence

The CLI and this formula are Apache-2.0 (see `LICENSE`). The Specboards
application itself is AGPL-3.0; the CLI is a deliberate exception so you can
script against Specboards freely.
