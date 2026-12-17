import type { CSSProperties } from 'react'

export type ThemeId =
  | 'classic' | 'matcha' | 'ocean' | 'latte' | 'paper' | 'autumn'
  | 'midnight' | 'nord' | 'slate' | 'lavender' | 'rosewood' | 'sakura'
  | 'sunset' | 'neon' | 'dracula' | 'solarized' | 'monochrome'
  | 'high-contrast' | 'colorblind-friendly'
export type Appearance = 'light' | 'dark' | 'system'
export type CaretStyle = 'line' | 'block' | 'underline'
export type TypingFont = 'roboto-mono' | 'jetbrains-mono' | 'serif'

export type DisplayOptions = {
  theme: ThemeId
  appearance: Appearance
  caretStyle: CaretStyle
  typingFont: TypingFont
  favoriteThemes: ThemeId[]
  dailyTheme: boolean
}

type ThemeColors = {
  bg: string
  panel: string
  sidebar: string
  ink: string
  muted: string
  line: string
  accent: string
  softAccent: string
  key: string
  keyBorder: string
  error: string
  errorBg: string
  caret: string
  focus: string
  brand: string
  button: string
  buttonHover: string
  buttonText: string
  iconAccent: string
  plant: string
}

export type ThemeDefinition = {
  id: ThemeId
  name: string
  group: string
  description: string
  light: ThemeColors
  dark: ThemeColors
}

const palette = (
  bg: string, panel: string, sidebar: string, ink: string, muted: string, line: string,
  accent: string, softAccent: string, key: string, keyBorder: string, error: string,
  errorBg: string, caret: string, focus: string, brand: string, button: string,
  buttonHover: string, buttonText: string, iconAccent: string, plant: string,
): ThemeColors => ({
  bg, panel, sidebar, ink, muted, line, accent, softAccent, key, keyBorder, error,
  errorBg, caret, focus, brand, button, buttonHover, buttonText, iconAccent, plant,
})

export const THEMES: ThemeDefinition[] = [
  {
    id: 'classic', name: 'Classic', group: 'Calm & natural', description: 'The original Typewell green.',
    light: palette('#f9faf7', '#ffffff', '#f3f5ef', '#293d37', '#6d7971', '#e3e8df', '#4b7c61', '#f9faf7', '#f3f4ef', '#e4e8dd', '#b5473e', '#fff0ec', '#739768', '#6aa68b', '#426d53', '#52775b', '#3e6047', '#ffffff', '#8c9f75', '#9fb38e'),
    dark: palette('#19221e', '#202c25', '#1c2720', '#e0e9df', '#a8b5aa', '#344238', '#a4c6a9', '#314436', '#2b382f', '#405044', '#ff9a89', '#422b29', '#a4c6a9', '#a4c6a9', '#36543f', '#52775b', '#3e6047', '#ffffff', '#a4c6a9', '#8fa780'),
  },
  {
    id: 'matcha', name: 'Matcha', group: 'Calm & natural', description: 'Soft sage with an earthy olive accent.',
    light: palette('#f4f6ec', '#ffffff', '#edf1e2', '#303b29', '#707a65', '#dfe5d4', '#5a762d', '#f5f7ef', '#edf0e6', '#dce4d0', '#a94738', '#fff0e8', '#5e7a2e', '#789b45', '#4b6427', '#5b762f', '#485f25', '#ffffff', '#829a5d', '#94a973'),
    dark: palette('#1c2116', '#272e20', '#22291a', '#e5ebd9', '#aab498', '#3a4530', '#b5cc7a', '#354129', '#303a27', '#445338', '#ff9d83', '#492f28', '#b5cc7a', '#b5cc7a', '#536c2b', '#566b2c', '#596f31', '#ffffff', '#b5cc7a', '#98ad65'),
  },
  {
    id: 'ocean', name: 'Ocean', group: 'Calm & natural', description: 'A cool, clear teal for a fresh focus.',
    light: palette('#f2f7f8', '#ffffff', '#eaf2f3', '#25383b', '#6a797d', '#dce7e9', '#1f6f78', '#dceef0', '#eaf2f3', '#d7e5e7', '#b34b3f', '#fff0ed', '#1f6f78', '#478d95', '#195c64', '#1f6f78', '#175760', '#ffffff', '#5d9699', '#73a6a2'),
    dark: palette('#0f1e22', '#182a2f', '#14252a', '#deeaec', '#9bb0b4', '#304248', '#7cc4cc', '#203a3f', '#21353a', '#395158', '#ff9b88', '#482e2b', '#7cc4cc', '#7cc4cc', '#205d63', '#337c84', '#286970', '#ffffff', '#7cc4cc', '#63a6a7'),
  },
  {
    id: 'latte', name: 'Latte', group: 'Warm & cozy', description: 'Creamy paper and a rich coffee accent.',
    light: palette('#faf6f0', '#ffffff', '#f2ece3', '#40342b', '#75695e', '#e8ddd0', '#7a5236', '#f0e6d9', '#f2ece3', '#e6d8c8', '#a94738', '#fff0e8', '#8a6040', '#a87a55', '#69452f', '#7a5236', '#60422e', '#ffffff', '#ad896a', '#ad8b6a'),
    dark: palette('#1f1915', '#2b221d', '#251e19', '#eee3d7', '#b9a898', '#47382f', '#d4a77a', '#3c2c22', '#362a23', '#514034', '#ffa18a', '#4d3028', '#d4a77a', '#d4a77a', '#805b3d', '#946a46', '#775538', '#ffffff', '#d4a77a', '#b0875c'),
  },
  {
    id: 'paper', name: 'Paper', group: 'Warm & cozy', description: 'A quiet typewriter page in warm ivory.',
    light: palette('#fbf8f1', '#fffdf8', '#f2eee5', '#3d3a35', '#77736b', '#e6e0d4', '#5b564b', '#eeeadf', '#f2eee5', '#e5dfd3', '#a94738', '#fff0e8', '#5b564b', '#80796b', '#454139', '#514c42', '#3d3932', '#ffffff', '#918a79', '#9f9887'),
    dark: palette('#22201c', '#2e2a24', '#28251f', '#e9e3d8', '#b2aa9c', '#484239', '#e6dfcf', '#413c32', '#38342d', '#504b41', '#ff9b84', '#4a3028', '#e6dfcf', '#e6dfcf', '#555044', '#706957', '#5a5548', '#ffffff', '#c4bca9', '#aaa18d'),
  },
  {
    id: 'autumn', name: 'Autumn', group: 'Warm & cozy', description: 'Terracotta, amber, and a little golden warmth.',
    light: palette('#fbf5ec', '#fffdf9', '#f3eadc', '#44352b', '#78695c', '#e9dbca', '#ad4f28', '#fff7ee', '#f2e9dd', '#e8d8c7', '#a33e32', '#ffede7', '#b5562a', '#c17a4a', '#94451f', '#b5562a', '#92441f', '#ffffff', '#c18a58', '#bb8754'),
    dark: palette('#211812', '#30231a', '#281e16', '#f0e1d1', '#b9a08c', '#4c382a', '#e8925f', '#482d20', '#3c2b20', '#594131', '#ff9b84', '#4b2e26', '#e8925f', '#e8925f', '#87451f', '#aa6134', '#8a4e2c', '#ffffff', '#e8925f', '#ca8d54'),
  },
  {
    id: 'midnight', name: 'Midnight', group: 'Cool & focused', description: 'A quiet blue palette for late sessions.',
    light: palette('#f3f5fa', '#ffffff', '#e9edf6', '#2b344b', '#6a7690', '#dce2ef', '#2f4a8a', '#e1e8f7', '#e9edf5', '#d9e0ed', '#b44742', '#fff0ee', '#4161a3', '#647fbd', '#2b447d', '#35548f', '#283f70', '#ffffff', '#7086b5', '#879bc0'),
    dark: palette('#0e1424', '#171f32', '#131a2b', '#e3e8f5', '#a0aac1', '#303a52', '#8fa8e8', '#27334d', '#242e43', '#3a4966', '#ff9b8e', '#482f38', '#8fa8e8', '#8fa8e8', '#344d83', '#4965a0', '#3a548a', '#ffffff', '#8fa8e8', '#748eba'),
  },
  {
    id: 'nord', name: 'Nord', group: 'Cool & focused', description: 'Cool Scandinavian blue-gray with crisp contrast.',
    light: palette('#eceff4', '#f8fafc', '#e5e9f0', '#2e3440', '#687384', '#d5dce6', '#3f648f', '#dce5ef', '#e3e8ef', '#d0d8e3', '#a3423a', '#fcebe7', '#3f648f', '#7894b8', '#4c6d95', '#45688f', '#4a698d', '#ffffff', '#7592b4', '#829bb8'),
    dark: palette('#2e3440', '#373f4d', '#333b48', '#eceff4', '#aeb8c7', '#4b5565', '#88c0d0', '#333b48', '#414a59', '#566273', '#ff9c8b', '#56383a', '#88c0d0', '#88c0d0', '#496777', '#466b76', '#4e747f', '#ffffff', '#88c0d0', '#819ba9'),
  },
  {
    id: 'slate', name: 'Slate', group: 'Cool & focused', description: 'Neutral, professional, and easy to scan.',
    light: palette('#f5f6f8', '#ffffff', '#eceff3', '#29323e', '#6d7785', '#dde2e8', '#475569', '#e3e8ee', '#eceff3', '#dce1e7', '#a9433b', '#ffefeb', '#52647a', '#77889d', '#3e4d60', '#475569', '#344253', '#ffffff', '#77889a', '#8896a5'),
    dark: palette('#14171c', '#1e232b', '#191e25', '#e7ebf0', '#a0a9b5', '#343b46', '#94a3b8', '#2d3641', '#282f39', '#3d4652', '#ff9a88', '#492f2d', '#94a3b8', '#94a3b8', '#48586d', '#5d6e84', '#4a5a6f', '#ffffff', '#94a3b8', '#748396'),
  },
  {
    id: 'lavender', name: 'Lavender', group: 'Soft & elegant', description: 'Dreamy lilac with a gentle violet accent.',
    light: palette('#f7f5fb', '#ffffff', '#efebf7', '#393247', '#746d83', '#e2ddec', '#6b5b9a', '#eae5f5', '#efebf6', '#e0d9eb', '#b34448', '#fff0ee', '#7868a8', '#9585c1', '#5c4d88', '#6b5b9a', '#564979', '#ffffff', '#9a8dbb', '#a69ac4'),
    dark: palette('#1a1724', '#252130', '#201c2b', '#eae5f3', '#b0a9c2', '#3e394b', '#b9a8e8', '#332c43', '#302b3d', '#484157', '#ff9a96', '#4e3039', '#b9a8e8', '#b9a8e8', '#594985', '#7662a9', '#604f8e', '#ffffff', '#b9a8e8', '#9d8abe'),
  },
  {
    id: 'rosewood', name: 'Rosewood', group: 'Soft & elegant', description: 'Dusty rose with a grounded warm background.',
    light: palette('#fbf5f5', '#ffffff', '#f4eaea', '#403035', '#7b6c72', '#eadbdd', '#9a4f5e', '#f3e3e6', '#f3eaea', '#e7d8dc', '#a34032', '#ffede8', '#a95565', '#bd7785', '#854352', '#9a4f5e', '#7d3f4d', '#ffffff', '#b37b86', '#b5888d'),
    dark: palette('#221618', '#302023', '#291b1e', '#f0e2e4', '#bba5a8', '#4a3438', '#e3a0ae', '#432b32', '#3b2b30', '#574047', '#ff9c8f', '#4d302e', '#e3a0ae', '#e3a0ae', '#78434d', '#985965', '#804a55', '#ffffff', '#e3a0ae', '#bd8790'),
  },
  {
    id: 'sakura', name: 'Sakura', group: 'Soft & elegant', description: 'A light cherry-blossom pink, kept soft and readable.',
    light: palette('#fdf6f8', '#ffffff', '#f7eaf0', '#432e39', '#786a78', '#eddce4', '#a94369', '#f7e5ed', '#f4eaf0', '#ead9e2', '#a34032', '#ffede8', '#b44f78', '#c17898', '#963a5d', '#ad456d', '#913a5d', '#ffffff', '#c1829c', '#c08ca0'),
    dark: palette('#241820', '#33232d', '#2b1d26', '#f2e5ec', '#bea8b4', '#4d3845', '#f2a7c0', '#452b38', '#3e2d38', '#5b414f', '#ff9c8f', '#513039', '#f2a7c0', '#f2a7c0', '#85435c', '#a95570', '#904b65', '#ffffff', '#f2a7c0', '#c2859d'),
  },
  {
    id: 'sunset', name: 'Sunset', group: 'Bold & vibrant', description: 'Warm coral energy without sacrificing clarity.',
    light: palette('#fff6f0', '#ffffff', '#f9ebe4', '#412f31', '#78696d', '#edddd7', '#c24748', '#fff6f0', '#f5ebe7', '#ebd9d4', '#a23830', '#ffebe6', '#d9534f', '#dd7b69', '#b23d40', '#c24748', '#a83d3f', '#ffffff', '#ce8070', '#c79078'),
    dark: palette('#1e1218', '#2d1d24', '#25171e', '#f3e3e6', '#bba2aa', '#49323b', '#ff8a65', '#482a2c', '#3d292d', '#5a3b40', '#ff9b86', '#4d2e31', '#ff8a65', '#ff8a65', '#9b4538', '#a44c3d', '#a54e3f', '#ffffff', '#ff8a65', '#c47e65'),
  },
  {
    id: 'neon', name: 'Neon', group: 'Bold & vibrant', description: 'Arcade-inspired purple with electric mint.',
    light: palette('#f4f2ff', '#ffffff', '#ebe8fa', '#28233e', '#716a8c', '#dedaf0', '#6738c4', '#e9e2ff', '#ebe8f7', '#dcd6ed', '#b23e45', '#ffeded', '#7b2ff7', '#9364ee', '#6125c4', '#6738c4', '#5129a0', '#ffffff', '#8869ce', '#9684d1'),
    dark: palette('#0b0b14', '#171722', '#11111d', '#ecebff', '#aaa8c5', '#323241', '#39ffb6', '#17372f', '#232330', '#3b3b4b', '#ff7184', '#492832', '#39ffb6', '#39ffb6', '#39ffb6', '#39ffb6', '#29d79a', '#11111d', '#7b72e8', '#6bb49a'),
  },
  {
    id: 'dracula', name: 'Dracula', group: 'Developer favorites', description: 'Purple and pink editor-inspired colors.',
    light: palette('#f8f8f2', '#ffffff', '#efefe8', '#282a36', '#696b78', '#e0e0d7', '#7045b8', '#ebe4f7', '#efefe8', '#dfe0d8', '#b23f48', '#ffeded', '#7c4dcc', '#9676d3', '#61399f', '#7045b8', '#5e3b97', '#ffffff', '#9480bd', '#a3a38e'),
    dark: palette('#282a36', '#343644', '#2e303d', '#f8f8f2', '#b8b8c2', '#484a59', '#bd93f9', '#3e3654', '#3b3d4c', '#545665', '#ff7b82', '#512e3a', '#bd93f9', '#bd93f9', '#68519c', '#7253a7', '#7356a5', '#ffffff', '#bd93f9', '#8e8bb2'),
  },
  {
    id: 'solarized', name: 'Solarized', group: 'Developer favorites', description: 'Balanced warm paper and deep teal.',
    light: palette('#fdf6e3', '#fffaf0', '#f4ecd8', '#35434a', '#68747b', '#e7ddc6', '#176ba4', '#f4efdf', '#f3ecd9', '#e4dbc6', '#b14637', '#fff0e8', '#268bd2', '#5b9ecf', '#2076b4', '#176ba4', '#1d6ba5', '#ffffff', '#77a3b5', '#a2a27a'),
    dark: palette('#002b36', '#073642', '#04313d', '#eee8d5', '#a5b2ae', '#244852', '#62c0b1', '#12464d', '#16414a', '#2b5960', '#ff8f78', '#4d302c', '#2aa198', '#2aa198', '#176e68', '#176a62', '#196e68', '#ffffff', '#2aa198', '#719c83'),
  },
  {
    id: 'monochrome', name: 'Monochrome', group: 'Accessible & minimal', description: 'Grayscale clarity with no color distractions.',
    light: palette('#ffffff', '#ffffff', '#f1f1f1', '#161616', '#686868', '#dedede', '#333333', '#ececec', '#f1f1f1', '#d8d8d8', '#8b2f2f', '#f8eaea', '#222222', '#555555', '#222222', '#222222', '#080808', '#ffffff', '#555555', '#888888'),
    dark: palette('#0a0a0a', '#181818', '#111111', '#f2f2f2', '#b3b3b3', '#3d3d3d', '#f2f2f2', '#333333', '#292929', '#4d4d4d', '#ff9c8e', '#4a302e', '#f2f2f2', '#ffffff', '#4a4a4a', '#666666', '#4c4c4c', '#ffffff', '#c9c9c9', '#777777'),
  },
  {
    id: 'high-contrast', name: 'High Contrast', group: 'Accessible & minimal', description: 'Strong separation and bold keyboard focus.',
    light: palette('#ffffff', '#ffffff', '#f0f2f5', '#080808', '#3c4653', '#8a96a5', '#0033cc', '#e2e9ff', '#f1f3f7', '#8a96a5', '#a32618', '#ffebe7', '#0033cc', '#0033cc', '#0029a3', '#0033cc', '#0029a3', '#ffffff', '#0033cc', '#627b9a'),
    dark: palette('#000000', '#101010', '#080808', '#ffffff', '#e0e0e0', '#767676', '#ffd400', '#393000', '#202020', '#888888', '#ff9c8e', '#4a302e', '#ffd400', '#ffd400', '#ffd400', '#ffd400', '#dfb900', '#000000', '#ffd400', '#b69f00'),
  },
  {
    id: 'colorblind-friendly', name: 'Color-safe', group: 'Accessible & minimal', description: 'Blue focus and orange, underlined errors.',
    light: palette('#f7f8fa', '#ffffff', '#eceff3', '#28323c', '#63717e', '#dce2e8', '#0072b2', '#f1f5f6', '#edf0f3', '#d9e0e6', '#965000', '#fff0db', '#0072b2', '#0072b2', '#005d91', '#0072b2', '#005a8a', '#ffffff', '#4d91b5', '#8299a5'),
    dark: palette('#101a20', '#1a272e', '#142128', '#e8f0f2', '#a7b8bf', '#34464f', '#56b4e9', '#203944', '#25353d', '#40545e', '#f0a34a', '#47351f', '#56b4e9', '#56b4e9', '#175a77', '#24789e', '#1d6587', '#ffffff', '#56b4e9', '#679cad'),
  },
]

export const THEME_BY_ID = new Map(THEMES.map(theme => [theme.id, theme]))
export const THEME_IDS = THEMES.map(theme => theme.id)
export const TYPING_FONTS: { id: TypingFont; name: string; family: string }[] = [
  { id: 'roboto-mono', name: 'Roboto Mono', family: "'Roboto Mono', monospace" },
  { id: 'jetbrains-mono', name: 'JetBrains Mono', family: "'JetBrains Mono', 'Roboto Mono', monospace" },
  { id: 'serif', name: 'Soft Serif', family: "Georgia, 'Times New Roman', serif" },
]

export function isThemeId(value: unknown): value is ThemeId {
  return typeof value === 'string' && THEME_BY_ID.has(value as ThemeId)
}

export function isCaretStyle(value: unknown): value is CaretStyle {
  return value === 'line' || value === 'block' || value === 'underline'
}

export function isTypingFont(value: unknown): value is TypingFont {
  return value === 'roboto-mono' || value === 'jetbrains-mono' || value === 'serif'
}

export function getThemeStyle(themeId: ThemeId, isDark: boolean, typingFont?: string): CSSProperties {
  const colors = THEME_BY_ID.get(themeId)![isDark ? 'dark' : 'light']
  return {
    '--bg': colors.bg, '--panel': colors.panel, '--sidebar': colors.sidebar,
    '--ink': colors.ink, '--muted': colors.muted, '--line': colors.line,
    '--green': colors.accent, '--soft-green': colors.softAccent, '--key': colors.key,
    '--key-border': colors.keyBorder, '--error': colors.error, '--error-bg': colors.errorBg,
    '--caret': colors.caret, '--focus': colors.focus, '--brand': colors.brand,
    '--button': colors.button, '--button-hover': colors.buttonHover,
    '--button-text': colors.buttonText, '--icon-accent': colors.iconAccent, '--plant': colors.plant,
    ...(typingFont ? { '--typing-font': typingFont } : {}),
  } as CSSProperties
}

export function dailyThemeId(date = new Date()): ThemeId {
  const day = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000)
  return THEMES[1 + day % (THEMES.length - 1)].id
}
