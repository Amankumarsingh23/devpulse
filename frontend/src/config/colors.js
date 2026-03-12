// DevPulse Color Palette
export const Colors = {
  // Dark Theme (Default)
  dark: {
    primary: '#00D4AA',
    background: '#0D1117',
    card: '#161B22',
    cardBorder: '#30363D',
    text: '#E6EDF3',
    textSecondary: '#8B949E',
    textMuted: '#6E7681',
    accent: '#00D4AA',
    error: '#F85149',
    warning: '#D29922',
    success: '#3FB950',
    star: '#E3B341',
  },
  // Light Theme
  light: {
    primary: '#00A88A',
    background: '#FFFFFF',
    card: '#F6F8FA',
    cardBorder: '#D0D7DE',
    text: '#24292F',
    textSecondary: '#57606A',
    textMuted: '#8C959F',
    accent: '#00A88A',
    error: '#CF222E',
    warning: '#BF8700',
    success: '#1A7F37',
    star: '#BF8700',
  },
  // Language Badge Colors
  languages: {
    Python: '#3572A5',
    JavaScript: '#F7DF1E',
    TypeScript: '#3178C6',
    Rust: '#DEA584',
    Go: '#00ADD8',
    Java: '#B07219',
    'C++': '#F34B7D',
    C: '#555555',
    Ruby: '#CC342D',
    PHP: '#4F5D95',
    Swift: '#FFAC45',
    Kotlin: '#A97BFF',
    Dart: '#00B4AB',
    Scala: '#C22D40',
    Elixir: '#6E4A7E',
    Shell: '#89E051',
    Vue: '#41B883',
    CSS: '#563D7C',
    HTML: '#E34C26',
    default: '#8B949E',
  },
};

export const getLanguageColor = (language) => {
  return Colors.languages[language] || Colors.languages.default;
};
