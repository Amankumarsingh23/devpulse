// DevPulse Strings and Constants
export const Strings = {
  appName: 'DevPulse',
  appVersion: '1.0.0',
  
  // Tab Labels
  tabs: {
    home: 'Home',
    discover: 'Discover',
    search: 'Search',
    bookmarks: 'Bookmarks',
    settings: 'Settings',
  },
  
  // Screen Titles
  titles: {
    home: 'Trending Today',
    discover: 'Discover',
    search: 'Search Repos',
    bookmarks: 'Bookmarks',
    settings: 'Settings',
    repoDetail: 'Repository',
  },
  
  // Empty States
  empty: {
    noData: 'No trending data for this date yet',
    noBookmarks: 'No bookmarks yet',
    noSearchResults: 'No repositories found',
    searchPlaceholder: 'Search by name or description...',
  },
  
  // Buttons
  buttons: {
    openGitHub: 'Open in GitHub',
    bookmark: 'Bookmark',
    removeBookmark: 'Remove Bookmark',
    surpriseMe: 'Surprise Me!',
    refresh: 'Refresh',
  },
  
  // Settings
  settings: {
    notifications: 'Daily Notifications',
    notificationTime: 'Notification Time',
    defaultLanguage: 'Default Language Filter',
    darkMode: 'Dark Mode',
    about: 'About DevPulse',
    howItWorks: 'How does this work?',
    howItWorksText: 'DevPulse displays trending repositories scraped daily from GitHub Trending. Data is stored in our database and updated once per day.',
  },
  
  // Notifications
  notifications: {
    title: "🔥 Today's Top Repo",
    channelName: 'Daily Trending',
  },
  
  // Languages for filters
  languages: [
    'All',
    'Python',
    'JavaScript',
    'TypeScript',
    'Rust',
    'Go',
    'Java',
    'C++',
    'C',
    'Ruby',
    'PHP',
    'Swift',
    'Kotlin',
    'Dart',
    'Shell',
  ],
};

// Format star count (1200 -> "1.2k")
export const formatStars = (count) => {
  if (!count) return '0';
  if (count >= 1000000) {
    return (count / 1000000).toFixed(1) + 'm';
  }
  if (count >= 1000) {
    return (count / 1000).toFixed(1) + 'k';
  }
  return count.toString();
};
