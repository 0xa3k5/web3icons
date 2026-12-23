'use client'
import { createElement, forwardRef } from 'react'
import type { NetworkIconProps } from '../types.js'
import DynamicIcon from './DynamicIcon.js'
import table from './tables/networks/index.js'
import { findByKey, findByName, type IconQuery } from './lookup.js'

const findNetwork = (
  name?: string,
  chainId?: number | string,
  caip2id?: string,
  id?: string,
): IconQuery | undefined => {
  if (name) {
    const query = findByName('network', table, name)
    return { ...query, keys: [...query.keys, `short:${query.text}`] }
  }
  if (chainId) {
    // JSON keeps 1 and '1' apart. Only the number finds a network.
    return findByKey('network', table, `chain:${JSON.stringify(chainId)}`)
  }
  if (caip2id) {
    return findByKey('network', table, `caip2:${caip2id}`.toLowerCase())
  }
  if (id) return findByName('network', table, id)
}

/**
 * @component @name NetworkIcon
 *
 * @description A React component for rendering network icons dynamically based on the provided network identifier.
 * @note This dynamically imports the icon therefore it is not tree-shakable. Import individual icons instead for tree-shaking optimization.
 *
 * @param {NetworkIconProps} props
 * @param {SVGSVGElement} ref
 *
 * @returns {JSX.Element} Element for the NetworkIcon component.
 */
export const NetworkIcon = forwardRef<SVGSVGElement, NetworkIconProps>(
  (
    {
      name,
      chainId,
      caip2id,
      id,
      size,
      className,
      variant = 'mono',
      color,
      fallback,
    },
    ref,
  ) => {
    const query = findNetwork(name, chainId, caip2id, id)
    return createElement(DynamicIcon, {
      query,
      className,
      color,
      fallback,
      ref,
      size,
      variant,
    })
  },
)

NetworkIcon.displayName = 'NetworkIcon'
