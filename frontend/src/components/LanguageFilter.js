// Language Filter Chips Component
import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { Strings } from '../config/strings';
import { getLanguageColor } from '../config/colors';

export default function LanguageFilter({ selectedLanguage, onSelect }) {
  const { colors } = useTheme();
  
  return (
    <ScrollView 
      horizontal 
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {Strings.languages.map((language) => {
        const isSelected = selectedLanguage === language;
        const langColor = language === 'All' ? colors.primary : getLanguageColor(language);
        
        return (
          <TouchableOpacity
            key={language}
            style={[
              styles.chip,
              {
                backgroundColor: isSelected ? langColor : colors.card,
                borderColor: isSelected ? langColor : colors.cardBorder,
              },
            ]}
            onPress={() => onSelect(language)}
            activeOpacity={0.7}
          >
            {language !== 'All' && (
              <View style={[styles.dot, { backgroundColor: isSelected ? '#fff' : langColor }]} />
            )}
            <Text
              style={[
                styles.chipText,
                {
                  color: isSelected ? '#fff' : colors.textSecondary,
                  fontWeight: isSelected ? '600' : '500',
                },
              ]}
            >
              {language}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  chipText: {
    fontSize: 13,
  },
});
