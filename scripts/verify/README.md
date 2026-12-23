# Verify

Compares the packages built from this checkout with a clean build of `origin/main`. Both sides are packed with `npm pack` and unpacked again, so every check reads the files a user would install.

```bash
# once
bun install
bun install --cwd scripts/verify
bun --cwd scripts/verify playwright install   # downloads the browsers

bun verify                  # everything
bun verify size             # package sizes by file type
bun verify bundle           # what one icon adds to an app, with esbuild and Vite
bun verify render           # every icon and variant, pixel by pixel
bun verify ids              # ids shared by several icons
bun verify api              # entry points, export names, types, metadata
bun verify props            # what every static component does with its props
bun verify lookups          # which icon the dynamic components pick
bun verify:self-test        # breaks a build on purpose and expects the checks to fail
```

A failing check exits with code 1. It prints the first 20 differences and writes all of them to `scripts/verify/.build-cache/reports/`. `size` and `bundle` only measure, so they never fail.

`bun shrink-svgs` uses the same pixel comparison to choose how the `core` build may shorten each icon. See "SVG Optimization Details" in the `CLAUDE.md` of the repo.

## Options

- `--candidate <git ref>` checks a commit instead of the working tree.
- `--reference <git ref>` compares with something other than `origin/main`.
- `--browsers chromium,firefox,webkit` picks the browsers for `render`. The default is `chromium`.
- `--icons <list>` renders only these icons. The list is comma-separated, or a file with one icon per line. Use file paths such as `tokens/branded/BTC`, or export names such as `TokenBTC` and `TokenBrandedBTC`.
- `--changed` renders only the icons whose markup differs from the reference.

## What to know

- The first run builds both sides, which takes about two minutes. After that, all checks together take about two minutes. Tarballs stay in `~/.cache/web3icons-verify`, one folder per commit or per state of the working tree, and are safe to delete. Let that build finish before you start a second `bun verify` in the same checkout. A change outside `scripts/verify` triggers a new build of the candidate.
- Builds run in a temporary copy, because the caches in a checkout don't notice changes to the build scripts.
- `render` draws the strings from `core` at 24, 48, 256 and 1024 px, and the React components at 24 and 256 px. It also compares the attributes of the `svg` element. It sets `color`, so a `mono` icon that lost `currentColor` fails.
- `render` also puts the same markup into a page, at sizes, positions and pixel densities that fall between pixels, and compares screenshots. An image always starts on a whole pixel, which hides differences at the edges.
- `render` follows every way to import an icon: the package root, the `svgs` object, the grouped exports, the direct paths and `dynamicIconImports`. It draws identical markup once and reports a difference under every name it has.
- `ids` fails when two different drawings share an id, even if it names the same content in both: if the first icon on a page is hidden, some browsers draw the second one without its gradient. This rule looks at the candidate alone, because `main` fails it. Icons that use one SVG file, such as a testnet and its mainnet, may share ids, but no pair may share more than on `main`.
- `api` ignores source maps in `core`, although the `./svgs/*` exports make them importable. New entry points are listed and don't fail.
- `api` compares the metadata values of every `common` entry point, and the `package.json` fields a bundler or package manager reads.
- `api` accepts a type that is written differently, as long as the old and the new type can be assigned to each other.
- `props` mounts every variant of every static component in Chromium with three sets of props, one after the other. It compares the attributes of the element, the `ref`, a click, and whether the drawing stays the same.
- `lookups` replaces every file in `dist/icons` with a stub that shows its name and props, then renders the dynamic components in Chromium. It compares the server markup, the `ref`, and every state a component goes through, also when its props change. A candidate may skip a state, such as the fallback before an icon has loaded. It may not add one.
- In `bundle`, the entry is what an app loads up front. The first icon is every file the browser asked for until the icon was on the page. React is left out of both.
