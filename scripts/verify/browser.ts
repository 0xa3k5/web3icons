import { cpus } from 'node:os'
import * as playwright from 'playwright'
import type { BrowserContextOptions, Page } from 'playwright'

export type BrowserName = 'chromium' | 'firefox' | 'webkit'
export type Files = Record<string, string>

const TYPES: Record<string, string> = {
  html: 'text/html',
  js: 'text/javascript',
}

/** Serves `files` from memory, so no check needs a port. */
export const openPage = async (
  browser: playwright.Browser,
  origin: string,
  files: Files,
  onRequest?: (path: string) => void,
  options?: BrowserContextOptions,
) => {
  const page = await (await browser.newContext(options)).newPage()
  page.on('pageerror', (error) => console.error(error))
  await page.route('**/*', (route) => {
    const { pathname } = new URL(route.request().url())
    const body = files[pathname]
    onRequest?.(pathname)
    return body === undefined
      ? route.fulfill({ status: 404 })
      : route.fulfill({ body, contentType: TYPES[pathname.split('.').pop()!] })
  })
  await page.goto(`${origin}/index.html`)
  return page
}

/** Runs `work` on every item, spread over pages that each have their own process. */
export const spread = async <T, R>(
  browserName: BrowserName,
  files: Files,
  items: T[],
  chunkSize: number,
  work: (page: Page, chunk: T[]) => Promise<R[]>,
  options?: BrowserContextOptions,
): Promise<R[]> => {
  const chunks: T[][] = []
  for (let i = 0; i < items.length; i += chunkSize) {
    chunks.push(items.slice(i, i + chunkSize))
  }
  const results: R[][] = []
  const browser = await playwright[browserName].launch()
  try {
    let next = 0
    const workers = Math.min(Math.floor(cpus().length / 2), chunks.length)
    await Promise.all(
      Array.from({ length: workers }, async (_, worker) => {
        const page = await openPage(
          browser,
          `http://worker-${worker}.test`,
          files,
          undefined,
          options,
        )
        while (next < chunks.length) {
          const index = next++
          results[index] = await work(page, chunks[index]!)
        }
      }),
    )
  } finally {
    await browser.close()
  }
  return results.flat()
}
