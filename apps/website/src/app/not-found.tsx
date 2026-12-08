'use client'
import { useEffect } from 'react'
import Link from 'next/link'
import { iconFromPath, iconPath } from '../utils/icon-route'

// Static hosting matches paths case-sensitively, so `/tokens/btc` lands here
// instead of on `/tokens/BTC`.
export default function Page(): JSX.Element {
  useEffect(() => {
    const match = iconFromPath(window.location.pathname)
    if (!match) return
    const path = iconPath(match.type, match.metadata)
    if (path !== window.location.pathname) window.location.replace(path)
  }, [])

  return (
    <main className="flex h-screen items-center justify-center">
      such empty
      <Link href="/">back to home</Link>
    </main>
  )
}
