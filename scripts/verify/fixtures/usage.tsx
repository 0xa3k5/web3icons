// Compiled against both builds. It covers every entry point and every prop.
import { exchanges, networks, tokens, wallets } from '@web3icons/common'
import type {
  IconMap,
  IconNode,
  IconNodeElement,
  IExchangeMetadata,
  IExchangeRaw,
  IMetadata,
  INetworkMetadata,
  INetworkRaw,
  ITokenMetadata,
  ITokenRaw,
  IWalletMetadata,
  IWalletRaw,
  TExchangeType,
  TIconVariants,
  TMetadata,
  TRaw,
  TType,
  TVariant,
} from '@web3icons/common'
import * as metadata from '@web3icons/common/metadata'
import { networks as networksOnly } from '@web3icons/common/metadata/networks'
import { tokens as tokensOnly } from '@web3icons/common/metadata/tokens'
import { wallets as walletsOnly } from '@web3icons/common/metadata/wallets'
import { svgs, TokenBrandedBTC } from '@web3icons/core'
import exchangeSvg from '@web3icons/core/svgs/exchanges/branded/uniswap.svg.js'
import networkSvg from '@web3icons/core/svgs/networks/mono/ethereum.svg.js'
import tokenSvg from '@web3icons/core/svgs/tokens/background/BTC.svg.js'
import walletSvg from '@web3icons/core/svgs/wallets/branded/metamask.svg.js'
import {
  BaseIcon,
  exchangeIcons,
  networkIcons,
  TokenBTC,
  tokenIcons,
  walletIcons,
  Web3IconLogo,
} from '@web3icons/react'
import type {
  BaseIconProps,
  ExchangeIconProps,
  IconComponent,
  IconComponentProps,
  NetworkIconProps,
  TokenIconProps,
  WalletIconProps,
} from '@web3icons/react'
import {
  ExchangeIcon,
  NetworkIcon,
  TokenIcon,
  WalletIcon,
} from '@web3icons/react/dynamic'
import dynamicIconImports from '@web3icons/react/dynamicIconImports'
import ExchangeUniswap from '@web3icons/react/icons/exchanges/ExchangeUniswap'
import NetworkEthereum from '@web3icons/react/icons/networks/NetworkEthereum'
import TokenETH, { __iconNode } from '@web3icons/react/icons/tokens/TokenETH'
import WalletMetamask from '@web3icons/react/icons/wallets/WalletMetamask'
import { createRef, type ReactElement } from 'react'

export const token: ITokenMetadata | undefined = tokens[0]
export const network: INetworkMetadata | undefined = networks[0]
export const wallet: IWalletMetadata | undefined = wallets[0]
export const exchange: IExchangeMetadata | undefined = exchanges[0]
export const lists: IMetadata[][] = [
  metadata.tokens,
  metadata.networks,
  metadata.wallets,
  metadata.exchanges,
  tokensOnly,
  networksOnly,
  walletsOnly,
]
export const tokenFields = (entry: ITokenMetadata) => ({
  id: entry.id satisfies string,
  filePath: entry.filePath satisfies string,
  name: entry.name satisfies string,
  variants: entry.variants satisfies TVariant[],
  symbol: entry.symbol satisfies string,
  marketCapRank: entry.marketCapRank satisfies number | null,
  address: entry.addresses.ethereum satisfies string | undefined,
})
export const networkFields = (entry: INetworkMetadata) => ({
  shortName: entry.shortName satisfies string | undefined,
  nativeCoinId: entry.nativeCoinId satisfies string | undefined,
  chainId: entry.chainId satisfies number | string | undefined,
  caip2id: entry.caip2id satisfies string | undefined,
})
export const exchangeType = (entry: IExchangeMetadata): TExchangeType =>
  entry.type
export type Raw = [INetworkRaw, ITokenRaw, IWalletRaw, IExchangeRaw, TRaw]
export type Other = [IconMap, IconNodeElement, TMetadata, TType]

export const strings: string[] = [
  TokenBrandedBTC.default,
  svgs.tokens.branded.btc.default,
  svgs.networks.mono.ethereum.default,
  svgs.wallets.background.metamask.default,
  svgs.exchanges.branded.uniswap.default,
  tokenSvg,
  networkSvg,
  walletSvg,
  exchangeSvg,
]

export const nodes: TIconVariants = __iconNode
export const branded: IconNode | undefined = nodes.branded
export const icons: IconComponent[] = [
  TokenBTC,
  TokenETH,
  NetworkEthereum,
  WalletMetamask,
  ExchangeUniswap,
  Web3IconLogo,
  tokenIcons.TokenBTC,
  networkIcons.NetworkEthereum,
  walletIcons.WalletMetamask,
  exchangeIcons.ExchangeUniswap,
]
export const loaded = dynamicIconImports
  .TokenBTC?.()
  .then((module) => module.default)

const ref = createRef<SVGSVGElement>()
const style = {
  variant: 'background',
  size: '2rem',
  color: 'red',
  className: 'icon',
  fallback: <b />,
} satisfies IconComponentProps
const base: BaseIconProps = { size: 24, fallback: 'fallback.png' }
const tokenProps: TokenIconProps = { symbol: 'BTC' }
const networkProps: NetworkIconProps = { chainId: 1 }
const walletProps: WalletIconProps = { id: 'metamask' }
const exchangeProps: ExchangeIconProps = { name: 'Uniswap' }

export const valid: ReactElement[] = [
  <BaseIcon {...base} ref={ref} />,
  <BaseIcon>
    <path d="M0 0" />
  </BaseIcon>,
  <TokenBTC />,
  <TokenBTC {...style} ref={ref} strokeWidth={2} onClick={() => {}} />,
  <TokenBTC
    variant="mono"
    size={24}
    fallback="fallback.png"
    aria-label="BTC"
  />,
  <TokenIcon {...tokenProps} />,
  <TokenIcon {...style} ref={ref} symbol="BTC" variant="branded" />,
  <TokenIcon address="0x0" network="ethereum" />,
  <TokenIcon id="bitcoin" />,
  <TokenIcon name="Bitcoin" />,
  <NetworkIcon {...networkProps} />,
  <NetworkIcon {...style} ref={ref} name="Ethereum" />,
  <NetworkIcon chainId="1" />,
  <NetworkIcon caip2id="eip155:1" />,
  <NetworkIcon id="ethereum" />,
  <WalletIcon {...walletProps} />,
  <WalletIcon {...style} ref={ref} name="MetaMask" />,
  <ExchangeIcon {...exchangeProps} />,
  <ExchangeIcon {...style} ref={ref} id="uniswap" />,
]

export const invalid = [
  // @ts-expect-error
  <TokenBTC variant="outline" />,
  // @ts-expect-error
  <TokenBTC size={{}} />,
  // @ts-expect-error
  <TokenIcon />,
  // @ts-expect-error
  <TokenIcon symbol="BTC" address="0x0" network="ethereum" />,
  // @ts-expect-error
  <TokenIcon address="0x0" />,
  // @ts-expect-error
  <NetworkIcon name="Ethereum" chainId={1} />,
  // @ts-expect-error
  <WalletIcon name="MetaMask" id="metamask" />,
  // @ts-expect-error
  <ExchangeIcon />,
  // @ts-expect-error
  tokenIcons.TokenThatDoesNotExist,
]
