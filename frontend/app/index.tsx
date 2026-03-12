// Home Screen - Today's Trending Repos
import React, { useState, useEffect, useCallback } from 'react';
import { View, FlatList, RefreshControl, StyleSheet, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '../src/context/ThemeContext';
import { getTodayTrending } from '../src/services/supabase_service';
import { getSettings } from '../src/services/settings_service';
import RepoCard from '../src/components/RepoCard';
import LanguageFilter from '../src/components/LanguageFilter';
import { SkeletonList } from '../src/components/LoadingSkeleton';
import EmptyState from '../src/components/EmptyState';

export default function HomeScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const [repos, setRepos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('All');
  const [error, setError] = useState(null);
  
  useEffect(() => {
    loadInitialSettings();
  }, []);
  
  useEffect(() => {
    fetchRepos();
  }, [selectedLanguage]);
  
  const loadInitialSettings = async () => {
    const settings = await getSettings();
    if (settings.defaultLanguage && settings.defaultLanguage !== selectedLanguage) {
      setSelectedLanguage(settings.defaultLanguage);
    } else {
      fetchRepos();
    }
  };
  
  const fetchRepos = async () => {
    try {
      setError(null);
      const { data, error: fetchError } = await getTodayTrending(selectedLanguage);
      
      if (fetchError) {
        setError(fetchError);
      } else {
        setRepos(data);
      }
    } catch (err) {
      setError('Failed to load repositories');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };
  
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchRepos();
  }, [selectedLanguage]);
  
  const handleRepoPress = (repo) => {
    router.push({
      pathname: '/repo/[id]',
      params: { id: repo.id, repoData: JSON.stringify(repo) },
    });
  };
  
  const renderHeader = () => (
    <LanguageFilter
      selectedLanguage={selectedLanguage}
      onSelect={setSelectedLanguage}
    />
  );
  
  const renderEmpty = () => {
    if (loading) return null;
    if (error) {
      return (
        <EmptyState
          icon="cloud-offline-outline"
          title="Connection Error"
          message={error}
        />
      );
    }
    return (
      <EmptyState
        icon="calendar-outline"
        title="No Trending Data"
        message="No trending repositories for today yet. Pull down to refresh."
      />
    );
  };
  
  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        {renderHeader()}
        <SkeletonList count={5} />
      </View>
    );
  }
  
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={repos}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <RepoCard repo={item} onPress={() => handleRepoPress(item)} />
        )}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        contentContainerStyle={repos.length === 0 && styles.emptyList}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  emptyList: {
    flex: 1,
  },
});
