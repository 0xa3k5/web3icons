# @web3icons/common

## 0.12.1

### Patch Changes

- 1d19d71: network: Elysium (`mono`, `branded`, `background`)
- 7151378: network: Nano (`mono`, `branded`, `background`)

## 0.12.0

### Minor Changes

- 5a0075e: Make the packages smaller. The JavaScript is minified, source maps are gone, and the React icons no longer carry base64 previews in their comments.

## 0.11.57

### Patch Changes

- c4d205b: fix: token: Tether (`mono`, `branded`, `background`) now uses the official Tether mark (rounded corners, current ₮ proportions)
  fix: token: Tether Gold (`mono`, `branded`, `background`) now uses the official Tether Gold mark: gold `#D3B25B` diamond with the ₮ as negative space, gold background square

## 0.11.56

### Patch Changes

- 5806f54: fix: GYEN and MOBI Stellar addresses now use the `CODE-ISSUER` format, like the other Stellar tokens. GYEN used a colon, and MOBI had a truncated `OBI-` code. Lookups by the old strings no longer match.
  fix: Stellar Testnet `shortName` is now `Stellar Testnet` instead of its id
  fix: BLND `marketCapRank` is `null` instead of `0`, so it no longer sorts ahead of ranked tokens

## 0.11.55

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

## 0.11.54

### Patch Changes

- 3d7aacc: wallet: Stella (`mono`, `branded`, `background`)
- 1094931: token: Coinbase Wrapped BTC (`mono`, `branded`, `background`)
- 3d7aacc: fix network metadata:
  - robinhood: testnet `46630` → mainnet `4663` (caip2id `eip155:4663`)
  - robinhood-testnet: add for chain `46630`, reusing the robinhood icon

## 0.11.53

### Patch Changes

- aebfc6a: add 36 network entries that reuse existing token icons:

  network: Bittensor, dYdX Chain, Hydration, XPR Network, THORChain, Tezos, Internet Computer, Waves, Bitcoin Cash, Core, Dogecoin, Zcash, VeChain, NEO N3, opBNB, Terra, GalaChain, Vite, Wanchain, ZIGChain, Dexalot Subnet, Gate Layer, Oasis Emerald, Oasis Sapphire, Electroneum, Secret Network, EthereumPoW, Ergo, Alephium, ICON, Celestia, Kaspa, Canto, EDU Chain, Evmos, Numbers Mainnet

- aebfc6a: fix network metadata:
  - wemix: chainId `111` → `1111` (matches caip2id)
  - mega-eth: deprecated testnet `6342` → mainnet `4326`
  - katana: Tatara testnet `129399` → mainnet `747474`
  - autonomys: deprecated Taurus testnet `490000` → Auto EVM mainnet `870`
  - near-protocol: remove incorrect EVM chainId `39`
  - fuel: remove incorrect EVM chainId `9889` / caip2id
  - manta-pacific: add caip2id `eip155:169`
  - xdc-network (chain 51): rename to "XDC Apothem Testnet"
  - tempo: add caip2id `eip155:4217`
  - tempo-testnet: add caip2id `eip155:42431`

## 0.11.52

### Patch Changes

- d2919ea: network: Canton (`mono`, `branded`, `background`)
  network: Rabbit (`mono`, `branded`, `background`)
  token: CC (Canton Coin) (`mono`, `branded`, `background`)
  wallet: Rabbit Wallet (`mono`, `branded`, `background`)

## 0.11.51

### Patch Changes

- eca65e9: token: Animica (`mono`, `branded`, `background`)
  network: Animica (`mono`, `branded`, `background`)
- d578df4: network: Anubis (`mono`, `branded`, `background`)

## 0.11.50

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

## 0.11.49

### Patch Changes

- 72f3d92: token: Utya (`mono`, `branded`, `background`)
- 72f3d92: token: Tether Gold (`mono`)

## 0.11.48

### Patch Changes

- 431ce03: remove `typescript` from peerDependencies — it blocked installs for TypeScript 6 users and force-installed TypeScript for JS-only consumers (fixes #195)

## 0.11.47

### Patch Changes

- 8bf0347: network: add `Robinhood` (background, branded, mono)
  network: add `Fluent` (background, branded, mono)
  exchange: add `CoinEx` (background, branded, mono)
  exchange: add `Robinhood` (background, branded, mono)
  token: add `GRAM` (background, branded, mono)

## 0.11.46

### Patch Changes

- 98733c9: token: replace current `POL` icon in favor of Polyon's rebranded `MATIC` icon.
  token: add `branded`, `background` variants for `XLM`

## 0.11.45

### Patch Changes

- 54f31ab: fix abstract chain id, add abstract sepolia testnet

## 0.11.44

### Patch Changes

- c409c24: network: citrea (`mono`, `branded`, `background`)
  token: cBTC (`mono`, `branded`, `background`)
  token: USDe (`mono`, `branded`, `background`)

## 0.11.43

### Patch Changes

- 053dfbd: add globally available web3icons class to all svgs

## 0.11.42

### Patch Changes

- 9bbcd3d: network: add monad-testnet (background, branded, mono)

## 0.11.41

### Patch Changes

- 2f08d12: network: Pulsechain (branded, background, mono)
  token: PLS (branded, background, mono)

## 0.11.40

### Patch Changes

- 7ca2358: network: Plume (branded, mono, background)
  network: Codex (branded, mono, background)
  token: PLUME (branded, mono, background)

## 0.11.39

### Patch Changes

- e6e4e86: wallet: add `Cypherock` (background, branded, mono)
  wallet: add `Daimo Pay` (background, branded, mono)
  wallet: add `Ambire` (background, branded, mono)

## 0.11.38

### Patch Changes

- 3ee6bbb: fix x-layer chainId and caip2id

## 0.11.37

### Patch Changes

- ba471ec: network: add `The Open Chain` (background, branded, mono)
  network: add `Plasma` (background, branded, mono)
  token: add `Toncoin` (background, branded, mono)
  token: add `XPL` (background, branded, mono)
  exchange: add `hyperliquid` (background, branded, mono)

## 0.11.36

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

## 0.11.35

### Patch Changes

- 90b485e: improve esm module resolution compatibility

## 0.11.34

### Patch Changes

- fix broken build

## 0.11.33

### Patch Changes

- migrate to rollup from tsup

## 0.11.32

### Patch Changes

- add `HNS` (Handshake) token icon - https://web3icons.io/tokens/HNS
  link `MON` to existing `monad` icon - https://web3icons.io/tokens/MON

## 0.11.31

### Patch Changes

- update coinbase exchange icon

## 0.11.30

### Patch Changes

- Fix Goerli Testnet name (was Goerli Testnet (Deprecated) -> Goerli Testnet)

## 0.11.29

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

## 0.11.28

### Patch Changes

- feat: export Web3IconLogo from the react package
  feat: use factory function for component generation
  fix: tree-shaking
  chore: improve bundling and build process

## 0.11.27

### Patch Changes

- add PEC token and pecunity wallet

## 0.11.26

### Patch Changes

- add bahamut, hyper-evm, symbiosis

## 0.11.25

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

## 0.11.24

### Patch Changes

- - fixed variable shadowing bug in react component generation
  - `@webi3cons/core` and `@web3icons/react` packages now read metadata and support cross-type icon references via `filePath`
  - added strict validation: ensures all declared variants have corresponding SVG files
  - metadata `fileName` → `filePath` (format: "type:name", e.g., "network:ethereum")
  - validation: new utility checks filePath references and required variants

## 0.11.23

### Patch Changes

- improve build process

## 0.11.22

### Patch Changes

- add exchange:bitget (background, branded, mono)
  add token:SOPH (background, branded, mono)
  add network:arc (background, branded, mono)

## 0.11.21

### Patch Changes

- - implemented fileName field with "type:name" format allowing multiple metadata entries to share the same icon files.
  - added --metadata-only cli flag to add-icons script for creating entries without uploading new icons.
  - added 27 testnets (sepolia, fuji, base sepolia, etc.) referencing their mainnet icons.

## 0.11.20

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

## 0.11.19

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

## 0.11.18

### Patch Changes

- b519f72: add Fuel network

## 0.11.17

### Patch Changes

- add networks:
  - vaulta (branded, mono, background)
  - movement (branded, mono, background)
  - supra movevm (branded, mono, background)
  - stacks (branded, mono, background)

  add tokens:
  - A (branded, mono, background)

## 0.11.16

### Patch Changes

- add EURC token

## 0.11.15

### Patch Changes

- fix memecoin token icon

## 0.11.14

### Patch Changes

- use unichain mainnet chainid instead of testnet

## 0.11.13

### Patch Changes

- add status network

## 0.11.12

### Patch Changes

- add ozean network

## 0.11.11

### Patch Changes

- add Katana network

## 0.11.10

### Patch Changes

- add ultra network (mono,branded,background)

## 0.11.9

### Patch Changes

- add mega-eth network icon
  update metamask wallet icon
  update berachain network icon

## 0.11.8

### Patch Changes

- add peaq network
  add PEAQ token

## 0.11.7

### Patch Changes

- add hashkey network (branded, mono, background)
  add ARI token (branded, mono, background)
  fix iotex branded icon

## 0.11.6

### Patch Changes

- add networks: swell, autonomys - add token: SWELL

## 0.11.5

### Patch Changes

- new networks:

  ontology (branded, mono, background)
  prom (branded, mono, background)
  ink (branded, mono, background)

  updated tokens:
  PROM (branded, mono, background)

## 0.11.4

### Patch Changes

- add nexis network, apechain update APE token

## 0.11.3

### Patch Changes

- quick patch for react

## 0.11.2

### Patch Changes

- new networks:
  - `iota-evm` (branded, mono, background)

  new tokens:
  - `VINE` (branded,mono, background)

  add branded and background variants to `IOTA` token

## 0.11.1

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

## 0.11.0

### Minor Changes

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

## 0.10.0

### Minor Changes

- new network icons:
  - mint (branded, mono)
  - monad (branded, mono)
  - silicon (branded, mono)
  - treasure (branded, mono)

  fix arbitrum-one branded icon

## 0.9.0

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

## 0.8.0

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

## 0.7.2

### Patch Changes

- fix networks index

## 0.7.1

### Patch Changes

- add mantra chain

## 0.7.0

### Minor Changes

- new tokens: BAN, BANANO
  new networks: corn, botanix

## 0.6.1

### Patch Changes

- fix false build

## 0.6.0

### Minor Changes

- update eos to new logo, add diode, lens, edgeless, world chain

## 0.5.0

### Minor Changes

- new networks: taiko, moonbase-alpha, lumio

## 0.4.1

### Patch Changes

- fix unichain

## 0.4.0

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

## 0.3.0

### Minor Changes

- update `chiliz` logo
  new networks:
  - `kroma`
  - `l3x`
  - `lightlink`
  - `lisk`
  - `lycan`

## 0.2.0

### Minor Changes

- 03c8c28: new networks: bob, soneium, kaia, kakarot, karura

## 0.1.1

### Patch Changes

- patch

## 0.1.0

### Minor Changes

- create common package, this makes the react package leaner
- drop cjs support
- fix beam network shortname
- fix base token image
- add JSDoc to icon components
