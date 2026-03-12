// Settings Screen
import React, { useState, useEffect } from 'react';
import { View, ScrollView, Text, StyleSheet, TouchableOpacity, Switch, Modal, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../src/context/ThemeContext';
import { getSettings, saveSettings } from '../src/services/settings_service';
import { requestPermissions, scheduleDailyNotification, cancelAllNotifications, sendTestNotification } from '../src/services/notification_service';
import { Strings } from '../src/config/strings';

export default function SettingsScreen() {
  const { colors, isDark, toggleTheme } = useTheme();
  const [settings, setSettings] = useState({
    notificationsEnabled: true,
    notificationTime: '09:00',
    defaultLanguage: 'All',
    darkMode: true,
  });
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [showLanguagePicker, setShowLanguagePicker] = useState(false);
  const [showAbout, setShowAbout] = useState(false);
  const [showHowItWorks, setShowHowItWorks] = useState(false);
  
  useEffect(() => {
    loadSettings();
  }, []);
  
  const loadSettings = async () => {
    const loadedSettings = await getSettings();
    setSettings(loadedSettings);
  };
  
  const updateSetting = async (key, value) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    await saveSettings(newSettings);
    
    // Handle notification toggle
    if (key === 'notificationsEnabled') {
      if (value) {
        const granted = await requestPermissions();
        if (granted) {
          await scheduleDailyNotification(settings.notificationTime);
        } else {
          Alert.alert('Permission Required', 'Please enable notifications in your device settings.');
          setSettings({ ...newSettings, notificationsEnabled: false });
          await saveSettings({ ...newSettings, notificationsEnabled: false });
        }
      } else {
        await cancelAllNotifications();
      }
    }
    
    // Handle notification time change
    if (key === 'notificationTime' && settings.notificationsEnabled) {
      await scheduleDailyNotification(value);
    }
  };
  
  const handleDarkModeToggle = async () => {
    toggleTheme();
    updateSetting('darkMode', !isDark);
  };
  
  const handleTestNotification = async () => {
    const sent = await sendTestNotification();
    if (sent) {
      Alert.alert('Success', 'Test notification sent!');
    } else {
      Alert.alert('Error', 'Failed to send test notification. Please check permissions.');
    }
  };
  
  const hours = Array.from({ length: 24 }, (_, i) => i.toString().padStart(2, '0'));
  const minutes = ['00', '15', '30', '45'];
  
  const [selectedHour, selectedMinute] = settings.notificationTime.split(':');
  
  // Time Picker Modal
  const renderTimePickerModal = () => (
    <Modal visible={showTimePicker} transparent animationType="slide">
      <View style={styles.modalOverlay}>
        <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
          <Text style={[styles.modalTitle, { color: colors.text }]}>Notification Time</Text>
          
          <View style={styles.timePickerRow}>
            <ScrollView style={styles.timePicker} showsVerticalScrollIndicator={false}>
              {hours.map(hour => (
                <TouchableOpacity
                  key={hour}
                  style={[
                    styles.timeOption,
                    selectedHour === hour && { backgroundColor: colors.primary }
                  ]}
                  onPress={() => {
                    const newTime = `${hour}:${selectedMinute}`;
                    updateSetting('notificationTime', newTime);
                  }}
                >
                  <Text style={[
                    styles.timeOptionText,
                    { color: selectedHour === hour ? '#0D1117' : colors.text }
                  ]}>{hour}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            
            <Text style={[styles.timeSeparator, { color: colors.text }]}>:</Text>
            
            <ScrollView style={styles.timePicker} showsVerticalScrollIndicator={false}>
              {minutes.map(minute => (
                <TouchableOpacity
                  key={minute}
                  style={[
                    styles.timeOption,
                    selectedMinute === minute && { backgroundColor: colors.primary }
                  ]}
                  onPress={() => {
                    const newTime = `${selectedHour}:${minute}`;
                    updateSetting('notificationTime', newTime);
                  }}
                >
                  <Text style={[
                    styles.timeOptionText,
                    { color: selectedMinute === minute ? '#0D1117' : colors.text }
                  ]}>{minute}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
          
          <TouchableOpacity
            style={[styles.doneButton, { backgroundColor: colors.primary }]}
            onPress={() => setShowTimePicker(false)}
          >
            <Text style={styles.doneButtonText}>Done</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
  
  // Language Picker Modal
  const renderLanguagePickerModal = () => (
    <Modal visible={showLanguagePicker} transparent animationType="slide">
      <View style={styles.modalOverlay}>
        <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
          <Text style={[styles.modalTitle, { color: colors.text }]}>Default Language</Text>
          
          <ScrollView style={styles.languageList} showsVerticalScrollIndicator={false}>
            {Strings.languages.map(lang => (
              <TouchableOpacity
                key={lang}
                style={[
                  styles.languageOption,
                  settings.defaultLanguage === lang && { backgroundColor: colors.primary + '20' }
                ]}
                onPress={() => {
                  updateSetting('defaultLanguage', lang);
                  setShowLanguagePicker(false);
                }}
              >
                <Text style={[
                  styles.languageOptionText,
                  { color: settings.defaultLanguage === lang ? colors.primary : colors.text }
                ]}>{lang}</Text>
                {settings.defaultLanguage === lang && (
                  <Ionicons name="checkmark" size={20} color={colors.primary} />
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>
          
          <TouchableOpacity
            style={[styles.doneButton, { backgroundColor: colors.cardBorder }]}
            onPress={() => setShowLanguagePicker(false)}
          >
            <Text style={[styles.doneButtonText, { color: colors.text }]}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
  
  // About Modal
  const renderAboutModal = () => (
    <Modal visible={showAbout} transparent animationType="fade">
      <View style={styles.modalOverlay}>
        <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
          <View style={styles.aboutHeader}>
            <View style={[styles.appIcon, { backgroundColor: colors.primary }]}>
              <Ionicons name="pulse" size={32} color="#0D1117" />
            </View>
            <Text style={[styles.appName, { color: colors.text }]}>{Strings.appName}</Text>
            <Text style={[styles.appVersion, { color: colors.textSecondary }]}>Version {Strings.appVersion}</Text>
          </View>
          
          <Text style={[styles.aboutDescription, { color: colors.textSecondary }]}>
            A GitHub Trending repository tracker and analytics tool for developers.
          </Text>
          
          <View style={styles.aboutFeatures}>
            <View style={styles.featureItem}>
              <Ionicons name="flame" size={20} color={colors.primary} />
              <Text style={[styles.featureText, { color: colors.text }]}>Daily trending repos</Text>
            </View>
            <View style={styles.featureItem}>
              <Ionicons name="analytics" size={20} color={colors.primary} />
              <Text style={[styles.featureText, { color: colors.text }]}>Star growth analytics</Text>
            </View>
            <View style={styles.featureItem}>
              <Ionicons name="bookmark" size={20} color={colors.primary} />
              <Text style={[styles.featureText, { color: colors.text }]}>Offline bookmarks</Text>
            </View>
          </View>
          
          <TouchableOpacity
            style={[styles.doneButton, { backgroundColor: colors.primary }]}
            onPress={() => setShowAbout(false)}
          >
            <Text style={styles.doneButtonText}>Close</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
  
  // How It Works Modal
  const renderHowItWorksModal = () => (
    <Modal visible={showHowItWorks} transparent animationType="fade">
      <View style={styles.modalOverlay}>
        <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
          <View style={styles.howItWorksHeader}>
            <Ionicons name="information-circle" size={48} color={colors.primary} />
            <Text style={[styles.modalTitle, { color: colors.text, marginTop: 12 }]}>
              How does this work?
            </Text>
          </View>
          
          <Text style={[styles.howItWorksText, { color: colors.textSecondary }]}>
            {Strings.settings.howItWorksText}
          </Text>
          
          <View style={[styles.infoBox, { backgroundColor: colors.background }]}>
            <Ionicons name="time" size={20} color={colors.primary} />
            <Text style={[styles.infoBoxText, { color: colors.text }]}>
              Data is refreshed once daily from GitHub Trending.
            </Text>
          </View>
          
          <TouchableOpacity
            style={[styles.doneButton, { backgroundColor: colors.primary }]}
            onPress={() => setShowHowItWorks(false)}
          >
            <Text style={styles.doneButtonText}>Got it!</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
  
  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Notifications Section */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>NOTIFICATIONS</Text>
        
        <View style={[styles.settingRow, { backgroundColor: colors.card }]}>
          <View style={styles.settingLeft}>
            <Ionicons name="notifications" size={22} color={colors.primary} />
            <Text style={[styles.settingLabel, { color: colors.text }]}>
              {Strings.settings.notifications}
            </Text>
          </View>
          <Switch
            value={settings.notificationsEnabled}
            onValueChange={(value) => updateSetting('notificationsEnabled', value)}
            trackColor={{ false: colors.cardBorder, true: colors.primary + '60' }}
            thumbColor={settings.notificationsEnabled ? colors.primary : colors.textMuted}
          />
        </View>
        
        <TouchableOpacity
          style={[styles.settingRow, { backgroundColor: colors.card }]}
          onPress={() => setShowTimePicker(true)}
          disabled={!settings.notificationsEnabled}
        >
          <View style={styles.settingLeft}>
            <Ionicons name="time" size={22} color={settings.notificationsEnabled ? colors.primary : colors.textMuted} />
            <Text style={[styles.settingLabel, { color: settings.notificationsEnabled ? colors.text : colors.textMuted }]}>
              {Strings.settings.notificationTime}
            </Text>
          </View>
          <Text style={[styles.settingValue, { color: settings.notificationsEnabled ? colors.textSecondary : colors.textMuted }]}>
            {settings.notificationTime}
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.settingRow, { backgroundColor: colors.card }]}
          onPress={handleTestNotification}
        >
          <View style={styles.settingLeft}>
            <Ionicons name="paper-plane" size={22} color={colors.primary} />
            <Text style={[styles.settingLabel, { color: colors.text }]}>Test Notification</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
        </TouchableOpacity>
      </View>
      
      {/* Preferences Section */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>PREFERENCES</Text>
        
        <TouchableOpacity
          style={[styles.settingRow, { backgroundColor: colors.card }]}
          onPress={() => setShowLanguagePicker(true)}
        >
          <View style={styles.settingLeft}>
            <Ionicons name="code-slash" size={22} color={colors.primary} />
            <Text style={[styles.settingLabel, { color: colors.text }]}>
              {Strings.settings.defaultLanguage}
            </Text>
          </View>
          <View style={styles.settingRight}>
            <Text style={[styles.settingValue, { color: colors.textSecondary }]}>
              {settings.defaultLanguage}
            </Text>
            <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
          </View>
        </TouchableOpacity>
        
        <View style={[styles.settingRow, { backgroundColor: colors.card }]}>
          <View style={styles.settingLeft}>
            <Ionicons name="moon" size={22} color={colors.primary} />
            <Text style={[styles.settingLabel, { color: colors.text }]}>
              {Strings.settings.darkMode}
            </Text>
          </View>
          <Switch
            value={isDark}
            onValueChange={handleDarkModeToggle}
            trackColor={{ false: colors.cardBorder, true: colors.primary + '60' }}
            thumbColor={isDark ? colors.primary : colors.textMuted}
          />
        </View>
      </View>
      
      {/* About Section */}
      <View style={[styles.section, { marginBottom: 40 }]}>
        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>ABOUT</Text>
        
        <TouchableOpacity
          style={[styles.settingRow, { backgroundColor: colors.card }]}
          onPress={() => setShowHowItWorks(true)}
        >
          <View style={styles.settingLeft}>
            <Ionicons name="help-circle" size={22} color={colors.primary} />
            <Text style={[styles.settingLabel, { color: colors.text }]}>
              {Strings.settings.howItWorks}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.settingRow, { backgroundColor: colors.card }]}
          onPress={() => setShowAbout(true)}
        >
          <View style={styles.settingLeft}>
            <Ionicons name="information-circle" size={22} color={colors.primary} />
            <Text style={[styles.settingLabel, { color: colors.text }]}>
              {Strings.settings.about}
            </Text>
          </View>
          <View style={styles.settingRight}>
            <Text style={[styles.settingValue, { color: colors.textSecondary }]}>
              v{Strings.appVersion}
            </Text>
            <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
          </View>
        </TouchableOpacity>
      </View>
      
      {renderTimePickerModal()}
      {renderLanguagePickerModal()}
      {renderAboutModal()}
      {renderHowItWorksModal()}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  section: {
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 1,
    marginLeft: 16,
    marginBottom: 8,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingLabel: {
    fontSize: 16,
    marginLeft: 12,
  },
  settingRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingValue: {
    fontSize: 15,
    marginRight: 8,
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    padding: 24,
  },
  modalContent: {
    borderRadius: 16,
    padding: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 20,
  },
  timePickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 200,
  },
  timePicker: {
    width: 80,
    maxHeight: 200,
  },
  timeOption: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginVertical: 2,
    alignItems: 'center',
  },
  timeOptionText: {
    fontSize: 18,
    fontWeight: '500',
  },
  timeSeparator: {
    fontSize: 24,
    fontWeight: 'bold',
    marginHorizontal: 16,
  },
  languageList: {
    maxHeight: 300,
  },
  languageOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginVertical: 2,
  },
  languageOptionText: {
    fontSize: 16,
  },
  doneButton: {
    marginTop: 20,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  doneButtonText: {
    color: '#0D1117',
    fontSize: 16,
    fontWeight: '600',
  },
  // About modal
  aboutHeader: {
    alignItems: 'center',
    marginBottom: 20,
  },
  appIcon: {
    width: 64,
    height: 64,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  appName: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 12,
  },
  appVersion: {
    fontSize: 14,
    marginTop: 4,
  },
  aboutDescription: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  aboutFeatures: {
    gap: 12,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  featureText: {
    fontSize: 14,
    marginLeft: 12,
  },
  // How it works modal
  howItWorksHeader: {
    alignItems: 'center',
  },
  howItWorksText: {
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    marginVertical: 16,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 10,
    marginTop: 8,
  },
  infoBoxText: {
    fontSize: 14,
    marginLeft: 12,
    flex: 1,
  },
});
