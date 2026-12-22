import { createElement, createRef } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { type Component, findComponents } from '../components.ts'

declare global {
  interface Window {
    modules: Record<'reference' | 'candidate', Record<string, any>>
  }
}

interface Pair {
  names: string[]
  reference: Component
  candidate: Component
}

// Every icon mounts with the first props and then changes to the next ones.
const STEPS = [
  {},
  {
    size: 40,
    color: 'red',
    className: 'custom',
    style: { opacity: 0.5 },
    strokeWidth: 3,
    'aria-label': 'label',
    fallback: 'fallback.png',
  },
  { size: '2em', width: 10, fill: 'red', role: 'img', fallback: <b /> },
]

const ICON_CASES = {
  default: {},
  branded: { variant: 'branded' },
  mono: { variant: 'mono' },
  background: { variant: 'background' },
}
const BASE_ICON_CASES = {
  'with children': { children: <path d="M0 0" /> },
  'without children': {},
}
const casesOf = (name: string): Record<string, object> =>
  name === 'BaseIcon' ? BASE_ICON_CASES : ICON_CASES

const findPairs = async () => {
  const reference = await findComponents(window.modules.reference)
  const candidate = await findComponents(window.modules.candidate)
  const pairs: Pair[] = []
  const byReference = new Map<Component, Pair[]>()
  for (const [name, before] of reference) {
    const after = candidate.get(name)
    // `render` reports the missing ones.
    if (!after) continue
    const known = byReference.get(before) ?? []
    const same = known.find((pair) => pair.candidate === after)
    if (same) {
      same.names.push(name)
      continue
    }
    const pair = { names: [name], reference: before, candidate: after }
    pairs.push(pair)
    byReference.set(before, [...known, pair])
  }
  return pairs
}
let pairs: Promise<Pair[]> | undefined

/** What each case looks like after each step, without the drawing itself. */
const describe = (pairs: Pair[], side: 'reference' | 'candidate') => {
  const cases = pairs.flatMap((pair) =>
    Object.values(casesOf(pair.names[0]!)).map((props) => ({
      Icon: pair[side],
      props,
      ref: createRef<Element>(),
      clicks: 0,
      drawing: '',
    })),
  )
  const host = document.createElement('div')
  const root = createRoot(host)
  const steps = STEPS.map((stepProps, step) => {
    flushSync(() =>
      root.render(
        cases.map((entry, i) => (
          <div key={i}>
            {createElement(entry.Icon, {
              ...entry.props,
              ...stepProps,
              ref: entry.ref,
              onClick: () => entry.clicks++,
            })}
          </div>
        )),
      ),
    )
    return cases.map((entry, i) => {
      const element = host.children[i]!.firstElementChild
      if (!element) return 'nothing'
      if (step === 0) entry.drawing = element.innerHTML
      entry.clicks = 0
      const target = element.firstElementChild ?? element
      target.dispatchEvent(new MouseEvent('click', { bubbles: true }))
      return [
        (element.cloneNode() as Element).outerHTML,
        `ref ${entry.ref.current === element ? 'set' : 'not set'}`,
        `${entry.clicks} clicks`,
        // `render` compares the drawing. The props may not change it.
        element.innerHTML === entry.drawing ? 'same drawing' : 'other drawing',
      ].join(', ')
    })
  })
  root.unmount()
  return steps
}

/** Checks one of `parts` equal shares of all icons. */
export const checkProps = async (part: number, parts: number) => {
  pairs ??= findPairs()
  const share = (await pairs).filter((_, i) => i % parts === part)
  const before = describe(share, 'reference')
  const after = describe(share, 'candidate')
  const labels = share.flatMap(({ names }) =>
    Object.keys(casesOf(names[0]!)).map((label) => ({ names, label })),
  )
  const failures = STEPS.flatMap((props, step) =>
    labels.flatMap(({ names, label }, i) => {
      const a = before[step]![i]
      const b = after[step]![i]
      if (a === b) return []
      return names.map(
        (name) =>
          `${name} ${label} with ${JSON.stringify(props)}: ${a} became ${b}`,
      )
    }),
  )
  return { failures, components: share.length, cases: labels.length }
}

console.warn = () => {}
Object.assign(window, { checkProps })
