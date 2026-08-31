import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { StyleSheet, View, Text, FlatList, TouchableOpacity, ScrollView, SafeAreaView, ActivityIndicator } from 'react-native';
import { useTheme } from '../../../theme/ThemeContext';
import { SearchBar, Chip, Card, Avatar, LoadingState, EmptyState } from '../../../components/DesignSystem';
import { getDoctorsList, Doctor } from '../data/mockDoctors';
import { ConsultationsTabScreenProps } from '../../../navigation/types';
import { perfMonitor } from '../../../utils/perfMonitor';

type Props = ConsultationsTabScreenProps;

const SPECIALIZATIONS_FILTER = [
  'All',
  'Kayachikitsa (General Medicine)',
  'Panchakarma (Detoxification)',
  'Shalya Tantra (Ayurvedic Surgery)',
  'Prasuti Tantra (Gynaecology & Obstetrics)',
  'Kaumarbhritya (Pediatrics)',
  'Shalakya Tantra (Ophthalmology & ENT)',
  'Rasayana & Vajikarana (Rejuvenation)',
  'Nadi Pariksha (Pulse Diagnosis)',
];

export const DoctorListScreen: React.FC<Props> = ({ navigation }) => {
  const { colors } = useTheme();
  
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedSpec, setSelectedSpec] = useState('All');
  const [minExp, setMinExp] = useState<number | undefined>(undefined);
  const [minRating, setMinRating] = useState<number | undefined>(undefined);
  const [maxFee, setMaxFee] = useState<number | undefined>(undefined);
  const [selectedMode, setSelectedMode] = useState<'Online' | 'In-Clinic' | 'Both' | 'All'>('All');

  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [hasMore, setHasMore] = useState(true);

  // Debouncing search
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);
    return () => clearTimeout(handler);
  }, [search]);

  // Reset pagination on filter or search changes
  useEffect(() => {
    setPage(1);
    setDoctors([]);
    setHasMore(true);
  }, [debouncedSearch, selectedSpec, minExp, minRating, maxFee, selectedMode]);

  const loadDoctors = useCallback(async () => {
    if (loading || !hasMore) return;
    setLoading(true);

    const monitorId = `load_doctors_page_${page}`;
    perfMonitor.startTimer(monitorId);

    const filters = {
      specialization: selectedSpec === 'All' ? undefined : selectedSpec,
      minExperience: minExp,
      minRating: minRating,
      maxFee: maxFee,
      mode: selectedMode === 'All' ? undefined : selectedMode,
    };

    try {
      // Simulate micro delays
      await new Promise((resolve) => setTimeout(resolve, 300));
      const res = getDoctorsList(page, 15, debouncedSearch, filters);
      
      setDoctors((prev) => (page === 1 ? res.doctors : [...prev, ...res.doctors]));
      setHasMore(doctors.length + res.doctors.length < res.total);
      setPage((p) => p + 1);
    } catch (e) {
      // Fail silently
    } finally {
      setLoading(false);
      perfMonitor.stopTimer(monitorId, { search: debouncedSearch, page });
    }
  }, [page, loading, hasMore, debouncedSearch, selectedSpec, minExp, minRating, maxFee, selectedMode, doctors.length]);

  useEffect(() => {
    if (doctors.length === 0 && page === 1) {
      loadDoctors();
    }
  }, [doctors, page, loadDoctors]);

  const renderDoctorItem = useCallback(({ item }: { item: Doctor }) => {
    return (
      <Card style={styles.card} onPress={() => navigation.navigate('DoctorDetails', { doctorId: item.id })}>
        <View style={styles.cardHeader}>
          <Avatar name={item.name} size={54} />
          <View style={styles.headerInfo}>
            <Text style={[styles.name, { color: colors.text }]}>{item.name}</Text>
            <Text style={[styles.specialization, { color: colors.primary }]}>{item.specialization}</Text>
            <View style={styles.ratingRow}>
              <Text style={{ color: colors.warning, fontSize: 13 }}>⭐ {item.rating}</Text>
              <Text style={[styles.experienceText, { color: colors.textSecondary }]}> • {item.experience} yrs exp</Text>
            </View>
          </View>
        </View>
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <View style={styles.cardFooter}>
          <View>
            <Text style={[styles.feeLabel, { color: colors.textSecondary }]}>Fee</Text>
            <Text style={[styles.feeVal, { color: colors.text }]}>₹{item.consultationFee}</Text>
          </View>
          <View style={styles.badgeRow}>
            <View style={[styles.modeBadge, { backgroundColor: colors.primaryLight }]}>
              <Text style={[styles.modeText, { color: colors.primary }]}>{item.mode}</Text>
            </View>
            <Text style={[styles.locationText, { color: colors.textSecondary }]}>📍 {item.location}</Text>
          </View>
        </View>
      </Card>
    );
  }, [colors, navigation]);

  const listEmptyComponent = useMemo(() => {
    if (loading && doctors.length === 0) {
      return <LoadingState />;
    }
    return <EmptyState title="No Doctors Available" message="Try searching for another specialist or adjusting your filters." />;
  }, [loading, doctors.length]);

  const handleEndReached = () => {
    if (!loading && hasMore) {
      loadDoctors();
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={styles.container}>
        <Text style={[styles.title, { color: colors.text }]}>Consult with Experts</Text>
        
        <SearchBar value={search} onChangeText={setSearch} placeholder="Search doctors or specialities..." />

        {/* Horizontal filters */}
        <View style={{ height: 44, marginVertical: 4 }}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filtersScroll}>
            {SPECIALIZATIONS_FILTER.map((spec) => (
              <Chip
                key={spec}
                label={spec.split(' ')[0]} // Shorten title
                selected={selectedSpec === spec}
                onPress={() => setSelectedSpec(spec)}
              />
            ))}
          </ScrollView>
        </View>

        {/* Composable Filters Row */}
        <View style={styles.composablesRow}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {/* Experience Filter Toggle */}
            <TouchableOpacity
              style={[styles.smallFilterBtn, { borderColor: minExp ? colors.primary : colors.border }]}
              onPress={() => setMinExp(minExp ? undefined : 10)}
            >
              <Text style={[styles.smallFilterText, { color: minExp ? colors.primary : colors.text }]}>
                {minExp ? '10+ Yrs Exp ✓' : '10+ Yrs Exp'}
              </Text>
            </TouchableOpacity>

            {/* Rating Filter Toggle */}
            <TouchableOpacity
              style={[styles.smallFilterBtn, { borderColor: minRating ? colors.primary : colors.border }]}
              onPress={() => setMinRating(minRating ? undefined : 4.5)}
            >
              <Text style={[styles.smallFilterText, { color: minRating ? colors.primary : colors.text }]}>
                {minRating ? '4.5+ Rating ✓' : '4.5+ Rating'}
              </Text>
            </TouchableOpacity>

            {/* Consultation Fee Filter Toggle */}
            <TouchableOpacity
              style={[styles.smallFilterBtn, { borderColor: maxFee ? colors.primary : colors.border }]}
              onPress={() => setMaxFee(maxFee ? undefined : 600)}
            >
              <Text style={[styles.smallFilterText, { color: maxFee ? colors.primary : colors.text }]}>
                {maxFee ? 'Under ₹600 ✓' : 'Under ₹600'}
              </Text>
            </TouchableOpacity>

            {/* Mode Filters */}
            <TouchableOpacity
              style={[
                styles.smallFilterBtn,
                { borderColor: selectedMode === 'Online' ? colors.primary : colors.border },
              ]}
              onPress={() => setSelectedMode(selectedMode === 'Online' ? 'All' : 'Online')}
            >
              <Text style={[styles.smallFilterText, { color: selectedMode === 'Online' ? colors.primary : colors.text }]}>
                Online Mode
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </View>

        <FlatList
          data={doctors}
          renderItem={renderDoctorItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          ListEmptyComponent={listEmptyComponent}
          onEndReached={handleEndReached}
          onEndReachedThreshold={0.4}
          ListFooterComponent={loading && doctors.length > 0 ? <ActivityIndicator size="small" color={colors.primary} style={{ margin: 16 }} /> : null}
          initialNumToRender={10}
          maxToRenderPerBatch={10}
          windowSize={5}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 10,
    maxWidth: 700,
    width: '100%',
    alignSelf: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 4,
  },
  filtersScroll: {
    flexDirection: 'row',
  },
  composablesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  smallFilterBtn: {
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginRight: 8,
  },
  smallFilterText: {
    fontSize: 12,
    fontWeight: '600',
  },
  listContainer: {
    paddingBottom: 24,
  },
  card: {
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerInfo: {
    marginLeft: 12,
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
  },
  specialization: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 2,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  experienceText: {
    fontSize: 12,
  },
  divider: {
    height: 1,
    marginVertical: 12,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  feeLabel: {
    fontSize: 11,
  },
  feeVal: {
    fontSize: 15,
    fontWeight: 'bold',
    marginTop: 1,
  },
  badgeRow: {
    alignItems: 'flex-end',
  },
  modeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  modeText: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  locationText: {
    fontSize: 11,
    marginTop: 4,
  },
});
