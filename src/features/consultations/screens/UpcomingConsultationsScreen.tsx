import React, { useState } from 'react';
import { StyleSheet, Text, View, FlatList, SafeAreaView } from 'react-native';
import { useTheme } from '../../../theme/ThemeContext';
import { Card, Button, Badge, LoadingState, EmptyState } from '../../../components/DesignSystem';
import { useToast } from '../../../components/Toast';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../../store';
import { cancelBookingInStore } from '../slices/consultationSlice';
import { simulateApiCall } from '../../../api/client';
import NetInfo from '@react-native-community/netinfo';
import { logger } from '../../../utils/logger';

export const UpcomingConsultationsScreen: React.FC = () => {
  const { colors } = useTheme();
  const { showToast } = useToast();
  const dispatch = useDispatch();
  
  const bookings = useSelector((state: RootState) => state.consultations.bookings);
  const activeBookings = bookings.filter((b) => b.status !== 'cancelled');

  const [loadingId, setLoadingId] = useState<string | null>(null);

  const handleCancelBooking = async (id: string, doctorName: string) => {
    setLoadingId(id);

    const connection = await NetInfo.fetch();
    const isOnline = !!connection.isConnected;

    if (!isOnline) {
      // If offline, allow canceling locally
      logger.info(`UpcomingConsultations: Offline. Canceling booking ${id} locally.`);
      dispatch(cancelBookingInStore(id));
      showToast('Booking cancelled locally (will sync)', 'warning');
      setLoadingId(null);
      return;
    }

    // Call Mock API
    const response = await simulateApiCall(`cancel-booking-${id}`, () => {
      return { success: true };
    });

    setLoadingId(null);

    if (response.status === 200 && response.data?.success) {
      dispatch(cancelBookingInStore(id));
      showToast(`Appointment with ${doctorName} cancelled`, 'success');
    } else {
      showToast(response.error || 'Failed to cancel appointment. Try again.', 'error');
    }
  };

  const renderBookingItem = ({ item }: { item: typeof bookings[0] }) => {
    const isPending = item.status === 'pending_sync';

    return (
      <Card style={styles.card}>
        <View style={styles.cardHeader}>
          <View>
            <Text style={[styles.docName, { color: colors.text }]}>{item.doctorName}</Text>
            <Text style={[styles.spec, { color: colors.textSecondary }]}>{item.specialization}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: isPending ? colors.warning : colors.primaryLight }]}>
            <Text style={[styles.statusText, { color: isPending ? '#FFFFFF' : colors.primary }]}>
              {isPending ? 'Queued Offline' : 'Confirmed'}
            </Text>
          </View>
        </View>

        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        <View style={styles.detailsRow}>
          <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>Date & Time</Text>
          <Text style={[styles.detailVal, { color: colors.text }]}>
            📅 {item.date} • 🕒 {item.timeSlot}
          </Text>
        </View>

        <Button
          title="Cancel Appointment"
          variant="outline"
          loading={loadingId === item.id}
          disabled={loadingId !== null}
          onPress={() => handleCancelBooking(item.id, item.doctorName)}
          style={styles.cancelBtn}
          textStyle={{ color: colors.error }}
        />
      </Card>
    );
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={styles.container}>
        <Text style={[styles.title, { color: colors.text }]}>Upcoming Consultations</Text>
        
        <FlatList
          data={activeBookings}
          renderItem={renderBookingItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          ListEmptyComponent={
            <EmptyState
              title="No Upcoming Bookings"
              message="You do not have any scheduled Ayurvedic consultations. Use the Consultations tab to find an expert."
            />
          }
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
    marginBottom: 16,
  },
  listContainer: {
    paddingBottom: 24,
  },
  card: {
    marginBottom: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  docName: {
    fontSize: 16,
    fontWeight: '700',
  },
  spec: {
    fontSize: 13,
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  divider: {
    height: 1,
    marginVertical: 12,
  },
  detailsRow: {
    marginBottom: 16,
  },
  detailLabel: {
    fontSize: 11,
    marginBottom: 4,
  },
  detailVal: {
    fontSize: 14,
    fontWeight: '600',
  },
  cancelBtn: {
    borderColor: '#EF4444',
    height: 40,
  },
});
