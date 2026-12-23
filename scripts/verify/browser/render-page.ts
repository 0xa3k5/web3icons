export interface RenderJob {
  name: string
  /** React markup is HTML. The strings in `core` have to be valid XML. */
  type: 'text/html' | 'image/svg+xml'
  reference: string
  candidate: string
  sizes: number[]
}

export interface RenderFailure {
  name: string
  size?: number
  problem: string
}

// `currentColor` resolves to this. Black would hide an icon that lost it.
const COLOR = '#c81e5a'

const canvas = document.createElement('canvas')
const context = canvas.getContext('2d', { willReadFrequently: true })!

const parse = (markup: string, type: RenderJob['type']) => {
  const svg = new DOMParser().parseFromString(markup, type).querySelector('svg')
  if (!svg || svg.querySelector('parsererror')) throw new Error('invalid SVG')
  return svg as SVGSVGElement
}

const attributes = (svg: SVGSVGElement) =>
  [...svg.attributes]
    .map(({ name, value }) => `${name}="${value}"`)
    .sort()
    .join(' ')

const rasterize = async (svg: SVGSVGElement, size: number) => {
  svg.setAttribute('width', String(size))
  svg.setAttribute('height', String(size))
  svg.setAttribute('color', COLOR)
  const source = new XMLSerializer().serializeToString(svg)
  // WebKit loads no SVG from a blob here, and `image.decode()` rejects there.
  const image = new Image()
  await new Promise((resolve, reject) => {
    image.onload = resolve
    image.onerror = () => reject(new Error('the image does not load'))
    image.src = `data:image/svg+xml,${encodeURIComponent(source)}`
  })
  canvas.width = canvas.height = size
  context.drawImage(image, 0, 0)
  return new Uint32Array(context.getImageData(0, 0, size, size).data.buffer)
}

const compare = async (job: RenderJob): Promise<RenderFailure[]> => {
  const { name, type, sizes } = job
  const failures: RenderFailure[] = []
  try {
    const reference = parse(job.reference, type)
    const candidate = parse(job.candidate, type)
    if (attributes(reference) !== attributes(candidate)) {
      failures.push({
        name,
        problem: 'different attributes on the svg element',
      })
    }
    for (const size of sizes) {
      const before = await rasterize(reference, size)
      const after = await rasterize(candidate, size)
      let different = 0
      for (let i = 0; i < before.length; i++) {
        if (before[i] !== after[i]) different++
      }
      if (different) {
        failures.push({ name, size, problem: `${different} different pixels` })
      }
      if (before.every((pixel) => pixel === 0)) {
        failures.push({ name, size, problem: 'the reference is blank' })
      }
    }
  } catch (error) {
    failures.push({ name, problem: String(error) })
  }
  return failures
}

export const compareAll = async (jobs: RenderJob[]) => {
  const failures: RenderFailure[] = []
  for (const job of jobs) failures.push(...(await compare(job)))
  return failures
}

Object.assign(window, { compareAll })
