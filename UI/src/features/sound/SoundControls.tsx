import { Icon } from '../../shared/Icon'
import './sound.css'

export function SoundControls({ enabled, volume, onToggle, onVolumeChange, mobile = false }: {
  enabled: boolean
  volume: number
  onToggle: () => void
  onVolumeChange: (value: number) => void
  mobile?: boolean
}) {
  return (
    <details className={`sound-settings ${mobile ? 'mobile-sound-settings' : ''}`} onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false
    }} onKeyDown={event => {
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        event.currentTarget.open = false
        event.currentTarget.querySelector('summary')?.focus()
      }
    }}>
      <summary data-tour="sound-settings" aria-label="Sound settings" title={`Typing sound ${enabled && volume > 0 ? `on at ${volume}%` : 'muted'}`}><Icon name={enabled && volume > 0 ? 'volume' : 'muted'} size={18} /></summary>
      <div className="sound-popover" role="group" aria-label="Typing sound settings">
        <div className="sound-popover-heading"><strong>Typing sound</strong><button className={`sound-toggle ${enabled ? 'enabled' : ''}`} onClick={onToggle} aria-label="Typing sound" aria-pressed={enabled}>{enabled ? 'On' : 'Off'}</button></div>
        <div className="volume-label"><span>Volume</span><output>{volume}%{!enabled && ' · muted'}</output></div>
        <div className="volume-controls">
          <button aria-label="Decrease volume" onClick={() => onVolumeChange(Math.max(0, volume - 10))} disabled={volume === 0}>−</button>
          <input type="range" min="0" max="100" step="1" value={volume} aria-label="Typing sound volume" aria-valuetext={`${volume} percent${!enabled ? ', muted' : ''}`} onChange={event => onVolumeChange(event.currentTarget.valueAsNumber)} />
          <button aria-label="Increase volume" onClick={() => onVolumeChange(Math.min(100, volume + 10))} disabled={volume === 100}>+</button>
        </div>
        <p>{volume === 0 ? 'Volume is zero. Increase it to hear key taps.' : enabled ? 'A little rhythm for your keystrokes.' : 'Sound is muted. Turn it on to hear key taps.'}</p>
      </div>
    </details>
  )
}

export function SoundNotice({ onDismiss }: { onDismiss: () => void }) {
  return (
    <div className="sound-notice">
      <Icon name="volume" size={18} />
      <p role="status"><strong>Typing sound is on by default.</strong> Adjust the volume or mute it using the speaker beside the appearance setting. Audio starts when you type.</p>
      <button onClick={onDismiss} aria-label="Dismiss sound notification"><Icon name="close" size={16} /></button>
    </div>
  )
}
