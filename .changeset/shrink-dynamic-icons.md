---
'@web3icons/react': patch
---

Make the dynamic components load far less. An app that uses `TokenIcon` no longer ships all token metadata up front, and an icon that was loaded before shows in the first render.
