// Local Notification Service - Safe wrapper for Expo Go compatibility
import { Platform } from 'react-native';

let Notifications = null;

// Try to import notifications - may fail in Expo Go SDK 53+
try {
  Notifications = require('expo-notifications');
} catch (error) {
  console.log('expo-notifications not available:', error.message);
}

// Safe notification handler setup
const setupNotificationHandler = async () => {
  try {
    if (Notifications && Notifications.setNotificationHandler) {
      Notifications.setNotificationHandler({
        handleNotification: async () => ({
          shouldShowAlert: true,
          shouldPlaySound: true,
          shouldSetBadge: false,
        }),
      });
    }
  } catch (error) {
    console.log('Notification handler setup failed:', error.message);
  }
};

// Initialize on load
setupNotificationHandler();

/**
 * Request notification permissions (local only)
 * @returns {Promise<boolean>} - Permission granted
 */
export async function requestPermissions() {
  try {
    if (!Notifications) {
      console.log('Notifications not available');
      return false;
    }
    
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
    
    // Create notification channel for Android (local notifications only)
    if (Platform.OS === 'android') {
      try {
        await Notifications.setNotificationChannelAsync('daily-trending', {
          name: 'Daily Trending',
          importance: Notifications.AndroidImportance?.HIGH || 4,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#00D4AA',
        });
      } catch (channelError) {
        console.log('Channel setup failed:', channelError.message);
      }
    }
    
    return true;
  } catch (error) {
    console.log('Permission request failed:', error.message);
    return false;
  }
}

/**
 * Schedule daily local notification
 * @param {string} time - Time in HH:mm format (e.g., "09:00")
 * @param {string} repoName - Top repo name for notification
 * @param {number} starsToday - Stars gained today
 */
export async function scheduleDailyNotification(time = '09:00', repoName = 'Unknown', starsToday = 0) {
  try {
    if (!Notifications) {
      console.log('Notifications not available');
      return false;
    }
    
    // Cancel existing notifications
    await Notifications.cancelAllScheduledNotificationsAsync();
    
    const [hours, minutes] = time.split(':').map(Number);
    
    // Schedule local notification for tomorrow at the specified time
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "\uD83D\uDD25 Today's Top Repo",
        body: `${repoName} +${starsToday} stars`,
        data: { type: 'daily_trending' },
      },
      trigger: {
        hour: hours,
        minute: minutes,
        repeats: true,
      },
    });
    
    console.log('Daily notification scheduled for', time);
    return true;
  } catch (error) {
    console.log('Scheduling notification failed:', error.message);
    return false;
  }
}

/**
 * Cancel all scheduled notifications
 */
export async function cancelAllNotifications() {
  try {
    if (!Notifications) return true;
    await Notifications.cancelAllScheduledNotificationsAsync();
    return true;
  } catch (error) {
    console.log('Cancel notifications failed:', error.message);
    return false;
  }
}

/**
 * Save notification settings (uses AsyncStorage internally)
 */
export async function saveNotificationSettings(settings) {
  try {
    const AsyncStorage = require('@react-native-async-storage/async-storage').default;
    await AsyncStorage.setItem('devpulse_notification_settings', JSON.stringify(settings));
    return true;
  } catch (error) {
    console.log('Save notification settings failed:', error.message);
    return false;
  }
}

/**
 * Get notification settings
 */
export async function getNotificationSettings() {
  try {
    const AsyncStorage = require('@react-native-async-storage/async-storage').default;
    const settingsJson = await AsyncStorage.getItem('devpulse_notification_settings');
    if (settingsJson) {
      return JSON.parse(settingsJson);
    }
    return { enabled: true, time: '09:00' };
  } catch (error) {
    console.log('Get notification settings failed:', error.message);
    return { enabled: true, time: '09:00' };
  }
}

/**
 * Send a test notification immediately
 */
export async function sendTestNotification() {
  try {
    if (!Notifications) {
      console.log('Notifications not available in Expo Go');
      return false;
    }
    
    await Notifications.scheduleNotificationAsync({
      content: {
        title: '\uD83D\uDD25 DevPulse Test',
        body: 'Local notifications are working!',
        data: { type: 'test' },
      },
      trigger: null, // Immediate
    });
    return true;
  } catch (error) {
    console.log('Test notification failed:', error.message);
    return false;
  }
}
