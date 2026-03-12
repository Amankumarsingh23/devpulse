// Local Notification Service
import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { Strings } from '../config/strings';

const NOTIFICATION_SETTINGS_KEY = 'devpulse_notification_settings';

// Configure notification handler
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

/**
 * Request notification permissions
 * @returns {Promise<boolean>} - Permission granted
 */
export async function requestPermissions() {
  try {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    
    if (finalStatus !== 'granted') {
      console.log('Notification permission not granted');
      return false;
    }
    
    // Create notification channel for Android
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('daily-trending', {
        name: Strings.notifications.channelName,
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#00D4AA',
      });
    }
    
    return true;
  } catch (error) {
    console.error('Error requesting notification permissions:', error);
    return false;
  }
}

/**
 * Schedule daily notification
 * @param {string} time - Time in HH:mm format (e.g., "09:00")
 * @param {string} repoName - Top repo name for notification
 * @param {number} starsToday - Stars gained today
 */
export async function scheduleDailyNotification(time = '09:00', repoName = 'Unknown', starsToday = 0) {
  try {
    // Cancel existing notifications
    await Notifications.cancelAllScheduledNotificationsAsync();
    
    const [hours, minutes] = time.split(':').map(Number);
    
    // Schedule for tomorrow at the specified time
    const trigger = {
      hour: hours,
      minute: minutes,
      repeats: true,
    };
    
    await Notifications.scheduleNotificationAsync({
      content: {
        title: Strings.notifications.title,
        body: `${repoName} +${starsToday} stars`,
        data: { type: 'daily_trending' },
      },
      trigger,
    });
    
    console.log('Daily notification scheduled for', time);
    return true;
  } catch (error) {
    console.error('Error scheduling notification:', error);
    return false;
  }
}

/**
 * Cancel all scheduled notifications
 */
export async function cancelAllNotifications() {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    return true;
  } catch (error) {
    console.error('Error canceling notifications:', error);
    return false;
  }
}

/**
 * Save notification settings
 * @param {Object} settings - { enabled: boolean, time: string }
 */
export async function saveNotificationSettings(settings) {
  try {
    await AsyncStorage.setItem(NOTIFICATION_SETTINGS_KEY, JSON.stringify(settings));
    return true;
  } catch (error) {
    console.error('Error saving notification settings:', error);
    return false;
  }
}

/**
 * Get notification settings
 * @returns {Promise<Object>} - { enabled: boolean, time: string }
 */
export async function getNotificationSettings() {
  try {
    const settingsJson = await AsyncStorage.getItem(NOTIFICATION_SETTINGS_KEY);
    if (settingsJson) {
      return JSON.parse(settingsJson);
    }
    return { enabled: true, time: '09:00' };
  } catch (error) {
    console.error('Error getting notification settings:', error);
    return { enabled: true, time: '09:00' };
  }
}

/**
 * Send a test notification immediately
 */
export async function sendTestNotification() {
  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: '🔥 DevPulse Test',
        body: 'Notifications are working!',
        data: { type: 'test' },
      },
      trigger: null, // Immediate
    });
    return true;
  } catch (error) {
    console.error('Error sending test notification:', error);
    return false;
  }
}
