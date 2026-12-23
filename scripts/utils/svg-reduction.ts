import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import * as path from 'node:path'
import { type CustomPlugin, optimize } from 'svgo'

export const REDUCED_SVGS_PATH = path.join(
  import.meta.dirname,
  '../build-scripts/core/reduced-svgs.json',
)

/** Only the outline of a clip path counts, and only there `clip-rule` does. */
const cleanClipPaths: CustomPlugin = {
  name: 'cleanClipPaths',
  fn: () => ({
    element: {
      enter: ({ attributes }, parent) => {
        const inClipPath =
          parent.type === 'element' && parent.name === 'clipPath'
        delete attributes[inClipPath ? 'fill' : 'clip-rule']
      },
    },
  }),
}

/** Lets shapes with identical gradients use the first of them. */
const shareGradients: CustomPlugin = {
  name: 'shareGradients',
  fn: () => {
    const idByContent = new Map<string, string>()
    const replacements = new Map<string, string>()
    const painted: Record<string, string>[] = []
    return {
      element: {
        enter: ({ name, attributes, children }) => {
          painted.push(attributes)
          if (!name.endsWith('Gradient')) return
          const { id, ...rest } = attributes
          const content = JSON.stringify([name, rest, children])
          if (!idByContent.has(content)) idByContent.set(content, id!)
          replacements.set(`url(#${id})`, `url(#${idByContent.get(content)})`)
        },
      },
      root: {
        exit: () => {
          for (const attributes of painted) {
            for (const name of ['fill', 'stroke']) {
              const shared = replacements.get(attributes[name] ?? '')
              if (shared) attributes[name] = shared
            }
          }
        },
      },
    }
  },
}

/** Takes the output of `optimizeSvg`. */
export const reduceSvg = (svg: string) =>
  optimize(svg, {
    multipass: true,
    plugins: [
      cleanClipPaths,
      shareGradients,
      // These drop the gradients that nothing uses any more.
      { name: 'cleanupIds', params: { minify: false } },
      'removeUselessDefs',
    ],
  }).data

export const hashSvg = (raw: string) =>
  createHash('sha1').update(raw).digest('hex').slice(0, 8)

/**
 * The icons that `bun shrink-svgs` compared, such as `tokens/branded/BTC`, with
 * a hash of the raw SVG. An icon with another raw SVG has to be compared again.
 */
export const loadReducedSvgs = (): Record<string, string> =>
  JSON.parse(readFileSync(REDUCED_SVGS_PATH, 'utf8'))
