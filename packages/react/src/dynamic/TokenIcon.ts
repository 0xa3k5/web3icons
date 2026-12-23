'use client'
import { createElement, forwardRef } from 'react'
import type { TokenIconProps } from '../types.js'
import DynamicIcon from './DynamicIcon.js'
import addressTable from './tables/addresses/index.js'
import tokenTable from './tables/tokens/index.js'
import nameTable from './tables/token-names/index.js'
import { findByKey, type IconQuery, normalizeAddress } from './lookup.js'

const findToken = (
  symbol?: string,
  address?: string,
  network?: string,
  chainId?: number | string,
  id?: string,
  name?: string,
): IconQuery | undefined => {
  if (symbol) return findByKey('token', tokenTable, `${symbol}`.toLowerCase())
  const chain = network || Number(chainId)
  if (address && chain) {
    const key = normalizeAddress(address)
    const query = findByKey(`${chain} address`, addressTable, key, tokenTable)
    return { ...query, network: `${chain}` }
  }
  // Not `findByName`, because the name of one token can be the id of another.
  if (id) {
    const key = `id:${id.toLowerCase()}`
    return findByKey('token', nameTable, key, tokenTable)
  }
  if (name) {
    const key = `name:${name.toLowerCase()}`
    return findByKey('token', nameTable, key, tokenTable)
  }
}

/**
 * @component @name TokenIcon
 *
 * @description A React component for rendering token icons dynamically based on the provided symbol, address and network or chain ID, id, or name.
 * @note This dynamically imports the icon therefore it is not tree-shakable. Import individual icons instead for tree-shaking optimization.
 *
 * @param {TokenIconProps} props
 * @param {SVGSVGElement} ref
 *
 * @returns {JSX.Element} Element for the TokenIcon component.
 */
export const TokenIcon = forwardRef<SVGSVGElement, TokenIconProps>(
  ({ symbol, address, network, chainId, id, name, ...props }, ref) => {
    const query = findToken(symbol, address, network, chainId, id, name)
    return createElement(DynamicIcon, { ...props, query, ref })
  },
)

TokenIcon.displayName = 'TokenIcon'
