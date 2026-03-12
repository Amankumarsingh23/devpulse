// Settings Service using AsyncStorage
import AsyncStorage from '@react-native-async-storage/async-storage';

const SETTINGS_KEY = 'devpulse_settings';

const defaultSettings = {
  notificationsEnabled: true,
  notificationTime: '09:00',
  defaultLanguage: 'All',
  darkMode: true,
};

/**
 * Get all app settings
 * @returns {Promise<Object>} - Settings object
 */
export async function getSettings() {
  try {
    const settingsJson = await AsyncStorage.getItem(SETTINGS_KEY);
    if (settingsJson) {
      return { ...defaultSettings, ...JSON.parse(settingsJson) };
    }
    return defaultSettings;
  } catch (error) {
    console.log('Error getting settings:', error.message);
    return defaultSettings;
  }
}

/**
 * Save all app settings
 * @param {Object} settings - Settings object to save
 * @returns {Promise<boolean>} - Success status
 */
export async function saveSettings(settings) {
  try {
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    return true;
  } catch (error) {
    console.log('Error saving settings:', error.message);
    return false;
  }
}

/**
 * Update a specific setting
 * @param {string} key - Setting key
 * @param {any} value - Setting value
 * @returns {Promise<boolean>} - Success status
 */
export async function updateSetting(key, value) {
  try {
    const settings = await getSettings();
    settings[key] = value;
    await saveSettings(settings);
    return true;
  } catch (error) {
    console.log('Error updating setting:', error.message);
    return false;
  }
}

/**
 * Reset settings to defaults
 * @returns {Promise<boolean>} - Success status
 */
export async function resetSettings() {
  try {
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(defaultSettings));
    return true;
  } catch (error) {
    console.log('Error resetting settings:', error.message);
    return false;
  }
}
