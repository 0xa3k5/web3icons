'use client'
import {
  createElement,
  forwardRef,
  ReactElement,
  ReactNode,
  useCallback,
  useState,
  useSyncExternalStore,
} from 'react'
import type { TVariant } from '@web3icons/common'
import { BaseIcon } from '../BaseIcon.js'
import type { IconComponent } from '../types.js'
import { getLoadedIcon, type IconQuery, loadIcon, queryId } from './lookup.js'

/**
 * Interface for DynamicIcon component props.
 *
 * @property {IconQuery | undefined} query - Which icon to look up.
 * @property {React.ForwardedRef<SVGSVGElement>} ref - Forwarded ref for the icon.
 * @property {(string | number)} [size] - Size of the icon.
 * @property {string} [color] - Color of the icon.
 * @property {string} [className] - Additional CSS classes for the icon.
 * @property {'mono' | 'branded'} [variant] - Variant of the icon.
 * @property {(string | ReactNode)} [fallback] - Fallback content to display if the icon fails to load.
 */
interface IDynamicIcon {
  query: IconQuery | undefined
  ref?: React.ForwardedRef<SVGSVGElement>
  size?: string | number
  color?: string
  className?: string
  variant?: TVariant
  fallback?: string | ReactNode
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
    { size, color, className, variant, fallback, query }: IDynamicIcon,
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
    const [Icon, setIcon] = useState<IconComponent | null>(null)
    if (loaded !== undefined && loaded !== Icon) setIcon(loaded)

    // Show fallback for errors or missing icons
    if (!Icon && fallback) {
      return createElement(BaseIcon, {
        ref,
        size,
        color,
        className,
        fallback,
      })
    }

    return Icon
      ? createElement(Icon, {
          ref,
          size,
          color,
          className,
          variant,
        })
      : null
  },
)

export default DynamicIcon
