import type { Page } from 'playwright'
import { type BrowserName, spread } from './browser.ts'
import type { RenderFailure, RenderJob } from './browser/render-page.ts'

// Sizes and pixel densities that put the edges of an icon between two pixels.
const LAYOUTS = [
  { width: 20, height: 20, scale: 1.25 },
  { width: 17.5, height: 17.5, scale: 1 },
  { width: 24, height: 24, scale: 1.5 },
  { width: 33.3, height: 33.3, scale: 2 },
  { width: 72, height: 36, scale: 2 },
  { width: 32, height: 32, scale: 2, overflow: 'visible' },
]
type Layout = (typeof LAYOUTS)[number]

const CELL = 90
const COLUMNS = 14
const PAGE = COLUMNS * CELL

const HTML =
  '<!doctype html><body style="margin:0;color:#c81e5a;background:#7a9e3f">'

/** `main` shares ids between icons, so every cell gets its own. */
const isolate = (svg: string, cell: number) =>
  svg
    .replace(/(\sid=")([^"]+)"/g, `$1$2-${cell}"`)
    .replace(/url\(#([^)]+)\)/g, `url(#$1-${cell})`)
    .replace(/(href="#)([^"]+)"/g, `$1$2-${cell}"`)

const grid = (
  jobs: RenderJob[],
  side: 'reference' | 'candidate',
  { width, height, overflow = 'hidden' }: Layout,
) =>
  jobs
    .map((job, cell) => {
      const row = Math.floor(cell / COLUMNS)
      const left = (cell % COLUMNS) * CELL + 10 + (cell % 4) / 4
      const top = row * CELL + 10 + (Math.floor(cell / 3) % 4) / 4
      const style = `position:absolute;overflow:${overflow};left:${left}px;top:${top}px;width:${width}px;height:${height}px`
      return isolate(job[side], cell).replace('<svg', `<svg style="${style}"`)
    })
    .join('')

const screenshot = async (page: Page, markup: string) => {
  await page.evaluate(async (markup) => {
    document.body.innerHTML = markup
    await new Promise((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(resolve)),
    )
  }, markup)
  return (await page.screenshot()).toString('base64')
}

/** The cells in which two screenshots differ. */
const findDifferences = (page: Page, screenshots: string[], scale: number) =>
  page.evaluate(
    async ({ screenshots, size, columns }) => {
      const [before, after] = await Promise.all(
        screenshots.map(async (data) => {
          const image = new Image()
          image.src = `data:image/png;base64,${data}`
          await image.decode()
          const canvas = document.createElement('canvas')
          canvas.width = image.width
          canvas.height = image.height
          const context = canvas.getContext('2d')!
          context.drawImage(image, 0, 0)
          return context.getImageData(0, 0, image.width, image.height)
        }),
      )
      const { width, data } = before!
      const a = new Uint32Array(data.buffer)
      const b = new Uint32Array(after!.data.buffer)
      const cells = new Set<number>()
      for (let i = 0; i < a.length; i++) {
        if (a[i] === b[i]) continue
        const row = Math.floor(Math.floor(i / width) / size)
        cells.add(row * columns + Math.floor((i % width) / size))
      }
      return [...cells]
    },
    { screenshots, size: CELL * scale, columns: COLUMNS },
  )

const compareGrid = async (page: Page, jobs: RenderJob[], layout: Layout) => {
  const compare = async () => {
    const screenshots = [
      await screenshot(page, grid(jobs, 'reference', layout)),
      await screenshot(page, grid(jobs, 'candidate', layout)),
    ]
    if (screenshots[0] === screenshots[1]) return []
    return findDifferences(page, screenshots, layout.scale)
  }
  const cells = await compare()
  if (!cells.length) return []
  // A screenshot can come too early, so a difference has to show up twice.
  const again = await compare()
  return cells.filter((cell) => again.includes(cell))
}

/**
 * Compares the icons as part of a page. An image always starts on a whole
 * pixel, which hides differences at the edges.
 */
export const compareInline = async (
  browser: BrowserName,
  jobs: RenderJob[],
): Promise<RenderFailure[]> => {
  const failures: RenderFailure[] = []
  for (const layout of LAYOUTS) {
    const { width, height, scale } = layout
    const found = await spread(
      browser,
      { '/index.html': HTML },
      jobs,
      COLUMNS * COLUMNS,
      async (page, chunk) =>
        (await compareGrid(page, chunk, layout)).map((cell) => ({
          name: chunk[cell]!.name,
          problem: `different pixels inline at ${width}x${height} px, ${scale}x`,
        })),
      { viewport: { width: PAGE, height: PAGE }, deviceScaleFactor: scale },
    )
    failures.push(...found)
  }
  return failures
}
