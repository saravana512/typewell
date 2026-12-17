import { useCallback, useEffect, useState } from 'react'
import { parseHistory } from './history'
import type { Result } from './history'

const STORAGE_KEY = 'typewell.history.v1'

export function useHistory(onStorageError: (message: string) => void) {
  const [history, setHistory] = useState<Result[]>([])

  useEffect(() => {
    try { setHistory(parseHistory(localStorage.getItem(STORAGE_KEY))) }
    catch (cause) {
      console.error('Could not load practice history:', cause)
      onStorageError('Your saved history could not be loaded. New results may not be saved until browser storage is available.')
    }
  }, [onStorageError])

  const saveResult = useCallback((result: Result) => {
    const next = [result, ...history].slice(0, 100)
    setHistory(next)
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)) }
    catch (cause) {
      console.error('Could not save practice result:', cause)
      onStorageError('This result could not be saved to your browser. You can still keep practicing.')
    }
  }, [history, onStorageError])

  return { history, saveResult }
}
