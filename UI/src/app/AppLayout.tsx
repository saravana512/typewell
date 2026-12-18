import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { Icon } from '../shared/Icon'
import type { IconName } from '../shared/Icon'
import './layout.css'

export type Page = 'practice' | 'learn' | 'progress' | 'guide'

const NAV_ITEMS: { page: Page; label: string; icon: IconName }[] = [
  { page: 'practice', label: 'Typing practice', icon: 'keyboard' },
  { page: 'learn', label: 'Learn to type', icon: 'book' },
  { page: 'progress', label: 'My progress', icon: 'chart' },
  { page: 'guide', label: 'Typing handbook', icon: 'book' },
]

export function AppLayout({ page, onNavigate, desktopSettings, mobileSettings, helpOpen, onHelpChange, onTourStart, children }: {
  page: Page
  onNavigate: (page: Page) => void
  desktopSettings: ReactNode
  mobileSettings: ReactNode
  helpOpen: boolean
  onHelpChange: (open: boolean) => void
  onTourStart: () => void
  children: ReactNode
}) {
  const helpButton = useRef<HTMLButtonElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (helpOpen) dialog.current?.showModal()
    else dialog.current?.close()
  }, [helpOpen])

  function closeHelp() {
    onHelpChange(false)
    helpButton.current?.focus()
  }

  return <>
    <aside className="sidebar">
      <a className="brand" href="#practice" onClick={() => onNavigate('practice')} aria-label="Typewell home">
        <span className="brand-icon"><Icon name="keyboard" size={24} /></span>
        typewell<span className="brand-period">.</span>
      </a>
      <div className="sidebar-label">YOUR LITTLE FOCUS SPACE</div>
      <nav aria-label="Main navigation">
        {NAV_ITEMS.map(item => (
          <button className={`nav-item ${page === item.page ? 'active' : ''}`} key={item.page}
            data-tour={`nav-${item.page}`}
            onClick={() => onNavigate(item.page)} aria-current={page === item.page ? 'page' : undefined}>
            <Icon name={item.icon} /><span>{item.label}</span>{page === item.page && <span className="nav-dot" />}
          </button>
        ))}
      </nav>
      <div className="sidebar-note">
        <div className="plant" aria-hidden="true"><span /><span /><span /><i /></div>
        <p>A little practice.<br />A little better, every day.</p>
        <span>Progress, not perfection.</span>
      </div>
      <div className="sidebar-bottom">
        <div className="appearance-controls">{desktopSettings}</div>
        <button ref={helpButton} data-tour="help" onClick={() => onHelpChange(true)}><Icon name="help" size={18} /><span>Help & shortcuts</span><kbd>?</kbd></button>
        <div className="sidebar-footer">Made for your flow <span>✳</span></div>
      </div>
    </aside>

    <main>
      <header className="topbar">
        <div className="breadcrumb">Your workspace <Icon name="chevron" size={13} /><span>{NAV_ITEMS.find(item => item.page === page)?.label}</span></div>
        <div className="topbar-actions">
          <div className="local-badge"><span /> No account. Just you.</div>
          {mobileSettings}
          <button className="mobile-action" data-tour="help" onClick={() => onHelpChange(true)} aria-label="Help and shortcuts"><Icon name="help" size={17} /></button>
        </div>
      </header>
      <div className="main-content">
        {children}
        <footer className="page-footer"><span>Less noise. More flow.</span><span>typewell <span className="footer-flower">✳</span> A space to get better.</span></footer>
      </div>
    </main>

    <dialog ref={dialog} onCancel={closeHelp} onClick={event => { if (event.target === event.currentTarget) closeHelp() }} aria-labelledby="help-title">
      <div className="dialog-content">
        <button className="dialog-close" onClick={closeHelp} aria-label="Close help"><Icon name="close" /></button>
        <span className="card-icon"><Icon name="keyboard" size={25} /></span>
        <h2 id="help-title">A little help finding your flow.</h2>
        <p>Choose a timed test, a word count, or a quote. Click the text and type what you see. Use Backspace to correct mistakes.</p>
        <dl>
          <div><dt>Restart your test</dt><dd><kbd>esc</kbd></dd></div>
          <div><dt>Move between controls</dt><dd><kbd>tab</kbd></dd></div>
          <div><dt>Start the timer</dt><dd>Type the first character</dd></div>
        </dl>
        <p className="help-note">WPM is correct characters divided by five, per minute. Accuracy includes corrected mistakes. Tests keep running if you leave the practice view. History stays in this browser only; there is no backend or account.</p>
        <button className="secondary-button" onClick={() => {
          closeHelp()
          onTourStart()
        }}>Take the site tour</button>
        <button className="primary-button" onClick={closeHelp}>Got it <Icon name="check" size={16} /></button>
      </div>
    </dialog>
  </>
}
