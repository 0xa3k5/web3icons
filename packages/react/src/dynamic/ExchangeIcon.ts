'use client'
import { createElement, forwardRef } from 'react'
import type { ExchangeIconProps } from '../types.js'
import DynamicIcon from './DynamicIcon.js'
import table from './tables/exchanges/index.js'
import { findByName } from './lookup.js'

/**
 * @component @name ExchangeIcon
 *
 * @description A React component for rendering exchange icons dynamically based on the provided exchange identifier.
 * @note This dynamically imports the icon therefore it is not tree-shakable. Import individual icons instead for tree-shaking optimization.
 *
 * @param {ExchangeIconProps} props
 * @param {SVGSVGElement} ref
 *
 * @returns {JSX.Element} Element for the ExchangeIcon component.
 */
export const ExchangeIcon = forwardRef<SVGSVGElement, ExchangeIconProps>(
  ({ name, id, ...props }, ref) => {
    const text = name || id
    const query = text ? findByName('exchange', table, text) : undefined
    return createElement(DynamicIcon, { ...props, query, ref })
  },
)

ExchangeIcon.displayName = 'ExchangeIcon'
