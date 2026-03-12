// Repository Model
export interface Repo {
  id: number;
  repo_name: string;    // e.g. "facebook/react"
  owner: string;        // e.g. "facebook"
  title: string;        // e.g. "react"
  description: string;
  language: string;
  stars: number;        // total stars
  stars_today: number;  // stars gained today
  url: string;          // full GitHub URL
  date: string;         // the day this record was scraped (YYYY-MM-DD)
  created_at: string;   // timestamp
}

// Bookmark stored locally
export interface BookmarkedRepo {
  id: number;
  repo_name: string;
  owner: string;
  title: string;
  description: string;
  language: string;
  stars: number;
  url: string;
  bookmarked_at: string;
}

// Star history point for chart
export interface StarHistoryPoint {
  date: string;
  stars: number;
  stars_today: number;
}

// Settings model
export interface AppSettings {
  notificationsEnabled: boolean;
  notificationTime: string; // HH:mm format
  defaultLanguage: string;
  darkMode: boolean;
}

export const defaultSettings: AppSettings = {
  notificationsEnabled: true,
  notificationTime: '09:00',
  defaultLanguage: 'All',
  darkMode: true,
};
