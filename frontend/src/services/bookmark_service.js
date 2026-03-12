// Bookmark Service using AsyncStorage
import AsyncStorage from '@react-native-async-storage/async-storage';

const BOOKMARKS_KEY = 'devpulse_bookmarks';

/**
 * Get all bookmarked repositories
 * @returns {Promise<Array>} - Array of bookmarked repos
 */
export async function getBookmarks() {
  try {
    const bookmarksJson = await AsyncStorage.getItem(BOOKMARKS_KEY);
    if (bookmarksJson) {
      return JSON.parse(bookmarksJson);
    }
    return [];
  } catch (error) {
    console.error('Error getting bookmarks:', error);
    return [];
  }
}

/**
 * Add a repository to bookmarks
 * @param {Object} repo - Repository object to bookmark
 * @returns {Promise<boolean>} - Success status
 */
export async function addBookmark(repo) {
  try {
    const bookmarks = await getBookmarks();
    
    // Check if already bookmarked
    const exists = bookmarks.some(b => b.repo_name === repo.repo_name);
    if (exists) {
      return true; // Already bookmarked
    }
    
    const bookmarkedRepo = {
      id: repo.id,
      repo_name: repo.repo_name,
      owner: repo.owner,
      title: repo.title,
      description: repo.description,
      language: repo.language,
      stars: repo.stars,
      url: repo.url,
      bookmarked_at: new Date().toISOString(),
    };
    
    bookmarks.unshift(bookmarkedRepo); // Add to beginning
    await AsyncStorage.setItem(BOOKMARKS_KEY, JSON.stringify(bookmarks));
    return true;
  } catch (error) {
    console.error('Error adding bookmark:', error);
    return false;
  }
}

/**
 * Remove a repository from bookmarks
 * @param {string} repoName - Repository name to remove
 * @returns {Promise<boolean>} - Success status
 */
export async function removeBookmark(repoName) {
  try {
    const bookmarks = await getBookmarks();
    const filtered = bookmarks.filter(b => b.repo_name !== repoName);
    await AsyncStorage.setItem(BOOKMARKS_KEY, JSON.stringify(filtered));
    return true;
  } catch (error) {
    console.error('Error removing bookmark:', error);
    return false;
  }
}

/**
 * Check if a repository is bookmarked
 * @param {string} repoName - Repository name to check
 * @returns {Promise<boolean>} - Is bookmarked
 */
export async function isBookmarked(repoName) {
  try {
    const bookmarks = await getBookmarks();
    return bookmarks.some(b => b.repo_name === repoName);
  } catch (error) {
    console.error('Error checking bookmark:', error);
    return false;
  }
}

/**
 * Clear all bookmarks
 * @returns {Promise<boolean>} - Success status
 */
export async function clearBookmarks() {
  try {
    await AsyncStorage.removeItem(BOOKMARKS_KEY);
    return true;
  } catch (error) {
    console.error('Error clearing bookmarks:', error);
    return false;
  }
}
