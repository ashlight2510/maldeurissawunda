import { useEffect, useRef } from 'react'
import { App } from '@capacitor/app'
import { Capacitor } from '@capacitor/core'

/** Newest handler wins: a sheet closes before its screen does. */
const stack: { run: () => void }[] = []

export function useBack(handler: () => void) {
  const entry = useRef({ run: handler })
  useEffect(() => {
    entry.current.run = handler
  })
  useEffect(() => {
    const mine = entry.current
    stack.push(mine)
    return () => {
      stack.splice(stack.indexOf(mine), 1)
    }
  }, [])
}

export function goBack() {
  const top = stack[stack.length - 1]
  top?.run()
  return Boolean(top)
}

if (Capacitor.isNativePlatform()) {
  void App.addListener('backButton', () => {
    if (!goBack()) void App.minimizeApp()
  })
} else {
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') goBack()
  })
}
