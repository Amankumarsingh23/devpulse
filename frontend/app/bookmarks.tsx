// Bookmarks Screen
import React, { useState, useCallback, useEffect } from 'react';
import { View, FlatList, StyleSheet, Text, TouchableOpacity, Alert, Platform } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../src/context/ThemeContext';
import { getBookmarks, removeBookmark, clearBookmarks } from '../src/services/bookmark_service';
import RepoCard from '../src/components/RepoCard';
import EmptyState from '../src/components/EmptyState';
import { Strings } from '../src/config/strings';

export default function BookmarksScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Load on mount (for web) and on focus (for native)
  useEffect(() => {
    loadBookmarks();
  }, []);
  
  useFocusEffect(
    useCallback(() => {
      loadBookmarks();
    }, [])
  );
  
  const loadBookmarks = async () => {
    setLoading(true);
    const data = await getBookmarks();
    setBookmarks(data);
    setLoading(false);
  };
  
  const handleRepoPress = (repo) => {
    router.push({
      pathname: '/repo/[id]',
      params: { id: repo.id, repoData: JSON.stringify(repo) },
    });
  };
  
  const handleRemoveBookmark = async (repoName) => {
    Alert.alert(
      'Remove Bookmark',
      'Are you sure you want to remove this bookmark?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            await removeBookmark(repoName);
            loadBookmarks();
          },
        },
      ]
    );
  };
  
  const handleClearAll = () => {
    if (bookmarks.length === 0) return;
    
    Alert.alert(
      'Clear All Bookmarks',
      'Are you sure you want to remove all bookmarks? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: async () => {
            await clearBookmarks();
            loadBookmarks();
          },
        },
      ]
    );
  };
  
  const renderItem = ({ item }) => (
    <View style={styles.itemContainer}>
      <RepoCard repo={item} onPress={() => handleRepoPress(item)} />
      <TouchableOpacity
        style={[styles.deleteButton, { backgroundColor: colors.error + '20' }]}
        onPress={() => handleRemoveBookmark(item.repo_name)}
      >
        <Ionicons name="trash-outline" size={18} color={colors.error} />
      </TouchableOpacity>
    </View>
  );
  
  const renderHeader = () => {
    if (bookmarks.length === 0) return null;
    
    return (
      <View style={styles.header}>
        <Text style={[styles.countText, { color: colors.textSecondary }]}>
          {bookmarks.length} bookmark{bookmarks.length !== 1 ? 's' : ''}
        </Text>
        <TouchableOpacity onPress={handleClearAll}>
          <Text style={[styles.clearText, { color: colors.error }]}>Clear All</Text>
        </TouchableOpacity>
      </View>
    );
  };
  
  const renderEmpty = () => (
    <EmptyState
      icon="bookmark-outline"
      title="No Bookmarks Yet"
      message="Bookmark repositories to save them here for quick access. Bookmarks are stored locally on your device."
    />
  );
  
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={bookmarks}
        keyExtractor={(item) => item.repo_name}
        renderItem={renderItem}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={loading ? null : renderEmpty}
        contentContainerStyle={bookmarks.length === 0 && styles.emptyList}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  countText: {
    fontSize: 14,
  },
  clearText: {
    fontSize: 14,
    fontWeight: '500',
  },
  itemContainer: {
    position: 'relative',
  },
  deleteButton: {
    position: 'absolute',
    top: 16,
    right: 24,
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyList: {
    flex: 1,
  },
});
