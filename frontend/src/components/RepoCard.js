// Repository Card Component
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import LanguageBadge from './LanguageBadge';
import { formatStars } from '../config/strings';

export default function RepoCard({ repo, onPress }) {
  const { colors } = useTheme();
  
  // Get first letter of owner for avatar
  const avatarLetter = repo.owner ? repo.owner[0].toUpperCase() : '?';
  
  return (
    <TouchableOpacity 
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.header}>
        <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
          <Text style={styles.avatarText}>{avatarLetter}</Text>
        </View>
        <View style={styles.headerText}>
          <Text style={[styles.repoName, { color: colors.text }]} numberOfLines={1}>
            {repo.repo_name}
          </Text>
          <Text style={[styles.owner, { color: colors.textSecondary }]}>
            {repo.owner}
          </Text>
        </View>
      </View>
      
      {repo.description ? (
        <Text style={[styles.description, { color: colors.textSecondary }]} numberOfLines={2}>
          {repo.description}
        </Text>
      ) : null}
      
      <View style={styles.footer}>
        <LanguageBadge language={repo.language} />
        
        <View style={styles.stats}>
          <View style={styles.statItem}>
            <Ionicons name="star" size={16} color={colors.star} />
            <Text style={[styles.statText, { color: colors.text }]}>
              {formatStars(repo.stars)}
            </Text>
          </View>
          
          {repo.stars_today > 0 && (
            <View style={[styles.statItem, styles.todayStats]}>
              <Ionicons name="trending-up" size={14} color={colors.success} />
              <Text style={[styles.todayText, { color: colors.success }]}>
                +{formatStars(repo.stars_today)}
              </Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 8,
    borderWidth: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#0D1117',
    fontSize: 18,
    fontWeight: 'bold',
  },
  headerText: {
    marginLeft: 12,
    flex: 1,
  },
  repoName: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'monospace',
  },
  owner: {
    fontSize: 13,
    marginTop: 2,
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stats: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 12,
  },
  statText: {
    marginLeft: 4,
    fontSize: 14,
    fontWeight: '500',
  },
  todayStats: {
    marginLeft: 8,
  },
  todayText: {
    marginLeft: 4,
    fontSize: 12,
    fontWeight: '600',
  },
});
