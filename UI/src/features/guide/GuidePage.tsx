import { Icon } from '../../shared/Icon'
import { PageHeading } from '../../shared/PageHeading'
import { HandGuide } from '../learn/HandGuide'
import { LESSONS, LESSON_BY_ID } from '../learn/curriculum'
import type { LessonProgress } from '../learn/lessonProgress'
import { VisualKeyboard } from '../../shared/VisualKeyboard'
import { GUIDE_SECTIONS } from './guideContent'
import './guide.css'

export function GuidePage({ progress, onPractice, onLearn, onReview }: {
  progress: LessonProgress
  onPractice: () => void
  onLearn: (lessonId?: string) => void
  onReview: () => void
}) {
  const completedCount = Object.keys(progress.completed).length
  const nextLesson = LESSON_BY_ID.get(progress.lastLessonId) ?? LESSONS[progress.unlockedThrough] ?? LESSONS[0]
  const hasReview = Object.values(progress.completed).some(result => result.missedKeys.length > 0)

  return <>
    <PageHeading eyebrow="YOUR TYPING HANDBOOK" title={<>Type with ease,<br className="guide-title-break" /> one habit at a time</>}
      description="Practical guidance for comfortable, confident touch typing." />

    <section className="guide-course-hero">
      <div className="guide-hero-copy">
        <span className="guide-hero-kicker"><Icon name="book" size={15} /> A FRIENDLY PLACE TO START</span>
        <h2>{completedCount ? 'Pick up where you left off.' : 'New to touch typing?'}</h2>
        <p>Follow the interactive course from your first home-row keys through everyday typing. Short lessons, clear finger guidance, no timer pressure.</p>
        <div className="guide-hero-progress">
          <div className="guide-hero-track" aria-label={`${completedCount} of ${LESSONS.length} lessons complete`}>
            <span style={{ width: `${completedCount / LESSONS.length * 100}%` }} />
          </div>
          <span>{completedCount} / {LESSONS.length} lessons</span>
        </div>
        <div className="guide-hero-actions">
          <button className="primary-button" onClick={() => onLearn(nextLesson.id)}>
            {completedCount ? `Continue: ${nextLesson.title}` : 'Start the course'} <Icon name="arrow" size={17} />
          </button>
          <button className="guide-text-link" onClick={() => onLearn()}>View all lessons</button>
        </div>
      </div>
      <div className="guide-hero-art" aria-hidden="true">
        <div className="guide-art-orbit guide-art-orbit-one" />
        <div className="guide-art-orbit guide-art-orbit-two" />
        <span className="guide-art-spark">✦</span>
        <HandGuide activeFinger="left-index" />
        <span className="guide-art-caption">one finger at a time</span>
      </div>
    </section>

    <section className="guide-paths" aria-labelledby="guide-path-heading">
      <div className="guide-section-heading">
        <span className="guide-section-eyebrow">CHOOSE YOUR NEXT STEP</span>
        <h2 id="guide-path-heading">What would you like to work on?</h2>
      </div>
      <div className="guide-path-grid">
        <button className="guide-path-card course-path" onClick={() => onLearn(nextLesson.id)}>
          <span className="guide-path-icon"><Icon name="book" size={20} /></span>
          <span className="guide-path-text"><strong>Learn from the beginning</strong><small>Get comfortable with every key, step by step.</small></span>
          <Icon name="arrow" size={17} />
        </button>
        <button className="guide-path-card practice-path" onClick={onPractice}>
          <span className="guide-path-icon"><Icon name="keyboard" size={20} /></span>
          <span className="guide-path-text"><strong>Build your flow</strong><small>Try a practice test at your own pace.</small></span>
          <Icon name="arrow" size={17} />
        </button>
        <button className="guide-path-card review-path" onClick={() => hasReview ? onReview() : onLearn('home-fj')}>
          <span className="guide-path-icon"><Icon name="reset" size={20} /></span>
          <span className="guide-path-text"><strong>{hasReview ? 'Review tricky keys' : 'Get a quick warm-up'}</strong><small>{hasReview ? 'Practise keys you missed in lessons.' : 'Start gently with F and J.'}</small></span>
          <Icon name="arrow" size={17} />
        </button>
      </div>
    </section>

    <div className="guide-content-layout">
      <nav className="guide-toc" aria-label="Handbook contents">
        <span>ON THIS PAGE</span>
        {GUIDE_SECTIONS.map(section => <a key={section.id} href={`#${section.id}`}>
          <span>{section.number}</span>{section.title}
        </a>)}
      </nav>
      <div className="guide-sections">
        {GUIDE_SECTIONS.map(section => (
          <section className="guide-section-card" id={section.id} key={section.id}>
            <div className="guide-section-main">
              <span className="guide-section-number">{section.number}</span>
              <div className="guide-section-body">
                <h2>{section.title}</h2>
                <p className="guide-section-summary">{section.summary}</p>
                <ul>{section.points.map(point => <li key={point}><Icon name="check" size={15} />{point}</li>)}</ul>
                <button className="guide-practice-link" onClick={() => onLearn(section.lessonId)}>
                  Practise this: {section.lessonLabel} <Icon name="arrow" size={15} />
                </button>
              </div>
            </div>
            <GuideVisual type={section.visual} />
          </section>
        ))}
        <div className="guide-closing-card">
          <div><span className="guide-section-eyebrow">SMALL STEPS COUNT</span><h2>Ready to put one tip into practice?</h2>
            <p>Start with a short lesson. You can always pause and come back later.</p></div>
          <button className="primary-button" onClick={() => onLearn(nextLesson.id)}>Continue learning <Icon name="arrow" size={17} /></button>
        </div>
      </div>
    </div>
  </>
}

function GuideVisual({ type }: { type: (typeof GUIDE_SECTIONS)[number]['visual'] }) {
  if (type === 'home') {
    return <div className="guide-visual guide-home-visual">
      <span className="guide-visual-label">REST YOUR FINGERS HERE</span>
      <VisualKeyboard fingerColors showHomeRow />
      <HandGuide activeFinger="" />
    </div>
  }
  if (type === 'reach') {
    return <div className="guide-visual guide-reach-visual">
      <span className="guide-visual-label">REACH · PRESS · RETURN</span>
      <VisualKeyboard fingerColors showHomeRow expanded nextKey="e" reachFrom="d" />
      <div className="guide-reach-caption"><kbd>D</kbd><span>↗</span><kbd className="reach-target">E</kbd><span>↙</span><kbd>D</kbd></div>
    </div>
  }
  if (type === 'shift') {
    return <div className="guide-visual guide-shift-visual">
      <span className="guide-visual-label">USE THE OPPOSITE PINKY</span>
      <div className="shift-example"><kbd>right Shift</kbd><span>+</span><kbd className="capital-key">A</kbd><Icon name="arrow" size={16} /><strong>A</strong></div>
      <HandGuide activeFinger="right-pinky" />
      <p>Left-hand letter → right Shift</p>
    </div>
  }
  const visualCopy: Record<Exclude<typeof type, 'home' | 'reach' | 'shift'>, { icon: string; label: string; text: string[] }> = {
    posture: { icon: '☼', label: 'RELAXED AND READY', text: ['Shoulders soft', 'Wrists light', 'Eyes on screen'] },
    accuracy: { icon: '◎', label: 'A STEADY START', text: ['Accuracy first', 'Speed follows', 'Take your time'] },
    routine: { icon: '◷', label: 'A SHORT ROUTINE', text: ['2 min warm-up', '5 min lesson', '3 min practice'] },
    mistakes: { icon: '↺', label: 'RESET WITHOUT JUDGMENT', text: ['Pause', 'Find home', 'Try again'] },
    breaks: { icon: '✳', label: 'PAUSE AND RESET', text: ['Relax your hands', 'Look away', 'Return when ready'] },
  }
  const copy = visualCopy[type]
  return <div className={`guide-visual guide-note-visual guide-note-${type}`}>
    <span className="guide-visual-label">{copy.label}</span>
    <span className="guide-note-icon" aria-hidden="true">{copy.icon}</span>
    <div className="guide-note-points">{copy.text.map((text, index) => <span key={text}><i>{String(index + 1).padStart(2, '0')}</i>{text}</span>)}</div>
  </div>
}
