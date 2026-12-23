'use client'
import { createElement, forwardRef } from 'react'
import type { TokenIconProps } from '../types.js'
import DynamicIcon from './DynamicIcon.js'
import addressTable from './tables/addresses/index.js'
import tokenTable from './tables/tokens/index.js'
import { findByKey, type IconQuery } from './lookup.js'

const findToken = (
  symbol?: string,
  address?: string,
  network?: string,
): IconQuery | undefined => {
  if (symbol) return findByKey('token', tokenTable, `${symbol}`.toLowerCase())
  if (address && network) {
    const key = `${network}:${address}`
    return findByKey('address', addressTable, key, tokenTable)
  }
}

/**
 * @component @name TokenIcon
 *
 * @description A React component for rendering token icons dynamically based on the provided symbol, address, and network.
 * @note This dynamically imports the icon therefore it is not tree-shakable. Import individual icons instead for tree-shaking optimization.
 *
 * @param {TokenIconProps} props
 * @param {SVGSVGElement} ref
 *
 * @returns {JSX.Element} Element for the TokenIcon component.
 */
export const TokenIcon = forwardRef<SVGSVGElement, TokenIconProps>(
  (
    {
      symbol,
      size,
      className,
      variant = 'mono',
      color,
      address,
      network,
      fallback,
    },
    ref,
  ) => {
    const query = findToken(symbol, address, network)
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

TokenIcon.displayName = 'TokenIcon'
