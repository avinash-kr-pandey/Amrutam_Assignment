import React, { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, SafeAreaView, Alert } from 'react-native';
import { useTheme } from '../../../theme/ThemeContext';
import { Button, Card, Chip } from '../../../components/DesignSystem';
import { useToast } from '../../../components/Toast';
import { generateDoctor } from '../data/mockDoctors';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../../store';
import { addBooking, enqueueOfflineBooking } from '../slices/consultationSlice';
import NetInfo from '@react-native-community/netinfo';
import { simulateApiCall } from '../../../api/client';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../navigation/types';
import { logger } from '../../../utils/logger';

type Props = NativeStackScreenProps<RootStackParamList, 'BookingFlow'>;

const TIME_SLOTS = [
  '09:00 AM',
  '10:00 AM',
  '11:00 AM',
  '12:00 PM',
  '02:00 PM',
  '03:00 PM',
  '04:00 PM',
  '05:00 PM',
];

export const BookingFlowScreen: React.FC<Props> = ({ route, navigation }) => {
  const { doctorId } = route.params;
  const { colors } = useTheme();
  const { showToast } = useToast();
  const dispatch = useDispatch();

  const idNum = parseInt(doctorId.replace('doc-', ''), 10) || 1;
  const doctor = generateDoctor(idNum);

  const bookings = useSelector((state: RootState) => state.consultations.bookings);

  // Pick some dates: today, tomorrow, day after tomorrow
  const getDates = () => {
    const dates = [];
    const today = new Date();
    for (let i = 0; i < 5; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      dates.push(d);
    }
    return dates;
  };

  const dates = React.useMemo(() => getDates(), []);

  const [selectedDateIndex, setSelectedDateIndex] = useState<number | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const activeDateStr = selectedDateIndex !== null ? dates[selectedDateIndex].toISOString().split('T')[0] : null;

  const handleBooking = async () => {
    if (selectedDateIndex === null || !selectedSlot || !activeDateStr) {
      Alert.alert('Selection Required', 'Please select both a date and a time slot.');
      return;
    }

    // 1. Local Validation: Expiration check (slots older than now)
    const now = new Date();
    const selectedDateTime = new Date(`${activeDateStr} ${selectedSlot}`);
    if (selectedDateTime.getTime() < now.getTime()) {
      showToast('Cannot book an expired slot', 'error');
      return;
    }

    // 2. Local Validation: Double-booking/Conflict detection
    const isDoubleBooked = bookings.some(
      (b) =>
        b.status !== 'cancelled' &&
        b.doctorId === doctorId &&
        b.date === activeDateStr &&
        b.timeSlot === selectedSlot
    );

    if (isDoubleBooked) {
      showToast('Slot conflict! Doctor is already booked.', 'error');
      return;
    }

    setLoading(true);

    const connection = await NetInfo.fetch();
    const isOnline = !!connection.isConnected;

    if (!isOnline) {
      // 3. Offline Flow: Add to queue
      logger.info(`BookingFlow: Offline. Queuing booking request for Dr. ${doctor.name}`);
      const offlineReq = {
        id: Math.random().toString(36).substring(7),
        doctorId,
        doctorName: doctor.name,
        specialization: doctor.specialization,
        date: activeDateStr,
        timeSlot: selectedSlot,
      };

      dispatch(enqueueOfflineBooking(offlineReq));
      showToast('Booking queued offline', 'warning');
      setLoading(false);
      navigation.popToTop();
      return;
    }

    // 4. Online Flow: Simulate Api call
    const response = await simulateApiCall('confirm-booking', () => {
      return { success: true };
    });

    setLoading(false);

    if (response.status === 200 && response.data?.success) {
      const confirmBooking = {
        id: Math.random().toString(36).substring(7),
        doctorId,
        doctorName: doctor.name,
        specialization: doctor.specialization,
        date: activeDateStr,
        timeSlot: selectedSlot,
        status: 'confirmed' as const,
        createdAt: new Date().toISOString(),
      };
      dispatch(addBooking(confirmBooking));
      showToast('Booking confirmed successfully!', 'success');
      navigation.popToTop();
    } else {
      showToast(response.error || 'Booking failed. Try again.', 'error');
    }
  };

  const getSlotStatus = (slot: string) => {
    if (selectedDateIndex === null || !activeDateStr) return 'available';

    // Expired check
    const now = new Date();
    const slotDateTime = new Date(`${activeDateStr} ${slot}`);
    if (slotDateTime.getTime() < now.getTime()) {
      return 'expired';
    }

    // Booked conflict check
    const isBooked = bookings.some(
      (b) =>
        b.status !== 'cancelled' &&
        b.doctorId === doctorId &&
        b.date === activeDateStr &&
        b.timeSlot === slot
    );

    if (isBooked) {
      return 'booked';
    }

    return 'available';
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={[styles.doctorName, { color: colors.text }]}>{doctor.name}</Text>
        <Text style={[styles.specialization, { color: colors.primary }]}>{doctor.specialization}</Text>

        <Text style={[styles.sectionTitle, { color: colors.text, marginTop: 24 }]}>Select Date</Text>
        <View style={styles.datesContainer}>
          {dates.map((date, index) => {
            const formatted = date.toLocaleDateString('en-US', { day: 'numeric', month: 'short' });
            const weekday = date.toLocaleDateString('en-US', { weekday: 'short' });
            const isSelected = selectedDateIndex === index;

            return (
              <TouchableOpacity
                key={index}
                style={[
                  styles.dateBtn,
                  {
                    backgroundColor: isSelected ? colors.primary : colors.surface,
                    borderColor: isSelected ? colors.primary : colors.border,
                  },
                ]}
                onPress={() => {
                  setSelectedDateIndex(index);
                  setSelectedSlot(null);
                }}
              >
                <Text style={[styles.dateWeekday, { color: isSelected ? '#FFFFFF' : colors.textSecondary }]}>
                  {weekday}
                </Text>
                <Text style={[styles.dateDay, { color: isSelected ? '#FFFFFF' : colors.text }]}>{formatted}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {selectedDateIndex !== null && (
          <>
            <Text style={[styles.sectionTitle, { color: colors.text, marginTop: 24 }]}>Select Time Slot</Text>
            <View style={styles.slotsGrid}>
              {TIME_SLOTS.map((slot) => {
                const status = getSlotStatus(slot);
                const isSelected = selectedSlot === slot;

                let slotStyle = styles.slotAvailable;
                let textStyle = { color: colors.text };

                if (status === 'expired') {
                  slotStyle = styles.slotExpired;
                  textStyle = { color: colors.textSecondary };
                } else if (status === 'booked') {
                  slotStyle = styles.slotBooked;
                  textStyle = { color: colors.textSecondary };
                } else if (isSelected) {
                  slotStyle = { ...styles.slotSelected, backgroundColor: colors.primary };
                  textStyle = { color: '#FFFFFF' };
                }

                return (
                  <TouchableOpacity
                    key={slot}
                    disabled={status !== 'available'}
                    style={[styles.slotBtn, slotStyle, { borderColor: colors.border }]}
                    onPress={() => setSelectedSlot(slot)}
                  >
                    <Text style={[styles.slotText, textStyle]}>{slot}</Text>
                    {status === 'booked' && <Text style={styles.subText}>Booked</Text>}
                    {status === 'expired' && <Text style={styles.subText}>Expired</Text>}
                  </TouchableOpacity>
                );
              })}
            </View>
          </>
        )}
      </ScrollView>

      <View style={[styles.footer, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
        <Button
          title={loading ? 'Processing...' : 'Confirm Consultation Booking'}
          onPress={handleBooking}
          loading={loading}
          disabled={selectedDateIndex === null || !selectedSlot}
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
    padding: 16,
    paddingBottom: 100,
  },
  doctorName: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  specialization: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },
  datesContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dateBtn: {
    width: 60,
    height: 70,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateWeekday: {
    fontSize: 11,
    fontWeight: '600',
  },
  dateDay: {
    fontSize: 13,
    fontWeight: 'bold',
    marginTop: 4,
    textAlign: 'center',
  },
  slotsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  slotBtn: {
    width: '48%',
    height: 52,
    borderWidth: 1,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  slotText: {
    fontSize: 14,
    fontWeight: '600',
  },
  slotAvailable: {
    backgroundColor: '#transparent',
  },
  slotSelected: {
    borderWidth: 0,
  },
  slotExpired: {
    backgroundColor: '#F3F4F6',
    borderColor: '#E5E7EB',
    opacity: 0.5,
  },
  slotBooked: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FEE2E2',
    opacity: 0.6,
  },
  subText: {
    fontSize: 9,
    color: '#9CA3AF',
    marginTop: 2,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    borderTopWidth: 1,
  },
});
