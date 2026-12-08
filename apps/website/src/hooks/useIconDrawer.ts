'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import { TMetadata, TType } from '@web3icons/common'
import { IconMatch, iconFromPath, iconPath } from '../utils/icon-route'

// The open drawer is a history entry, so Back, Forward and closing the drawer
// all move through history, and `popstate` decides whether it shows.
export function useIconDrawer() {
  const [icon, setIcon] = useState<IconMatch>()
  const [isOpen, setIsOpen] = useState(false)
  // `isOpen` only turns false on `popstate`. A second close before then
  // would call `back()` again and leave the site.
  const closing = useRef(false)

  useEffect(() => {
    const onPopState = () => {
      const match = iconFromPath(window.location.pathname)
      if (match) {
        setIcon(match)
        closing.current = false
      }
      setIsOpen(Boolean(match))
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  const open = useCallback((type: TType, metadata: TMetadata) => {
    window.history.pushState(null, '', iconPath(type, metadata))
    setIcon({ type, metadata })
    setIsOpen(true)
    closing.current = false
  }, [])

  const close = useCallback(() => {
    if (closing.current) return
    closing.current = true
    window.history.back()
  }, [])

  return { icon, isOpen, open, close }
}
