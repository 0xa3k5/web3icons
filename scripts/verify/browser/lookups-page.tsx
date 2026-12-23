import * as candidate from 'candidate'
import * as reference from 'reference'
import { createElement, createRef, type ComponentType } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'

export type DynamicName =
  | 'TokenIcon'
  | 'NetworkIcon'
  | 'WalletIcon'
  | 'ExchangeIcon'

export interface LookupCase {
  component: DynamicName
  /** The props it mounts with, then the props it changes to. */
  steps: Record<string, unknown>[]
  /** Mounts a new component for every step instead of changing the props. */
  remount?: boolean
}

export interface Step {
  /** Every markup the component goes through, from the first render on. */
  states: string[]
  ref?: string
}

export interface Lookup {
  server: string
  steps: Step[]
}

declare global {
  interface Window {
    /** How many icon stubs are loading right now. */
    loading?: number
  }
}

const sides = { reference, candidate } as Record<
  string,
  Record<DynamicName, ComponentType<any>>
>

// Props a user can only pass without TypeScript make some lookups warn.
console.warn = () => {}

const settle = async (host: HTMLElement) => {
  let quiet = 0
  while (quiet < 3) {
    const before = host.innerHTML
    await new Promise((resolve) => setTimeout(resolve, 10))
    quiet = window.loading || host.innerHTML !== before ? 0 : quiet + 1
  }
}

export const lookUp = async (
  side: string,
  cases: LookupCase[],
): Promise<Lookup[]> => {
  const refs = cases.map(() => createRef<Element>())
  const createElements = (step: number) =>
    cases.map(({ component, steps }, i) =>
      createElement(sides[side]![component], {
        fallback: 'fallback.png',
        ...(steps[step] ?? steps.at(-1)),
        ref: refs[i],
      }),
    )
  const lookups: Lookup[] = createElements(0).map((element) => ({
    server: renderToString(element),
    steps: [],
  }))

  const host = document.createElement('div')
  const root = createRoot(host)
  let states: string[][] = []
  const recordStates = () =>
    [...host.children].forEach((child, i) => {
      const seen = (states[i] ??= [])
      if (seen.at(-1) !== child.innerHTML) seen.push(child.innerHTML)
    })
  const observer = new MutationObserver(recordStates)
  observer.observe(host, {
    attributes: true,
    characterData: true,
    childList: true,
    subtree: true,
  })

  const stepCount = Math.max(...cases.map(({ steps }) => steps.length))
  for (let step = 0; step < stepCount; step++) {
    states = []
    flushSync(() =>
      root.render(
        createElements(step).map((element, i) => (
          <div key={cases[i]!.remount ? `${i} ${step}` : i}>{element}</div>
        )),
      ),
    )
    recordStates()
    await settle(host)
    cases.forEach(({ steps }, i) => {
      if (step >= steps.length) return
      lookups[i]!.steps.push({
        states: states[i]!,
        ref: refs[i]!.current?.outerHTML,
      })
    })
  }
  observer.disconnect()
  root.unmount()
  return lookups
}

Object.assign(window, { lookUp })
