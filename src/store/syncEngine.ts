import NetInfo from '@react-native-community/netinfo';
import { store } from './index';
import { simulateApiCall } from '../api/client';
import { removeQueuedBooking, updateQueuedBookingStatus } from '../features/consultations/slices/consultationSlice';
import { logger } from '../utils/logger';

let isSyncing = false;

export const syncOfflineQueue = async (showToast: (msg: string, type?: 'success' | 'error' | 'warning' | 'info') => void) => {
  if (isSyncing) return;

  const state = store.getState();
  const queue = state.consultations.offlineQueue;

  if (queue.length === 0) {
    logger.debug('SyncEngine: Queue is empty, no sync required.');
    return;
  }

  const netInfo = await NetInfo.fetch();
  if (!netInfo.isConnected) {
    logger.debug('SyncEngine: Device is offline, skipping sync.');
    return;
  }

  isSyncing = true;
  logger.info(`SyncEngine: Starting sync for ${queue.length} items...`);

  // Clone queue to avoid mutation issues
  const itemsToSync = [...queue];

  for (const item of itemsToSync) {
    logger.info(`SyncEngine: Syncing booking request ${item.id} for ${item.doctorName}`);

    // Check slot expiration locally before making simulated request
    const slotDateStr = `${item.date} ${item.timeSlot}`;
    const slotTime = new Date(item.date); // Rough approximation
    const isExpired = slotTime.getTime() < Date.now() - 86400000; // Expired if older than yesterday

    if (isExpired) {
      logger.warn(`SyncEngine: Booking ${item.id} has expired slots, marking as cancelled.`);
      store.dispatch(removeQueuedBooking(item.id));
      store.dispatch(updateQueuedBookingStatus({ id: item.id, status: 'cancelled' }));
      showToast(`Booking for ${item.doctorName} cancelled: slot expired`, 'warning');
      continue;
    }

    // Check conflict (double booking) with confirmed bookings
    const currentBookings = store.getState().consultations.bookings;
    const hasConflict = currentBookings.some(
      (b) =>
        b.status === 'confirmed' &&
        b.doctorId === item.doctorId &&
        b.date === item.date &&
        b.timeSlot === item.timeSlot &&
        b.id !== item.id // ignore itself
    );

    if (hasConflict) {
      logger.warn(`SyncEngine: Conflict found for booking ${item.id}, marking as cancelled.`);
      store.dispatch(removeQueuedBooking(item.id));
      store.dispatch(updateQueuedBookingStatus({ id: item.id, status: 'cancelled' }));
      showToast(`Conflict: Dr. ${item.doctorName} already booked at ${item.timeSlot}`, 'error');
      continue;
    }

    // Call Mock API
    const response = await simulateApiCall(`sync-booking-${item.id}`, () => {
      // Return confirmation details
      return { success: true, bookingId: item.id };
    });

    if (response.status === 200 && response.data?.success) {
      logger.info(`SyncEngine: Successfully synced booking ${item.id}`);
      store.dispatch(removeQueuedBooking(item.id));
      store.dispatch(updateQueuedBookingStatus({ id: item.id, status: 'confirmed' }));
      showToast(`Booking confirmed for ${item.doctorName}!`, 'success');
    } else {
      logger.error(`SyncEngine: Sync failed for item ${item.id} (Status: ${response.status})`);
      // If error is permanent/auth related
      if (response.status === 401) {
        store.dispatch(removeQueuedBooking(item.id));
        store.dispatch(updateQueuedBookingStatus({ id: item.id, status: 'cancelled' }));
        showToast(`Sync failed: Session expired`, 'error');
      }
      // If temporary (500/504), keep in queue to retry later
    }
  }

  isSyncing = false;
  logger.info('SyncEngine: Finished processing queue.');
};

// NetInfo connection change hook helper
export const setupNetworkSyncListener = (showToast: (msg: string, type?: 'success' | 'error' | 'warning' | 'info') => void) => {
  return NetInfo.addEventListener((state) => {
    if (state.isConnected) {
      logger.info('SyncEngine: Connection restored! Triggering sync...');
      showToast('Network restored. Syncing records...', 'info');
      syncOfflineQueue(showToast);
    } else {
      logger.warn('SyncEngine: Connection lost. Operating in offline mode.');
      showToast('You are offline. Changes will sync later.', 'warning');
    }
  });
};
