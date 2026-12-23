'use client'
import { memo } from 'react'
import {
  TokenIcon,
  NetworkIcon,
  WalletIcon,
  ExchangeIcon,
} from '@web3icons/react/dynamic'
import { TMetadata, TVariant, ITokenMetadata, TType } from '@web3icons/common'

interface Props {
  metadata: TMetadata
  variant: TVariant
  type: TType
  size?: number
  className?: string
  color?: string
}

export const Web3Icon = memo(
  ({ metadata, type, ...props }: Props): JSX.Element => {
    switch (type) {
      case 'network':
        return <NetworkIcon id={metadata?.id} {...props} />
      case 'wallet':
        return <WalletIcon id={metadata?.id} {...props} />
      case 'exchange':
        return <ExchangeIcon id={metadata?.id} {...props} />
      default:
        return (
          <TokenIcon symbol={(metadata as ITokenMetadata)?.symbol} {...props} />
        )
    }
  },
)
