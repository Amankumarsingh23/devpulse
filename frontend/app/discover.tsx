// Discover Screen - Date-based Discovery
import React, { useState, useEffect } from 'react';
import { View, ScrollView, Text, StyleSheet, TouchableOpacity, Platform, Modal } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { format, parseISO } from 'date-fns';
import { useTheme } from '../src/context/ThemeContext';
import { getBestRepoByDate, getRandomDateTopRepo, getBestRepoByMonth, getBestRepoByDateRange } from '../src/services/supabase_service';
import RepoCard from '../src/components/RepoCard';
import { SkeletonCard } from '../src/components/LoadingSkeleton';
import EmptyState from '../src/components/EmptyState';

export default function DiscoverScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  
  // States
  const [todayBestRepo, setTodayBestRepo] = useState(null);
  const [selectedDateRepo, setSelectedDateRepo] = useState(null);
  const [randomRepo, setRandomRepo] = useState(null);
  const [monthRepo, setMonthRepo] = useState(null);
  const [rangeRepo, setRangeRepo] = useState(null);
  
  const [loading, setLoading] = useState({ today: true });
  const [randomDate, setRandomDate] = useState(null);
  
  // Date picker states
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showMonthPicker, setShowMonthPicker] = useState(false);
  const [showRangePicker, setShowRangePicker] = useState(false);
  
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  
  useEffect(() => {
    loadTodayBest();
  }, []);
  
  const loadTodayBest = async () => {
    setLoading(prev => ({ ...prev, today: true }));
    const today = format(new Date(), 'yyyy-MM-dd');
    const { data } = await getBestRepoByDate(today);
    setTodayBestRepo(data);
    setLoading(prev => ({ ...prev, today: false }));
  };
  
  const handleDateSelect = async () => {
    setShowDatePicker(false);
    setLoading(prev => ({ ...prev, date: true }));
    const dateStr = format(selectedDate, 'yyyy-MM-dd');
    const { data } = await getBestRepoByDate(dateStr);
    setSelectedDateRepo(data);
    setLoading(prev => ({ ...prev, date: false }));
  };
  
  const handleSurpriseMe = async () => {
    setLoading(prev => ({ ...prev, random: true }));
    const { data, randomDate: date } = await getRandomDateTopRepo();
    setRandomRepo(data);
    setRandomDate(date);
    setLoading(prev => ({ ...prev, random: false }));
  };
  
  const handleMonthSelect = async () => {
    setShowMonthPicker(false);
    setLoading(prev => ({ ...prev, month: true }));
    const { data } = await getBestRepoByMonth(selectedYear, selectedMonth);
    setMonthRepo(data);
    setLoading(prev => ({ ...prev, month: false }));
  };
  
  const handleRangeSelect = async () => {
    setShowRangePicker(false);
    setLoading(prev => ({ ...prev, range: true }));
    const start = format(startDate, 'yyyy-MM-dd');
    const end = format(endDate, 'yyyy-MM-dd');
    const { data } = await getBestRepoByDateRange(start, end);
    setRangeRepo(data);
    setLoading(prev => ({ ...prev, range: false }));
  };
  
  const handleRepoPress = (repo) => {
    if (!repo) return;
    router.push({
      pathname: '/repo/[id]',
      params: { id: repo.id, repoData: JSON.stringify(repo) },
    });
  };
  
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i);
  
  // Simple Date Picker Modal
  const renderDatePickerModal = () => (
    <Modal visible={showDatePicker} transparent animationType="slide">
      <View style={styles.modalOverlay}>
        <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
          <Text style={[styles.modalTitle, { color: colors.text }]}>Select Date</Text>
          
          <View style={styles.dateInputRow}>
            <TouchableOpacity
              style={[styles.dateButton, { backgroundColor: colors.background }]}
              onPress={() => {
                const d = new Date(selectedDate);
                d.setDate(d.getDate() - 1);
                setSelectedDate(d);
              }}
            >
              <Ionicons name="chevron-back" size={24} color={colors.text} />
            </TouchableOpacity>
            
            <Text style={[styles.dateText, { color: colors.text }]}>
              {format(selectedDate, 'MMM dd, yyyy')}
            </Text>
            
            <TouchableOpacity
              style={[styles.dateButton, { backgroundColor: colors.background }]}
              onPress={() => {
                const d = new Date(selectedDate);
                d.setDate(d.getDate() + 1);
                setSelectedDate(d);
              }}
            >
              <Ionicons name="chevron-forward" size={24} color={colors.text} />
            </TouchableOpacity>
          </View>
          
          <View style={styles.modalButtons}>
            <TouchableOpacity
              style={[styles.modalButton, { backgroundColor: colors.cardBorder }]}
              onPress={() => setShowDatePicker(false)}
            >
              <Text style={[styles.buttonText, { color: colors.text }]}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modalButton, { backgroundColor: colors.primary }]}
              onPress={handleDateSelect}
            >
              <Text style={[styles.buttonText, { color: '#0D1117' }]}>Find Repo</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
  
  // Month Picker Modal
  const renderMonthPickerModal = () => (
    <Modal visible={showMonthPicker} transparent animationType="slide">
      <View style={styles.modalOverlay}>
        <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
          <Text style={[styles.modalTitle, { color: colors.text }]}>Select Month</Text>
          
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.pickerScroll}>
            {years.map(year => (
              <TouchableOpacity
                key={year}
                style={[
                  styles.yearChip,
                  { backgroundColor: selectedYear === year ? colors.primary : colors.background }
                ]}
                onPress={() => setSelectedYear(year)}
              >
                <Text style={{ color: selectedYear === year ? '#0D1117' : colors.text }}>{year}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          
          <View style={styles.monthGrid}>
            {months.map((month, index) => (
              <TouchableOpacity
                key={month}
                style={[
                  styles.monthChip,
                  { backgroundColor: selectedMonth === index ? colors.primary : colors.background }
                ]}
                onPress={() => setSelectedMonth(index)}
              >
                <Text style={{ color: selectedMonth === index ? '#0D1117' : colors.text }}>{month}</Text>
              </TouchableOpacity>
            ))}
          </View>
          
          <View style={styles.modalButtons}>
            <TouchableOpacity
              style={[styles.modalButton, { backgroundColor: colors.cardBorder }]}
              onPress={() => setShowMonthPicker(false)}
            >
              <Text style={[styles.buttonText, { color: colors.text }]}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modalButton, { backgroundColor: colors.primary }]}
              onPress={handleMonthSelect}
            >
              <Text style={[styles.buttonText, { color: '#0D1117' }]}>Find Repo</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
  
  // Range Picker Modal
  const renderRangePickerModal = () => (
    <Modal visible={showRangePicker} transparent animationType="slide">
      <View style={styles.modalOverlay}>
        <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
          <Text style={[styles.modalTitle, { color: colors.text }]}>Select Date Range</Text>
          
          <Text style={[styles.rangeLabel, { color: colors.textSecondary }]}>Start Date</Text>
          <View style={styles.dateInputRow}>
            <TouchableOpacity
              style={[styles.dateButton, { backgroundColor: colors.background }]}
              onPress={() => {
                const d = new Date(startDate);
                d.setDate(d.getDate() - 1);
                setStartDate(d);
              }}
            >
              <Ionicons name="chevron-back" size={20} color={colors.text} />
            </TouchableOpacity>
            <Text style={[styles.dateText, { color: colors.text }]}>
              {format(startDate, 'MMM dd, yyyy')}
            </Text>
            <TouchableOpacity
              style={[styles.dateButton, { backgroundColor: colors.background }]}
              onPress={() => {
                const d = new Date(startDate);
                d.setDate(d.getDate() + 1);
                setStartDate(d);
              }}
            >
              <Ionicons name="chevron-forward" size={20} color={colors.text} />
            </TouchableOpacity>
          </View>
          
          <Text style={[styles.rangeLabel, { color: colors.textSecondary, marginTop: 16 }]}>End Date</Text>
          <View style={styles.dateInputRow}>
            <TouchableOpacity
              style={[styles.dateButton, { backgroundColor: colors.background }]}
              onPress={() => {
                const d = new Date(endDate);
                d.setDate(d.getDate() - 1);
                setEndDate(d);
              }}
            >
              <Ionicons name="chevron-back" size={20} color={colors.text} />
            </TouchableOpacity>
            <Text style={[styles.dateText, { color: colors.text }]}>
              {format(endDate, 'MMM dd, yyyy')}
            </Text>
            <TouchableOpacity
              style={[styles.dateButton, { backgroundColor: colors.background }]}
              onPress={() => {
                const d = new Date(endDate);
                d.setDate(d.getDate() + 1);
                setEndDate(d);
              }}
            >
              <Ionicons name="chevron-forward" size={20} color={colors.text} />
            </TouchableOpacity>
          </View>
          
          <View style={styles.modalButtons}>
            <TouchableOpacity
              style={[styles.modalButton, { backgroundColor: colors.cardBorder }]}
              onPress={() => setShowRangePicker(false)}
            >
              <Text style={[styles.buttonText, { color: colors.text }]}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modalButton, { backgroundColor: colors.primary }]}
              onPress={handleRangeSelect}
            >
              <Text style={[styles.buttonText, { color: '#0D1117' }]}>Find Repo</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
  
  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} showsVerticalScrollIndicator={false}>
      {/* Today's Best */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Ionicons name="trophy" size={20} color={colors.primary} />
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Best Repo Today</Text>
        </View>
        {loading.today ? (
          <SkeletonCard />
        ) : todayBestRepo ? (
          <RepoCard repo={todayBestRepo} onPress={() => handleRepoPress(todayBestRepo)} />
        ) : (
          <View style={[styles.emptyCard, { backgroundColor: colors.card }]}>
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No data for today yet</Text>
          </View>
        )}
      </View>
      
      {/* Pick a Date */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Ionicons name="calendar" size={20} color={colors.primary} />
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Pick a Date</Text>
        </View>
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}
          onPress={() => setShowDatePicker(true)}
        >
          <Ionicons name="calendar-outline" size={20} color={colors.primary} />
          <Text style={[styles.actionButtonText, { color: colors.text }]}>Select Date</Text>
        </TouchableOpacity>
        {loading.date ? (
          <SkeletonCard />
        ) : selectedDateRepo ? (
          <RepoCard repo={selectedDateRepo} onPress={() => handleRepoPress(selectedDateRepo)} />
        ) : null}
      </View>
      
      {/* Surprise Me */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Ionicons name="dice" size={20} color={colors.primary} />
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Surprise Me!</Text>
        </View>
        <TouchableOpacity
          style={[styles.actionButton, styles.surpriseButton, { backgroundColor: colors.primary }]}
          onPress={handleSurpriseMe}
        >
          <Ionicons name="shuffle" size={20} color="#0D1117" />
          <Text style={[styles.actionButtonText, { color: '#0D1117' }]}>Random Day's Best</Text>
        </TouchableOpacity>
        {randomDate && (
          <Text style={[styles.randomDateText, { color: colors.textSecondary }]}>
            From: {format(parseISO(randomDate), 'MMMM dd, yyyy')}
          </Text>
        )}
        {loading.random ? (
          <SkeletonCard />
        ) : randomRepo ? (
          <RepoCard repo={randomRepo} onPress={() => handleRepoPress(randomRepo)} />
        ) : null}
      </View>
      
      {/* Pick a Month */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Ionicons name="calendar-number" size={20} color={colors.primary} />
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Best of Month</Text>
        </View>
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}
          onPress={() => setShowMonthPicker(true)}
        >
          <Ionicons name="calendar-number-outline" size={20} color={colors.primary} />
          <Text style={[styles.actionButtonText, { color: colors.text }]}>Select Month</Text>
        </TouchableOpacity>
        {loading.month ? (
          <SkeletonCard />
        ) : monthRepo ? (
          <RepoCard repo={monthRepo} onPress={() => handleRepoPress(monthRepo)} />
        ) : null}
      </View>
      
      {/* Date Range */}
      <View style={[styles.section, { marginBottom: 32 }]}>
        <View style={styles.sectionHeader}>
          <Ionicons name="git-compare" size={20} color={colors.primary} />
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Date Range</Text>
        </View>
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}
          onPress={() => setShowRangePicker(true)}
        >
          <Ionicons name="swap-horizontal" size={20} color={colors.primary} />
          <Text style={[styles.actionButtonText, { color: colors.text }]}>Select Range</Text>
        </TouchableOpacity>
        {loading.range ? (
          <SkeletonCard />
        ) : rangeRepo ? (
          <>
            {rangeRepo.total_stars_gained && (
              <Text style={[styles.rangeStatsText, { color: colors.success }]}>
                +{rangeRepo.total_stars_gained.toLocaleString()} stars in range
              </Text>
            )}
            <RepoCard repo={rangeRepo} onPress={() => handleRepoPress(rangeRepo)} />
          </>
        ) : null}
      </View>
      
      {renderDatePickerModal()}
      {renderMonthPickerModal()}
      {renderRangePickerModal()}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  section: {
    marginTop: 16,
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
    marginLeft: 8,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  surpriseButton: {
    borderWidth: 0,
  },
  actionButtonText: {
    fontSize: 15,
    fontWeight: '600',
    marginLeft: 8,
  },
  emptyCard: {
    marginHorizontal: 16,
    padding: 24,
    borderRadius: 12,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
  },
  randomDateText: {
    textAlign: 'center',
    fontSize: 13,
    marginBottom: 8,
  },
  rangeStatsText: {
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '600',
    marginVertical: 8,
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
    marginBottom: 24,
  },
  dateInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateButton: {
    padding: 12,
    borderRadius: 8,
  },
  dateText: {
    fontSize: 18,
    fontWeight: '500',
    marginHorizontal: 16,
    minWidth: 150,
    textAlign: 'center',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 24,
    gap: 12,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 15,
    fontWeight: '600',
  },
  pickerScroll: {
    marginBottom: 16,
  },
  yearChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 8,
  },
  monthGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
  monthChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    minWidth: 60,
    alignItems: 'center',
  },
  rangeLabel: {
    fontSize: 14,
    marginBottom: 8,
    marginLeft: 8,
  },
});
