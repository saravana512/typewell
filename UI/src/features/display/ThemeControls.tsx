import { memo, useEffect, useRef } from 'react'
import { Icon } from '../../shared/Icon'
import {
  getThemeStyle,
  isCaretStyle,
  isTypingFont,
  THEME_BY_ID,
  THEMES,
  TYPING_FONTS,
} from './themes'
import type { DisplayOptions, ThemeId } from './themes'
import './theme.css'

export const ThemeControls = memo(function ThemeControls({
  options: { appearance, caretStyle, typingFont, favoriteThemes, dailyTheme },
  activeTheme,
  dark,
  systemDark,
  favoritesOnly,
  onFavoritesOnlyChange,
  onChange,
  mobile = false,
}: {
  options: DisplayOptions
  activeTheme: ThemeId
  dark: boolean
  systemDark: boolean
  favoritesOnly: boolean
  onFavoritesOnlyChange: (value: boolean) => void
  onChange: (changes: Partial<DisplayOptions>) => void
  mobile?: boolean
}) {
  const visibleThemes = favoritesOnly
    ? THEMES.filter((item) => favoriteThemes.includes(item.id))
    : THEMES
  const groupedThemes = [...new Set(visibleThemes.map((item) => item.group))]
  const detailsRef = useRef<HTMLDetailsElement>(null)

  useEffect(() => {
    const dismissOnOutsideClick = (event: MouseEvent) => {
      const details = detailsRef.current
      if (details?.open && event.target instanceof Node && !details.contains(event.target)) {
        details.open = false
      }
    }
    document.addEventListener('click', dismissOnOutsideClick, true)
    return () => document.removeEventListener('click', dismissOnOutsideClick, true)
  }, [])

  function closeThemes() {
    const details = detailsRef.current
    details?.querySelector('summary')?.focus()
    if (details) details.open = false
  }

  return (
    <details
      ref={detailsRef}
      className={`theme-settings ${mobile ? 'mobile-theme-settings' : ''}`}
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
          event.currentTarget.open = false
        }
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.preventDefault()
          event.stopPropagation()
          closeThemes()
        }
      }}
    >
      <summary
        data-tour="theme-settings"
        aria-label="Theme and display settings"
        title="Theme and display settings"
      >
        <span aria-hidden="true">◉</span>
        {!mobile && <span>Theme & display</span>}
      </summary>
      <div className="theme-popover" role="group" aria-label="Theme and display settings">
        <div className="theme-panel-heading">
          <div>
            <strong>Make it yours</strong>
            <span>Changes apply across the whole app.</span>
          </div>
          <button
            type="button"
            className="theme-close"
            aria-label="Close theme settings"
            onClick={closeThemes}
          >
            <Icon name="close" size={18} />
          </button>
        </div>
        <div className="theme-control-block">
          <span className="theme-control-label">Appearance</span>
          <div className="appearance-options" role="group" aria-label="Appearance">
            {(['light', 'dark', 'system'] as const).map((item) => (
              <button
                key={item}
                type="button"
                className={appearance === item ? 'selected' : ''}
                aria-pressed={appearance === item}
                onClick={() => onChange({ appearance: item })}
              >
                {item[0].toUpperCase() + item.slice(1)}
              </button>
            ))}
          </div>
          {appearance === 'system' && (
            <span className="theme-system-note">
              Following your device: {systemDark ? 'Dark' : 'Light'}.
            </span>
          )}
        </div>
        <div className="theme-list-heading">
          <span className="theme-control-label">
            Themes <small>{dailyTheme ? `Today: ${THEME_BY_ID.get(activeTheme)?.name}` : ''}</small>
          </span>
          <button
            type="button"
            className={`favorite-filter ${favoritesOnly ? 'selected' : ''}`}
            aria-pressed={favoritesOnly}
            onClick={() => onFavoritesOnlyChange(!favoritesOnly)}
          >
            ★ Favorites
          </button>
        </div>
        {groupedThemes.length ? (
          <div className="theme-list">
            {groupedThemes.map((group) => (
              <section className="theme-group" key={group} aria-label={group}>
                <h3>{group}</h3>
                <div className="theme-grid">
                  {visibleThemes
                    .filter((item) => item.group === group)
                    .map((item) => {
                      const chosen = activeTheme === item.id
                      const favorited = favoriteThemes.includes(item.id)
                      return (
                        <article
                          className={`theme-option ${chosen ? 'chosen' : ''}`}
                          key={item.id}
                          style={getThemeStyle(item.id, dark)}
                        >
                          <button
                            type="button"
                            className="theme-choice"
                            aria-label={`Use ${item.name} theme`}
                            aria-pressed={chosen}
                            onClick={() => onChange({ theme: item.id, dailyTheme: false })}
                          >
                            <span className="theme-swatch" aria-hidden="true">
                              <i />
                              <b />
                            </span>
                            <span className="theme-choice-copy">
                              <strong>
                                {item.name}
                                {item.id === 'classic' ? ' · Default' : ''}
                              </strong>
                              <small>{item.description}</small>
                            </span>
                            {chosen && (
                              <span className="theme-check" aria-label="Selected">
                                ✓
                              </span>
                            )}
                          </button>
                          <button
                            type="button"
                            className={`theme-favorite ${favorited ? 'favorited' : ''}`}
                            aria-label={`${favorited ? 'Remove' : 'Add'} ${item.name} ${favorited ? 'from' : 'to'} favorites`}
                            aria-pressed={favorited}
                            onClick={() =>
                              onChange({
                                favoriteThemes: favorited
                                  ? favoriteThemes.filter((id) => id !== item.id)
                                  : [...favoriteThemes, item.id],
                              })
                            }
                          >
                            {favorited ? '★' : '☆'}
                          </button>
                        </article>
                      )
                    })}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <p className="no-favorites">No favorites yet. Tap the star on a theme to save it here.</p>
        )}
        <div className="theme-extra-controls">
          <label className="daily-theme-toggle">
            <input
              type="checkbox"
              checked={dailyTheme}
              onChange={(event) => onChange({ dailyTheme: event.currentTarget.checked })}
            />
            <span>
              <strong>Theme of the day</strong>
              <small>Explore a different palette each day.</small>
            </span>
          </label>
          <label className="theme-select">
            <span>Typing font</span>
            <select
              value={typingFont}
              onChange={(event) => {
                const selected = event.currentTarget.value
                if (isTypingFont(selected)) onChange({ typingFont: selected })
              }}
            >
              {TYPING_FONTS.map((font) => (
                <option key={font.id} value={font.id}>
                  {font.name}
                </option>
              ))}
            </select>
          </label>
          <label className="theme-select">
            <span>Caret style</span>
            <select
              value={caretStyle}
              onChange={(event) => {
                const selected = event.currentTarget.value
                if (isCaretStyle(selected)) onChange({ caretStyle: selected })
              }}
            >
              <option value="line">Line</option>
              <option value="block">Block</option>
              <option value="underline">Underline</option>
            </select>
          </label>
        </div>
      </div>
    </details>
  )
})
