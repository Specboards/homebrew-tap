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

`Formula/specboards.rb` is the source of truth. There is no second copy in the
main repo, so edit it here.

Its `url` and `sha256` update themselves.
[`bump-formula.yml`](.github/workflows/bump-formula.yml) runs every six hours,
asks npm for the newest `@specboards/cli`, downloads that exact tarball,
computes the checksum from the bytes it just fetched, and commits if anything
moved. So a CLI release reaches `brew install` without anyone touching this
repo.

Two consequences worth knowing:

- **A publish takes up to six hours to show up here.** To skip the wait, run the
  workflow: `gh workflow run bump-formula.yml -R Specboards/homebrew-tap`, or
  the "Run workflow" button on the Actions tab.
- **Nothing in the main repo can write to this one.** The bump is a pull, not a
  push, specifically so the CLI's release workflow does not have to hold a
  credential for this repo next to its npm publish token.

To change anything else about the formula, edit it here and check the result
before pushing. Homebrew will not audit a formula by file path, so point it at a
local clone:

```bash
brew tap specboards/tap /path/to/homebrew-tap
brew audit --strict --online specboards/tap/specboards
brew style specboards/tap/specboards
brew install specboards/tap/specboards && specboards version
brew test specboards
```

## Licence

The CLI and this formula are Apache-2.0 (see `LICENSE`). The Specboards
application itself is AGPL-3.0; the CLI is a deliberate exception so you can
script against Specboards freely.
