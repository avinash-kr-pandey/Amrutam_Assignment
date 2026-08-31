import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface Booking {
  id: string;
  doctorId: string;
  doctorName: string;
  specialization: string;
  date: string; // YYYY-MM-DD
  timeSlot: string; // e.g. "10:00 AM"
  status: 'confirmed' | 'pending_sync' | 'cancelled';
  createdAt: string;
}

export interface BookingRequest {
  id: string;
  doctorId: string;
  doctorName: string;
  specialization: string;
  date: string;
  timeSlot: string;
}

interface ConsultationState {
  bookings: Booking[];
  offlineQueue: BookingRequest[];
}

const initialState: ConsultationState = {
  bookings: [],
  offlineQueue: [],
};

const consultationSlice = createSlice({
  name: 'consultations',
  initialState,
  reducers: {
    setBookings(state, action: PayloadAction<Booking[]>) {
      state.bookings = action.payload;
    },
    addBooking(state, action: PayloadAction<Booking>) {
      // Check if duplicate exists
      const exists = state.bookings.some((b) => b.id === action.payload.id);
      if (!exists) {
        state.bookings.unshift(action.payload);
      }
    },
    cancelBookingInStore(state, action: PayloadAction<string>) {
      const idx = state.bookings.findIndex((b) => b.id === action.payload);
      if (idx !== -1) {
        state.bookings[idx].status = 'cancelled';
      }
    },
    enqueueOfflineBooking(state, action: PayloadAction<BookingRequest>) {
      state.offlineQueue.push(action.payload);
      // Also add to bookings list in pending_sync status to show in "Upcoming Bookings" immediately!
      state.bookings.unshift({
        id: action.payload.id,
        doctorId: action.payload.doctorId,
        doctorName: action.payload.doctorName,
        specialization: action.payload.specialization,
        date: action.payload.date,
        timeSlot: action.payload.timeSlot,
        status: 'pending_sync',
        createdAt: new Date().toISOString(),
      });
    },
    removeQueuedBooking(state, action: PayloadAction<string>) {
      state.offlineQueue = state.offlineQueue.filter((q) => q.id !== action.payload);
    },
    updateQueuedBookingStatus(state, action: PayloadAction<{ id: string; status: 'confirmed' | 'cancelled' }>) {
      const idx = state.bookings.findIndex((b) => b.id === action.payload.id);
      if (idx !== -1) {
        state.bookings[idx].status = action.payload.status;
      }
    },
    clearOfflineQueue(state) {
      state.offlineQueue = [];
    },
  },
});

export const {
  setBookings,
  addBooking,
  cancelBookingInStore,
  enqueueOfflineBooking,
  removeQueuedBooking,
  updateQueuedBookingStatus,
  clearOfflineQueue,
} = consultationSlice.actions;

export default consultationSlice.reducer;
export type { ConsultationState };
