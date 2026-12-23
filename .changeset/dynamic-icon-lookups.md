---
'@web3icons/react': minor
---

fix: show an icon in cases where the dynamic components rendered nothing

- `TokenIcon` finds tokens by `id` and `name`, and by `address` with a `chainId`.
- `TokenIcon` finds `0x` addresses in any letter case, and takes network ids such as `polygon` next to `polygon-pos`.
- `NetworkIcon` takes `chainId` as a string.
- Without a `variant`, an icon that has no `mono` shows `branded`. A missing variant that you ask for shows the `fallback`.
- All four components pass `aria-label`, `style`, `onClick` and other SVG props to the icon, and to the image if the `fallback` is a URL.
