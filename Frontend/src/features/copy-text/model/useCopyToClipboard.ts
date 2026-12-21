import { useCallback, useEffect, useRef, useState } from 'react'
import { copyTextToClipboard } from '../lib/clipboard'

export type CopyStatus = 'idle' | 'copied' | 'error'

export function useCopyToClipboard(resetDelayMs = 2000) {
  const [status, setStatus] = useState<CopyStatus>('idle')
  const resetTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current)
      }
    }
  }, [])

  const copy = useCallback(
    async (text: string) => {
      const isCopied = await copyTextToClipboard(text)
      setStatus(isCopied ? 'copied' : 'error')

      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current)
      }
      resetTimerRef.current = window.setTimeout(() => {
        setStatus('idle')
        resetTimerRef.current = null
      }, resetDelayMs)
    },
    [resetDelayMs],
  )

  return { status, copy }
}
