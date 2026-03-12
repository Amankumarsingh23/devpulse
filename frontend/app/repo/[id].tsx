// Repository Detail Screen
import React, { useState, useEffect } from 'react';
import { View, ScrollView, Text, StyleSheet, TouchableOpacity, Linking, ActivityIndicator, Alert } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../src/context/ThemeContext';
import { getRepoById, getRepoStarHistory } from '../../src/services/supabase_service';
import { addBookmark, removeBookmark, isBookmarked } from '../../src/services/bookmark_service';
import { getAISummary } from '../../src/services/ai_service';
import LanguageBadge from '../../src/components/LanguageBadge';
import StarChart from '../../src/components/StarChart';
import { formatStars, Strings } from '../../src/config/strings';

export default function RepoDetailScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const { id, repoData } = useLocalSearchParams();
  
  const [repo, setRepo] = useState(null);
  const [starHistory, setStarHistory] = useState([]);
  const [bookmarked, setBookmarked] = useState(false);
  const [aiSummary, setAiSummary] = useState('');
  const [loadingSummary, setLoadingSummary] = useState(true);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    loadRepoData();
  }, [id, repoData]);
  
  const loadRepoData = async () => {
    setLoading(true);
    
    // Try to parse passed repo data first
    let repoInfo = null;
    if (repoData) {
      try {
        repoInfo = JSON.parse(repoData as string);
        setRepo(repoInfo);
      } catch (e) {
        console.log('Could not parse repo data');
      }
    }
    
    // If no passed data, fetch from database
    if (!repoInfo && id) {
      const { data } = await getRepoById(Number(id));
      if (data) {
        repoInfo = data;
        setRepo(data);
      }
    }
    
    if (repoInfo) {
      // Check bookmark status
      const isMarked = await isBookmarked(repoInfo.repo_name);
      setBookmarked(isMarked);
      
      // Load star history
      const { data: history } = await getRepoStarHistory(repoInfo.repo_name);
      setStarHistory(history || []);
      
      // Load AI summary
      loadAISummary(repoInfo);
    }
    
    setLoading(false);
  };
  
  const loadAISummary = async (repoInfo) => {
    setLoadingSummary(true);
    try {
      const summary = await getAISummary(repoInfo.repo_name, repoInfo.description || '');
      setAiSummary(summary);
    } catch (err) {
      setAiSummary('Unable to generate summary');
    }
    setLoadingSummary(false);
  };
  
  const handleOpenGitHub = () => {
    if (repo?.url) {
      Linking.openURL(repo.url).catch(() => {
        Alert.alert('Error', 'Could not open GitHub URL');
      });
    }
  };
  
  const handleToggleBookmark = async () => {
    if (!repo) return;
    
    if (bookmarked) {
      await removeBookmark(repo.repo_name);
      setBookmarked(false);
      Alert.alert('Removed', 'Bookmark removed');
    } else {
      await addBookmark(repo);
      setBookmarked(true);
      Alert.alert('Saved', 'Added to bookmarks');
    }
  };
  
  if (loading || !repo) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }
  
  const avatarLetter = repo.owner ? repo.owner[0].toUpperCase() : '?';
  
  return (
    <>
      <Stack.Screen
        options={{
          headerTitle: repo.title || 'Repository',
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.text,
        }}
      />
      <ScrollView style={[styles.container, { backgroundColor: colors.background }]} showsVerticalScrollIndicator={false}>
        {/* Header Card */}
        <View style={[styles.headerCard, { backgroundColor: colors.card }]}>
          <View style={styles.headerTop}>
            <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
              <Text style={styles.avatarText}>{avatarLetter}</Text>
            </View>
            <View style={styles.headerInfo}>
              <Text style={[styles.repoName, { color: colors.text }]}>{repo.repo_name}</Text>
              <Text style={[styles.owner, { color: colors.textSecondary }]}>by {repo.owner}</Text>
            </View>
          </View>
          
          {repo.description && (
            <Text style={[styles.description, { color: colors.textSecondary }]}>
              {repo.description}
            </Text>
          )}
          
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Ionicons name="star" size={20} color={colors.star} />
              <Text style={[styles.statValue, { color: colors.text }]}>
                {formatStars(repo.stars)}
              </Text>
              <Text style={[styles.statLabel, { color: colors.textMuted }]}>stars</Text>
            </View>
            
            {repo.stars_today > 0 && (
              <View style={styles.statItem}>
                <Ionicons name="trending-up" size={20} color={colors.success} />
                <Text style={[styles.statValue, { color: colors.success }]}>
                  +{formatStars(repo.stars_today)}
                </Text>
                <Text style={[styles.statLabel, { color: colors.textMuted }]}>today</Text>
              </View>
            )}
            
            <View style={styles.statItem}>
              <LanguageBadge language={repo.language} size="large" />
            </View>
          </View>
        </View>
        
        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: colors.primary }]}
            onPress={handleOpenGitHub}
          >
            <Ionicons name="logo-github" size={20} color="#0D1117" />
            <Text style={styles.actionButtonText}>{Strings.buttons.openGitHub}</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[
              styles.actionButton,
              { 
                backgroundColor: bookmarked ? colors.error + '20' : colors.card,
                borderColor: bookmarked ? colors.error : colors.cardBorder,
                borderWidth: 1,
              }
            ]}
            onPress={handleToggleBookmark}
          >
            <Ionicons 
              name={bookmarked ? "bookmark" : "bookmark-outline"} 
              size={20} 
              color={bookmarked ? colors.error : colors.text} 
            />
            <Text style={[styles.actionButtonTextAlt, { color: bookmarked ? colors.error : colors.text }]}>
              {bookmarked ? Strings.buttons.removeBookmark : Strings.buttons.bookmark}
            </Text>
          </TouchableOpacity>
        </View>
        
        {/* Star Growth Chart */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Star Growth
          </Text>
          <StarChart data={starHistory} />
        </View>
        
        {/* AI Summary */}
        <View style={[styles.section, { marginBottom: 32 }]}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              AI Summary
            </Text>
            <View style={[styles.aiBadge, { backgroundColor: colors.primary + '20' }]}>
              <Ionicons name="sparkles" size={14} color={colors.primary} />
              <Text style={[styles.aiBadgeText, { color: colors.primary }]}>AI</Text>
            </View>
          </View>
          
          <View style={[styles.summaryCard, { backgroundColor: colors.card }]}>
            {loadingSummary ? (
              <View style={styles.summaryLoading}>
                <ActivityIndicator size="small" color={colors.primary} />
                <Text style={[styles.summaryLoadingText, { color: colors.textSecondary }]}>
                  Generating summary...
                </Text>
              </View>
            ) : (
              <Text style={[styles.summaryText, { color: colors.textSecondary }]}>
                {aiSummary}
              </Text>
            )}
          </View>
        </View>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerCard: {
    margin: 16,
    padding: 20,
    borderRadius: 16,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#0D1117',
    fontSize: 24,
    fontWeight: 'bold',
  },
  headerInfo: {
    marginLeft: 16,
    flex: 1,
  },
  repoName: {
    fontSize: 18,
    fontWeight: '600',
    fontFamily: 'monospace',
  },
  owner: {
    fontSize: 14,
    marginTop: 4,
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
    marginTop: 16,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
    gap: 24,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  statLabel: {
    fontSize: 13,
  },
  actionButtons: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  actionButtonText: {
    color: '#0D1117',
    fontSize: 15,
    fontWeight: '600',
  },
  actionButtonTextAlt: {
    fontSize: 15,
    fontWeight: '600',
  },
  section: {
    marginTop: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  aiBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    marginLeft: 8,
    gap: 4,
  },
  aiBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  summaryCard: {
    marginHorizontal: 16,
    padding: 16,
    borderRadius: 12,
  },
  summaryText: {
    fontSize: 15,
    lineHeight: 22,
  },
  summaryLoading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
  },
  summaryLoadingText: {
    fontSize: 14,
    marginLeft: 12,
  },
});
