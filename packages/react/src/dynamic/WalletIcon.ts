'use client'
import { createElement, forwardRef } from 'react'
import type { WalletIconProps } from '../types.js'
import DynamicIcon from './DynamicIcon.js'
import table from './tables/wallets/index.js'
import { findByName } from './lookup.js'

/**
 * @component @name WalletIcon
 *
 * @description A React component for rendering wallet icons dynamically based on the provided wallet identifier.
 * @note This dynamically imports the icon therefore it is not tree-shakable. Import individual icons instead for tree-shaking optimization.
 *
 * @param {WalletIconProps} props
 * @param {SVGSVGElement} ref
 *
 * @returns {JSX.Element} Element for the WalletIcon component.
 */
export const WalletIcon = forwardRef<SVGSVGElement, WalletIconProps>(
  ({ name, id, size, className, variant = 'mono', color, fallback }, ref) => {
    const text = name || id
    const query = text ? findByName('wallet', table, text) : undefined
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

WalletIcon.displayName = 'WalletIcon'
