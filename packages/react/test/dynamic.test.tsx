import { cleanup, fireEvent, render, waitFor } from '@testing-library/react'
import {
  ExchangeIcon,
  NetworkIcon,
  TokenIcon,
  WalletIcon,
} from '@web3icons/react/dynamic'
import ExchangeUniswap from '@web3icons/react/icons/exchanges/ExchangeUniswap'
import NetworkEos from '@web3icons/react/icons/networks/NetworkEos'
import NetworkMoonbase from '@web3icons/react/icons/networks/NetworkMoonbase'
import NetworkPolygon from '@web3icons/react/icons/networks/NetworkPolygon'
import Token1INCH from '@web3icons/react/icons/tokens/Token1INCH'
import TokenAPT from '@web3icons/react/icons/tokens/TokenAPT'
import TokenAURA from '@web3icons/react/icons/tokens/TokenAURA'
import TokenBLOX from '@web3icons/react/icons/tokens/TokenBLOX'
import TokenBTC from '@web3icons/react/icons/tokens/TokenBTC'
import TokenCDT from '@web3icons/react/icons/tokens/TokenCDT'
import TokenCGO from '@web3icons/react/icons/tokens/TokenCGO'
import TokenHTM from '@web3icons/react/icons/tokens/TokenHTM'
import TokenPZP from '@web3icons/react/icons/tokens/TokenPZP'
import TokenRIN from '@web3icons/react/icons/tokens/TokenRIN'
import TokenSHIB from '@web3icons/react/icons/tokens/TokenSHIB'
import TokenUSDT from '@web3icons/react/icons/tokens/TokenUSDT'
import WalletMetamask from '@web3icons/react/icons/wallets/WalletMetamask'
import { afterEach, describe, expect, mock, test } from 'bun:test'
import { cloneElement, type ReactElement } from 'react'

afterEach(cleanup)

const markup = (element: ReactElement) => render(element).container.innerHTML

/** Waits until `element` shows the same as `expected`. */
const expectIcon = async (element: ReactElement, expected: ReactElement) => {
  const html = markup(expected)
  expect(html).toStartWith('<svg')
  const { container } = render(element)
  await waitFor(() => expect(container.innerHTML).toBe(html))
  return container.firstElementChild!
}

const expectFallback = async (element: ReactElement) => {
  const { container } = render(element)
  await Bun.sleep(100)
  expect(container.innerHTML).toBe('<b></b>')
}

const USDT = '0xdac17f958d2ee523a2206206994597c13d831ec7'
const INCH_ON_POLYGON = '0x9c2c5fd7b07e95ee044ddeba0e97a665f142394f'
const PZP_ON_EOS = '0xbb8e513b2897ac9c1c47eecfcb42dbd4b77f9275'
const CGO_ON_XDC = 'xdc8f9920283470f52128bf11b0c14e798be704fd15'
const RIN_ON_SOLANA = 'E5ndSkaB17Dm7CsD22dvcjfrYSDLCxFcMd6z8ddCk5wp'

const bitcoin = <TokenBTC variant="mono" />

describe('TokenIcon by id and name', () => {
  test('id', () => expectIcon(<TokenIcon id="bitcoin" />, bitcoin))
  test('id in another letter case', () =>
    expectIcon(<TokenIcon id="Bitcoin" />, bitcoin))
  test('name', () => expectIcon(<TokenIcon name="Bitcoin" />, bitcoin))
  test('name in another letter case', () =>
    expectIcon(<TokenIcon name="bitcoin" />, bitcoin))

  // Both tokens are called Blox.
  test('an id finds its own token when two share a name', async () => {
    await expectIcon(<TokenIcon id="blox" />, <TokenCDT variant="mono" />)
    await expectIcon(<TokenIcon id="blox-2" />, <TokenBLOX variant="mono" />)
  })
  test('a shared name finds the first token', () =>
    expectIcon(<TokenIcon name="BLOX" />, <TokenCDT variant="mono" />))
})

describe('TokenIcon by address', () => {
  const tether = <TokenUSDT variant="mono" />

  test('the exact address', () =>
    expectIcon(<TokenIcon address={USDT} network="ethereum" />, tether))
  test('a hex address in uppercase', () =>
    expectIcon(
      <TokenIcon address={USDT.toUpperCase()} network="ethereum" />,
      tether,
    ))
  test('a lowercase hex address that has mixed case in the metadata', () =>
    expectIcon(
      <TokenIcon address="0x1::aptos_coin::aptoscoin" network="aptos" />,
      <TokenAPT variant="mono" />,
    ))
  test('other addresses keep their letter case', async () => {
    await expectIcon(
      <TokenIcon address={RIN_ON_SOLANA} network="solana" />,
      <TokenRIN variant="mono" />,
    )
    await expectFallback(
      <TokenIcon
        address={RIN_ON_SOLANA.toLowerCase()}
        network="solana"
        fallback={<b />}
      />,
    )
  })
  test('an address on another network finds nothing', () =>
    expectFallback(
      <TokenIcon address={USDT} network="polygon" fallback={<b />} />,
    ))

  test.each(['polygon-pos', 'polygon'])('a token on %s', (network) =>
    expectIcon(
      <TokenIcon address={INCH_ON_POLYGON} network={network} />,
      <Token1INCH variant="mono" />,
    ),
  )
  test('a renamed network', async () => {
    await expectIcon(
      <TokenIcon
        address="0x1509706a6c66ca549ff0cb464de88231ddbe213b"
        network="gnosis"
      />,
      <TokenAURA variant="mono" />,
    )
    await expectIcon(
      <TokenIcon address="HTM-f51d55" network="multiversx" />,
      <TokenHTM variant="mono" />,
    )
  })

  test.each([137, '137', '0x89'])('chain ID %p', (chainId) =>
    expectIcon(
      <TokenIcon address={INCH_ON_POLYGON} chainId={chainId} />,
      <Token1INCH variant="mono" />,
    ),
  )
  test('an address on another chain ID finds nothing', () =>
    expectFallback(<TokenIcon address={USDT} chainId={137} fallback={<b />} />))
  test.each(['eos-evm', 'eos', 'vaulta'])(
    'a chain ID with two networks, and its name %s',
    async (network) => {
      const playzap = <TokenPZP variant="mono" />
      await expectIcon(
        <TokenIcon address={PZP_ON_EOS} chainId={17777} />,
        playzap,
      )
      await expectIcon(
        <TokenIcon address={PZP_ON_EOS} network={network} />,
        playzap,
      )
    },
  )
  // `xdc-network` is mainnet in the token data and a testnet in the networks.
  test('a network name that has two meanings', async () => {
    const gold = <TokenCGO variant="mono" />
    await expectIcon(
      <TokenIcon address={CGO_ON_XDC} network="xdc-network" />,
      gold,
    )
    await expectIcon(<TokenIcon address={CGO_ON_XDC} chainId={50} />, gold)
    await expectFallback(
      <TokenIcon address={CGO_ON_XDC} chainId={51} fallback={<b />} />,
    )
  })
})

describe('NetworkIcon by chain ID', () => {
  test.each([137, '137', '0x89', '0X89'])('%p', (chainId) =>
    expectIcon(
      <NetworkIcon chainId={chainId} />,
      <NetworkPolygon variant="mono" />,
    ),
  )
  test('a shared chain ID finds the first network', async () => {
    await expectIcon(
      <NetworkIcon chainId="1287" />,
      <NetworkMoonbase variant="mono" />,
    )
    await expectIcon(
      <NetworkIcon chainId="17777" />,
      <NetworkEos variant="mono" />,
    )
  })
  test.each(['0x', '0x0', 'polygon'])('%p finds nothing', (chainId) =>
    expectFallback(<NetworkIcon chainId={chainId} fallback={<b />} />),
  )
})

describe('an icon that changes to an unknown one shows the fallback', () => {
  test.each([
    [
      'address',
      <TokenIcon address={USDT} network="ethereum" />,
      <TokenIcon address="0x0" network="ethereum" />,
    ],
    [
      'an empty address',
      <TokenIcon address={USDT} network="ethereum" />,
      <TokenIcon address="" network="ethereum" />,
    ],
    ['symbol', <TokenIcon symbol="btc" />, <TokenIcon symbol="unknown" />],
    [
      'chain ID',
      <NetworkIcon chainId={137} />,
      <NetworkIcon chainId={999999999} />,
    ],
  ])('%s', async (_, known, unknown) => {
    const { container, rerender } = render(known)
    await waitFor(() => expect(container.innerHTML).toStartWith('<svg'))
    const icon = container.innerHTML
    rerender(cloneElement(unknown, { fallback: <b /> }))
    await waitFor(() => expect(container.innerHTML).toBe('<b></b>'))
    rerender(unknown)
    expect(container.innerHTML).toBe('')
    rerender(known)
    expect(container.innerHTML).toBe(icon)
  })
})

describe('missing variants', () => {
  const shiba = <TokenSHIB variant="branded" />

  test('without a variant, an icon that has no mono shows branded', async () => {
    await expectIcon(<TokenIcon symbol="shib" />, shiba)
    await expectIcon(<TokenIcon symbol="shib" fallback={<b />} />, shiba)
    await expectIcon(
      <WalletIcon name="metamask" />,
      <WalletMetamask variant="branded" />,
    )
  })
  test('without a variant, an icon that has mono shows mono', () =>
    expectIcon(<TokenIcon symbol="btc" fallback={<b />} />, bitcoin))
  test('a missing variant that was asked for shows the fallback', async () => {
    // Once the icon is loaded, the fallback can't be a loading state.
    await expectIcon(<TokenIcon symbol="shib" variant="branded" />, shiba)
    expect(
      markup(<TokenIcon symbol="shib" variant="mono" fallback={<b />} />),
    ).toBe('<b></b>')
  })
})

test.each([
  [
    'TokenIcon',
    <TokenIcon symbol="btc" variant="branded" />,
    <TokenBTC variant="branded" />,
  ],
  [
    'NetworkIcon',
    <NetworkIcon name="polygon" variant="branded" />,
    <NetworkPolygon variant="branded" />,
  ],
  [
    'WalletIcon',
    <WalletIcon id="metamask" variant="branded" />,
    <WalletMetamask variant="branded" />,
  ],
  [
    'ExchangeIcon',
    <ExchangeIcon id="uniswap" variant="branded" />,
    <ExchangeUniswap variant="branded" />,
  ],
])('%s passes SVG props on', async (_, dynamic, direct) => {
  const onClick = mock()
  const props = {
    'aria-label': 'label',
    role: 'img',
    style: { opacity: 0.5 },
    strokeWidth: 2,
    onClick,
  }
  const icon = await expectIcon(
    cloneElement(dynamic, props),
    cloneElement(direct, props),
  )
  expect(icon.getAttribute('aria-label')).toBe('label')
  fireEvent.click(icon)
  expect(onClick).toHaveBeenCalledTimes(1)
})

test('an image fallback gets the props of the icon', () => {
  const onClick = mock()
  const { container } = render(
    <TokenIcon
      symbol="unknown"
      fallback="/token.png"
      size={32}
      className="icon"
      style={{ margin: 8 }}
      role="img"
      aria-label="Unknown token"
      onClick={onClick}
    />,
  )
  const image = container.querySelector('img')!
  const attributes = Object.fromEntries(
    [...image.attributes].map(({ name, value }) => [name, value]),
  )
  expect(attributes).toEqual({
    src: '/token.png',
    width: '32',
    height: '32',
    class: 'icon',
    style: 'margin: 8px;',
    role: 'img',
    'aria-label': 'Unknown token',
  })
  fireEvent.click(image)
  expect(onClick).toHaveBeenCalledTimes(1)
})
