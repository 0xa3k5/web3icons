import {
  tokens,
  networks,
  wallets,
  exchanges,
  ITokenMetadata,
  TMetadata,
  TType,
} from '@web3icons/common'

export const metadataMap: Record<TType, TMetadata[]> = {
  token: tokens,
  network: networks,
  wallet: wallets,
  exchange: exchanges,
}

export function findMetadata(type: TType, id: string): TMetadata | undefined {
  return metadataMap[type]?.find((item) => {
    if (type === 'token') {
      return (item as ITokenMetadata).symbol?.toUpperCase() === id.toUpperCase()
    }
    return item.id === id.toLowerCase()
  })
}

export function iconPath(type: TType, metadata: TMetadata) {
  const id =
    type === 'token'
      ? (metadata as ITokenMetadata).symbol?.toUpperCase() || metadata.id
      : metadata.id
  return `/${type}s/${id}`
}
