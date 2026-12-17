import { useCallback, useEffect, useState } from 'react'
import { ThemeControls } from '../features/display/ThemeControls'
import { useDisplayTheme } from '../features/display/useDisplayTheme'
import { GuidePage } from '../features/guide/GuidePage'
import { LearnPage } from '../features/learn/LearnPage'
import { useLessonProgress } from '../features/learn/useLessonProgress'
import { PracticePage } from '../features/practice/PracticePage'
import { configKey } from '../features/practice/testConfig'
import type { TestConfig } from '../features/practice/testConfig'
import { useTypingTest } from '../features/practice/useTypingTest'
import { ProgressPage } from '../features/progress/ProgressPage'
import type { Result } from '../features/progress/history'
import { useHistory } from '../features/progress/useHistory'
import { SoundControls, SoundNotice } from '../features/sound/SoundControls'
import { useTypingSound } from '../features/sound/useTypingSound'
import { ErrorBanner } from '../shared/ErrorBanner'
import { AppLayout } from './AppLayout'
import type { Page } from './AppLayout'
import { useSettings } from './useSettings'

export default function App() {
  const [page, setPage] = useState<Page>('practice')
  const [helpOpen, setHelpOpen] = useState(false)
  const [favoritesOnly, setFavoritesOnly] = useState(false)
  const [progressFilter, setProgressFilter] = useState('')
  const [lessonRequest, setLessonRequest] = useState<string | null>(null)
  const [storageError, setStorageError] = useState('')
  const { settings, updateSettings, settingsError, dismissSettingsError } = useSettings()
  const { activeTheme, dark, systemDark, style } = useDisplayTheme(settings)
  const { history, saveResult } = useHistory(setStorageError)
  const { progress: lessonProgress, update: updateLessonProgress } = useLessonProgress(setStorageError)
  const sound = useTypingSound(setStorageError)

  const recordTest = useCallback((result: Result) => {
    saveResult(result)
    if (result.config) setProgressFilter(configKey(result.config))
  }, [saveResult])

  // Keep the test mounted at app level so it can finish while another page is open.
  const test = useTypingTest(settings, page === 'practice', recordTest, sound.playSound)
  const { inputRef, restart } = test

  useEffect(() => {
    const shortcuts = (event: KeyboardEvent) => {
      if (event.key === '?' && event.target !== inputRef.current) {
        event.preventDefault()
        setHelpOpen(true)
      }
      if (event.key === 'Escape' && !helpOpen && page === 'practice') {
        event.preventDefault()
        restart()
      }
    }
    window.addEventListener('keydown', shortcuts)
    return () => window.removeEventListener('keydown', shortcuts)
  }, [inputRef, restart, helpOpen, page])

  function renderSettings(mobile = false) {
    return <>
      <ThemeControls mobile={mobile} options={settings} activeTheme={activeTheme} dark={dark} systemDark={systemDark}
        favoritesOnly={favoritesOnly} onFavoritesOnlyChange={setFavoritesOnly} onChange={updateSettings} />
      <SoundControls mobile={mobile} enabled={sound.enabled} volume={sound.volume}
        onToggle={sound.toggleSound} onVolumeChange={sound.updateVolume} />
    </>
  }

  function openProgress(config?: TestConfig) {
    if (config) setProgressFilter(configKey(config))
    setPage('progress')
  }

  function openLearn(lessonId?: string) {
    setLessonRequest(lessonId ?? null)
    setPage('learn')
  }

  return (
    <div className={`app ${dark ? 'dark' : ''} ${activeTheme === 'colorblind-friendly' ? 'color-safe-errors' : ''}`}
      data-theme={activeTheme} data-caret-style={settings.caretStyle} style={style}>
      <AppLayout page={page} onNavigate={setPage} desktopSettings={renderSettings()} mobileSettings={renderSettings(true)}
        helpOpen={helpOpen} onHelpChange={setHelpOpen}>
        {settingsError && <ErrorBanner message={settingsError} dismissLabel="Dismiss settings error" onDismiss={dismissSettingsError} />}
        {storageError && <ErrorBanner message={storageError} onDismiss={() => setStorageError('')} />}
        {sound.showNotice && <SoundNotice onDismiss={sound.dismissNotice} />}
        {sound.soundError && <p className="sound-error" role="alert">{sound.soundError}</p>}

        {page === 'practice' && <PracticePage options={settings} onOptionsChange={updateSettings} test={test}
          history={history} caretStyle={settings.caretStyle} typingFont={settings.typingFont} onViewProgress={openProgress} />}
        {page === 'progress' && <ProgressPage history={history} filter={progressFilter}
          onFilterChange={setProgressFilter} onPractice={() => setPage('practice')} />}
        {page === 'learn' && <LearnPage onPractice={() => setPage('practice')} onGuide={() => setPage('guide')}
          progress={lessonProgress} update={updateLessonProgress} initialLessonId={lessonRequest}
          onInitialLessonHandled={() => setLessonRequest(null)} />}
        {page === 'guide' && <GuidePage progress={lessonProgress} onPractice={() => setPage('practice')}
          onLearn={openLearn} onReview={() => openLearn('daily-review')} />}
      </AppLayout>
    </div>
  )
}
