'use client'
import { useCallback, useEffect, useState } from 'react'
import { TMetadata, TType } from '@web3icons/common'
import { findMetadata, iconPath } from '../utils/icon-route'

interface DrawerIcon {
  type: TType
  metadata: TMetadata
}

function iconFromPath(pathname: string): DrawerIcon | undefined {
  const [types, id] = pathname.split('/').filter(Boolean)
  if (!types || !id) return undefined
  const type = types.slice(0, -1) as TType
  const metadata = findMetadata(type, id)
  return metadata && { type, metadata }
}

// The open drawer is a history entry, so Back, Forward and closing the drawer
// all move through history, and `popstate` decides whether it shows.
export function useIconDrawer() {
  const [icon, setIcon] = useState<DrawerIcon>()
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    const onPopState = () => {
      const match = iconFromPath(window.location.pathname)
      if (match) setIcon(match)
      setIsOpen(Boolean(match))
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  const open = useCallback((type: TType, metadata: TMetadata) => {
    window.history.pushState(null, '', iconPath(type, metadata))
    setIcon({ type, metadata })
    setIsOpen(true)
  }, [])

  const close = useCallback(() => window.history.back(), [])

  return { icon, isOpen, open, close }
}
