// Search Screen
import React, { useState, useCallback } from 'react';
import { View, FlatList, TextInput, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../src/context/ThemeContext';
import { searchRepos } from '../src/services/supabase_service';
import RepoCard from '../src/components/RepoCard';
import { SkeletonList } from '../src/components/LoadingSkeleton';
import EmptyState from '../src/components/EmptyState';
import { Strings } from '../src/config/strings';

export default function SearchScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('All');
  const [repos, setRepos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [showLanguageDropdown, setShowLanguageDropdown] = useState(false);
  
  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    
    setLoading(true);
    setSearched(true);
    
    try {
      const { data, error } = await searchRepos(searchQuery, selectedLanguage);
      if (!error) {
        setRepos(data);
      }
    } catch (err) {
      console.error('Search error:', err);
    } finally {
      setLoading(false);
    }
  };
  
  const handleRepoPress = (repo) => {
    router.push({
      pathname: '/repo/[id]',
      params: { id: repo.id, repoData: JSON.stringify(repo) },
    });
  };
  
  const clearSearch = () => {
    setSearchQuery('');
    setRepos([]);
    setSearched(false);
  };
  
  const renderHeader = () => (
    <View style={styles.headerContainer}>
      {/* Search Input */}
      <View style={[styles.searchContainer, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
        <Ionicons name="search" size={20} color={colors.textMuted} />
        <TextInput
          style={[styles.searchInput, { color: colors.text }]}
          placeholder={Strings.empty.searchPlaceholder}
          placeholderTextColor={colors.textMuted}
          value={searchQuery}
          onChangeText={setSearchQuery}
          onSubmitEditing={handleSearch}
          returnKeyType="search"
          autoCapitalize="none"
          autoCorrect={false}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={clearSearch}>
            <Ionicons name="close-circle" size={20} color={colors.textMuted} />
          </TouchableOpacity>
        )}
      </View>
      
      {/* Language Filter and Search Button */}
      <View style={styles.filterRow}>
        <TouchableOpacity
          style={[styles.languageDropdown, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}
          onPress={() => setShowLanguageDropdown(!showLanguageDropdown)}
        >
          <Text style={[styles.languageText, { color: colors.text }]}>{selectedLanguage}</Text>
          <Ionicons name="chevron-down" size={16} color={colors.textSecondary} />
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.searchButton, { backgroundColor: colors.primary }]}
          onPress={handleSearch}
        >
          <Ionicons name="search" size={18} color="#0D1117" />
          <Text style={styles.searchButtonText}>Search</Text>
        </TouchableOpacity>
      </View>
      
      {/* Language Dropdown */}
      {showLanguageDropdown && (
        <View style={[styles.dropdownList, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
          {Strings.languages.map((lang) => (
            <TouchableOpacity
              key={lang}
              style={[
                styles.dropdownItem,
                selectedLanguage === lang && { backgroundColor: colors.primary + '20' }
              ]}
              onPress={() => {
                setSelectedLanguage(lang);
                setShowLanguageDropdown(false);
              }}
            >
              <Text style={[
                styles.dropdownItemText,
                { color: selectedLanguage === lang ? colors.primary : colors.text }
              ]}>
                {lang}
              </Text>
              {selectedLanguage === lang && (
                <Ionicons name="checkmark" size={18} color={colors.primary} />
              )}
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
  
  const renderEmpty = () => {
    if (loading) return null;
    if (!searched) {
      return (
        <EmptyState
          icon="search-outline"
          title="Search Repositories"
          message="Search by repository name or description to find trending repos from our database."
        />
      );
    }
    return (
      <EmptyState
        icon="file-tray-outline"
        title="No Results Found"
        message={`No repositories found for "${searchQuery}". Try a different search term.`}
      />
    );
  };
  
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={repos}
        keyExtractor={(item, index) => `${item.repo_name}-${index}`}
        renderItem={({ item }) => (
          <RepoCard repo={item} onPress={() => handleRepoPress(item)} />
        )}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={loading ? <SkeletonList count={3} /> : renderEmpty}
        contentContainerStyle={repos.length === 0 && !loading && styles.emptyList}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerContainer: {
    padding: 16,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    marginLeft: 12,
    marginRight: 8,
  },
  filterRow: {
    flexDirection: 'row',
    marginTop: 12,
    gap: 12,
  },
  languageDropdown: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  languageText: {
    fontSize: 14,
    fontWeight: '500',
  },
  searchButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
  },
  searchButtonText: {
    color: '#0D1117',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
  },
  dropdownList: {
    marginTop: 8,
    borderRadius: 10,
    borderWidth: 1,
    maxHeight: 300,
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  dropdownItemText: {
    fontSize: 14,
  },
  emptyList: {
    flex: 1,
  },
});
