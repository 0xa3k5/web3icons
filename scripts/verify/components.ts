import type { ComponentType } from 'react'

export type Component = ComponentType<any>

const isComponent = (value: object): value is Component => '$$typeof' in value

/** Calls `visit` with every string and component below `value`. */
export const walk = (
  value: unknown,
  name: string,
  visit: (name: string, value: string | Component) => void,
) => {
  if (typeof value === 'string') return visit(name, value)
  if (!value || typeof value !== 'object' || Array.isArray(value)) return
  if (isComponent(value)) return visit(name, value)
  for (const [key, entry] of Object.entries(value)) {
    const names = key === 'default' ? [name] : [name, key]
    walk(entry, names.filter(Boolean).join('.'), visit)
  }
}

const loadDynamicImports = async (
  imports: Record<string, () => Promise<{ default: unknown }>>,
) =>
  Object.fromEntries(
    await Promise.all(
      Object.entries(imports).map(async ([key, load]) => [
        key,
        (await load()).default,
      ]),
    ),
  )

/** Every component in the modules of `react`, by every way to import it. */
export const findComponents = async (modules: Record<string, any>) => {
  const components = new Map<string, Component>()
  for (const [subpath, module] of Object.entries(modules)) {
    const exports =
      subpath === 'dynamicIconImports'
        ? await loadDynamicImports(module.default)
        : module
    walk(exports, subpath, (name, value) => {
      if (typeof value !== 'string') components.set(name, value)
    })
  }
  return components
}
