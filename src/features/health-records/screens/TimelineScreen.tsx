import React, { useState, useEffect, useMemo } from 'react';
import { StyleSheet, Text, View, SectionList, SafeAreaView, TouchableOpacity, ScrollView } from 'react-native';
import { useTheme } from '../../../theme/ThemeContext';
import { SearchBar, Chip, Card, LoadingState, EmptyState } from '../../../components/DesignSystem';
import { getGroupedRecords, HealthRecord, HealthRecordType } from '../data/mockRecords';
import { HealthRecordsTabScreenProps } from '../../../navigation/types';
import { perfMonitor } from '../../../utils/perfMonitor';

type Props = HealthRecordsTabScreenProps;

const RECORD_TYPES: ('All' | HealthRecordType)[] = [
  'All',
  'Lab Report',
  'Prescription',
  'Consultation',
  'Vaccination',
  'Allergy',
];

export const TimelineScreen: React.FC<Props> = ({ navigation }) => {
  const { colors } = useTheme();

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedType, setSelectedType] = useState<'All' | HealthRecordType>('All');
  const [loading, setLoading] = useState(false);

  // Debounce search
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);
    return () => clearTimeout(handler);
  }, [search]);

  // Grouped records memoized
  const sections = useMemo(() => {
    setLoading(true);
    const monitorId = `group_health_records_${selectedType}_${debouncedSearch}`;
    perfMonitor.startTimer(monitorId);

    const grouped = getGroupedRecords(debouncedSearch, selectedType);
    
    // Convert to SectionList sections format: [{ title: 'August 2026', data: [...] }, ...]
    const formattedSections = Object.keys(grouped).map((key) => ({
      title: key,
      data: grouped[key],
    }));

    perfMonitor.stopTimer(monitorId, { search: debouncedSearch, filter: selectedType });
    setLoading(false);

    return formattedSections;
  }, [debouncedSearch, selectedType]);

  const renderItem = ({ item }: { item: HealthRecord }) => {
    const getTypeEmoji = (type: HealthRecordType) => {
      switch (type) {
        case 'Lab Report': return '📊';
        case 'Prescription': return '💊';
        case 'Consultation': return '🩺';
        case 'Vaccination': return '💉';
        case 'Allergy': return '🌿';
        default: return '📄';
      }
    };

    return (
      <Card
        style={styles.card}
        onPress={() => navigation.navigate('HealthRecordDetails', { recordId: item.id })}
      >
        <View style={styles.cardHeader}>
          <View style={styles.leftCol}>
            <Text style={{ fontSize: 24, marginRight: 10 }}>{getTypeEmoji(item.type)}</Text>
            <View style={{ flex: 1 }}>
              <Text style={[styles.recTitle, { color: colors.text }]} numberOfLines={1}>
                {item.title}
              </Text>
              <Text style={[styles.recProvider, { color: colors.textSecondary }]}>
                {item.provider}
              </Text>
            </View>
          </View>
          <Text style={[styles.recDate, { color: colors.textSecondary }]}>{item.date}</Text>
        </View>

        <View style={styles.tagsRow}>
          {item.tags.map((tag) => (
            <View key={tag} style={[styles.tagBadge, { backgroundColor: colors.border }]}>
              <Text style={[styles.tagText, { color: colors.textSecondary }]}>#{tag}</Text>
            </View>
          ))}
          {item.attachmentUrl && (
            <View style={[styles.attachmentBadge, { backgroundColor: colors.primaryLight }]}>
              <Text style={[styles.attachmentText, { color: colors.primary }]}>
                📎 {item.attachmentType?.toUpperCase()}
              </Text>
            </View>
          )}
        </View>
      </Card>
    );
  };

  const renderSectionHeader = ({ section: { title } }: { section: { title: string } }) => {
    return (
      <View style={[styles.sectionHeader, { backgroundColor: colors.background }]}>
        <Text style={[styles.sectionHeaderText, { color: colors.primary }]}>{title}</Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={styles.container}>
        <Text style={[styles.title, { color: colors.text }]}>Ayurvedic Health Records</Text>

        <SearchBar value={search} onChangeText={setSearch} placeholder="Search reports, provider, tags..." />

        {/* Filter chips */}
        <View style={{ height: 44, marginVertical: 4 }}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {RECORD_TYPES.map((type) => (
              <Chip key={type} label={type} selected={selectedType === type} onPress={() => setSelectedType(type)} />
            ))}
          </ScrollView>
        </View>

        {loading ? (
          <LoadingState />
        ) : (
          <SectionList
            sections={sections}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            renderSectionHeader={renderSectionHeader}
            contentContainerStyle={styles.listContainer}
            ListEmptyComponent={
              <EmptyState
                title="No Health Records"
                message="We couldn't find any health records matching your criteria. Try adjusting filters or search terms."
              />
            }
            stickySectionHeadersEnabled={false}
            initialNumToRender={15}
            maxToRenderPerBatch={15}
            windowSize={5}
          />
        )}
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
  listContainer: {
    paddingBottom: 24,
  },
  sectionHeader: {
    paddingVertical: 10,
    marginTop: 6,
  },
  sectionHeaderText: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  card: {
    marginBottom: 10,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  leftCol: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  recTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  recProvider: {
    fontSize: 12,
    marginTop: 2,
  },
  recDate: {
    fontSize: 11,
    fontWeight: '500',
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 10,
    alignItems: 'center',
  },
  tagBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginRight: 6,
    marginBottom: 4,
  },
  tagText: {
    fontSize: 10,
    fontWeight: '600',
  },
  attachmentBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginBottom: 4,
  },
  attachmentText: {
    fontSize: 9,
    fontWeight: 'bold',
  },
});
