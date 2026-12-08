'use client'
import React, { memo } from 'react'
import cx from 'classnames'
import { useAppContext } from '../hooks'
import { iconPath } from '../utils/icon-route'
import { Web3Icon } from './web3-icon'
import { TMetadata, ITokenMetadata, TType, TVariant } from '@web3icons/common'

interface Props {
  className?: string
  metadata: TMetadata
  type?: TType
  variant?: TVariant
  onOpen?: (type: TType, metadata: TMetadata) => void
}

export const IconCard = memo(
  ({
    className,
    metadata,
    type: passedType,
    variant: passedVariant,
    onOpen,
  }: Props) => {
    const {
      variant: contextVariant,
      type: contextType,
      size,
      color,
    } = useAppContext()
    const type = passedType || contextType
    const variant = passedVariant || contextVariant

    const _label =
      type === 'token'
        ? (metadata as ITokenMetadata).symbol?.toUpperCase()
        : metadata.name

    const handleClick = (e: React.MouseEvent) => {
      if (!onOpen || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      e.preventDefault()
      onOpen(type, metadata)
    }

    return (
      <a
        href={iconPath(type, metadata)}
        id={metadata.id}
        onClick={handleClick}
        className={cx(
          'group/card relative flex flex-col items-center justify-center gap-4 pb-4 pt-8 duration-150',
          'hover:bg-gray',
          className,
        )}
      >
        <Web3Icon
          metadata={metadata}
          variant={variant}
          type={type}
          size={size}
          color={color}
        />
        <span className="text-center text-white/40 group-hover/card:text-white">
          <span className="text-xs">{_label}</span>
        </span>
      </a>
    )
  },
)
