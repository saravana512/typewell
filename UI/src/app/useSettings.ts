import { useCallback, useEffect, useRef, useState } from 'react'
import { DEFAULT_SETTINGS, parseSettings } from './settings'
import type { Settings } from './settings'

const STORAGE_KEY = 'typewell.settings.v1'

function loadSettings() {
  try {
    return { settings: parseSettings(localStorage.getItem(STORAGE_KEY)), error: '' }
  } catch (cause) {
    console.error('Could not load practice settings:', cause)
    return {
      settings: DEFAULT_SETTINGS,
      error: 'Your saved practice settings could not be loaded. Default settings are in use.',
    }
  }
}

export function useSettings() {
  const [restored] = useState(loadSettings)
  const [settings, setSettings] = useState(restored.settings)
  const [settingsError, setSettingsError] = useState(restored.error)
  const snapshot = useRef(JSON.stringify(restored.settings))

  useEffect(() => {
    const value = JSON.stringify(settings)
    if (value === snapshot.current) return
    snapshot.current = value
    try {
      localStorage.setItem(STORAGE_KEY, value)
      setSettingsError('')
    } catch (cause) {
      console.error('Could not save practice settings:', cause)
      setSettingsError(
        'Your practice settings could not be saved. They will only apply until you reload.',
      )
    }
  }, [settings])

  const updateSettings = useCallback((changes: Partial<Settings>) => {
    setSettings((previous) => ({ ...previous, ...changes }))
  }, [])

  return {
    settings,
    updateSettings,
    settingsError,
    dismissSettingsError: () => setSettingsError(''),
  }
}
