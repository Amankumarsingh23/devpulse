// Language Badge Component
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { getLanguageColor } from '../config/colors';
import { useTheme } from '../context/ThemeContext';

export default function LanguageBadge({ language, size = 'small' }) {
  const { colors } = useTheme();
  
  if (!language) return null;
  
  const badgeColor = getLanguageColor(language);
  const isSmall = size === 'small';
  
  return (
    <View style={[styles.container, { backgroundColor: colors.card }]}>
      <View style={[styles.dot, { backgroundColor: badgeColor, width: isSmall ? 10 : 12, height: isSmall ? 10 : 12 }]} />
      <Text style={[styles.text, { color: colors.textSecondary, fontSize: isSmall ? 12 : 14 }]}>
        {language}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  dot: {
    borderRadius: 6,
    marginRight: 6,
  },
  text: {
    fontWeight: '500',
  },
});
