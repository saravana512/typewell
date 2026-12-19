import { lazy, useCallback, useEffect, useState } from 'react'
import { ThemeControls } from '../features/display/ThemeControls'
import { useDisplayTheme } from '../features/display/useDisplayTheme'
import { useLessonProgress } from '../features/learn/useLessonProgress'
import { PracticePage } from '../features/practice/PracticePage'
import { configKey } from '../features/practice/testConfig'
import type { TestConfig } from '../features/practice/testConfig'
import { useTypingTest } from '../features/practice/useTypingTest'
import type { Result } from '../features/progress/history'
import { useHistory } from '../features/progress/useHistory'
import { SoundControls, SoundNotice } from '../features/sound/SoundControls'
import { useTypingSound } from '../features/sound/useTypingSound'
import { ErrorBanner } from '../shared/ErrorBanner'
import { LazyContent } from '../shared/LazyContent'
import { AppLayout } from './AppLayout'
import type { Page } from './AppLayout'
import { SiteTour } from './SiteTour'
import { useSettings } from './useSettings'

const SITE_TOUR_STORAGE_KEY = 'typewell.site-tour.v1'
const GuidePage = lazy(() =>
  import('../features/guide/GuidePage').then((module) => ({ default: module.GuidePage })),
)
const LearnPage = lazy(() =>
  import('../features/learn/LearnPage').then((module) => ({ default: module.LearnPage })),
)
const ProgressPage = lazy(() =>
  import('../features/progress/ProgressPage').then((module) => ({ default: module.ProgressPage })),
)

export default function App() {
  const [page, setPage] = useState<Page>('practice')
  const [helpOpen, setHelpOpen] = useState(false)
  const [siteTourOpen, setSiteTourOpen] = useState(false)
  const [favoritesOnly, setFavoritesOnly] = useState(false)
  const [progressFilter, setProgressFilter] = useState('')
  const [lessonRequest, setLessonRequest] = useState<string | null>(null)
  const [storageError, setStorageError] = useState('')
  const { settings, updateSettings, settingsError, dismissSettingsError } = useSettings()
  const { activeTheme, dark, systemDark, style } = useDisplayTheme(settings)
  const { history, saveResult } = useHistory(setStorageError)
  const { progress: lessonProgress, update: updateLessonProgress } =
    useLessonProgress(setStorageError)
  const sound = useTypingSound(setStorageError)

  useEffect(() => {
    try {
      setSiteTourOpen(localStorage.getItem(SITE_TOUR_STORAGE_KEY) !== 'completed')
    } catch (cause) {
      console.error('Could not restore the site tour preference:', cause)
      setSiteTourOpen(true)
    }
  }, [])

  function closeSiteTour() {
    setSiteTourOpen(false)
    try {
      localStorage.setItem(SITE_TOUR_STORAGE_KEY, 'completed')
    } catch (cause) {
      console.error('Could not save the site tour preference:', cause)
      setStorageError(
        'Your tour preference could not be saved. The tour may appear again the next time you visit.',
      )
    }
  }

  const recordTest = useCallback(
    (result: Result) => {
      saveResult(result)
      if (result.config) setProgressFilter(configKey(result.config))
    },
    [saveResult],
  )

  // Keep the test mounted at app level so it can finish while another page is open.
  const test = useTypingTest(settings, page === 'practice', recordTest, sound.playSound)
  const { inputRef, restart } = test

  useEffect(() => {
    const shortcuts = (event: KeyboardEvent) => {
      if (siteTourOpen || document.querySelector('.site-tour-layer')) return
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
  }, [inputRef, restart, helpOpen, page, siteTourOpen])

  function renderSettings(mobile = false) {
    return (
      <>
        <ThemeControls
          mobile={mobile}
          options={settings}
          activeTheme={activeTheme}
          dark={dark}
          systemDark={systemDark}
          favoritesOnly={favoritesOnly}
          onFavoritesOnlyChange={setFavoritesOnly}
          onChange={updateSettings}
        />
        <SoundControls
          mobile={mobile}
          enabled={sound.enabled}
          volume={sound.volume}
          style={sound.style}
          onToggle={sound.toggleSound}
          onVolumeChange={sound.updateVolume}
          onStyleChange={sound.updateStyle}
          onPreview={sound.previewSound}
        />
      </>
    )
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
    <div
      className={`app ${dark ? 'dark' : ''} ${activeTheme === 'colorblind-friendly' ? 'color-safe-errors' : ''}`}
      data-theme={activeTheme}
      data-caret-style={settings.caretStyle}
      style={style}
    >
      <AppLayout
        page={page}
        onNavigate={setPage}
        desktopSettings={renderSettings()}
        mobileSettings={renderSettings(true)}
        helpOpen={helpOpen}
        onHelpChange={setHelpOpen}
        onTourStart={() => setSiteTourOpen(true)}
      >
        {settingsError && (
          <ErrorBanner
            message={settingsError}
            dismissLabel="Dismiss settings error"
            onDismiss={dismissSettingsError}
          />
        )}
        {storageError && (
          <ErrorBanner message={storageError} onDismiss={() => setStorageError('')} />
        )}
        {sound.showNotice && <SoundNotice onDismiss={sound.dismissNotice} />}
        {sound.soundError && (
          <p className="sound-error" role="alert">
            {sound.soundError}
          </p>
        )}

        {page === 'practice' && (
          <PracticePage
            options={settings}
            onOptionsChange={updateSettings}
            test={test}
            history={history}
            caretStyle={settings.caretStyle}
            typingFont={settings.typingFont}
            onViewProgress={openProgress}
          />
        )}
        {page !== 'practice' && (
          <LazyContent key={page}>
            {page === 'progress' && (
              <ProgressPage
                history={history}
                filter={progressFilter}
                onFilterChange={setProgressFilter}
                onPractice={() => setPage('practice')}
              />
            )}
            {page === 'learn' && (
              <LearnPage
                onPractice={() => setPage('practice')}
                onGuide={() => setPage('guide')}
                progress={lessonProgress}
                update={updateLessonProgress}
                initialLessonId={lessonRequest}
                onInitialLessonHandled={() => setLessonRequest(null)}
              />
            )}
            {page === 'guide' && (
              <GuidePage
                progress={lessonProgress}
                onPractice={() => setPage('practice')}
                onLearn={openLearn}
                onReview={() => openLearn('daily-review')}
              />
            )}
          </LazyContent>
        )}
      </AppLayout>
      <SiteTour open={siteTourOpen} onClose={closeSiteTour} />
    </div>
  )
}
