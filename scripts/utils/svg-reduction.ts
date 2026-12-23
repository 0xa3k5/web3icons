import { type CustomPlugin, optimize, type XastElement } from 'svgo'

const hasClipPath = (node: XastElement): boolean =>
  node.name === 'clipPath' ||
  node.children.some((child) => child.type === 'element' && hasClipPath(child))

/**
 * Only the outline of a clip path counts, and only there `clip-rule` does.
 * Children inherit `clip-rule`, and `<use>` can draw a shape with an id both
 * inside a clip path and outside it, so those elements keep their attributes.
 */
const cleanClipPaths: CustomPlugin = {
  name: 'cleanClipPaths',
  fn: () => ({
    element: {
      enter: (node, parent) => {
        const { attributes } = node
        if (attributes.id && node.name !== 'clipPath') return
        if (parent.type === 'element' && parent.name === 'clipPath') {
          delete attributes.fill
        } else if (!hasClipPath(node)) {
          delete attributes['clip-rule']
        }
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
