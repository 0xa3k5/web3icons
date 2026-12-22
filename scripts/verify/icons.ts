import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { type Component, findComponents, walk } from './components.ts'
import { entryPoints } from './entry-points.ts'
import type { Install } from './packages.ts'

const VARIANTS = ['default', 'branded', 'mono', 'background']

/** The entry points of one package: the path behind its name, and the file. */
export const subpaths = (install: Install, name: string) => {
  const prefix = `@web3icons/${name}`
  return [...entryPoints(install)]
    .filter(([specifier]) => `${specifier}/`.startsWith(`${prefix}/`))
    .map(
      ([specifier, file]) =>
        [specifier.slice(prefix.length + 1), file] as const,
    )
}

const importAll = async (install: Install, name: string) =>
  Object.fromEntries(
    await Promise.all(
      subpaths(install, name).map(async ([subpath, file]) => [
        subpath,
        await import(file),
      ]),
    ),
  )

/**
 * SVG strings by every way to import them: `tokens/branded/BTC` is the file,
 * `TokenBrandedBTC` and `svgs.tokens.branded.btc` come from the package root.
 */
export const loadSvgs = async (install: Install) => {
  const svgs = new Map<string, string>()
  const modules = await importAll(install, 'core')
  for (const [subpath, module] of Object.entries(modules)) {
    const name = subpath.replace(/^svgs\//, '').replace(/\.svg\.js$/, '')
    walk(module, name, (name, svg) => svgs.set(name, svg as string))
  }
  return svgs
}

/**
 * Markup by every way to import a component, followed by the variant:
 * `TokenBTC mono`, `tokenIcons.TokenBTC mono`, `icons/tokens/TokenBTC mono`
 * and `dynamicIconImports.TokenBTC mono`.
 */
export const loadComponents = async (install: Install) => {
  const components = await findComponents(await importAll(install, 'react'))
  const renderVariants = (Icon: Component) =>
    VARIANTS.map((variant) => {
      const props = variant === 'default' ? {} : { variant }
      return [variant, renderToStaticMarkup(createElement(Icon, props))]
    })
  const rendered = new Map<Component, string[][]>()
  const markup = new Map<string, string>()
  // The icons warn about every variant they don't have.
  const { warn } = console
  console.warn = () => {}
  for (const [name, Icon] of components) {
    if (name === 'BaseIcon') continue
    if (!rendered.has(Icon)) rendered.set(Icon, renderVariants(Icon))
    for (const [variant, html] of rendered.get(Icon)!) {
      if (html) markup.set(`${name} ${variant}`, html)
    }
  }
  console.warn = warn
  return markup
}
