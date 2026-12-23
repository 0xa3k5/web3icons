# @web3icons/react

## 4.2.1

### Patch Changes

- 1d19d71: network: Elysium (`mono`, `branded`, `background`)
- 7151378: network: Nano (`mono`, `branded`, `background`)
- Updated dependencies [1d19d71]
- Updated dependencies [7151378]
  - @web3icons/common@0.12.1

## 4.2.0

### Minor Changes

- 2556192: fix: show an icon in cases where the dynamic components rendered nothing
  - `TokenIcon` finds tokens by `id` and `name`, and by `address` with a `chainId`.
  - `TokenIcon` finds `0x` addresses in any letter case, and takes network ids such as `polygon` next to `polygon-pos`.
  - `NetworkIcon` takes `chainId` as a string.
  - Without a `variant`, an icon that has no `mono` shows `branded`. A missing variant that you ask for shows the `fallback`.
  - All four components pass `aria-label`, `style`, `onClick` and other SVG props to the icon, and to the image if the `fallback` is a URL.

- aa38cb5: `TokenIcon` and `NetworkIcon` take a `chainId` in hex, such as the `0x89` that wallets return from `eth_chainId`.
- 5a0075e: Make the dynamic components load far less. An app that uses `TokenIcon` no longer ships all token metadata up front, and an icon that was loaded before shows in the first render.
- 5a0075e: Make the packages smaller. The JavaScript is minified, source maps are gone, and the React icons no longer carry base64 previews in their comments.
- 5a0075e: Make the SVGs smaller. Attributes, repeated gradients and line breaks that have no effect are gone, and every icon draws the same pixels as before.
- 5a0075e: fix: give every icon variant its own SVG ids, so a page with several of them no longer draws one with the gradient or clip path of another

### Patch Changes

- c8964ea: fix: clear the last icon when a dynamic component changes to a token, network, wallet or exchange that has no icon. It shows the `fallback` now, or nothing without one.
- Updated dependencies [5a0075e]
  - @web3icons/common@0.12.0

## 4.1.28

### Patch Changes

- c4d205b: fix: token: Tether (`mono`, `branded`, `background`) now uses the official Tether mark (rounded corners, current ₮ proportions)
  fix: token: Tether Gold (`mono`, `branded`, `background`) now uses the official Tether Gold mark: gold `#D3B25B` diamond with the ₮ as negative space, gold background square
- Updated dependencies [c4d205b]
  - @web3icons/common@0.11.57

## 4.1.27

### Patch Changes

- 5806f54: fix: GYEN and MOBI Stellar addresses now use the `CODE-ISSUER` format, like the other Stellar tokens. GYEN used a colon, and MOBI had a truncated `OBI-` code. Lookups by the old strings no longer match.
  fix: Stellar Testnet `shortName` is now `Stellar Testnet` instead of its id
  fix: BLND `marketCapRank` is `null` instead of `0`, so it no longer sorts ahead of ranked tokens
- Updated dependencies [5806f54]
  - @web3icons/common@0.11.56

## 4.1.26

### Patch Changes

- e9458bc: wallet: Varial, formerly Freighter (`mono`, `branded`, `background`)
  wallet: Freighter, alias of Varial (`mono`, `branded`, `background`)
  wallet: LOBSTR (`mono`, `branded`, `background`)
  wallet: xBull (`mono`, `branded`, `background`)
  wallet: Albedo (`mono`, `branded`, `background`)
  wallet: Rabet (`mono`, `branded`, `background`)
  exchange: Soroswap (`mono`, `branded`, `background`)
  exchange: Aquarius (`mono`, `branded`, `background`)
  token: BLND (Blend) (`mono`, `branded`, `background`)
  network: Stellar Testnet (shares the Stellar icon)
  fix: XLM token metadata now lists its existing `branded` and `background` variants
  fix: AQUA Stellar address uses the `CODE-ISSUER` format; add PYUSD Stellar address
- Updated dependencies [e9458bc]
  - @web3icons/common@0.11.55

## 4.1.25

### Patch Changes

- 3d7aacc: wallet: Stella (`mono`, `branded`, `background`)
- 1094931: token: Coinbase Wrapped BTC (`mono`, `branded`, `background`)
- 3d7aacc: fix network metadata:
  - robinhood: testnet `46630` → mainnet `4663` (caip2id `eip155:4663`)
  - robinhood-testnet: add for chain `46630`, reusing the robinhood icon

- Updated dependencies [3d7aacc]
- Updated dependencies [1094931]
- Updated dependencies [3d7aacc]
  - @web3icons/common@0.11.54

## 4.1.24

### Patch Changes

- aebfc6a: add 36 network entries that reuse existing token icons:

  network: Bittensor, dYdX Chain, Hydration, XPR Network, THORChain, Tezos, Internet Computer, Waves, Bitcoin Cash, Core, Dogecoin, Zcash, VeChain, NEO N3, opBNB, Terra, GalaChain, Vite, Wanchain, ZIGChain, Dexalot Subnet, Gate Layer, Oasis Emerald, Oasis Sapphire, Electroneum, Secret Network, EthereumPoW, Ergo, Alephium, ICON, Celestia, Kaspa, Canto, EDU Chain, Evmos, Numbers Mainnet

- Updated dependencies [aebfc6a]
- Updated dependencies [aebfc6a]
  - @web3icons/common@0.11.53

## 4.1.23

### Patch Changes

- d2919ea: network: Canton (`mono`, `branded`, `background`)
  network: Rabbit (`mono`, `branded`, `background`)
  token: CC (Canton Coin) (`mono`, `branded`, `background`)
  wallet: Rabbit Wallet (`mono`, `branded`, `background`)
- Updated dependencies [d2919ea]
  - @web3icons/common@0.11.52

## 4.1.22

### Patch Changes

- eca65e9: token: Animica (`mono`, `branded`, `background`)
  network: Animica (`mono`, `branded`, `background`)
- d578df4: network: Anubis (`mono`, `branded`, `background`)
- Updated dependencies [eca65e9]
- Updated dependencies [d578df4]
  - @web3icons/common@0.11.51

## 4.1.21

### Patch Changes

- 5f56071: token: Monerium EUR (`mono`, `branded`, `background`)
  token: ADI (`mono`, `branded`, `background`)
  token: ALEO (`mono`, `branded`, `background`)
  token: Fogo (`mono`, `branded`, `background`)
  token: NPRO (`mono`, `branded`, `background`)
  token: Dogecoin (`mono`)
  network: ADI Chain (`mono`, `branded`, `background`)
  network: Aleo (`mono`, `branded`, `background`)
  network: Fogo (`mono`, `branded`, `background`)
- Updated dependencies [5f56071]
  - @web3icons/common@0.11.50

## 4.1.20

### Patch Changes

- 72f3d92: token: Utya (`mono`, `branded`, `background`)
- 72f3d92: token: Tether Gold (`mono`)
- Updated dependencies [72f3d92]
- Updated dependencies [72f3d92]
  - @web3icons/common@0.11.49

## 4.1.19

### Patch Changes

- Updated dependencies [431ce03]
  - @web3icons/common@0.11.48

## 4.1.18

### Patch Changes

- 8bf0347: network: add `Robinhood` (background, branded, mono)
  network: add `Fluent` (background, branded, mono)
  exchange: add `CoinEx` (background, branded, mono)
  exchange: add `Robinhood` (background, branded, mono)
  token: add `GRAM` (background, branded, mono)
- Updated dependencies [8bf0347]
  - @web3icons/common@0.11.47

## 4.1.17

### Patch Changes

- 98733c9: token: replace current `POL` icon in favor of Polyon's rebranded `MATIC` icon.
  token: add `branded`, `background` variants for `XLM`
- Updated dependencies [98733c9]
  - @web3icons/common@0.11.46

## 4.1.16

### Patch Changes

- 54f31ab: fix abstract chain id, add abstract sepolia testnet
- Updated dependencies [54f31ab]
  - @web3icons/common@0.11.45

## 4.1.15

### Patch Changes

- c409c24: network: citrea (`mono`, `branded`, `background`)
  token: cBTC (`mono`, `branded`, `background`)
  token: USDe (`mono`, `branded`, `background`)
- Updated dependencies [c409c24]
  - @web3icons/common@0.11.44

## 4.1.14

### Patch Changes

- 053dfbd: add globally available web3icons class to all svgs
- Updated dependencies [053dfbd]
  - @web3icons/common@0.11.43

## 4.1.13

### Patch Changes

- 9bbcd3d: network: add monad-testnet (background, branded, mono)
- Updated dependencies [9bbcd3d]
  - @web3icons/common@0.11.42

## 4.1.12

### Patch Changes

- 2f08d12: network: Pulsechain (branded, background, mono)
  token: PLS (branded, background, mono)
- Updated dependencies [2f08d12]
  - @web3icons/common@0.11.41

## 4.1.11

### Patch Changes

- 7ca2358: network: Plume (branded, mono, background)
  network: Codex (branded, mono, background)
  token: PLUME (branded, mono, background)
- Updated dependencies [7ca2358]
  - @web3icons/common@0.11.40

## 4.1.10

### Patch Changes

- e6e4e86: wallet: add `Cypherock` (background, branded, mono)
  wallet: add `Daimo Pay` (background, branded, mono)
  wallet: add `Ambire` (background, branded, mono)
- Updated dependencies [e6e4e86]
  - @web3icons/common@0.11.39

## 4.1.9

### Patch Changes

- 3ee6bbb: fix x-layer chainId and caip2id
- Updated dependencies [3ee6bbb]
  - @web3icons/common@0.11.38

## 4.1.8

### Patch Changes

- ba471ec: network: add `The Open Chain` (background, branded, mono)
  network: add `Plasma` (background, branded, mono)
  token: add `Toncoin` (background, branded, mono)
  token: add `XPL` (background, branded, mono)
  exchange: add `hyperliquid` (background, branded, mono)
- Updated dependencies [ba471ec]
  - @web3icons/common@0.11.37

## 4.1.7

### Patch Changes

- 3a2af7b: network: add `tempo` (background, branded, mono)
  network: add `genesis-l1` (background, branded, mono)
  network: add `uptick` (background, branded, mono)
  network: add `crab` (background, branded, mono)
  network: add `darwinia` (background, branded, mono)
  network: `xdc-network` (background, branded, mono)
  token: add `CRAB` (background, branded, mono)
  token: add `L1` (background, branded, mono)
  token: add `UPTICK` (background, branded, mono)
  chore: fix lens network native currency symbol
- Updated dependencies [3a2af7b]
  - @web3icons/common@0.11.36

## 4.1.6

### Patch Changes

- 20b9eac: use dynamic import paths instead of string literal so vite doesn't fail

## 4.1.5

### Patch Changes

- 90b485e: improve esm module resolution compatibility
- Updated dependencies [90b485e]
  - @web3icons/common@0.11.35

## 4.1.4

### Patch Changes

- Updated dependencies
  - @web3icons/common@0.11.34

## 4.1.3

### Patch Changes

- migrate to rollup from tsup
- Updated dependencies
  - @web3icons/common@0.11.33

## 4.1.2

### Patch Changes

- add `HNS` (Handshake) token icon - https://web3icons.io/tokens/HNS
  link `MON` to existing `monad` icon - https://web3icons.io/tokens/MON
- Updated dependencies
  - @web3icons/common@0.11.32

## 4.1.1

### Patch Changes

- update coinbase exchange icon
- Updated dependencies
  - @web3icons/common@0.11.31

## 4.1.0

### Added

- New `/dynamic` entry point for dynamic icon components (TokenIcon, NetworkIcon, WalletIcon, ExchangeIcon)
- Server component compatibility for all static icon exports

### Changed

- **Important Migration**: Dynamic components should now be imported from `@web3icons/react/dynamic` instead of `@web3icons/react`

### Migration Guide

**Before:**

```jsx
import { TokenIcon, NetworkIcon } from '@web3icons/react' // ⚠️ Deprecated
```

**After:**

```jsx
import { TokenIcon, NetworkIcon } from '@web3icons/react/dynamic' // ✅ Recommended
```

**Static components** (unchanged):

```jsx
import { TokenBTC, NetworkEthereum } from '@web3icons/react' // ✅ Works in server components
```

### Fixed

- Fixed React Server Components compatibility ([#77](https://github.com/0xa3k5/web3icons/issues/77))
- Removed React hooks from main bundle to prevent server component build errors
- Dynamic components now properly isolated in separate entry point

### Technical Details

- Main bundle (`@web3icons/react`) is now server-safe (no hooks)
- Dynamic bundle (`@web3icons/react/dynamic`) contains client-only components with hooks

- Updated dependencies
  - @web3icons/common@0.11.30

## 4.0.38

### Patch Changes

- network icons:
  - `gunz` (https://web3icons/networks/gunz)
  - `flow` (https://web3icons/networks/flow)
  - `terra-classic` (https://web3icons/networks/terra-classic)
  - `juris-protocol` (https://web3icons/networks/juris-protocol)
  - `stablechain` (https://web3icons/networks-stable)

  tokens:
  - `GUN` (https://web3icons/tokens/GUN)
  - `JURIS` (https://web3icons/tokens/JURIS)

- Updated dependencies
  - @web3icons/common@0.11.29

## 4.0.37

### Patch Changes

- fix broken path on Web3Logo
- update component jsdocs to link to website

## 4.0.36

### Patch Changes

- feat: export Web3IconLogo from the react package
  feat: use factory function for component generation
  fix: tree-shaking
  chore: improve bundling and build process
- Updated dependencies
  - @web3icons/common@0.11.28

## 4.0.35

### Patch Changes

- add PEC token and pecunity wallet
- Updated dependencies
  - @web3icons/common@0.11.27

## 4.0.34

### Patch Changes

- add bahamut, hyper-evm, symbiosis
- Updated dependencies
  - @web3icons/common@0.11.26

## 4.0.33

### Patch Changes

- add networks:
  - ame-chain (branded, mono, background)
  - minima (branded, mono, background)

  add tokens:
  - AME (branded, mono, background)
  - MINIMA (branded, mono, background)

  update icons:
  - network:injective (rebranded new icon)
  - token:INJ (rebranded new icon)

- Updated dependencies
  - @web3icons/common@0.11.25

## 4.0.32

### Patch Changes

- - fixed variable shadowing bug in react component generation
  - `@webi3cons/core` and `@web3icons/react` packages now read metadata and support cross-type icon references via `filePath`
  - added strict validation: ensures all declared variants have corresponding SVG files
  - metadata `fileName` → `filePath` (format: "type:name", e.g., "network:ethereum")
  - validation: new utility checks filePath references and required variants
- Updated dependencies
  - @web3icons/common@0.11.24

## 4.0.31

### Patch Changes

- fix: move react from dependencies to devDependencies

## 4.0.30

### Patch Changes

- support react-19

## 4.0.29

### Patch Changes

- improve build process
- Updated dependencies
  - @web3icons/common@0.11.23

## 4.0.28

### Patch Changes

- add exchange:bitget (background, branded, mono)
  add token:SOPH (background, branded, mono)
  add network:arc (background, branded, mono)
- Updated dependencies
  - @web3icons/common@0.11.22

## 4.0.27

### Patch Changes

- - implemented fileName field with "type:name" format allowing multiple metadata entries to share the same icon files.
  - added --metadata-only cli flag to add-icons script for creating entries without uploading new icons.
  - added 27 testnets (sepolia, fuji, base sepolia, etc.) referencing their mainnet icons.
- Updated dependencies
  - @web3icons/common@0.11.21

## 4.0.26

### Patch Changes

- b1690da: new wallets:
  - atomic (branded, mono, background)
  - bitbox (branded, mono, background)
  - blue (branded, background)
  - exodus (branded, mono, background)
  - glow (branded, mono, background)
  - keplr (branded, mono, background)
  - kukai (branded, mono, background)
  - solfrale (branded, mono, background)
  - temple (branded, mono, background)

  replace old SafeCoin icon in favor of Safe Token (gnosis)

- update base icons to match the new brand
- Updated dependencies [b1690da]
- Updated dependencies
  - @web3icons/common@0.11.20

## 4.0.25

### Patch Changes

- 5154530: new wallets:
  - atomic (branded, mono, background)
  - bitbox (branded, mono, background)
  - blue (branded, background)
  - exodus (branded, mono, background)
  - glow (branded, mono, background)
  - keplr (branded, mono, background)
  - kukai (branded, mono, background)
  - solfrale (branded, mono, background)
  - temple (branded, mono, background)

  replace old SafeCoin icon in favor of Safe Token (gnosis)

- Updated dependencies [5154530]
  - @web3icons/common@0.11.19

## 4.0.24

### Patch Changes

- fix build

## 4.0.23

### Patch Changes

- b519f72: add Fuel network
- Updated dependencies [b519f72]
  - @web3icons/common@0.11.18

## 4.0.22

### Patch Changes

- 974f3ee: update USDC and EURC token icons

## 4.0.21

### Patch Changes

- add networks:
  - vaulta (branded, mono, background)
  - movement (branded, mono, background)
  - supra movevm (branded, mono, background)
  - stacks (branded, mono, background)

  add tokens:
  - A (branded, mono, background)

- Updated dependencies
  - @web3icons/common@0.11.17

## 4.0.20

### Patch Changes

- add EURC token
- Updated dependencies
  - @web3icons/common@0.11.16

## 4.0.19

### Patch Changes

- fix missed build

## 4.0.18

### Patch Changes

- fix memecoin token icon
- Updated dependencies
  - @web3icons/common@0.11.15

## 4.0.17

### Patch Changes

- use unichain mainnet chainid instead of testnet
- Updated dependencies
  - @web3icons/common@0.11.14

## 4.0.16

### Patch Changes

- add status network
- Updated dependencies
  - @web3icons/common@0.11.13

## 4.0.15

### Patch Changes

- add ozean network
- Updated dependencies
  - @web3icons/common@0.11.12

## 4.0.14

### Patch Changes

- add Katana network
- Updated dependencies
  - @web3icons/common@0.11.11

## 4.0.13

### Patch Changes

- add ultra network (mono,branded,background)
- Updated dependencies
  - @web3icons/common@0.11.10

## 4.0.12

### Patch Changes

- Created separate dynamic entry point for components using hooks to prevent 'use client' directive and hooks from leaking into main bundle which ensures server-side compatibility for static exports

## 4.0.11

### Patch Changes

- add mega-eth network icon
  update metamask wallet icon
  update berachain network icon
- Updated dependencies
  - @web3icons/common@0.11.9

## 4.0.10

### Patch Changes

- add peaq network
  add PEAQ token
- Updated dependencies
  - @web3icons/common@0.11.8

## 4.0.8

### Patch Changes

- add hashkey network (branded, mono, background)
  add ARI token (branded, mono, background)
  fix iotex branded icon
- Updated dependencies
  - @web3icons/common@0.11.7

## 4.0.7

### Patch Changes

- add networks: swell, autonomys - add token: SWELL
- Updated dependencies
  - @web3icons/common@0.11.6

## 4.0.6

### Patch Changes

- new networks:

  ontology (branded, mono, background)
  prom (branded, mono, background)
  ink (branded, mono, background)

  updated tokens:
  PROM (branded, mono, background)

- Updated dependencies
  - @web3icons/common@0.11.5

## 4.0.5

### Patch Changes

- add nexis network, apechain update APE token
- Updated dependencies
  - @web3icons/common@0.11.4

## 4.0.4

### Patch Changes

- quick patch for react
- Updated dependencies
  - @web3icons/common@0.11.3

## 4.0.3

### Patch Changes

- Updated dependencies
  - @web3icons/common@0.11.2

## 4.0.2

### Patch Changes

- new networks:
  Vana (background, branded, mono)
  Vara (background, branded, mono)
  Japan Open Chain (background, branded, mono)
  EXP Chain (background, branded, mono)

  new tokens:
  PNB (background, branded, mono)
  JOP (background, branded, mono)
  VARA (background, branded, mono)
  VANA (background, branded, mono)
  HUSH (background, branded, mono)
  ZRX (background, branded, mono)

  new variants:
  NEST (background, branded)

  fixed: TELOS

- Updated dependencies
  - @web3icons/common@0.11.1

## 4.0.1

### Patch Changes

- slightly reduce icon sizes for better consistency

## 4.0.0

### Major Changes

- - new `background` variant for icons.
  - add `branded` variant to most of the missing icons.
  - include `fileName` to the metadata
  - support `caip2id` for network icons.
  - performance improvements for dynamic icons (`TokenIcon`, `NetworkIcon`, `ExchangeIcon`, `WalletIcon`) (this should fix #25 and #40)
  - website improvements

  **cli:**
  - migrate from `@inquirer` to `@clack`
  - greatly improve `add-icons` flow's UX
  - cover icon deletion (fixes #33)

  **ID changes**
  renamed several network icons to align with official naming
  - `polygon` (was `polygon-pos`)
  - `multiversx` (was `elrond`)
  - `viction` (was `tomochain`)
  - `kaia` (was `klay-token`)
  - `okex` (was `okex-chain`)
  - `optimism` (was `optimistic-ethereum`)
  - `trust` (was `trust-wallet`)

  **new networks:**
  `multiversx`, `moonbase-alpha`, `nibiru`, `push`, `berachain`, `paradex`, `zero-network`, `zircuit`
  _(all available in background, branded, and mono variants.)_

  **new network variants:**
  `zora`, `xrp`, `algorand` _(background, branded)_

  **new exchanges:**
  `aevo`, `paradex` _(branded, mono, background)_

  new token variants:
  `AAG`, `ACRIA`, `AIOZ`, `ABL`, `ALGO`, `ABR`, `ARB`, `AURABAL`, `AVINOC`, `BNT`, `BBL`, `BTCST`, `GBYTE`, `CLXY`, `CSPR`, `CELR`, `CAPS`, `CTC`, `XCUR`, `DENT`, `DERC`, `DEXE`, `DIMO`, `DVI`, `ECO`, `EOS`, `EOSDT`, `ERG`, `ERTHA`, `EUROE`, `FLAME`, `FRAX`, `FXS`, `FRIN`, `FRONT`, `GCOIN`, `HFT`, `XHV`, `HBAR`, `SEILOR`, `KSM`, `LEOX`, `LGCY`, `PRISM`, `GAL`, `QUAD`, `QTCON`, `BTRFLY`, `RSR`, `XRP`, `QUARTZ`, `SCRT`, `SENATE`, `SKL`, `SLCL`, `SOLO`, `SPC`, `SFRXETH`, `SMT`, `SNS`, `EURT`, `THE`, `THEO`, `WWY`, `WING`, `WOZX`, `WBTC`, `WCFG`, `ZTG`, `ZKID`
  _(background, branded)_

  deprecated tokens:
  `BAKE`, `ALPHA`, `AST`, `ADP`, `ADX`, `ADS`, `AGLD`, `ADCO`, `AEGIS`, `AERGO`, `AERO`, `AE`, `AGI`, `AMKT`, `ASCN`, `ASTO`, `ALU`, `AMB`, `AMO`, `AMPL`, `AMP`, `ANC`, `ANGLE`, `ANKR`, `ANKRETH`, `BANANA`, `ADOGE`, `ARBI`, `ARV`, `AFC`, `ASD`, `ASIA`, `ASM`, `ASSA`, `ASTR`, `ASTRADAO`, `ASTRAFER`, `ASTROC`, `BXX`, `BABYDOGE`, `BABYSHIB`, `BABYTRUMP`, `BADGER`, `BAD`, `BAI`, `BAL`, `BAND`, `BAO`, `BFT`, `BWO`, `BIFI`, `BETS`, `BFIC`, `BHAT`, `BICO`, `BIDZ`, `BIGSB`, `BUSD`, `BISO`, `B2M`, `BGB`, `BPRO`, `BTSG`, `BTT`, `BPT`, `BONDLY`, `BONK`, `BORA`, `BORING`, `BOSON`, `BOOT`, `BOTTO`, `BOX`, `BREED`, `BTU`, `BUILD`, `BULL`, `BUMP`, `BUY`, `BURGER`, `ETHEREUM`, `BFR`, `AMZ`, `BASE`, `ORDER`, `BAN`, `S`

### Patch Changes

- Updated dependencies
  - @web3icons/common@0.11.0

## 3.16.0

### Minor Changes

- new network icons:
  - mint (branded, mono)
  - monad (branded, mono)
  - silicon (branded, mono)
  - treasure (branded, mono)

  fix arbitrum-one branded icon

### Patch Changes

- Updated dependencies
  - @web3icons/common@0.10.0

## 3.15.0

### Minor Changes

- - Support Exchanges
  - Crate ExchangeIcon (dynamic icon component)
  - New Icons:
    - Bybit (mono, branded)
    - Kucoin (mono, branded)
    - Coinbase (mono, branded)
    - 1Inch (mono, branded)
    - Balancer (mono, branded)
    - Bancor (mono, branded)
    - Binance (mono, branded)
    - Bithumb (mono, branded)
    - BitStamp (mono, branded)
    - BTC Turk (mono, branded)
    - Crypto-com (mono, branded)
    - Gate-io (mono, branded)
    - Gemini (mono, branded)
    - Kraken (mono, branded)
    - Odos (mono, branded)
    - OkX (mono, branded)
    - Pancake Swap (mono, branded)
    - ParaSwap (mono, branded)
    - Paribu (mono, branded)
    - Suhsi Swap (mono, branded)
    - SwissBorg (mono, branded)
    - Uniswap (mono, branded)
    - UpBit (mono, branded)
    - Cow Swap (mono, branded)
  - fix: build racing conditions for react

### Patch Changes

- Updated dependencies
  - @web3icons/common@0.9.0

## 3.14.0

### Minor Changes

- new networks:
  - hemi
  - lumia
  - wax
  - sonic
  - super-seed
  - rei

  new token
  - S (sonic)

### Patch Changes

- Updated dependencies
  - @web3icons/common@0.8.0

## 3.13.2

### Patch Changes

- fix networks index
- Updated dependencies
  - @web3icons/common@0.7.2

## 3.13.1

### Patch Changes

- add mantra chain
- Updated dependencies
  - @web3icons/common@0.7.1

## 3.13.0

### Minor Changes

- new tokens: BAN, BANANO
  new networks: corn, botanix

### Patch Changes

- Updated dependencies
  - @web3icons/common@0.7.0

## 3.12.1

### Patch Changes

- fix false build
- Updated dependencies
  - @web3icons/common@0.6.1

## 3.12.0

### Patch Changes

- Updated dependencies
  - @web3icons/common@0.6.0

## 3.11.0

### Minor Changes

- new networks: taiko, moonbase-alpha, lumio

### Patch Changes

- Updated dependencies
  - @web3icons/common@0.5.0

## 3.10.1

### Patch Changes

- fix unichain
- Updated dependencies
  - @web3icons/common@0.4.1

## 3.10.0

### Minor Changes

- new networks:
  - unichain
  - optopia
  - orderly
  - arweave
  - moonbeam
  - fluence
  - harmony

  new tokens:
  - ORDER

### Patch Changes

- Updated dependencies
  - @web3icons/common@0.4.0

## 3.9.0

### Patch Changes

- Updated dependencies
  - @web3icons/common@0.3.0

## 3.8.0

### Minor Changes

- 03c8c28: new networks: bob, soneium, kaia, kakarot, karura

### Patch Changes

- Updated dependencies [03c8c28]
  - @web3icons/common@0.2.0

## 3.7.1

### Patch Changes

- patch
- Updated dependencies
  - @web3icons/common@0.1.1

## 3.7.0

### Minor Changes

- create common package, this makes the react package leaner
- drop cjs support
- fix beam network shortname
- fix base token image
- add JSDoc to icon components

### Patch Changes

- Updated dependencies [bd3742e]
- Updated dependencies
  - @web3icons/common@0.1.0

## 3.6.2

### Patch Changes

- fix shortName for Beam network
- Updated dependencies
  - @web3icons/core@3.6.2

## 3.6.1

### Patch Changes

- host optimized svgs in the core package and move raw svgs out
- Updated dependencies
  - @web3icons/core@3.6.1

## 3.6.0

### Minor Changes

- New Icons
  13 new networks:
  dogechain
  hubblenet
  milkomeda-a1
  milkomeda-c1
  reya
  tenet
  rollux
  bouncebit
  mantle
  nahmii
  tombchain
  bouncebit
  reya

  Fixes & Improvements
  remove @web3icons/utils as a dependency
  reduce the dependencies of packages
  fix a typo on networks.json

### Patch Changes

- Updated dependencies
  - @web3icons/core@3.6.0

## 3.5.2

### Patch Changes

- hotfix type

## 3.5.1

### Patch Changes

- patch NetworkIcon type

## 3.5.0

### Minor Changes

- - support chainId in `NetworkIcon`
  - add 33 new network icons:
    - `coinex-smart-chain`
    - `conflux`
    - `cronos-zkevm`
    - `elastos`
    - `energy-web`
    - `enuls`
    - `ethereum-classic`
    - `flare`
    - `fraxtal`
    - `fuse`
    - `kardia`
    - `lyra`
    - `meter`
    - `oasys`
    - `okex-chain`
    - `rollux`
    - `rootstock`
    - `shiden`
    - `step`
    - `shimmer-evm`
    - `songbird`
    - `sys`
    - `theta`
    - `thundercore`
    - `ubiq`
    - `ultron`
    - `velas`
    - `tomochain`
    - `xdc`
    - `zyx`
    - `kuchain`
  - retire @web3icons/typescript-config

### Patch Changes

- Updated dependencies
  - @web3icons/core@3.5.0
  - @web3icons/utils@0.2.1

## 3.4.0

### Minor Changes

- introduce "fallback" to WalletIcon, TokenIcon and NetworkIcon. fallback prop takes in a string or ReactNode and renders that if the provided props can't find a match. e.g.: `<TokenIcon symbol="EETH" fallback="/logo.svg">` would render the `logo.svg` because `eeth` is invalid.

### Patch Changes

- Updated dependencies
  - @web3icons/utils@0.2.0
  - @web3icons/core@3.4.0

## 3.3.1

### Patch Changes

- svg.d.ts
- Updated dependencies
  - @web3icons/utils@0.1.1
  - @web3icons/core@3.3.1

## 3.3.0

### Minor Changes

- interopability issues
- fix interoperability issues

### Patch Changes

-
- patch core exports
- interopability
- fix metadata export from core
- patch
- Updated dependencies
- Updated dependencies
- Updated dependencies
- Updated dependencies
- Updated dependencies
- Updated dependencies
- Updated dependencies
  - @web3icons/utils@0.1.0
  - @web3icons/core@3.3.0

## 3.3.0-alpha.5

### Patch Changes

- interopability
- Updated dependencies
  - @web3icons/utils@0.1.0-alpha.5
  - @web3icons/core@3.3.0-alpha.5

## 3.3.0-alpha.4

### Patch Changes

-
- Updated dependencies
  - @web3icons/utils@0.1.0-alpha.4
  - @web3icons/core@3.3.0-alpha.4

## 3.3.0-alpha.3

### Patch Changes

- patch core exports
- Updated dependencies
  - @web3icons/utils@0.1.0-alpha.3
  - @web3icons/core@3.3.0-alpha.3

## 3.3.0-alpha.2

### Patch Changes

- fix metadata export from core
- Updated dependencies
  - @web3icons/utils@0.1.0-alpha.2
  - @web3icons/core@3.3.0-alpha.2

## 3.3.0-alpha.1

### Patch Changes

- patch
- Updated dependencies
  - @web3icons/utils@0.1.0-alpha.1
  - @web3icons/core@3.3.0-alpha.1

## 3.3.0-alpha.0

### Minor Changes

- interopability issues

### Patch Changes

- Updated dependencies
  - @web3icons/utils@0.1.0-alpha.0
  - @web3icons/core@3.3.0-alpha.0

## 0.0.0-alpha-20240813101020

### Patch Changes

- rollup on core
- Updated dependencies
  - @web3icons/utils@0.0.0-alpha-20240813101020
  - @web3icons/core@0.0.0-alpha-20240813101020

## 3.2.1

### Patch Changes

- fix build-script
- Updated dependencies
  - @web3icons/core@3.2.1
  - @web3icons/utils@0.0.12

## 3.2.0

### Minor Changes

- add wallet icon support (WalletIcon)
  `metamask`, `alfa1`, `argent`, `backpack`, `coin98`, `coinbase`, `enkrypt`, `imtoken`, `kraken`, `lit`, `obvious`, `okx`, `phantom`, `portal`, `rabby`, `rainbow`, `safe`, `ledger`, `soul`, `token-pocket`, `trezor`, `unipass`, `venly`, `wallet-connect`, `zengo`, `zerion`, `multis`, `alpha-wallet` `my-ether-wallet`, `pillar`, `ronin`, `sender`, `sequence`, `squads`, `trust`, `wallet-3`, `xdefi`
- improving icon matching

### Patch Changes

- Updated dependencies
  - @web3icons/core@3.2.0
  - @web3icons/utils@0.0.11

## 3.1.0

### Minor Changes

- `variant` prop is now optional and defaults to `mono` when icon has supports both variants.

## 3.0.1

### Patch Changes

-
- Updated dependencies
  - @web3icons/core@3.0.1
  - @web3icons/utils@0.0.10

## 3.0.0

### Major Changes

- rename to @web3icons

### Patch Changes

- Updated dependencies
  - @web3icons/core@3.0.0
  - @web3icons/utils@0.0.9

## 2.14.0

### Minor Changes

- new networks: `abstract` `acala` `apex-layer` `arbitrum-nova` `bitkub-chain`

### Patch Changes

- Updated dependencies
  - @web3icons/core@2.14.0
  - @web3icons/utils@0.0.8

## 2.13.0

### Minor Changes

- add new network icons: `lava-network`, `neo-x`

### Patch Changes

- Updated dependencies
  - @web3icons/core@2.13.0
  - @web3icons/utils@0.0.7

## 2.12.1

### Patch Changes

- fix some fields not being added to the metadata correctly
- Updated dependencies
  - @web3icons/core@2.12.1
  - @web3icons/utils@0.0.6

## 2.12.0

### Minor Changes

- utils: greatly improve the add-icons flow with interactive cli.

  update:
  - AAVE new branding

  new:
  - Gravity Network (branded, mono)
  - Iotex Network (branded, mono)
  - Clover Network (branded, mono)
  - G Token (branded, mono)

### Patch Changes

- Updated dependencies
  - @web3icons/core@2.12.0
  - @web3icons/utils@0.0.5

## 2.11.0

### Minor Changes

- improve svg path dimensions

### Patch Changes

- Updated dependencies
  - @web3icons/core@2.11.0

## 2.10.0

### Minor Changes

- add networks: fio, stargaze

### Patch Changes

- Updated dependencies
  - @web3icons/core@2.10.0
  - @web3icons/utils@0.0.4

## 2.9.1

### Patch Changes

- Updated dependencies
  - @web3icons/utils@0.0.3
  - @web3icons/core@2.9.1

## 2.9.0

### Minor Changes

- new network icons:
  `cosmos-hub`, `metis-andromeda`, `moonriver`, `sei-network`, `cosmos-hub`, `litecoin`, `wemix`, `near-protocol`, `hedera`, `rari`, `bitcoin`,`zetachain` `xrp(mono)`
- fix icon sizes: `aptos`, `arbitrum`, `avalanche`, `base`, `binance-smart-chain`, `cardano`, `cosmos-hub`, `ethereum`, `optimism`, `solana`, `tron`

### Patch Changes

- Updated dependencies
  - @web3icons/core@2.9.0

## 2.8.2

### Patch Changes

- fix: include name or id matching for NetworkIcon
- Updated dependencies
  - @web3icons/core@2.8.2

## 2.8.1

### Patch Changes

- fix AMZ variants
- Updated dependencies
  - @web3icons/core@2.8.1

## 2.8.0

### Minor Changes

- improvements

### Patch Changes

- Updated dependencies
  - @web3icons/core@2.8.0

## 2.7.1

### Patch Changes

- new tokens: SENSE, AMZ, USN
- Updated dependencies
  - @web3icons/core@2.7.1

## 2.7.0

### Minor Changes

- add network icons: Zora, XAI

### Patch Changes

- Updated dependencies
  - @web3icons/core@2.7.0

## 2.6.1

### Patch Changes

- patch
- Updated dependencies
  - @web3icons/core@2.6.1

## 2.6.0

### Minor Changes

- New Network icons: bitcoin,\n

### Patch Changes

- Updated dependencies
  - @web3icons/core@2.6.0

## 2.5.0

### Minor Changes

- imrpove matching for NetworkIcon

### Patch Changes

- Updated dependencies
  - @web3icons/core@2.5.0

## 2.4.0

### Patch Changes

- Updated dependencies
  - @web3icons/core@2.4.0

## 2.3.2

### Patch Changes

- Updated dependencies
  - @web3icons/core@2.3.2

## 2.3.1

### Patch Changes

-
- Updated dependencies
  - @web3icons/core@2.3.1

## 2.3.0

### Minor Changes

- new network icons: x-layer, etherlink

### Patch Changes

- Updated dependencies
  - @web3icons/core@2.3.0

## 2.2.2

### Patch Changes

- remove console logs for when the icon is not found

## 2.2.1

### Patch Changes

- Updated dependencies
  - @web3icons/core@2.2.1

## 2.2.0

### Minor Changes

- add new icons

### Patch Changes

- Updated dependencies
  - @web3icons/core@2.2.0

## 2.1.0

### Patch Changes

- Updated dependencies
  - @web3icons/core@2.1.0

## 2.0.4

### Patch Changes

- fix TokenIcon icon matching
- Updated dependencies
  - @web3icons/core@2.0.4

## 2.0.3

### Patch Changes

-
- Updated dependencies
  - @web3icons/core@2.0.3

## 2.0.2

### Patch Changes

-
- Updated dependencies
  - @web3icons/core@2.0.2

## 2.0.1

### Patch Changes

-
- Updated dependencies
  - @web3icons/core@2.0.1

## 2.0.0

### Major Changes

- fix move types to core from utils

### Patch Changes

- Updated dependencies
  - @web3icons/core@2.0.0

## 1.9.0

### Minor Changes

- add new networks

### Patch Changes

- Updated dependencies
  - @web3icons/core@1.9.0

## 1.8.1

### Patch Changes

- fix ITokenMetadata types
- Updated dependencies
  - @web3icons/core@1.8.1

## 1.8.0

### Minor Changes

- b337e2e: new network icons: aurora,base,beam,blast,boba,chiliz,cosmos,cosmos-hub,cronos,ethereum,fantom,filecoin,gnosis,hedera,injective,juno,kava,kujira,linea,loopring,manta-pacific,matic,metis,multiversx,near,neon-evm,osmosis,zpolkadot,polygon,polygon-zkevm,ronin,scroll,sei,solana,starknet,sui-1,wemix,zeta,zilliqa,zksync

### Patch Changes

- Updated dependencies [b337e2e]
  - @web3icons/core@1.8.0

## 1.7.0

### Minor Changes

- Added icons: BASE,BNB,COSMOS,BASE,BNB,COSMOS,

### Patch Changes

- Updated dependencies
  - @web3icons/core@1.7.0

## 1.6.0

### Minor Changes

- support network icons

### Patch Changes

- Updated dependencies
  - @web3icons/core@1.6.0

## 1.5.0

### Minor Changes

- fix TokenIcon component missing "color" prop

## 1.4.3

### Patch Changes

- patch build formatting

## 1.4.2

### Patch Changes

- - fix scaffold issue for imports

## 1.4.1

### Patch Changes

- fix BaseIcon import path

## 1.4.0

### Minor Changes

- Added icons: UTK,UTK,

### Patch Changes

- Updated dependencies
  - @web3icons/core@1.4.0

## 1.3.0

### Minor Changes

- Added icons: ATR,ATR,

### Patch Changes

- Updated dependencies
  - @web3icons/core@1.3.0

## 1.2.0

### Minor Changes

- d930532: Added icons: JUP,JUP,

### Patch Changes

- Updated dependencies [d930532]
  - @web3icons/core@1.2.0
