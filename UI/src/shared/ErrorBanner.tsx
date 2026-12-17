import { Icon } from './Icon'

export function ErrorBanner({ message, dismissLabel = 'Dismiss error', onDismiss }: {
  message: string
  dismissLabel?: string
  onDismiss: () => void
}) {
  return (
    <div className="error-banner" role="alert">
      {message}<button onClick={onDismiss} aria-label={dismissLabel}><Icon name="close" size={16} /></button>
    </div>
  )
}
