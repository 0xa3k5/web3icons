'use client'
import {
  createElement,
  forwardRef,
  ReactElement,
  useCallback,
  useState,
  useSyncExternalStore,
} from 'react'
import { BaseIcon } from '../BaseIcon.js'
import type { IconComponentProps } from '../types.js'
import {
  getLoadedIcon,
  type IconModule,
  type IconQuery,
  loadIcon,
  queryId,
} from './lookup.js'

/**
 * Interface for DynamicIcon component props.
 *
 * @property {IconQuery | undefined} query - Which icon to look up.
 */
interface IDynamicIcon extends IconComponentProps {
  query: IconQuery | undefined
}

/**
 * DynamicIcon component dynamically loads and renders the icon that a query finds.
 *
 * @param {IDynamicIcon} props
 * @param {React.ForwardedRef<SVGSVGElement>} ref
 * @returns {ReactElement | null} Element for the DynamicIcon component or null if the icon fails to load.
 */
const DynamicIcon = forwardRef<SVGSVGElement, IDynamicIcon>(
  (
    { query, variant, fallback, ...props }: IDynamicIcon,
    ref,
  ): ReactElement | null => {
    const id = query && queryId(query)
    // `query` is a new object in every render, so the callback depends on its id.
    const subscribe = useCallback(
      (onLoad: () => void) => {
        if (query) loadIcon(query).then(onLoad)
        return () => {}
      },
      [id],
    )
    // An icon that was loaded before shows in the first render. While React
    // hydrates, it has to match the server, which never has an icon.
    const loaded = useSyncExternalStore(
      subscribe,
      () => query && getLoadedIcon(query),
      () => undefined,
    )

    // Keeps the last icon while the next one loads.
    const [icon, setIcon] = useState<IconModule | null>(null)
    if (loaded !== undefined && loaded !== icon) setIcon(loaded)

    const variants = icon?.__iconNode
    const shownVariant =
      variant ?? (variants && !variants.mono ? 'branded' : 'mono')

    if (fallback && !variants?.[shownVariant]) {
      return createElement(BaseIcon, { ref, size: props.size, fallback })
    }

    return icon
      ? createElement(icon.default, { ...props, ref, variant: shownVariant })
      : null
  },
)

export default DynamicIcon
